source("scripts/phenotypes.R")
source("scripts/catalog.R")
tables <- catalog_tables(read_phenotypes())
for (key in names(tables)) {
  path <- file.path("catalog", paste0(key, ".csv"))
  actual <- read.csv(path, colClasses = "character", na.strings = NULL, fileEncoding = "UTF-8")
  expected <- tables[[key]]
  check(identical(names(actual), names(expected)) && nrow(actual) == nrow(expected),
        "Unexpected dimensions or columns in ", path)
  for (nm in names(expected)) {
    values_expected <- as.character(expected[[nm]])
    values_expected[is.na(values_expected)] <- ""
    check(identical(values_expected, actual[[nm]]), "Outdated catalog column ", key, ".", nm)
  }
}
message("YAML, evidence and generated tables agree.")
