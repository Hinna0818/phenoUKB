# 仓库只解析公开的定义和证据。数据分析由使用方的 UKBAnalytica 完成。
or_else <- function(x, fallback) if (is.null(x)) fallback else x
values <- function(x, name) vapply(x, function(item) item[[name]], "", USE.NAMES = FALSE)

check <- function(ok, ...) {
  if (!isTRUE(ok)) stop(..., call. = FALSE)
}

read_evidence <- function(root = ".") {
  read_table <- function(file) {
    read.csv(file.path(root, "evidence", file), colClasses = "character",
             na.strings = "", stringsAsFactors = FALSE)
  }
  pubs <- read_table("publications.csv")
  # 尚无 PMID 的论文和预印本按 DOI 定位，不能用另一版本的 PMID 补位。
  key <- ifelse(is.na(pubs$pmid), paste0("doi_", gsub("[^a-z0-9]+", "_", tolower(pubs$doi))),
                paste0("pmid_", pubs$pmid))
  check(all(pubs$reference_id == key) && !anyNA(pubs$title) &&
          all(is.na(pubs$pmid) | grepl("^[0-9]+$", pubs$pmid)) &&
          !anyNA(pubs$doi) && !anyDuplicated(tolower(pubs$doi)) &&
          all(grepl("^10[.][0-9]+/.+", pubs$doi)) &&
          all(pubs$url == paste0("https://doi.org/", pubs$doi)), "Invalid publication metadata")
  pubs$reference_type <- ifelse(startsWith(pubs$doi, "10.1101/"), "preprint", "publication")
  pubs$version <- NA_character_
  manifest <- read_table("source_manifest.csv")
  manifest$pmid <- manifest$doi <- NA_character_
  refs <- rbind(pubs, manifest)
  fields <- read_table("ukb_fields.csv")
  check(!anyDuplicated(refs$reference_id) && !anyNA(refs$reference_id) &&
          all(startsWith(refs$url, "https://")), "Non-unique or incomplete references")
  check(!anyDuplicated(fields$field_id) && !anyNA(fields$field_id) &&
          all(fields$url == paste0("https://biobank.ndph.ox.ac.uk/ukb/field.cgi?id=", fields$field_id)),
        "Invalid UKB field table")
  labels <- read_table("code_labels.csv")
  check(!anyDuplicated(labels[c("code_system", "code")]) && !anyNA(labels) &&
          all(paste0("ukb_coding_", labels$coding_id) %in% refs$reference_id),
        "Invalid or ambiguous dictionary codes")
  list(refs = refs, fields = fields, labels = labels)
}

