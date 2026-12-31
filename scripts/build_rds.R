source("R/phenoUKB.R")

#' Read one public table in primary key order
#'
#' @param con Read-only connection to the verified SQLite database.
#' @param name Table name from the public input manifest.
#' @return A plain data frame with SQLite column names and typed missing values.
#' @noRd
read_public_table <- function(con, name) {
  table <- DBI::dbQuoteIdentifier(con, name)
  fields <- DBI::dbGetQuery(con, paste0("PRAGMA table_info(", table, ")"))
  keys <- fields[fields$pk > 0L, ]
  if (!nrow(keys)) stop("Missing primary key in ", name)
  order_by <- DBI::dbQuoteIdentifier(con, keys$name[order(keys$pk)])
  DBI::dbGetQuery(con, paste("SELECT * FROM", table, "ORDER BY", paste(order_by, collapse = ", ")))
}

#' Build or verify the public R snapshot
#'
#' @param mode Either --build for a new file or --check for an existing file.
#' @param database Path to the SQLite build.
#' @param output Path to the compressed R snapshot.
#' @return NULL after a successful build or comparison.
#' @noRd
public_snapshot <- function(mode, database, output) {
  counts <- jsonlite::read_json("public/manifest.json")$counts
  tables <- sort(names(counts), method = "radix")
  con <- .pheno_open(database)
  on.exit(DBI::dbDisconnect(con))
  actual <- DBI::dbGetQuery(con, "SELECT name FROM sqlite_master WHERE type='table'")$name
  if (length(tables) != 18L || !setequal(tables, actual)) stop("Unexpected public table set")

  if (mode == "--build") {
    if (file.exists(output)) stop("Snapshot already exists")
    data <- setNames(lapply(tables, function(name) read_public_table(con, name)), tables)
    saveRDS(data, output, compress = "xz", version = 3L)
    return(invisible(NULL))
  }
  if (mode != "--check") stop("Expected --build or --check")
  if (!identical(infoRDS(output)$version, 3L)) stop("Expected R serialization format 3")
  stream <- xzfile(output, "rb")
  on.exit(close(stream), add = TRUE)
  data <- readRDS(stream)
  if (length(readBin(stream, "raw", 1L))) stop("Trailing data in R snapshot")
  if (typeof(data) != "list" || !identical(attributes(data), list(names = tables))) {
    stop("Unexpected R snapshot structure")
  }
  for (name in tables) {
    expected <- read_public_table(con, name)
    if (nrow(expected) != counts[[name]] || !identical(data[[name]], expected)) {
      stop("R snapshot differs from SQLite in ", name)
    }
  }
  cat("Verified R snapshot against SQLite:", length(tables), "tables,",
      sum(unlist(counts)), "rows.\n")
}

options(warn = 2L)
args <- commandArgs(trailingOnly = TRUE)
if (length(args) != 3L) stop("Expected mode, database and output")
public_snapshot(args[[1L]], args[[2L]], args[[3L]])
