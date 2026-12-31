source("R/phenoUKB.R")

#' Test installation with a locally built release
#'
#' @return NULL after all offline update assertions pass.
#' @noRd
test_updates <- function() {
  version <- trimws(readLines("VERSION"))
  release <- file.path("dist", version)
  old <- options(phenoUKB.db = NULL)
  on.exit(options(old), add = TRUE)
  cache <- tempfile(".check-", tmpdir = "dist")
  stopifnot(dir.create(cache))
  on.exit(unlink(cache, recursive = TRUE), add = TRUE)
  manifest <- .pheno_manifest(version, release)$info
  snapshot <- file.path(release, manifest$rds$filename)
  stopifnot(file.size(snapshot) == manifest$rds$size_bytes,
            identical(digest::digest(file = snapshot, algo = "sha256"), manifest$rds$sha256))
  tables <- readRDS(snapshot)
  stopifnot(identical(vapply(tables, nrow, integer(1)), unlist(manifest$counts)),
            identical(tables$database_metadata$value[tables$database_metadata$key == "database_version"],
                      version))
  status <- pheno_check_update(from = release)
  stopifnot(identical(pheno_version(), version), identical(status$current, version),
            identical(status$available, version), !status$update_available,
            identical(tail(pheno_versions()$version, 1L), version))
  path <- pheno_update(from = release, cache = cache)
  stopifnot(is.null(getOption("phenoUKB.db")), identical(pheno_version(path), version),
            identical(pheno_info(), pheno_info(path)),
            identical(pheno_get("COPD"), pheno_get("COPD", db = path)))
  before <- file.info(path)$mtime
  reused <- pheno_update(version, from = release, cache = cache, activate = TRUE)
  stopifnot(identical(reused, path), identical(before, file.info(path)$mtime),
            identical(getOption("phenoUKB.db"), path), identical(pheno_version(), version))
  rejected <- function(expr) inherits(try(force(expr), silent = TRUE), "try-error")
  other <- paste0(as.integer(strsplit(version, ".", fixed = TRUE)[[1]][1L]) + 1L, ".0.0")
  stopifnot(rejected(pheno_update(other, from = release, cache = cache)),
            rejected(pheno_update("../bad", from = release, cache = cache)),
            rejected(pheno_update(from = "public", cache = cache)),
            rejected(.pheno_verify_asset(file.path(release, "manifest.json"),
                                         .pheno_manifest(version, release)$info)),
            identical(getOption("phenoUKB.db"), path),
            identical(list.files(cache, all.files = TRUE, no.. = TRUE), version))
  cat("Offline release checks passed for", version, "\n")
}
test_updates()
