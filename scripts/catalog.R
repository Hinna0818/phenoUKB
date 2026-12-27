# 目录是可再生成的查询表。组合终点的完整规则保留在 YAML。
catalog_tables <- function(specs, root = ".") {
  evidence <- read_evidence(root)
  flatten <- function(x) paste(unlist(x, use.names = FALSE), collapse = "|")
  bind <- function(x, fn) {
    result <- do.call(rbind, unname(lapply(x, fn)))
    rownames(result) <- NULL
    result
  }
  phenotypes <- bind(specs, function(x) {
    m <- x$metadata
    p <- x$provenance
    data.frame(phenotype_id = m$phenotype_id, definition_id = m$definition_id,
               disease_name = m$name, disease_group = m$group, phenotype_type = m$phenotype_type,
               description = m$description, source = p$source, definition_version = p$definition_version,
               schema_version = p$schema_version, logic = x$rules$logic, date_rule = x$rules$date_rule,
               event_rule = or_else(x$rules$event_rule, NA_character_),
               required_sources = flatten(x$rules$required_sources),
               rule_reference_ids = flatten(x$rules$reference_ids),
               review_status = p$review_status, clinical_validation = p$clinical_validation)
  })
  mappings <- bind(specs, function(x) {
    m <- x$metadata
    p <- x$provenance
    upstream <- p$pomegranate
    data.frame(phenotype_id = m$phenotype_id, definition_id = m$definition_id,
               source = p$source, source_id = m$source_id,
               ukba_definition_id = tolower(m$source_id),
               source_version = or_else(p$source_version, NA_character_),
               source_url = or_else(p$source_url, NA_character_),
               upstream_variable = or_else(upstream$variable_name, NA_character_),
               upstream_uuid = or_else(upstream$uuid, NA_character_),
               upstream_schema = or_else(upstream$schema_version, NA_character_),
               upstream_sex = or_else(upstream$sex, NA_character_),
               upstream_is_adult = or_else(upstream$is_adult, NA))
  })
  references <- bind(specs, function(x) bind(x$references, function(r) {
    src <- evidence$refs[match(r$reference_id, evidence$refs$reference_id), ]
    data.frame(definition_id = x$metadata$definition_id, reference_id = r$reference_id,
               reference_type = src$reference_type, title = src$title, pmid = src$pmid, doi = src$doi,
               url = src$url, version = src$version, location = r$location,
               evidence_role = r$evidence_role, notes = or_else(r$notes, NA_character_))
  }))
  codes <- bind(specs, function(x) bind(x$definitions, function(b) {
    field <- evidence$fields[match(b$field_id, evidence$fields$field_id), ]
    dict <- evidence$labels[evidence$labels$code_system == b$code_system, ]
    # 算法日期本身就是判定条件，无需虚构疾病编码。
    bind(or_else(b$codes, list(list(code = NA_character_))), function(v) {
      label <- dict$code_label[match(v$code, dict$code)]
      data.frame(definition_id = x$metadata$definition_id, branch_id = b$branch_id,
                 data_source = b$data_source, code_system = b$code_system,
                 field_id = b$field_id, field_description = field$field_description,
                 original_field_id = or_else(b$original_field_id, NA_integer_),
                 original_secondary_field_id = or_else(b$original_secondary_field_id, NA_integer_),
                 field_provenance = b$field_provenance,
                 date_field_id = b$date_field_id, date_type = b$date_type,
                 source_field_id = or_else(b$source_field_id, NA_integer_),
                 secondary_field_id = or_else(b$secondary_field_id, NA_integer_),
                 behaviour_field_id = or_else(b$behaviour$field_id, NA_integer_),
                 behaviour_value = or_else(b$behaviour$value, NA_integer_),
                 code_raw = or_else(v$code_raw, v$code), code = v$code,
                 code_label = or_else(v$code_label, label), match_rule = b$match_rule,
                 upstream_code_label = if (x$provenance$source == "pomegranate")
                   or_else(v$upstream_code_label, label) else NA_character_,
                 event_type = or_else(b$event_type, "any"), role = or_else(b$role, "include"),
                 upstream_event_type = or_else(v$upstream_event_type, NA_character_),
                 reference_ids = flatten(b$reference_ids))
    })
  }))
  list(phenotypes = phenotypes, codes = codes, references = references, mappings = mappings)
}
