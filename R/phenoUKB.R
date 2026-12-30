# Read-only SQLite queries. Source this file from the repository root.
.pheno_root <- local({
  files <- unlist(lapply(sys.frames(), function(f) f$ofile), use.names = FALSE)
  if (length(files)) dirname(dirname(normalizePath(tail(files, 1L)))) else getwd()
})

#' Validate a single text argument
#'
#' @param x Value to check.
#' @param label Argument name used in errors.
#' @return A trimmed string.
#' @noRd
.pheno_text <- function(x, label) {
  if (!is.character(x) || length(x) != 1L || is.na(x) || !nzchar(trimws(x))) {
    stop(label, " must be a single non-empty string.", call. = FALSE)
  }
  trimws(x)
}

#' Open a database for reading
#'
#' @param db Optional SQLite path. Defaults to the configured database or the local build.
#' @return A validated connection. The caller must disconnect it.
#' @noRd
.pheno_open <- function(db) {
  if (is.null(db)) db <- getOption("phenoUKB.db")
  if (is.null(db)) {
    version <- trimws(readLines(file.path(.pheno_root, "VERSION"), warn = FALSE))
    db <- file.path(.pheno_root, "dist", version, "phenoUKB.sqlite")
  }
  path <- normalizePath(.pheno_text(db, "db"), mustWork = TRUE)
  con <- DBI::dbConnect(RSQLite::SQLite(), path, flags = RSQLite::SQLITE_RO)
  on.exit(DBI::dbDisconnect(con))
  DBI::dbExecute(con, "PRAGMA query_only=ON")
  DBI::dbExecute(con, "PRAGMA temp_store=MEMORY")
  if (DBI::dbGetQuery(con, "PRAGMA user_version")[[1L]] != 1L ||
      !DBI::dbExistsTable(con, "database_metadata")) {
    stop("Expected a phenoUKB database with schema 1.", call. = FALSE)
  }
  meta <- DBI::dbGetQuery(con, "SELECT key, value FROM database_metadata")
  if (!all(c("schema_version", "database_version") %in% meta$key) ||
      meta$value[meta$key == "schema_version"] != "1") stop("Invalid phenoUKB metadata.")
  on.exit(NULL)
  con
}