validate_spec <- function(x, evidence) {
  m <- x$metadata
  id <- m$definition_id
  assert <- function(ok, ...) check(ok, id, " - ", ...)
  assert(startsWith(id, paste0(x$provenance$source, "_")), "incorrect namespace")
  assert(is.null(m$age_min) || is.null(m$age_max) || m$age_min <= m$age_max, "invalid age range")
  refs <- values(x$references, "reference_id")
  used <- unique(unlist(c(lapply(x$definitions, "[[", "reference_ids"), x$rules$reference_ids)))
  types <- evidence$refs$reference_type[match(refs, evidence$refs$reference_id)]
  roles <- values(x$references, "evidence_role")
  # 允许 UKB 官方定义或公开编码表作为直接依据，通用字典本身不足以定义结局。
  primary <- roles == "code_definition" & types %in% c("publication", "preprint", "ukb_resource", "codelist")
  assert(!anyDuplicated(refs) && setequal(refs, used) && !anyNA(types) && any(primary),
         "check reference IDs, locations and primary evidence")
  assert(!anyDuplicated(values(x$definitions, "branch_id")), "duplicate branch")
  d <- x$definitions
  r <- x$rules
  sources <- values(d, "data_source")
  pom <- x$provenance$source == "pomegranate"
  if (pom) {
    p <- x$provenance
    variable <- p$pomegranate$variable_name
    source <- evidence$refs[match(id, evidence$refs$reference_id), ]
    assert(identical(id, paste0("pomegranate_", m$source_id)) &&
             identical(m$source_id, tolower(variable)) &&
             identical(source$url, p$source_url) && identical(source$version, p$source_version) &&
             endsWith(p$source_url, paste0("/", p$source_version, "/algorithms/", variable, ".yaml")) &&
             all(c(id, "pmid_40634319") %in% refs[primary]), "Pomegranate source mismatch")
    assert(all(c("hospital", "death_registry") %in% sources) &&
             all(sources %in% c("hospital", "death_registry", "self_report")) &&
             !anyDuplicated(sources), "unsupported Pomegranate sources")
  }
  mace <- identical(r$event_rule, "mace_3p")
  assert(identical(all(sources == "first_occurrence"), !is.null(r$required_sources)),
         "First Occurrence-only definitions must require this source")
  if (!mace) assert(all(names(r) %in% c("logic", "date_rule", "required_sources")), "unsupported rule")
  if (mace) {
    assert(m$phenotype_type == "composite" &&
             setequal(sources, c("hospital", "death_registry", "algorithm")) &&
             setequal(unlist(lapply(d, "[[", "field_id")), c(41270, 41271, 40001, 42000, 42006)),
           "invalid MACE branches")
  }
  slots <- character()
  for (b in d) {
    label <- b$branch_id
    s <- b$data_source
    f <- b$field_id
    # 原始字段和逐码时间标签用于追溯，不覆盖 UKBAnalytica 的可执行分支。
    upstream_types <- vapply(b$codes, function(v) !is.null(v$upstream_event_type), logical(1))
    assert(all(upstream_types == pom) &&
             (pom || all(vapply(b$codes, function(v) is.null(v$upstream_code_label), logical(1)))) &&
             identical(!is.null(b$original_secondary_field_id), pom && s == "hospital"),
           label, " invalid upstream fields or event types")
    if (pom) {
      hospital <- s == "hospital"
      assert(if (hospital) identical(b$original_field_id, 41202L) && f == 41270L
             else is.null(b$original_field_id), label, " original diagnosis positions")
      assert(b$match_rule == (if (s == "self_report") "exact" else "prefix") &&
               all(vapply(b$codes, function(v) !is.null(v$code_raw), logical(1))),
             label, " invalid Pomegranate code mapping")
      coding <- if (s == "self_report") "ukb_coding_6" else "ukb_coding_19"
      assert(all(c(id, "pmid_40634319", coding, "ukba_pomegranate") %in% b$reference_ids),
             label, " incomplete Pomegranate evidence")
    }
    ids <- c(f, b$date_field_id, b$source_field_id, b$secondary_field_id, b$behaviour$field_id)
    assert(all(ids %in% evidence$fields$field_id), label, " has unknown UKB fields")
    field <- evidence$fields[match(f, evidence$fields$field_id), ]
    reported <- s %in% c("first_occurrence", "algorithm")
    assert(identical(reported, !is.null(b$source_field_id)) &&
             identical(reported, b$match_rule == "field"), label, " needs a valid report pair")
    assert(identical(s == "cancer_registry", !is.null(b$behaviour)), label, " behaviour filter")
    assert(identical(s == "death_registry" && !mace, !is.null(b$secondary_field_id)),
           label, " death position cannot be represented")
    assert(b$date_type == if (s == "self_report") "year" else "date", label, " date type")
    map <- switch(s,
      hospital = switch(b$code_system,
        ICD10 = list("ICD10", 41270, 41280), ICD9 = list("ICD9", 41271, 41281),
        OPCS4 = list("OPCS4", 41272, 41282)),
      self_report = list("UKB_Coding6", 20002, 20008),
      death_registry = list("ICD10", 40001, 40000),
      cancer_registry = list("ICD10", 40006, 40005),
      first_occurrence = list("ICD10", f, f),
      algorithm = list("UKB_Algorithm", f, f))
    assert(!is.null(map) && b$code_system == map[[1]] && f == map[[2]] && b$date_field_id == map[[3]],
           label, " incorrect code system or field pair")
    assert(!f %in% slots, label, " duplicate field")
    slots <- c(slots, f)
    codes <- values(b$codes, "code")
    assert(!anyDuplicated(codes), label, " duplicate code")
    if (length(codes) && b$match_rule != "regex") {
      dictionary <- evidence$labels[evidence$labels$code_system == b$code_system, ]
      expected <- dictionary$code_label[match(codes, dictionary$code)]
      assert(!anyNA(expected), label, " unrecognised dictionary code")
      for (i in seq_along(codes)) {
        desc <- b$codes[[i]]$code_label
        assert(is.null(desc) || tolower(desc) == tolower(expected[i]), label, " label mismatch")
      }
    }
    if (reported) {
      src <- evidence$fields[match(b$source_field_id, evidence$fields$field_id), ]
      assert(b$source_field_id == f + 1L &&
               src$coding_id == (if (s == "algorithm") "300" else "2171") &&
               field$coding_id == (if (s == "algorithm") "272" else "819"),
             label, " invalid date or source field")
      if (s == "first_occurrence") {
        assert(length(codes) == 1L && startsWith(field$field_description, paste("Date", codes, "")),
               label, " does not match the ICD-10 category")
      }
    } else if (b$match_rule == "regex") {
      assert(mace && s == "death_registry" && identical(codes, "^I[0-9]{2}"), label, " unapproved regex")
    } else {
      assert(!(mace && s == "death_registry"), "MACE requires a primary cardiovascular death pattern")
      pattern <- switch(b$code_system, ICD10 = "^[A-Z][0-9]{2,4}$",
                        ICD9 = "^[VE]?[0-9]{3,5}$", OPCS4 = "^[A-Z][0-9]{3}$",
                        UKB_Coding6 = "^[0-9]+$")
      assert(all(grepl(pattern, codes)), label, " invalid code")
      if (s == "self_report") assert(b$match_rule == "exact", label, " must match exactly")
    }
    for (v in b$codes) {
      if (!is.null(v$code_raw)) {
        assert(gsub(".", "", v$code_raw, fixed = TRUE) == v$code, label, " raw code mismatch")
      }
    }
  }
  invisible(x)
}

