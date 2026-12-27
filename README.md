# phenoUKB

phenoUKB records which UK Biobank observations qualify for a phenotype,
how to date each event and which publications or UKB resources support the
decision. The v1.0 catalog contains 175 definitions, including 149 curated
UKBAnalytica definitions and 26 Pomegranate definitions. Among the curated
definitions, 131 include inpatient diagnoses, 13 rely exclusively on UKB
algorithms and five rely exclusively on First Occurrence. Some definitions
share a clinical concept. Select the exact definition key for analysis.

## Examples

| UKBAnalytica key | Definition | What to check |
|---|---|---|
| `Chronic_Pain` | [Inpatient chronic pain](phenotypes/curated/symptoms/chronic_pain.yaml) | Two exact ICD-10 codes. Death certificates alone cannot qualify. |
| `Other_Disorders_of_Breast` | [Other disorders of breast](phenotypes/curated/genitourinary/other_disorders_of_breast.yaml) | ICD-10 prefix N64 or one of seven exact ICD-9 codes. |
| `Gastrointestinal_Bleeding` | [Gastrointestinal bleeding](phenotypes/curated/digestive/gastrointestinal_bleeding.yaml) | Only K92.0, K92.1 and K92.2 qualify. |
| `Dystonia` | [First report of G24](phenotypes/curated/neurological/dystonia.yaml) | Select FirstOccurrence and supply the date field. |
| `STEMI` | [ST-elevation MI](phenotypes/curated/cardiovascular/stemi.yaml) | Select Algorithm and supply field 42002. Field 42003 describes the report source. |
| `Arrhythmia` | [Cardiac arrhythmia](phenotypes/curated/cardiovascular/arrhythmia.yaml) | Ten optional OPCS-4 codes use paired procedure dates. |
| `Fracture` | [Selected-site fractures](phenotypes/curated/musculoskeletal/fracture.yaml) | Five anatomical sites, with matching self-reports. |
| `MACE` | [Study-specific MACE](phenotypes/curated/cardiovascular/mace.yaml) | The ICD-10 list includes G45 and I25. |
| `COPD` | [Chronic obstructive pulmonary disease](phenotypes/curated/respiratory/copd.yaml) | Hospital, self-report, death, algorithm and optional first reports. |
| `Lung_Cancer` | [Lung cancer](phenotypes/curated/cancer/lung_cancer.yaml) | Registry cases require behaviour 3. |
| `MACE_3P` | [Three-point cardiovascular endpoint](phenotypes/curated/cardiovascular/mace_3p.yaml) | Count cardiovascular death separately from nonfatal MI and stroke. |
| `aki` | [Pomegranate acute kidney injury](phenotypes/pomegranate/genitourinary/aki.yaml) | Inpatient and death records use five ICD-10 codes. |
| `viral` | [Pomegranate viral diseases](phenotypes/pomegranate/infections/viral.yaml) | Three codes carry a historical flag only in the inpatient source. |

## Browse the data

- [Phenotypes](catalog/phenotypes.csv) describes each definition. [Mappings](catalog/mappings.csv) gives its source key and UKBAnalytica catalog ID.
- [Codes](catalog/codes.csv) records the matching rule, data source and paired fields. Import identifiers and codes as text.
- [References](catalog/references.csv) links each definition to evidence and its exact location. [Field metadata](evidence/ukb_fields.csv) links to UKB Showcase.
- The [field dictionary](schema/field_dictionary.md) documents the v1.0 profile and the limits of the [R adapter](scripts/ukbanalytica.R).

Edit the YAML and [evidence](evidence/README.md) files. Regenerate the CSV
tables to keep them in sync. Clinical validity requires separate evidence.

## Build and check

Run from the repository root with R and the packages `yaml`, `jsonlite`
and `jsonvalidate`. No participant data are needed to build or check the catalog.

```sh
Rscript --vanilla scripts/build_catalog.R
Rscript --vanilla scripts/validate_catalog.R
```

The first command writes four public CSV files. The second validates the
YAML definitions and checks each CSV column against the definitions and
supporting evidence.

## Use a definition in R

This example requires `pkgload` and a local UKBAnalytica checkout with
its dependencies installed.

```r
source("scripts/phenotypes.R")
source("scripts/ukbanalytica.R")
pkgload::load_all("../UKBAnalytica", attach = FALSE, compile = FALSE,
                  export_all = FALSE, helpers = FALSE, quiet = TRUE)
specs <- read_phenotypes()
curated <- Filter(function(x) x$provenance$source == "curated", specs)
definitions <- as_ukba(curated)
definitions$Chronic_Pain

pom <- as_ukba_pomegranate(specs[c("pomegranate_aki", "pomegranate_siadh")])
pom$aki
```

Select the definitions and sources appropriate to the available fields.
For example, with an authorised in-memory table `dt`, use
`UKBAnalytica::extract_cases_by_source(dt, definitions["Dystonia"], sources = "FirstOccurrence")`.
Any selection containing a First Occurrence-only definition requires
`FirstOccurrence` and the relevant date field for each such definition.
For an algorithm-only endpoint such as `STEMI`, select `Algorithm` and check
the date column before extraction. A missing column can produce a warning
and an empty result. For the optional procedure branch of `Arrhythmia`,
include `OPCS4` in the sources and provide fields 41272 and 41282.

## Pomegranate coverage

These 26 [Pomegranate definitions](phenotypes/pomegranate/) use only
inpatient ICD-10, death registration and optional self-report. Each file
links to the [paper](https://doi.org/10.1038/s41598-025-05838-9) and a
specific upstream YAML revision. The R adapter reproduces the current
UKBAnalytica extraction rules, including ICD-10 prefix matching and use
of summary fields 41270 and 41280. The [mapping notes](schema/field_dictionary.md#pomegranate)
describe differences from the upstream algorithm.

The adapter warns for `pid`, `male_gu`, `diabetes_nos` and `viral`.
Their original sex restrictions or code-specific history flags remain in
the catalog. UKBAnalytica does not enforce those restrictions. Review the
population and timing rules before using these endpoints.

## Contributing

To propose a phenotype or correct a definition, [open an issue](https://github.com/Hinna0818/phenoUKB/issues/new)
with the condition, proposed change and supporting evidence. See the
[contribution guide](CONTRIBUTING.md) for details.

Only share phenotype definitions and public references. Never submit
participant records, identifiers or restricted UK Biobank files.
