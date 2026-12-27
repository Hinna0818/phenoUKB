# Phenotype format v1.0

One YAML file describes one version of one definition. Use UTF-8, plain
mappings and lists. Quote all codes, versions and ontology identifiers,
including digit-only values. Field IDs are positive integers. Validate
against [draft-07 JSON Schema](phenotype.schema.json) and the field,
code and citation checks in [phenotypes.R](../scripts/phenotypes.R).

## Identity and provenance

| Key | Meaning |
|---|---|
| `metadata.phenotype_id` | Stable concept, shared when multiple definitions describe the same concept. |
| `metadata.definition_id` | Unique definition key, prefixed by the source and an underscore. |
| `metadata.source_id` | Exact UKBAnalytica list key. Pomegranate uses the normalized lower-case key. |
| `name`, `group`, `phenotype_type`, `description` | Display name, clinical group, type and scope. |
| `parent_id`, `abbreviation`, `synonyms` | Optional parent concept and search terms. |
| `sex`, `age_min`, `age_max` | Optional population restrictions. The R adapter rejects restrictions it cannot execute. |
| `provenance` | Source, schema version, definition version, review and clinical validation status. Source URL and version can identify an upstream release. |
| `ontologies` | Optional mapping of identifiers such as MeSH or SNOMED CT to quoted strings. |

Keep IDs stable across display-name changes. Increment `definition_version`
when eligibility or timing changes. Schema revisions have their own version.

## Pomegranate

The Pomegranate profile preserves the source algorithm separately from the
UKBAnalytica execution rules. Select the `pomegranate_` namespace. No
automatic union or intersection with curated definitions is performed.

* `provenance.source_version` pins the Git commit. `source_url` points
  to the exact YAML. `provenance.pomegranate` retains the upstream schema
  version, case-sensitive variable name, UUID, sex and adult flag. The
  latter distinguishes neonatal conditions and defines no age threshold.
  The corresponding `upstream_*` columns are available in `mappings.csv`.
* Only identical code and time lists for both diagnosis positions can be
  collapsed. Hospital `original_field_id` 41202 and
  `original_secondary_field_id` 41204 map to 41270 with date 41280.
  The adapter uses UKBAnalytica summary dates, including its handling of
  fractional and missing self-report years. It does not reconstruct
  hospital episodes or apply the upstream Python date conventions.
* Death records retain positions 40001 and 40002. UKBAnalytica lists
  individual ICD-10 codes as exact entries in its catalog and builds
  anchored prefix patterns from them at runtime. YAML `match_rule`
  describes runtime matching. Self-report uses integer equality.
* `code_label` uses the UKB dictionary. When the source wording differs,
  YAML retains `upstream_code_label`. The catalog fills this column for
  every Pomegranate code. Both labels refer to the same matching token.
* Each code retains its own `upstream_event_type`, including `any`.
  The executable branch `event_type` defaults to `any`. A warning identifies
  definitions with upstream criteria that UKBAnalytica does not enforce.

| Key | Upstream criterion retained as evidence | UKBAnalytica behaviour |
|---|---|---|
| `pid` | Female | No sex filter |
| `male_gu` | Male | No sex filter |
| `diabetes_nos` | O24.2 and O24.3 marked prevalent in hospital and death records | Use recorded dates |
| `viral` | B91, B94.1 and B94.2 marked prevalent in hospital records only | Use recorded dates |

The original name of `viral` says that HIV is excluded. Its published
lists include B20.2 and B20.3 for HIV-associated viral infections.
Both codes are retained in the inpatient and mortality branches.

The current profile accepts only inpatient ICD-10, death and optional
non-cancer self-report. Definitions with additional sources need a separate
review before import.

## Observation branches

Each item of `definitions` declares one unique `branch_id` and a source field.
Each field may appear in one branch. Only declared branches can qualify.
The caller selects which of them to query. All implemented branches have
`role: include` and `event_type: any` by default. The schema can describe a
prevalent-only or incident-only branch, but the adapter stops if such a
filter cannot be enforced.