read_phenotypes <- function(root = ".") {
  paths <- sort(list.files(file.path(root, "phenotypes"), pattern = "[.]ya?ml$",
                           recursive = TRUE, full.names = TRUE), method = "radix")
  check(length(paths) > 0L, "No definitions found")
  evidence <- read_evidence(root)
  schema <- jsonvalidate::json_validator(file.path(root, "schema", "phenotype.schema.json"), engine = "ajv")
  specs <- lapply(paths, function(path) {
    # 单元素序列也必须保持为数组，避免字段 ID 和编码在反序列化时混淆。
    x <- yaml::read_yaml(path, eval.expr = FALSE, handlers = list(seq = as.list))
    valid <- schema(jsonlite::toJSON(x, auto_unbox = TRUE), verbose = TRUE)
    if (!isTRUE(valid)) stop(path, "\n", paste(capture.output(print(attr(valid, "errors"))), collapse = "\n"))
    validate_spec(x, evidence)
    x
  })
  meta <- lapply(specs, "[[", "metadata")
  names(specs) <- values(meta, "definition_id")
  source_keys <- paste(values(lapply(specs, "[[", "provenance"), "source"), values(meta, "source_id"))
  check(!anyDuplicated(names(specs)) && !anyDuplicated(source_keys), "Duplicate definition or source identifier")
  uuids <- unlist(lapply(specs, function(x) x$provenance$pomegranate$uuid))
  check(!anyDuplicated(uuids), "Duplicate Pomegranate UUID")
  specs
}
