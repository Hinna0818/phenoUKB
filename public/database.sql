-- Identifiers and codes are text. Empty optional fields are imported as NULL.
PRAGMA foreign_keys = ON;
PRAGMA user_version = 1;

CREATE TABLE database_metadata (
    key TEXT PRIMARY KEY, value TEXT NOT NULL
) WITHOUT ROWID;

CREATE TABLE categories (
    category_id TEXT PRIMARY KEY, category_name TEXT NOT NULL UNIQUE
) WITHOUT ROWID;

CREATE TABLE phenotypes (
    phenotype_id TEXT PRIMARY KEY,
    preferred_name TEXT NOT NULL UNIQUE COLLATE NOCASE,
    category_id TEXT NOT NULL REFERENCES categories,
    phenotype_type TEXT NOT NULL CHECK (phenotype_type IN ('disease','event','condition','symptom','composite'))
) WITHOUT ROWID;
CREATE INDEX phenotype_category ON phenotypes(category_id);

CREATE TABLE sources (
    source TEXT PRIMARY KEY, source_name TEXT NOT NULL
) WITHOUT ROWID;

CREATE TABLE definitions (
    definition_id TEXT PRIMARY KEY,
    phenotype_id TEXT NOT NULL REFERENCES phenotypes,
    definition_version TEXT NOT NULL,
    schema_version TEXT NOT NULL,
    source TEXT NOT NULL REFERENCES sources,
    source_id TEXT NOT NULL,
    source_name TEXT NOT NULL,
    source_group TEXT NOT NULL,
    source_type TEXT NOT NULL,
    abbreviation TEXT,
    description TEXT NOT NULL,
    source_version TEXT,
    ukba_definition_id TEXT,
    upstream_variable TEXT,
    upstream_uuid TEXT,
    upstream_schema TEXT,
    upstream_sex TEXT,
    upstream_is_adult TEXT,
    upstream_is_cancer TEXT,
    study_phase TEXT,
    logic TEXT NOT NULL,
    date_rule TEXT NOT NULL,
    required_sources TEXT,
    event_rule TEXT,
    data_sources TEXT NOT NULL,
    definition_reference TEXT NOT NULL,
    method_reference TEXT,
    event_reference TEXT,
    UNIQUE(source, source_id),
    UNIQUE(definition_id, phenotype_id)
) WITHOUT ROWID;
CREATE INDEX definition_concept ON definitions(phenotype_id);
CREATE INDEX definition_name ON definitions(source_name COLLATE NOCASE);

CREATE TABLE checks (
    definition_id TEXT PRIMARY KEY REFERENCES definitions,
    source_check TEXT NOT NULL CHECK (source_check = 'linked'),
    review_status TEXT NOT NULL,
    reference_coverage TEXT NOT NULL CHECK (reference_coverage = 'complete'),
    clinical_validation TEXT NOT NULL,
    flags TEXT
) WITHOUT ROWID;

CREATE TABLE aliases (
    alias TEXT PRIMARY KEY COLLATE NOCASE,
    phenotype_id TEXT NOT NULL REFERENCES phenotypes,
    definition_id TEXT NOT NULL,
    FOREIGN KEY (definition_id, phenotype_id) REFERENCES definitions(definition_id, phenotype_id)
) WITHOUT ROWID;

CREATE TABLE ontologies (
    definition_id TEXT NOT NULL REFERENCES definitions,
    vocabulary TEXT NOT NULL,
    identifier TEXT NOT NULL,
    PRIMARY KEY(definition_id, vocabulary, identifier)
) WITHOUT ROWID;

