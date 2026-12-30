source("R/phenoUKB.R")

pheno_info()
pheno_search("diabetes", source = "curated")
pheno_search(category = "respiratory")[, c("preferred_name", "definition_id")]
pheno_search(code = "J44", system = "ICD-10")$definition_id

pheno_get("COPD")
x <- pheno_get("curated_copd")
x$definitions[, c("definition_id", "definition_version", "description")]
x$codes[, c("data_source", "code_system", "code", "field_id", "match_rule", "role", "event_type")]
pheno_codes("curated_copd", "ICD-9", "hospital")$code
pheno_codes("pomegranate_copd", "Read2")[1:5, c("code_raw", "code", "event_type")]

j44 <- subset(x$codes, data_source == "hospital" & code == "J44")
links <- merge(j44, x$rule_references, by = c("definition_id", "branch_id", "code_index"))
evidence <- merge(links, x$references, by = c("definition_id", "reference_id"))
subset(evidence, link_role == "code_definition", select = c(code, citation, pmid, doi, url))

pheno_get("MACE-3P")$event_rules
pheno_version()
pheno_versions()
