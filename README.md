# phenoUKB: Phenotype-resources from UK Biobank

Find a UK Biobank phenotype, compare published definitions and trace each code
to its source. The database runs locally in SQLite. It contains no participant records.

**555 phenotypes · 601 definitions · 19 categories · 19,002 rules**

[Browse the disease catalog](docs/catalog.md) · [Run the R examples](examples/query.R) · [Versions and updates](docs/guide.md#versions-and-updates)

## Explore in the browser

[Search the website](https://hinna0818.github.io/phenoUKB/) for a disease or code.
Try **E11.9**, open the curated
[T2DM definition](https://hinna0818.github.io/phenoUKB/#view/curated_t2dm)
and filter its rules by UKB field ID. Compare it with Pomegranate before
selecting a definition.

- **Original CSV** keeps each source rule and its raw value.
- **Expanded CSV** lists selectable UKB matches for prefixes, including the
  parent when selectable. Other rules keep their original matching logic.
- **R code** provides a copyable UKBAnalytica definition. Review the extra
  steps for GP records, study windows and source restrictions.

For offline use, run `make site` and open `site/index.html`.

## Look up a disease in R

From the repository root, run `make database` once with Python 3.9+ and
SQLite with JSON support. In R, install `DBI` and `RSQLite` if needed.
For an existing SQLite file, [set the database path](docs/guide.md#select-a-definition)
and skip the build.

```r
source("R/phenoUKB.R")

pheno_get("COPD")
pheno_codes("curated_copd", system = "ICD-10", data_source = "hospital")$code
# [1] "J40" "J41" "J42" "J43" "J44"
```

COPD has three definitions. The curated definition includes J40. The narrower
`pomegranate_copd_excl_bronchitis_nos` excludes it. Use a phenotype ID to
compare definitions, then select one definition ID for analysis.

```r
pheno_search("diabetes")
pheno_search(code = "J44", system = "ICD-10")

x <- pheno_get("curated_copd")
x$definitions[, c("definition_id", "definition_version", "description")]
x$references[, c("citation", "pmid", "doi")]
```

## Coverage

The catalog combines **148 curated**, **313 Pomegranate** and **140 literature**
definitions. It covers inpatient diagnoses and procedures, self-reports,
death and cancer registries, primary care, questionnaires, First Occurrence
and algorithmic outcomes. The [query guide](docs/guide.md) shows how to
inspect time restrictions and link individual rules to the 515 reference IDs.

Record `pheno_version()` and the definition ID and version in your analysis.
Check field availability and clinical scope before use. A citation establishes
provenance. Clinical validity in your cohort requires separate assessment.

[Source tables](public/) · [SQLite schema](public/database.sql) · [Contribute a definition](CONTRIBUTING.md)