CREATE TABLE branches (
    definition_id TEXT NOT NULL REFERENCES definitions,
    branch_id TEXT NOT NULL,
    data_source TEXT NOT NULL,
    field_id TEXT NOT NULL,
    date_field_id TEXT,
    secondary_field_id TEXT,
    source_field_id TEXT,
    field_provenance TEXT NOT NULL,
    original_field_id TEXT,
    original_secondary_field_id TEXT,
    birth_year_field_id TEXT,
    candidate_date_field_id TEXT,
    date_type TEXT NOT NULL,
    "table" TEXT,
    date_column TEXT,
    registration_field_id TEXT,
    normalization TEXT,
    behaviour_field_id TEXT,
    behaviour_value TEXT,
    behaviour_policy TEXT,
    ukbanalytica_behaviour TEXT,
    match_rule TEXT NOT NULL CHECK (match_rule IN ('exact','prefix','field','regex')),
    PRIMARY KEY(definition_id, branch_id),
    CHECK (date_field_id IS NOT NULL OR date_column IS NOT NULL),
    CHECK (data_source NOT IN ('first_occurrence','algorithm') OR source_field_id IS NOT NULL),
    CHECK (data_source <> 'gp_clinical' OR
           ("table" IS NOT NULL AND date_column IS NOT NULL AND registration_field_id IS NOT NULL))
) WITHOUT ROWID;
CREATE INDEX branch_field ON branches(field_id, data_source);

-- A code can have multiple source positions or roles, so retain the original row key.
CREATE TABLE rules (
    definition_id TEXT NOT NULL,
    branch_id TEXT NOT NULL,
    code_index INTEGER NOT NULL CHECK (typeof(code_index) = 'integer' AND code_index > 0),
    code_system TEXT NOT NULL,
    code TEXT,
    code_raw TEXT,
    code_normalized TEXT,
    normalization_rule TEXT,
    mapping_status TEXT,
    role TEXT NOT NULL CHECK (role IN ('include','history_only','screening_only')),
    event_type TEXT CHECK (event_type IN ('any','prevalent')),
    upstream_event_type TEXT,
    upstream_secondary_event_type TEXT,
    evidence_status TEXT,
    evidence_use TEXT,
    definition_reference TEXT NOT NULL,
    PRIMARY KEY(definition_id, branch_id, code_index),
    FOREIGN KEY(definition_id, branch_id) REFERENCES branches,
    CHECK ((code IS NULL) = (code_system = 'UKB_Algorithm')),
    CHECK ((role = 'screening_only') = (event_type IS NULL)),
    CHECK (role <> 'history_only' OR event_type = 'prevalent')
) WITHOUT ROWID;
CREATE INDEX rule_lookup ON rules(code_system, code);

CREATE TABLE gp_mappings (
    definition_id TEXT NOT NULL,
    branch_id TEXT NOT NULL,
    code_index INTEGER NOT NULL,
    system TEXT NOT NULL CHECK (system IN ('Read2','CTV3')),
    PRIMARY KEY(definition_id, branch_id, code_index, system),
    FOREIGN KEY(definition_id, branch_id, code_index) REFERENCES rules
) WITHOUT ROWID;

-- Separate reference identifiers from their roles in each definition.
CREATE TABLE "references" (
    reference_id TEXT PRIMARY KEY,
    reference_type TEXT NOT NULL,
    citation TEXT NOT NULL,
    pmid TEXT, doi TEXT, url TEXT NOT NULL, version TEXT
) WITHOUT ROWID;
CREATE INDEX citation_pmid ON "references"(pmid);
CREATE INDEX citation_doi ON "references"(doi);

CREATE TABLE definition_references (
    definition_id TEXT NOT NULL REFERENCES definitions,
    reference_id TEXT NOT NULL REFERENCES "references",
    evidence_role TEXT NOT NULL,
    PRIMARY KEY(definition_id, reference_id)
) WITHOUT ROWID;

CREATE TABLE rule_references (
    definition_id TEXT NOT NULL, branch_id TEXT NOT NULL, code_index INTEGER NOT NULL,
    reference_id TEXT NOT NULL, link_role TEXT NOT NULL,
    PRIMARY KEY(definition_id, branch_id, code_index, reference_id),
    FOREIGN KEY(definition_id, branch_id, code_index) REFERENCES rules,
    FOREIGN KEY(definition_id, reference_id) REFERENCES definition_references
) WITHOUT ROWID;
CREATE INDEX cited_by ON rule_references(reference_id, definition_id);