#' Inspect database metadata and coverage
#'
#' @param db Optional SQLite path. Defaults to the configured database or the local build.
#' @return A named list of version identifiers and table counts.
#' @examples
#' pheno_info()
pheno_info <- function(db = NULL) {
  con <- .pheno_open(db)
  on.exit(DBI::dbDisconnect(con))
  meta <- DBI::dbGetQuery(con, "SELECT key, value FROM database_metadata")
  counts <- DBI::dbGetQuery(con, 'SELECT
    (SELECT count(*) FROM categories) categories,
    (SELECT count(*) FROM phenotypes) phenotypes,
    (SELECT count(*) FROM definitions) definitions,
    (SELECT count(*) FROM rules) rules,
    (SELECT count(*) FROM "references") reference_count,
    (SELECT count(*) FROM rule_references) rule_references')
  c(setNames(as.list(meta$value), meta$key), as.list(counts))
}

#' Resolve a source family
#'
#' @param source Source family, such as curated, pomegranate or literature.
#' @return The database source key.
#' @noRd
.pheno_source <- function(source) {
  x <- tolower(.pheno_text(source, "source"))
  switch(x, curated = "ukbanalytica_curated", literature = "ukb_direct_icd", x)
}

#' Search the phenotype catalog
#'
#' Text searches ignore case. Code searches preserve case and do not expand prefixes.
#'
#' @param query Optional text to find in names, identifiers and aliases.
#' @param category Optional category name or ID.
#' @param source Optional source family, such as curated, pomegranate or literature.
#' @param code Optional exact stored code, raw value or normalised key.
#' @param system Optional coding system, such as ICD-10 or Read2.
#' @param db Optional SQLite path. Defaults to the configured database or the local build.
#' @return A data frame with one row per matching definition.
#' @examples
#' pheno_search("diabetes")
pheno_search <- function(query = NULL, category = NULL, source = NULL,
                         code = NULL, system = NULL, db = NULL) {
  con <- .pheno_open(db)
  on.exit(DBI::dbDisconnect(con))
  res <- DBI::dbGetQuery(con, "SELECT p.phenotype_id, p.preferred_name, p.category_id,
    p.category_name, p.definition_id, p.source, p.source_id, p.source_name,
    d.abbreviation, p.definition_version, p.data_sources
    FROM phenotype_catalog p JOIN definitions d USING(definition_id)
    ORDER BY p.preferred_name, p.definition_id")
  if (!is.null(query)) {
    term <- tolower(.pheno_text(query, "query"))
    has <- function(x) grepl(term, tolower(x), fixed = TRUE)
    aliases <- DBI::dbGetQuery(con, "SELECT alias, phenotype_id FROM aliases")
    hit <- Reduce('|', lapply(res[c("phenotype_id", "preferred_name", "definition_id",
                                    "source_id", "source_name", "abbreviation")], has))
    res <- res[hit | res$phenotype_id %in% aliases$phenotype_id[has(aliases$alias)], ]
  }
  if (!is.null(category)) {
    term <- tolower(.pheno_text(category, "category"))
    res <- res[res$category_id == term | tolower(res$category_name) == term, ]
  }
  if (!is.null(source)) res <- res[res$source == .pheno_source(source), ]
  if (!is.null(code) || !is.null(system)) {
    # Match stored values without inferring descendants or eligibility.
    sql <- "SELECT DISTINCT definition_id, code_system FROM rules"
    if (is.null(code)) {
      matches <- DBI::dbGetQuery(con, sql)
    } else {
      matches <- DBI::dbGetQuery(con, paste(sql,
        "WHERE code = ?1 OR code_raw = ?1 OR code_normalized = ?1"),
        params = list(.pheno_text(code, "code")))
    }
    if (!is.null(system)) matches <- matches[.pheno_system(matches$code_system, system), ]
    res <- res[res$definition_id %in% matches$definition_id, ]
  }
  rownames(res) <- NULL
  res
}

#' Resolve an exact query to a single phenotype
#'
#' @param con Open read-only phenoUKB connection.
#' @param query Exact phenotype name, alias, definition ID or source identifier.
#' @param source Optional source family, such as curated, pomegranate or literature.
#' @return A data frame of matching definitions and release checks.
#' @noRd
.pheno_select <- function(con, query, source) {
  key <- .pheno_text(query, "query")
  exact <- DBI::dbGetQuery(con, "SELECT phenotype_id, definition_id FROM definitions
    WHERE definition_id = ? COLLATE NOCASE", params = list(key))
  if (!nrow(exact)) {
    exact <- DBI::dbGetQuery(con, "SELECT phenotype_id FROM phenotypes
      WHERE phenotype_id = ?1 COLLATE NOCASE OR preferred_name = ?1
      UNION SELECT phenotype_id FROM aliases WHERE alias = ?1", params = list(key))
  }
  # SQLite NOCASE covers ASCII only. Compare accented names in R as well.
  if (!nrow(exact)) {
    labels <- DBI::dbGetQuery(con, "SELECT phenotype_id, preferred_name FROM phenotypes")
    exact <- labels[tolower(labels$preferred_name) == tolower(key), "phenotype_id", drop = FALSE]
  }
  if (!nrow(exact)) {
    # Keep source-specific matches scoped to the requested definition.
    candidates <- DBI::dbGetQuery(con, "SELECT phenotype_id, definition_id, source_id,
      source_name, abbreviation FROM definitions")
    matches <- function(x) tolower(x) %in% tolower(key)
    keep <- matches(candidates$source_id) | matches(candidates$source_name) |
      matches(candidates$abbreviation)
    exact <- candidates[keep, c("phenotype_id", "definition_id")]
  }
  concept <- unique(exact$phenotype_id)
  if (length(concept) != 1L) {
    stop(if (!nrow(exact)) "No exact match. " else "Ambiguous match. ",
         "Use pheno_search() and choose a phenotype_id or definition_id.", call. = FALSE)
  }
  defs <- DBI::dbGetQuery(con, "SELECT d.*, k.source_check, k.review_status, k.reference_coverage,
    k.clinical_validation, k.flags FROM definitions d JOIN checks k USING(definition_id)
    WHERE d.phenotype_id = ? ORDER BY d.definition_id", params = list(concept))
  if (!is.null(exact$definition_id)) defs <- defs[defs$definition_id %in% exact$definition_id, ]
  if (!is.null(source)) defs <- defs[defs$source == .pheno_source(source), ]
  if (!nrow(defs)) stop("No matching definition for this source.", call. = FALSE)
  defs
}

#' Read related records without multiplying code rows
#'
#' @param con Open read-only phenoUKB connection.
#' @param ids Character vector of definition IDs.
#' @param select Internal SQL SELECT clause.
#' @param order Internal SQL ordering expression.
#' @return A data frame ordered by definition and source keys.
#' @noRd
.pheno_rows <- function(con, ids, select, order) {
  marks <- paste(rep("?", length(ids)), collapse = ",")
  sql <- paste0(select, " WHERE definition_id IN (", marks, ") ORDER BY definition_id,", order)
  DBI::dbGetQuery(con, sql, params = as.list(ids))
}

#' Read code rules in source order
#'
#' @param con Open read-only phenoUKB connection.
#' @param ids Character vector of definition IDs.
#' @return A data frame of original rules and field metadata.
#' @noRd
.pheno_rules <- function(con, ids) {
  rows <- .pheno_rows(con, ids, "SELECT * FROM rule_catalog", "branch_id, code_index")
  first <- c("definition_id", "data_source", "code_system", "code", "match_rule",
             "field_id", "date_field_id", "role", "event_type", "branch_id", "code_index")
  rows[c(first, setdiff(names(rows), first))]
}

#' Retrieve a phenotype with its definitions and sources
#'
#' A phenotype may have several definitions. Use a definition ID to select just one.
#'
#' @param query Exact phenotype name, alias, definition ID or source identifier.
#' @param source Optional source family, such as curated, pomegranate or literature.
#' @param db Optional SQLite path. Defaults to the configured database or the local build.
#' @return A pheno_result list with definitions, codes, references, GP mappings and event criteria.
#' @examples
#' pheno_get("curated_copd")
pheno_get <- function(query, source = NULL, db = NULL) {
  con <- .pheno_open(db)
  on.exit(DBI::dbDisconnect(con))
  defs <- .pheno_select(con, query, source)
  concept <- unique(defs$phenotype_id)
  ids <- defs$definition_id
  get_rows <- function(sql, order) .pheno_rows(con, ids, sql, order)
  result <- list(
    database_version = DBI::dbGetQuery(con,
      "SELECT value FROM database_metadata WHERE key='database_version'")$value,
    phenotype = DBI::dbGetQuery(con, "SELECT p.*, c.category_name FROM phenotypes p
      JOIN categories c USING(category_id) WHERE phenotype_id = ?", params = list(concept)),
    aliases = DBI::dbGetQuery(con, "SELECT * FROM aliases WHERE phenotype_id = ? ORDER BY alias",
                              params = list(concept)),
    definitions = defs,
    codes = .pheno_rules(con, ids),
    references = get_rows('SELECT d.*, r.reference_type, r.citation, r.pmid, r.doi, r.url, r.version
      FROM definition_references d JOIN "references" r USING(reference_id)', "reference_id"),
    rule_references = get_rows("SELECT * FROM rule_references", "branch_id, code_index, reference_id"),
    gp_mappings = get_rows("SELECT * FROM gp_mappings", "branch_id, code_index, system"),
    event_rules = get_rows("SELECT * FROM event_rules", "parameters_json"),
    event_references = get_rows("SELECT * FROM event_references", "reference_id"),
    endpoint_windows = get_rows("SELECT * FROM endpoint_windows", "source_endpoint, phase, role"),
    ontologies = get_rows("SELECT * FROM ontologies", "vocabulary, identifier")
  )
  class(result) <- "pheno_result"
  result
}

#' Match a complete vocabulary in a compound system label
#'
#' @param labels Character vector of system labels.
#' @param system One coding system.
#' @return A logical vector aligned with labels.
#' @noRd
.pheno_system <- function(labels, system) {
  norm <- function(x) gsub("[-_ ]", "", toupper(x))
  term <- norm(.pheno_text(system, "system"))
  grepl(paste0("|", term, "|"), paste0("|", norm(labels), "|"), fixed = TRUE)
}

#' List the original rules for a phenotype
#'
#' Filter by definition, source and role before using codes for case ascertainment.
#'
#' @param query Exact phenotype name, alias, definition ID or source identifier.
#' @param system Optional coding system, such as ICD-10 or Read2.
#' @param data_source Optional data stream, such as hospital or self_report.
#' @param source Optional source family, such as curated, pomegranate or literature.
#' @param db Optional SQLite path. Defaults to the configured database or the local build.
#' @return A data frame of code and field rules, with their roles and timing.
#' @examples
#' pheno_codes("curated_copd", system = "ICD-10", data_source = "hospital")
pheno_codes <- function(query, system = NULL, data_source = NULL, source = NULL, db = NULL) {
  con <- .pheno_open(db)
  on.exit(DBI::dbDisconnect(con))
  ids <- .pheno_select(con, query, source)$definition_id
  rows <- .pheno_rules(con, ids)
  if (!is.null(system)) rows <- rows[.pheno_system(rows$code_system, system), ]
  if (!is.null(data_source)) {
    rows <- rows[rows$data_source == tolower(.pheno_text(data_source, "data_source")), ]
  }
  rownames(rows) <- NULL
  rows
}

#' Print a phenotype summary
#'
#' Long code lists are abbreviated in the printed output.
#'
#' @param x A pheno_result returned by pheno_get().
#' @param ... Additional arguments, currently unused.
#' @return The input object, invisibly.
#' @examples
#' print(pheno_get("COPD"))
print.pheno_result <- function(x, ...) {
  cat(x$phenotype$preferred_name, " [", x$phenotype$phenotype_id, "]  ",
      x$phenotype$category_name, "  |  phenoUKB ", x$database_version, "\n", sep = "")
  for (i in seq_len(nrow(x$definitions))) {
    d <- x$definitions[i, ]
    cat("\n", d$definition_id, " (v", d$definition_version, ")\n", d$description, "\n", sep = "")
    r <- x$codes[x$codes$definition_id == d$definition_id, ]
    group <- trimws(paste(r$data_source, r$code_system, r$match_rule, r$role,
                          ifelse(is.na(r$event_type), "", r$event_type)))
    for (g in unique(group)) {
      part <- r[group == g, ]
      label <- part$code
      if (part$data_source[1L] == "gp_clinical") {
        label <- ifelse(is.na(part$code_raw) | part$code_raw == label, label,
                        paste0(label, " (", part$code_raw, ")"))
      } else if (part$data_source[1L] %in% c("algorithm", "first_occurrence", "questionnaire")) {
        label <- ifelse(is.na(label), paste0("p", part$field_id),
                        paste0(label, " [p", part$field_id, "]"))
      }
      if (length(label) > 12L) label <- c(head(label, 10L), paste0("... (", length(label), " rules)"))
      cat("  ", g, "  ", paste(label, collapse = ", "), "\n", sep = "")
    }
    cat("  ", d$definition_reference, "\n", sep = "")
  }
  invisible(x)
}

#' Read the active database version
#'
#' @param db Optional SQLite path. Defaults to the configured database or the local build.
#' @return The database version as a string.
#' @examples
#' pheno_version()
pheno_version <- function(db = NULL) pheno_info(db)$database_version

#' List releases recorded in the checkout
#'
#' Reads the bundled version history offline.
#'
#' @return A data frame of versions, schema numbers and public input digests.
#' @examples
#' pheno_versions()
pheno_versions <- function() {
  utils::read.csv(file.path(.pheno_root, "metadata", "versions.csv"),
                  colClasses = "character", fileEncoding = "UTF-8")
}

#' Validate a numeric release identifier
#'
#' @param version Version string with major, minor and patch components.
#' @return The validated version string.
#' @noRd
.pheno_release_version <- function(version) {
  v <- .pheno_text(version, "version")
  if (!grepl("^(0|[1-9][0-9]*)([.](0|[1-9][0-9]*)){2}$", v)) {
    stop("Expected a release version such as 1.0.0.", call. = FALSE)
  }
  v
}

#' Locate one release asset
#'
#' @param name File name of the release asset.
#' @param version Release version as a string, or NULL for the latest release.
#' @param from Optional local release folder. Defaults to GitHub Releases.
#' @return A local file path or an HTTPS URL.
#' @noRd
.pheno_asset <- function(name, version, from) {
  if (!is.null(from)) {
    folder <- normalizePath(.pheno_text(from, "from"), mustWork = TRUE)
    return(normalizePath(file.path(folder, name), mustWork = TRUE))
  }
  base <- "https://github.com/Hinna0818/phenoUKB/releases/"
  path <- if (is.null(version)) "latest/download/" else paste0("download/v", version, "/")
  paste0(base, path, name)
}

#' Validate a release manifest
#'
#' @param version Release version as a string, or NULL for the latest release.
#' @param from Optional local release folder. Defaults to GitHub Releases.
#' @return A list containing parsed metadata and the original manifest bytes.
#' @noRd
.pheno_manifest <- function(version, from) {
  if (!is.null(version)) version <- .pheno_release_version(version)
  location <- .pheno_asset("manifest.json", version, from)
  stream <- if (is.null(from)) url(location, open = "rb", method = "libcurl") else file(location, "rb")
  on.exit(close(stream))
  raw <- readBin(stream, "raw", n = 1024L * 1024L)
  m <- jsonlite::parse_json(rawToChar(raw), simplifyVector = FALSE)
  v <- .pheno_release_version(m$database_version)
  sha <- function(x) is.character(x) && length(x) == 1L && grepl("^[0-9a-f]{64}$", x)
  tables <- c("aliases", "branches", "categories", "checks", "database_metadata",
              "definition_references", "definitions", "endpoint_windows", "event_references",
              "event_rules", "gp_mappings", "ontologies", "phenotypes", "references",
              "relationships", "rule_references", "rules", "sources")
  if ((!is.null(version) && v != version) || !identical(v, m$database_version) ||
      !identical(m$filename, "phenoUKB.sqlite") || !identical(m$database_schema_version, 1L) ||
      !sha(m$sha256) || !sha(m$public_sha256) ||
      !identical(sort(names(m$counts)), sort(tables)) ||
      !all(vapply(m$counts, function(n) is.integer(n) && length(n) == 1L && n >= 0L, logical(1)))) {
    stop("Invalid release manifest, version or schema.", call. = FALSE)
  }
  # SQLite file hashes may vary by platform. Verify the public inputs for known releases.
  history <- pheno_versions()
  known <- history$public_sha256[history$version == v]
  if (length(known) && !identical(known, m$public_sha256)) {
    stop("Release conflicts with the local version history.", call. = FALSE)
  }
  list(info = m, bytes = raw)
}

#' Check whether a newer database is available
#'
#' Reads the release manifest without installing a database.
#'
#' @param db Optional SQLite path. Defaults to the configured database or the local build.
#' @param from Optional local release folder. Defaults to GitHub Releases.
#' @return One row with the current version, available version and update flag.
#' @examples
#' pheno_check_update(from = file.path("dist", pheno_version()))
pheno_check_update <- function(db = NULL, from = NULL) {
  current <- pheno_version(db)
  m <- .pheno_manifest(NULL, from)$info
  data.frame(current = current, available = m$database_version,
             update_available = utils::compareVersion(m$database_version, current) > 0L,
             stringsAsFactors = FALSE)
}

#' Verify the downloaded SQLite file
#'
#' @param path SQLite file to inspect.
#' @param m Parsed release manifest.
#' @return TRUE invisibly after the integrity checks pass.
#' @noRd
.pheno_verify_asset <- function(path, m) {
  actual <- digest::digest(path, file = TRUE, algo = "sha256", serialize = FALSE)
  if (!identical(actual, m$sha256)) stop("Database SHA-256 mismatch.", call. = FALSE)
  con <- .pheno_open(path)
  on.exit(DBI::dbDisconnect(con))
  v <- DBI::dbGetQuery(con, "SELECT value FROM database_metadata WHERE key='database_version'")$value
  if (!identical(v, m$database_version) ||
      !identical(DBI::dbGetQuery(con, "PRAGMA integrity_check")[[1L]], "ok") ||
      nrow(DBI::dbGetQuery(con, "PRAGMA foreign_key_check")) != 0L ||
      !setequal(DBI::dbListTables(con), c(names(m$counts), "phenotype_catalog", "rule_catalog", "gp_lookup"))) {
    stop("Unexpected database release or integrity failure.", call. = FALSE)
  }
  for (name in names(m$counts)) {
    sql <- paste("SELECT count(*) FROM", DBI::dbQuoteIdentifier(con, name))
    if (DBI::dbGetQuery(con, sql)[[1L]] != m$counts[[name]]) stop("Incorrect count in ", name)
  }
  invisible(TRUE)
}

#' Install a verified database in a versioned cache
#'
#' An existing cached release is reused only if it matches the manifest.
#'
#' @param version Release version as a string, or NULL for the latest release.
#' @param from Optional local release folder. Defaults to GitHub Releases.
#' @param cache Parent directory for versioned database folders.
#' @param activate Whether to use this database for subsequent queries in the session.
#' @return The path to the verified SQLite database.
#' @examples
#' pheno_update(from = file.path("dist", pheno_version()), cache = tempdir())
pheno_update <- function(version = NULL, from = NULL,
                         cache = tools::R_user_dir("phenoUKB", "cache"), activate = FALSE) {
  if (!is.logical(activate) || length(activate) != 1L || is.na(activate)) stop("Invalid activate flag.")
  manifest <- .pheno_manifest(version, from)
  m <- manifest$info
  cache <- .pheno_text(cache, "cache")
  if (!dir.exists(cache) && !dir.create(cache, recursive = TRUE)) stop("Cannot create database cache.")
  dest <- file.path(normalizePath(cache, mustWork = TRUE), m$database_version)
  path <- file.path(dest, m$filename)
  if (dir.exists(dest)) {
    saved <- .pheno_manifest(m$database_version, dest)$info
    if (!identical(saved$public_sha256, m$public_sha256) ||
        !identical(saved$sha256, m$sha256)) stop("Conflicting cached version. Use a separate cache.")
    .pheno_verify_asset(path, m)
  } else {
    # Stage within the cache to install by a same-filesystem rename.
    stage <- tempfile(".install-", tmpdir = dirname(dest))
    if (!dir.create(stage)) stop("Cannot create staging directory.")
    on.exit(if (dir.exists(stage)) unlink(stage, recursive = TRUE), add = TRUE)
    tmp <- file.path(stage, m$filename)
    src <- .pheno_asset(m$filename, m$database_version, from)
    if (is.null(from)) {
      if (utils::download.file(src, tmp, method = "libcurl", mode = "wb", quiet = TRUE) != 0L) {
        stop("Release download failed.")
      }
    } else if (!file.copy(src, tmp)) stop("Could not copy the release database.")
    .pheno_verify_asset(tmp, m)
    writeBin(manifest$bytes, file.path(stage, "manifest.json"))
    if (file.exists(dest) || !file.rename(stage, dest)) stop("Could not install version into cache.")
  }
  if (activate) options(phenoUKB.db = path)
  path
}
