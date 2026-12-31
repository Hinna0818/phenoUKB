# Query guide

## Browser downloads

Choose a definition before exporting. Filtering the display keeps the CSV
scoped to that whole definition. Open a prefix to download just that branch.
For the curated T2DM hospital rule, E11 covers itself and ten selectable
subcodes. The death registry records those matches separately. First
Occurrence uses its own date field.

Read identifiers as text. `code_raw` retains the source value, `rule_code`
identifies the catalog rule and `code` is the value in the selected export.
Use `export_match` for the exported value. A `descendant` or `prefix_only`
row inherits its parent rule's citations. The dictionary supplies its
official label. Preserve distinct rule keys when several rules cover a code.
`code_references_json` groups each source with its PMID, DOI and URL.

The **R code** tab targets UKBAnalytica 1.1.0. The snippet builds the
wide-table definition for the selected source. GP queries, questionnaire
responses and additional eligibility criteria require separate handling.
The standalone SQLite query functions below work without UKBAnalytica.

## Select a definition

Run `make database` in the checkout and load `source("R/phenoUKB.R")`.
[examples/query.R](../examples/query.R) runs offline. If you already have
a release database, use `options(phenoUKB.db = "/path/to/phenoUKB.sqlite")`
or pass `db` to a query.

| Question | R query |
|---|---|
| Which definitions cover diabetes? | `pheno_search("diabetes")` |
| Which definitions list J44? | `pheno_search(code = "J44", system = "ICD-10")` |
| What is in a category? | `pheno_search(category = "respiratory")` |
| What does a definition include? | `pheno_get("curated_copd")` |
| What are the self-reported codes? | `pheno_codes("curated_copd", data_source = "self_report")$code` |
| Which GP codes are restricted to prevalent cases? | `subset(pheno_codes("pomegranate_copd", "Read2"), event_type == "prevalent")` |

`source` restricts the definition family to `"curated"`, `"pomegranate"` or
`"literature"`. `data_source` selects a data stream within that definition.
A preferred name, phenotype ID or registered alias selects the concept.
A definition ID selects one set of rules. For example, `pheno_get("MACE")`
returns both definitions and `pheno_get("MACE-3P")` selects the three-point
endpoint. Inspect `$event_rules` and `$endpoint_windows` for special criteria.

## Interpret a code

R searches look for exact, case-sensitive stored codes, including raw and
normalised values. Look at `match_rule` to see how an analysis applies the
rule. For example, a hospital prefix J44 can also match J449 in a record.
A reverse search for J449 only finds definitions that explicitly list it.

The printed summary shortens long lists. `$codes` keeps every original row,
including repeated GP keys with distinct source codes. `$gp_mappings`
identifies the applicable vocabularies. Keep `history_only` and
`screening_only` separate from case inclusion. An `include` rule marked
`prevalent` is limited to pre-existing disease. A field-based algorithm
can have a missing code and a populated field ID.

## Trace a citation

```r
x <- pheno_get("curated_copd")
rule <- subset(x$codes, data_source == "hospital" & code == "J44")
links <- merge(rule, x$rule_references, by = c("definition_id", "branch_id", "code_index"))
refs <- merge(links, x$references, by = c("definition_id", "reference_id"))
subset(refs, link_role == "code_definition", select = c(code, citation, pmid, doi, url))
```

A rule may have several sources. Preserve the composite key when counting
rules. For SQL queries use the [schema](../public/database.sql) and the
`phenotype_catalog`, `rule_catalog` and `gp_lookup` views.

## R snapshot

`make database` writes `phenoUKB.sqlite`, `phenoUKB.rds` and `manifest.json`
in `dist/<version>/`. The RDS is an XZ-compressed, format 3 named list of
18 data frames. Each uses its SQL table name, original column order and
primary key order. SQL NULL values become typed R missing values. The three
SQLite views are derived from these tables and are excluded from the snapshot.

For a trusted release, verify the RDS against the accompanying release manifest
before loading it. This example uses the local build:

```r
folder <- file.path("dist", readLines("VERSION"))
m <- jsonlite::read_json(file.path(folder, "manifest.json"))
path <- file.path(folder, "phenoUKB.rds")
stopifnot(identical(basename(path), m$rds$filename),
          file.size(path) == m$rds$size_bytes,
          identical(digest::digest(file = path, algo = "sha256"), m$rds$sha256))
tables <- readRDS(path)
stopifnot(identical(vapply(tables, nrow, integer(1)), unlist(m$counts)))
subset(tables$rules, definition_id == "curated_t2dm", select = c(branch_id, code))
```