-- Composite events require explicit parameters and references from the source definition.
CREATE TABLE event_rules (
    definition_id TEXT PRIMARY KEY REFERENCES definitions,
    parameters_json TEXT NOT NULL CHECK(json_valid(parameters_json))
) WITHOUT ROWID;

CREATE TABLE event_references (
    definition_id TEXT NOT NULL REFERENCES event_rules, reference_id TEXT NOT NULL,
    PRIMARY KEY(definition_id, reference_id),
    FOREIGN KEY(definition_id, reference_id) REFERENCES definition_references
) WITHOUT ROWID;

CREATE TABLE endpoint_windows (
    definition_id TEXT NOT NULL, reference_id TEXT NOT NULL,
    source_endpoint TEXT NOT NULL, phase TEXT NOT NULL, timing TEXT NOT NULL, role TEXT NOT NULL,
    control_exclude TEXT, control_lookup TEXT, control_expression TEXT,
    cohort_rules_applied TEXT NOT NULL,
    PRIMARY KEY(definition_id, source_endpoint, phase, role),
    FOREIGN KEY(definition_id, reference_id) REFERENCES definition_references
) WITHOUT ROWID;

CREATE TABLE relationships (
    subject_id TEXT NOT NULL, relationship TEXT NOT NULL, object_id TEXT NOT NULL,
    scope TEXT NOT NULL CHECK(scope IN ('concept','definition')), basis TEXT NOT NULL,
    subject_definition_id TEXT NOT NULL, object_definition_id TEXT NOT NULL,
    subject_reference_id TEXT NOT NULL, object_reference_id TEXT NOT NULL,
    PRIMARY KEY(subject_id, relationship, object_id, scope),
    FOREIGN KEY(subject_definition_id, subject_reference_id) REFERENCES definition_references,
    FOREIGN KEY(object_definition_id, object_reference_id) REFERENCES definition_references,
    CHECK(subject_id <> object_id),
    CHECK(scope <> 'definition' OR
          (subject_id = subject_definition_id AND object_id = object_definition_id))
) WITHOUT ROWID;

CREATE VIEW phenotype_catalog AS
SELECT p.phenotype_id, p.preferred_name, p.category_id, c.category_name, p.phenotype_type,
       d.definition_id, d.source, d.source_id, d.source_name, d.definition_version,
       d.data_sources, d.definition_reference, k.source_check, k.clinical_validation
FROM phenotypes p JOIN categories c USING(category_id)
JOIN definitions d USING(phenotype_id) JOIN checks k USING(definition_id);

CREATE VIEW rule_catalog AS
SELECT d.phenotype_id, r.*, b.data_source, b.field_id, b.secondary_field_id, b.source_field_id,
       b.date_field_id, b.date_type, b."table", b.date_column, b.registration_field_id,
       b.birth_year_field_id, b.candidate_date_field_id, b.behaviour_field_id, b.behaviour_policy,
       b.behaviour_value, b.ukbanalytica_behaviour, b.normalization, b.match_rule,
       b.field_provenance, b.original_field_id, b.original_secondary_field_id
FROM rules r JOIN branches b USING(definition_id, branch_id) JOIN definitions d USING(definition_id);

-- Keep all original rules and deduplicate GP keys only when matching within a system and time window.
CREATE VIEW gp_lookup AS
SELECT DISTINCT r.definition_id, m.system AS code_system, r.code, r.role, r.event_type,
       b.normalization, b.field_id, b.date_column, b.registration_field_id
FROM gp_mappings m JOIN rules r USING(definition_id, branch_id, code_index)
JOIN branches b USING(definition_id, branch_id)
WHERE b.data_source = 'gp_clinical';