| Source | System | Observation | Date | Other fields |
|---|---|---|---|---|
| hospital | ICD10 | 41270 | 41280 | Align code and date by array index. |
| hospital | ICD9 | 41271 | 41281 | Align code and date by array index. |
| hospital | OPCS4 | 41272 | 41282 | Align procedure and date by array index. Select `OPCS4` explicitly. |
| self_report | UKB_Coding6 | 20002 | 20008 | Fractional year for the same instance and array index. |
| death_registry | ICD10 | 40001 | 40000 | `secondary_field_id: 40002` includes contributory causes. Three-point MACE uses primary cause only. |
| cancer_registry | ICD10 | 40006 | 40005 | `behaviour` requires 40012 = 3 in the same registration. |
| first_occurrence | ICD10 | UKB report date | Same as observation | `source_field_id` is the paired report source. The three-character code describes the category. |
| algorithm | UKB_Algorithm | Adjudicated date | Same as observation | `source_field_id` carries the source. No ICD code is required. |

`field_provenance` identifies whether the main field comes from a publication,
dictionary mapping or package decision. Use `original_field_id` only for a
distinct upstream field. Pair dates using `date_field_id` and `date_type`.
Look up the numeric fields in [UKB fields](../evidence/ukb_fields.csv).

Each `codes` entry contains a string `code`, optional literal `code_raw`
and optional `code_label`. An omitted raw value defaults to the matching
token. The raw field preserves a written code, such as R52.1. The mapping
to the token R521 applies to ICD codes. Preserve case and punctuation of
external vocabularies. Dictionary terms are in [code labels](../evidence/code_labels.csv).
Use `exact` for whole values, `prefix` for a category and its subcodes,
`field` for report dates and `regex` only for the reviewed MACE death rule.
The adapter rejects ICD-10 tokens longer than its current parser supports.
For a range or pattern in a paper, record the original expression in the
reference location or notes and list each supported token separately.
For example, K92[0-2] expands to K920, K921 and K922 with exact matching.
Inpatient ICD-10 and ICD-9 branches can use different matching rules.

## Event rules

Branches combine with `logic: any`. The standard `date_rule: earliest`
uses the earliest qualifying date returned by UKBAnalytica. Its handling
of missing dates, baseline and censoring applies unchanged. A source absent
from the definition is disabled. In particular, a hospital ICD-10 list alone
does not imply a death registry list. All First Occurrence-only definitions
require the caller to select FirstOccurrence and supply the date field.
The paired source field describes the report and is optional for identification.
Algorithm-only definitions require `Algorithm` and a matching date column for
analysis. A missing date column leaves the outcome unobserved. The adapter
preserves the package's warning and empty-result behaviour. Multiple sources
can be selected for a mixed definition, with coverage limited to the supplied
fields. The historical `MACE` definition uses the standard earliest date rule.

`mace_3p` selects the existing UKBAnalytica event handler. The schema fixes
the supported rule parameters so that changing a number cannot silently
change the meaning of the YAML alone. For incident MI or stroke, the
participant must have no recorded death from any cause on days 0 through
30. Underlying cardiovascular death is a separate component, matched to
the first death registration. Hospital records and algorithm sources 1,
11 and 21 support clinical events. Source 0 supports baseline history only.
The handler selects the earliest eligible event from the per-source
candidates returned by the package.

## Evidence and generated tables

Each branch and each special event rule cites local `reference_ids`.
The definition's `references` specify the location, evidence role and any
scope qualifications. A direct definition can come from a paper, a preprint,
an official UKB resource or a published code list. Resource IDs resolve to
the two evidence manifests. Where supplied, `provenance.source_url` retains
the upstream link to the exact document, field, supplement or code list.
Use `definition_id` to join the four CSV tables and
`(definition_id, reference_id)` to resolve citations. The delimiter for
multi-valued CSV references is `|`. Blank CSV cells mean unavailable or
inapplicable. Read CSV codes as strings. YAML retains the full event rules.

For compatibility, UKBAnalytica's catalog stores first-report and algorithm
date field IDs in its code column. It records 40001 for death branches even
when the parser also includes 40002. The comparison projects these rows
back to the package format and separately checks the exact R objects.
