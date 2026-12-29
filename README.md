# phenoUKB

[Open the combined catalog](catalog/combined.csv) to look up a definition,
its original source and the checks performed on its references. The catalog
retains 615 source definitions covering 569 concepts for audit. For analysis,
use the [default export](#build-and-check) or the R adapter. Both omit the
local renal composite and restrict individual codes by their documented use.
The default catalog covers 614 definitions and 568 concepts.

| Source in the combined catalog | Definitions | Concepts |
|---|---:|---:|
| `ukbanalytica_curated` | 149 | 148 |
| `pomegranate` | 313 | 312 |
| `ukb_direct_icd` | 153 | 153 |

The original curated collection and Pomegranate share 44 concepts. Use
`phenotype_id` to find related definitions and `definition_id` to select one.
Combining definitions by taking the union of their codes can change a study outcome.

The YAML source remains `curated` for the 149 original definitions and the
153 literature additions. Of these 302 definitions, 284 include inpatient
diagnoses, 13 rely exclusively on UKB algorithms and five rely exclusively
on First Occurrence. The collection has 328 v1.0 definitions. Pomegranate
also contributes 158 v1.1, 23 v1.2, 33 v1.3 and 73 v1.4 definitions.

## Sources and checks

Each row in [combined.csv](catalog/combined.csv) includes the upstream key,
the source URL and the references that define the outcome. If the source
URL was missing, `url_basis = code_definition` identifies the primary
reference used for the link. The [full reference table](catalog/references.csv)
links each reference to its location and role.

- `check = linked` confirms that the source, references and code branches
  are linked. The build also checks the literature index against the
  active inpatient codes and the separate evidence tables.
- `check = linked_with_review` flags local definitions, restricted evidence,
  review-only entries and timing conflicts. See `flags`, `evidence_only_rows`,
  `local_candidate_rows`, `review_only_rows`, `timing_conflicts` and
  [individual code records](catalog/codes.csv).
- `flags` also records scope restrictions, evidence-only codes and
  unresolved controls. `clinical_validation` and `review_status` are separate
  from source checks. Simulation coverage depends on the input fields.

All 615 definitions have [code references](catalog/code_references.csv).
The 19,335 source rows include 21 algorithm dates without a diagnosis code.
Join codes to citations by `definition_id`, `branch_id` and `code_index`.
Resolve each `reference_id` within its definition in [references](catalog/references.csv).
The row-specific `link_role` distinguishes the definition, method, dictionary
and implementation. For Pomegranate, the pinned YAML selects the codes.
The paper describes the method. A dictionary check may leave a term unresolved.

For the 61 single-source literature definitions, the paper and supplement
identify the selected codes or first-report dates. The UKB references describe
field pairs and labels. The [local UKBAnalytica checkout](evidence/README.md#curated-package-snapshot)
documents how the package matches records. An inpatient prefix can include site-specific codes. Applying
a study's time window or control exclusions requires separate cohort rules.

Read the source notes and `review_note` before reusing a rule. A study may
list a code for a broader outcome, for baseline exclusion or in a different
cohort. A UKB mapping identifies a code or field. If the only selection
evidence is an adaptation, the decision to include that record comes from
UKBAnalytica. For example, its hyperglycaemia definition applies R73 to
both cause-of-death fields. The default adapter omits this use of R73.

For the 105 source-specific decisions in [codes.csv](catalog/codes.csv),
`evidence_status` distinguishes 19 supported codes, 23 entries with
restricted uses and 63 local candidates. An empty status means this
classification has not been applied. The [renal composite](phenotypes/curated/renal/renal_disease.yaml)
combines four published groups under a local rule. Its 11 supported
components remain documented, but the whole definition stays out of
default case detection. Seven linked relationships stay in the audit tables.

Two decisions affect interpretation. The broad ventricular arrhythmia
definition includes premature ventricular contractions (`I493`) in hospital
and death records. In chronic liver disease, `5730` is baseline screening
evidence only. Both R adapter modes omit it from case detection. Inspect
`as_ukba_analysis_plan(specs)$baseline_screening` to review the screening
code and its evidence. Any baseline exclusion requires a study decision.

## Literature additions

The R adapter provides 153 inpatient definitions beyond the UKBAnalytica
package. Of these, 100 come from
[Li et al., Supplementary Table 2](https://pubmed.ncbi.nlm.nih.gov/41995072/)
and 53 from [Pu et al., Supplementary Data 6 and 7](https://pmc.ncbi.nlm.nih.gov/articles/PMC13655183/).
The [literature index](evidence/direct_icd.csv) links each workbook row to
its primary publication, table, original ID and published codes.

All use ICD-10 prefixes in 41270 with dates in 41280. The default includes
33 ICD-9 prefixes in 41271 with dates in 41281 across 23 Li outcomes.
Five more published prefixes (2521, 2539, 527, 568 and 705) have mappings
outside the target and remain in the audit view. The adapter retains the
earliest eligible inpatient date. The [ICD-9 review](evidence/li_icd9_review.csv)
explains which published codes were set aside. [Li self-reports](evidence/li_self_report.csv)
and [Pu study rules](evidence/pu_endpoints.csv) are recorded separately.
Apply timing, eligibility and control restrictions when building the cohort.

Eight codes (E35, H03, H48, H58, K87, L62, L99 and N51) identify manifestations.
Review the underlying diagnosis within the same episode before attributing
a cause. The 18 maternal events from Pu Supplementary Data 7 describe
pre-baseline history. Apply the strict pre-baseline filter separately.
A first recorded date cannot establish pregnancy counts or a denominator.

## Examples

| UKBAnalytica key | Definition | What to check |
|---|---|---|
| `Chronic_Pain` | [Inpatient chronic pain](phenotypes/curated/symptoms/chronic_pain.yaml) | Two exact ICD-10 codes. Death certificates alone cannot qualify. |
| `Other_Disorders_of_Breast` | [Other disorders of breast](phenotypes/curated/genitourinary/other_disorders_of_breast.yaml) | ICD-10 prefix N64 or one of seven exact ICD-9 codes. |
| `Gastrointestinal_Bleeding` | [Gastrointestinal bleeding](phenotypes/curated/digestive/gastrointestinal_bleeding.yaml) | Only K92.0, K92.1 and K92.2 qualify. |
| `Dystonia` | [First report of G24](phenotypes/curated/neurological/dystonia.yaml) | Select FirstOccurrence and supply the date field. |
| `STEMI` | [ST-elevation MI](phenotypes/curated/cardiovascular/stemi.yaml) | Select Algorithm and supply field 42002. Field 42003 describes the report source. |
| `Arrhythmia` | [Cardiac arrhythmia](phenotypes/curated/cardiovascular/arrhythmia.yaml) | Ten optional OPCS-4 codes use paired procedure dates. |
| `Fracture` | [Selected-site fractures](phenotypes/curated/musculoskeletal/fracture.yaml) | Five sites. Self-reports 1634, 1637 and 1648 qualify by default. Reports 1632, 1633, 1635 and 1647 provide history only. |
| `MACE` | [Study-specific MACE](phenotypes/curated/cardiovascular/mace.yaml) | The ICD-10 list includes G45 and I25. |
| `COPD` | [Chronic obstructive pulmonary disease](phenotypes/curated/respiratory/copd.yaml) | Hospital, self-report, death, algorithm and optional first reports. |
| `Lung_Cancer` | [Lung cancer](phenotypes/curated/cancer/lung_cancer.yaml) | Registry cases require behaviour 3. |
| `MACE_3P` | [Three-point cardiovascular endpoint](phenotypes/curated/cardiovascular/mace_3p.yaml) | Count cardiovascular death separately from nonfatal MI and stroke. |
| `aki` | [Pomegranate acute kidney injury](phenotypes/pomegranate/genitourinary/aki.yaml) | Inpatient and death records use five ICD-10 codes. |
| `viral` | [Pomegranate viral diseases](phenotypes/pomegranate/infections/viral.yaml) | Three codes carry a historical flag only in the inpatient source. |
| `lbbb` | [Left bundle branch block](phenotypes/pomegranate/cardiovascular/lbbb.yaml) | The GP list also includes hemiblock. XE0V3 is a CTV3 entry. |
| `af` | [Atrial fibrillation](phenotypes/pomegranate/cardiovascular/af.yaml) | Of 40 GP entries, 24 identify history and 16 carry the upstream label `any`. |
| `av_block_1` | [First-degree atrioventricular block](phenotypes/pomegranate/cardiovascular/av_block_1.yaml) | The four-character token `3294` maps to the Read key `3294.`. |
| `alc_problems` | [Alcohol problems](phenotypes/pomegranate/psychiatric/alc_problems.yaml) | Both `ZV113` terms remain available for review. Their timing flags conflict. |

## Browse the data

- [Phenotypes](catalog/phenotypes.csv) describes each definition. [Mappings](catalog/mappings.csv) gives its source key and UKBAnalytica catalog ID.
- [Aliases](catalog/aliases.csv) maps 30 former IDs from both sources to 27 shared concepts. Join to [mappings](catalog/mappings.csv) on `phenotype_id` to find all definitions for a concept.
- [Relationships](catalog/relationships.csv) records 95 links between concepts or definitions. Each side cites the definition and reference used for the comparison. See [relationship types](schema/field_dictionary.md#relationships).
- [Codes](catalog/codes.csv) records the matching rule, data source and paired fields. Import identifiers and codes as text.
- [Candidates](catalog/candidates.csv) contains 103 local candidate rows and 125 rows under review. Neither group is in the default export.
- [References](catalog/references.csv) links each definition to evidence and its exact location. [Field metadata](evidence/ukb_fields.csv) links to UKB Showcase.
- The [field dictionary](schema/field_dictionary.md) documents v1.0 through v1.4 and the limits of the [R adapter](scripts/ukbanalytica.R).
- [GP mappings](evidence/gp_codes.csv) retain the individual Read v2 and CTV3 terms used to expand GP branches into queries.

Edit the definition YAML, [relationships](relationships.yaml) and
[evidence](evidence/README.md) files as appropriate. Regenerate the CSV
tables to keep them in sync. Clinical validity requires separate evidence.

## Build and check

Run from the repository root with R and the packages `yaml`, `jsonlite`
and `jsonvalidate`. No participant data are needed to build or check the catalog.

```sh
Rscript --vanilla scripts/build_catalog.R
Rscript --vanilla scripts/validate_catalog.R
Rscript --vanilla scripts/build_catalog.R --default
Rscript --vanilla scripts/validate_catalog.R --default
```

The first two commands build and verify nine audit tables in `catalog/`.
The last two build and verify eight tables in `work/default_catalog/`,
which Git ignores. This view excludes candidates, evidence-only rows,
source-only records and unused references. It retains history and screening
rules for their stated purposes.
When querying the CSV files, check `role` and the source-specific rules
before counting events. Rebuild both views after changes.

## Use a definition in R

This example requires `pkgload` and a local UKBAnalytica checkout with
its dependencies installed.

```r
source("scripts/phenotypes.R")
source("scripts/ukbanalytica.R")
pkgload::load_all("../UKBAnalytica", attach = FALSE, compile = FALSE,
                  export_all = FALSE, helpers = FALSE, quiet = TRUE)
specs <- read_phenotypes()
af <- find_phenotypes(specs, "af")
stopifnot(identical(af, find_phenotypes(specs, "atrial_fibrillation")))
names(af)  # curated_atrial_fibrillation and pomegranate_af

copd <- find_phenotypes(specs, "copd_excl_bronchitis_nos")
names(copd)  # curated_copd, pomegranate_copd, pomegranate_copd_excl_bronchitis_nos
narrow <- as_ukba_pomegranate(copd["pomegranate_copd_excl_bronchitis_nos"])

curated <- Filter(function(x) x$provenance$source == "curated", specs)
definitions <- as_ukba(curated)
definitions$Chronic_Pain
definitions$Li_S2_67  # D65, disseminated intravascular coagulation

plan <- as_ukba_analysis_plan(curated)
plan$self_report_history  # fracture evidence without an assigned event date
plan$restricted_evidence  # all 23 entries with limited uses

pom <- as_ukba_pomegranate(specs[c("pomegranate_aki", "pomegranate_siadh")])
pom$aki
```

For reproducibility, `as_ukba(curated, mode = "ukbanalytica")` restores
the original renal composite and case rules for these reviewed entries.
This explicit compatibility mode can count held codes as cases. The
separate ICD-9 screening rule for 5730 applies in both modes.

Looking up an old ID retrieves the whole concept. Select the exact
`definition_id` before extraction. Relationships never add cases or
combine sources. The `amd` alias resolves to `macular_degeneration`.
The curated definition uses macular degeneration as a proxy for AMD
without an age or imaging requirement.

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

All 313 [Pomegranate definitions](phenotypes/pomegranate/) use inpatient
ICD-10 and death registration, with optional self-report. Each file
links to the [paper](https://doi.org/10.1038/s41598-025-05838-9) and a
specific upstream YAML revision. The R adapter uses ICD-10 prefix matching
and summary fields 41270 and 41280. The default urolithiasis definition
corrects N23.X to N23. Use `mode = "ukbanalytica"` to reproduce the
package's wide-table patterns and registry behaviour filter. The [mapping notes](schema/field_dictionary.md#pomegranate)
describe differences from the upstream algorithm.

The adapter warns when a wide-table definition has an upstream sex
restriction or code-specific history flag that UKBAnalytica does not enforce.
Check `upstream_sex` and `upstream_is_adult` in [mappings](catalog/mappings.csv)
and `upstream_event_type` in [codes](catalog/codes.csv). The adult flag
controls inclusion in the original catalogue and sets no age cutoff.

Select by `definition_id`. Shared upstream UUIDs occur in four groups
covering diabetes, inflammatory bowel disease, dementia and COPD.
The [Type II definition](phenotypes/pomegranate/endocrine/diabetes_t2.yaml)
preserves the upstream O24.0 rule for audit and compatibility. The default
keeps inpatient history separate in `plan$diagnosis_history`. See the
[source and timing notes](schema/field_dictionary.md#pomegranate).

## Procedures and self-report

Of the 33 v1.3 definitions, 31 use hospital procedures and seven include
self-reported operations. Five use both. For example,
[AAA](phenotypes/pomegranate/cardiovascular/aaa.yaml) includes aortic aneurysm
repair reported at assessment. [Urolithiasis](phenotypes/pomegranate/genitourinary/urolithiasis.yaml)
uses OPCS-4 with hospital and death codes for renal colic.

```r
selected <- specs[c("pomegranate_aaa", "pomegranate_urolithiasis")]
plan <- as_ukba_analysis_plan(selected)
plan$disease_definitions$urolithiasis$icd10_pattern
plan$operation_query
legacy <- as_ukba_pomegranate(selected, original_codes = TRUE)
```

With authorised data in `dt`, include `"OPCS4"` in the `sources` passed to
`UKBAnalytica::extract_cases_by_source(dt, plan$disease_definitions, ...)`.
Use `extract_self_report_operations(dt, plan$operation_query)` separately for
paired fields 20004 and 20010. These procedure records remain separate from
the package's disease outcomes. Check their indication and timing before
using them in a study.

## Cancer registration, self-report and questionnaires

Of the 73 v1.4 definitions, 50 use the cancer registry and 25 include
questionnaires. Lung cancer and mesothelioma use both. The registry branch
matches ICD-10 prefixes in field 40006 and takes the date from field 40005.
The default Pomegranate mode leaves tumour behaviour unrestricted.
Compatibility mode requires field 40012 to equal 3, including for benign
and in situ definitions. Curated definitions retain their own filters.

```r
selected <- specs[c("pomegranate_pri_breast", "pomegranate_pri_lung",
                    "pomegranate_pri_mesothelioma")]
plan <- as_ukba_analysis_plan(selected)
legacy <- as_ukba_analysis_plan(selected, mode = "ukbanalytica")
plan$disease_definitions$pri_breast$cancer_behaviour    # NULL
legacy$disease_definitions$pri_breast$cancer_behaviour  # 3L
plan$cancer_query
plan$questionnaire_query
plan$questionnaire_exclusions
```

Include `"CancerRegistry"` in the sources passed to
`UKBAnalytica::extract_cases_by_source()` when registry data are available.
For the 31 definitions with self-reported cancers, use
`extract_self_report_cancers(dt, plan$cancer_query)` separately. This pairs
fields 20001 and 20006 by instance and array index. Missing years yield a
history flag and a missing date. A code can support several definitions.
The default query retains 58 of 60 rows. The lung definition omits
larynx or throat cancer (1006). The melanoma definition omits unspecified
skin cancer (1003). Compatibility mode retains both original assignments.

The questionnaire tables record 69 field and response combinations across
41 fields. The plan separates 65 eligible entries, one history entry
(`questionnaire_history`) and three entries pending review. These tables
describe matches and timing. They do not add questionnaire or self-reported
cancer events to the package's wide-table results. See the
[v1.4 rules](schema/field_dictionary.md#registry-and-questionnaire-rules-in-v14)
before using any of these sources to date onset.

## Primary care queries

The v1.1 through v1.4 definitions include a separate GP clinical branch. Continue from the
R example above to inspect the two queries without accessing RAP.

```r
gp_specs <- Filter(has_gp, specs)
plan <- as_ukba_analysis_plan(gp_specs)
plan$disease_definitions
plan$gp_mappings
plan$gp_exclusions
preview <- lapply(plan$gp_queries, UKBAnalytica::run_gp_workflow,
                  dry_run = TRUE, collect = "records")
preview$any$clinical_sql
preview$prevalent$clinical_sql
preview$any$registration_sql
```

The 287 GP definitions retain 12,824 source rows. In [codes.csv](catalog/codes.csv),
filter on `data_source == "gp_clinical"` and `role == "review_only"` to inspect
82 rows without a verified dictionary key, three candidate terms and
18 rows with timing conflicts. Eight share a conflicting five-character
key and 12 have a conflicting cross-system match. Two meet both criteria.
The adapter lists all 103 in `plan$gp_exclusions`. The counts below exclude
these rows and deduplicate by definition, system, key and event type.

| Upstream label | Definitions | Source rows | Rows eligible for queries | Read v2 | CTV3 |
|---|---:|---:|---:|---:|---:|
| `any` | 287 | 12,222 | 12,130 | 8,814 | 10,384 |
| `prevalent` | 110 | 602 | 591 | 369 | 565 |

All 110 definitions with GP history codes also have entries labelled `any`.
Keep the query names with their results. History codes support previous
disease and cannot establish a date of onset. An `any` label alone does
not establish an incident case. See [atrial fibrillation](phenotypes/pomegranate/cardiovascular/af.yaml)
for an example that includes resolved disease.

For a smaller selection with only `any` entries, see
[portal hypertension](phenotypes/pomegranate/digestive/portal_htn.yaml),
[nasal turbinate hypertrophy](phenotypes/pomegranate/respiratory/hyper_nasal_turbs.yaml),
[left bundle branch block](phenotypes/pomegranate/cardiovascular/lbbb.yaml),
[sick sinus syndrome](phenotypes/pomegranate/cardiovascular/sick_sinus.yaml)
and [essential tremor](phenotypes/pomegranate/neurological/essential_tremor.yaml).
Their ten GP keys generate nine Read v2 and ten CTV3 mappings.

To request a single query, use `as_ukba_gp_query(gp_specs, event_type = "prevalent")`
or select `event_type = "any"` explicitly.
The plan keeps GP and wide-table results separate. Calling `as_ukba()` or
`as_ukba_pomegranate()` alone returns the wide-table definitions and warns
when GP evidence is omitted. To assess GP outcomes supply authorised clinical
events and registration intervals to UKBAnalytica and define the observation
window for the study. See [GP rules](schema/field_dictionary.md#gp-clinical-events).

## Contributing

To propose a phenotype or correct a definition, [open an issue](https://github.com/Hinna0818/phenoUKB/issues/new)
with the condition, proposed change and supporting evidence. See the
[contribution guide](CONTRIBUTING.md) for details.

Only share phenotype definitions and public references. Never submit
participant records, identifiers or restricted UK Biobank files.
