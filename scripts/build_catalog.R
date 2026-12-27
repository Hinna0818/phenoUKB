source("scripts/phenotypes.R")
source("scripts/catalog.R")
tables <- catalog_tables(read_phenotypes())
if (!dir.exists("catalog")) dir.create("catalog")
for (key in names(tables)) {
  path <- file.path("catalog", paste0(key, ".csv"))
  write.csv(tables[[key]], path, row.names = FALSE, na = "", fileEncoding = "UTF-8")
  message(path, " (", nrow(tables[[key]]), " rows)")
}
