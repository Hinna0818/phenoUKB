# Pomegranate 的目录记录单个编码，旧包转换后按前缀检索，即使单码也有括号。
as_ukba_pomegranate <- function(specs) {
  check(length(specs) > 0L && all(values(lapply(specs, "[[", "provenance"), "source") == "pomegranate"),
        "Select Pomegranate definitions only")
  as_ukba(specs)
}

# 从 YAML 构造独立 R 对象，不读取旧库的预设表型。
as_ukba <- function(specs) {
  restricted <- vapply(specs, function(x) {
    p <- x$provenance$pomegranate
    !is.null(p) && (p$sex != "all" || any(vapply(x$definitions, function(b)
      any(values(b$codes, "upstream_event_type") != "any"), logical(1))))
  }, logical(1))
  if (any(restricted)) {
    warning("UKBAnalytica does not apply upstream sex or per-code event restrictions for: ",
            paste(values(lapply(specs[restricted], "[[", "metadata"), "source_id"), collapse = ", "),
            call. = FALSE)
  }
  convert <- function(x) {
    b <- x$definitions
    m <- x$metadata
    pom <- x$provenance$source == "pomegranate"
    check(is.null(m$age_min) && is.null(m$age_max) && or_else(m$sex, "all") == "all",
          m$definition_id, " requires a separate population filter")
    check(all(vapply(b, function(z) or_else(z$event_type, "any") == "any", logical(1))),
          m$definition_id, " requires a source-specific time filter")
    pick <- function(source, system = NULL) {
      Filter(function(z) z$data_source == source && (is.null(system) || z$code_system == system), b)
    }
    pattern <- function(rows) {
      if (!length(rows)) return(NULL)
      check(length(rows) == 1L, "Cannot combine multiple patterns in one slot")
      row <- rows[[1]]
      codes <- values(row$codes, "code")
      if (row$match_rule == "regex") return(codes)
      check(row$code_system != "ICD10" || all(nchar(codes) <= 4L),
            "Current UKBAnalytica ICD-10 parser cannot preserve a fifth character")
      body <- if (!pom && length(codes) == 1L) codes else paste0("(", paste(codes, collapse = "|"), ")")
      paste0("^", body, if (row$match_rule == "exact") "$" else "")
    }
    sr <- pick("self_report")
    sr_codes <- if (length(sr)) as.numeric(values(sr[[1]]$codes, "code"))
    # 原包用整数区间构建 Fracture。保留 R 存储类型，编码仍全部来自 YAML。
    if (length(sr) && (pom || m$source_id == "Fracture")) sr_codes <- as.integer(sr_codes)
    fo <- pick("first_occurrence")
    alg <- pick("algorithm")
    ca <- pick("cancer_registry")
    death <- pick("death_registry")
    # UKBAnalytica 对可选首报默认用日期字段加一，首报专用定义显式存储来源。
    first_only <- !is.null(x$rules$required_sources)
    field <- function(rows, key) if (length(rows)) vapply(rows, "[[", 0L, key, USE.NAMES = FALSE)
    def <- UKBAnalytica::create_disease_definition(
      name = m$name,
      icd10_pattern = pattern(pick("hospital", "ICD10")),
      icd9_pattern = pattern(pick("hospital", "ICD9")),
      opcs4_pattern = pattern(pick("hospital", "OPCS4")),
      sr_codes = sr_codes,
      death_icd10 = pattern(death),
      first_occurrence_fields = field(fo, "field_id"),
      first_occurrence_source_fields = if (first_only) field(fo, "source_field_id"),
      algo_date_field = field(alg, "field_id"),
      algo_source_field = field(alg, "source_field_id"),
      cancer_icd10_pattern = pattern(ca),
      cancer_behaviour = if (length(ca)) ca[[1]]$behaviour$value
    )
    if (!length(death) && !is.null(def$icd10_pattern)) {
      def["death_icd10"] <- list(NULL)
      def$exclude_death <- TRUE
    }
    if (first_only) def$first_occurrence_only <- TRUE
    if (!is.null(x$rules$event_rule)) def$event_rule <- x$rules$event_rule
    def
  }
  keys <- values(lapply(specs, "[[", "metadata"), "source_id")
  check(!anyDuplicated(keys), "Select one source per UKBAnalytica key")
  setNames(lapply(specs, convert), keys)
}
