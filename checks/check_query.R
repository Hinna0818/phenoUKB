source("R/phenoUKB.R")

#' Read an independent public CSV for comparison
#'
#' @param name Public table name.
#' @return A data frame of character columns.
#' @noRd
read_public <- function(name) {
  read.csv(file.path("public", paste0(name, ".csv")), colClasses = "character",
           fileEncoding = "UTF-8", na.strings = "", check.names = FALSE)
}

#' Compare query fields with the public table
#'
#' @param actual Query result.
#' @param expected Original public rows.
#' @param key Columns defining the sort order.
#' @return NULL after all columns match.
#' @noRd
compare <- function(actual, expected, key) {
  arrange <- function(x) {
    ord <- do.call(order, c(lapply(x[key], as.character), list(method = "radix")))
    x[ord, , drop = FALSE]
  }
  stopifnot(nrow(actual) == nrow(expected), all(names(expected) %in% names(actual)))
  actual <- arrange(actual)
  expected <- arrange(expected)
  for (k in names(expected)) {
    if (!identical(as.character(actual[[k]]), expected[[k]])) stop("Different query column: ", k)
  }
}

info <- pheno_info()
defs <- read_public("definitions")
concepts <- read_public("phenotypes")
catalog <- pheno_search()
stopifnot(identical(info$database_version, readLines("VERSION", warn = FALSE)),
          info$phenotypes == nrow(concepts), info$definitions == nrow(defs),
          !anyDuplicated(catalog$definition_id), setequal(catalog$definition_id, defs$definition_id))
results <- lapply(concepts$phenotype_id, pheno_get)
#' Collect a table across all queried phenotypes
#'
#' @param key Component name in each query result.
#' @return The combined data frame.
#' @noRd
collect <- function(key) do.call(rbind, lapply(results, "[[", key))
stopifnot(all(vapply(results, function(x) length(unique(x$definitions$phenotype_id)) == 1L &&
                      identical(unique(x$codes$definition_id), x$definitions$definition_id), logical(1))))
compare(collect("phenotype"), concepts, "phenotype_id")
compare(collect("definitions"), defs, "definition_id")
compare(collect("definitions"), read_public("checks"), "definition_id")
compare(collect("aliases"), read_public("aliases"), "alias")
codes <- collect("codes")
key <- c("definition_id", "branch_id", "code_index")
stopifnot(!anyDuplicated(codes[key]), nrow(codes) == info$rules)
compare(codes, read_public("rules"), key)
branches <- read_public("branches")
compare(unique(codes[names(branches)]), branches, key[1:2])
refs <- collect("references")
compare(refs, read_public("definition_references"), c("definition_id", "reference_id"))
citations <- read_public("references")
compare(unique(refs[names(citations)]), citations, "reference_id")
compare(collect("rule_references"), read_public("rule_references"), c(key, "reference_id"))
compare(collect("gp_mappings"), read_public("gp_mappings"), c(key, "system"))
compare(collect("event_rules"), read_public("event_rules"), "definition_id")
compare(collect("event_references"), read_public("event_references"), c("definition_id", "reference_id"))
compare(collect("endpoint_windows"), read_public("endpoint_windows"),
        c("definition_id", "source_endpoint", "phase", "role"))
compare(collect("ontologies"), read_public("ontologies"), c("definition_id", "vocabulary", "identifier"))

# Exercise aliases, individual definitions, vocabulary filters and read-only connections.
aliases <- read_public("aliases")
for (i in seq_len(nrow(aliases))) {
  x <- pheno_get(aliases$alias[i])
  stopifnot(identical(x$phenotype$phenotype_id, aliases$phenotype_id[i]))
}
stopifnot(nrow(pheno_search("obstructive", category = "respiratory")) >= 1L,
          nrow(pheno_search("%")) == 0L, nrow(pheno_search("' OR 1=1 --")) == 0L,
          inherits(try(pheno_get("' OR 1=1 --"), silent = TRUE), "try-error"),
          inherits(try(pheno_get("curated_copd", source = "pomegranate"), silent = TRUE), "try-error"))
if (info$database_version == "1.0.0") {
  stopifnot(info$definitions == 601L, info$phenotypes == 555L, info$rules == 19002L,
            info$reference_count == 515L, info$rule_references == 109144L,
            nrow(pheno_get("COPD")$definitions) == 3L,
            nrow(pheno_get("Chronic obstructive pulmonary disease", "pomegranate")$definitions) == 2L,
            nrow(pheno_get("pomegranate_copd_excl_bronchitis_nos")$definitions) == 1L,
            identical(pheno_codes("COPD", "ICD-9", "hospital", "curated")$code, c("491","492","496")),
            identical(pheno_codes("curated_copd", "ICD10", "hospital")$code, paste0("J4", 0:4)),
            nrow(pheno_codes("curated_copd", "OPCS-4")) == 0L,
            nrow(pheno_search(source = "literature")) == 140L,
            all(codes$role[codes$code %in% "5730"] == "screening_only"),
            sum(is.na(codes$code)) == 21L)
  stopifnot(identical(pheno_get("MACE-3P")$definitions$definition_id, "curated_mace_3p"),
            identical(unique(pheno_codes("MACE_3P", source = "curated")$definition_id), "curated_mace_3p"),
            nrow(pheno_codes("MACE-3P")) == 14L, nrow(pheno_get("MACE")$definitions) == 2L,
            nrow(pheno_get("copd_excl_bronchitis_nos")$definitions) == 3L,
            identical(pheno_get("MÉNIÈRE'S DISEASE")$phenotype$phenotype_id, "menieres_disease"),
            identical(pheno_get("SJÖGREN'S DISEASE")$phenotype$phenotype_id, "sjogren"),
            inherits(try(pheno_get("Age-related macular degeneration", source = "pomegranate"),
                         silent = TRUE), "try-error"))
  stopifnot(identical(pheno_search(code = "J44", system = "ICD-10")$definition_id,
                      pheno_get("copd")$definitions$definition_id),
            "pomegranate_copd" %in% pheno_search(code = "H312011", system = "Read2")$definition_id,
            nrow(pheno_search(code = "J44", system = "ICD9")) == 0L,
            nrow(pheno_search(code = "j44", system = "ICD10")) == 0L)
  for (sys in c("Read2","CTV3")) {
    z <- pheno_get("pomegranate_copd")
    g <- subset(z$gp_mappings, system == sys)
    compare(pheno_codes("pomegranate_copd", sys)[key], transform(g[key],
            code_index = as.character(code_index)), key)
  }
}
con <- .pheno_open(NULL)
stopifnot(DBI::dbGetQuery(con, "PRAGMA query_only")[[1L]] == 1L)
DBI::dbDisconnect(con)
cat("R query round trip passed for", info$phenotypes, "concepts,", nrow(defs), "definitions,",
    nrow(codes), "rules and", info$rule_references, "citation links.\n")