The top-level `filename` and `sha256` still describe SQLite. Both files share
the same database version, schema version, public input digest and counts.
`pheno_update()` continues to install only SQLite. Base R can read the RDS
independently.

## Versions and updates

`pheno_version()` reads the selected database. `pheno_versions()` lists the
version history in this checkout. Normal queries work without the internet.
Checking a release requires `jsonlite`. Installation also requires `digest`.

Once [GitHub releases](https://github.com/Hinna0818/phenoUKB/releases) are
published, the following calls check the latest manifest and install a
specific version into the user cache. `pheno_check_update()` compares against
an existing local database. For an initial installation from a published release,
load the R interface from a checkout and call `pheno_update(activate = TRUE)`.
Use `make database` to work offline even before a release is published.

```r
pheno_check_update()
path <- pheno_update(version = "1.0.0")
pheno_version(db = path)
options(phenoUKB.db = path)
```

Use `pheno_update()` for the latest published database. An update
returns a path and leaves the current selection unchanged. Set
`activate = TRUE` to select it for the current R session. Reset with
`options(phenoUKB.db = NULL)` to use the version built in the checkout.
Older versions remain available. A conflicting cache entry stops the install.

With local release files, pass the folder containing both `manifest.json`
and `phenoUKB.sqlite`. No network connection is used.

```r
local_release <- file.path("dist", pheno_version())
pheno_check_update(from = local_release)
path <- pheno_update(from = local_release)
pheno_get("curated_copd", db = path)
```

Use a trusted release source. The installer compares the SQLite file with
the release manifest's `sha256` and verifies its schema, version, row counts,
foreign keys and SQLite integrity. For a known version, `public_sha256`
must match the [version history](../metadata/versions.csv). This second digest
identifies the public input tables independently of the SQLite build.

## Build and check

Use Python 3.9+, SQLite with JSON support and R 4.1+ with `DBI`, `RSQLite`
and `jsonlite` for `make database` and `make site`. An existing verified
SQLite-only build is upgraded in place without rewriting SQLite.
`make check` compares every R data frame with SQLite, including column types,
values and missingness. Run `make site` to create `site/index.html`. The build verifies
the public input checksums and dictionary coverage. Only the generated
HTML belongs in the Pages artifact.

Run `make ci` to verify the repository, rebuild the database and website,
test the R queries and exercise a local installation. The R tests require
`DBI`, `RSQLite`, `jsonlite` and `digest`. Run `make check` for existing
builds and `make catalog` to refresh the category index. To run the browser
checks, install Playwright, set `CHROME_BIN` to the Chrome executable and
run `node checks/browser.cjs`. Before committing, stage the intended files
and run `python3 -B checks/check_tree.py --staged`.

## Dictionary sources

[Display terms](../web/terms.csv) contain only the codes and field names
used in this catalog. [Dictionary checksums](../metadata/dictionaries.json)
identify the reviewed inputs. When adding a code, check the corresponding
UKB dictionary and all selectable descendants for prefix rules. Update the
terms and checksum together. The builder rejects missing or unused entries.

- [ICD-10](https://biobank.ndph.ox.ac.uk/ukb/coding.cgi?id=19) and
  [ICD-9](https://biobank.ndph.ox.ac.uk/ukb/coding.cgi?id=87) use WHO terminology.
- [OPCS-4](https://biobank.ndph.ox.ac.uk/ukb/coding.cgi?id=240) codes and terms
  are © Crown copyright 2016, NHS Digital, under the
  [Open Government Licence](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- Read2 and CTV3 terms come from [UKB Resource 592, version 4](https://biobank.ndph.ox.ac.uk/ukb/refer.cgi?id=592).
  Other terms and field titles link to UKB Showcase through each CSV row.

## GitHub Pages and releases

In repository settings, select **Pages → Build and deployment → Source →
GitHub Actions**. Pull requests run checks only. Pushes to `main` and
manual runs on `main` in the upstream repository deploy the checked site
to the `github-pages` environment. A tag matching `v<VERSION>` on the history of `main`
creates a draft release containing the verified SQLite database, R snapshot
and their shared manifest.
Review the draft before publishing.
