# Contribute a definition

[Open an issue](https://github.com/Hinna0818/phenoUKB/issues/new) with the
disease name and the [catalog ID](docs/catalog.md) if available. Explain what
would change for someone applying the definition.

Include the public source (DOI, PMID, or code list URL), exact codes, code
system, UK Biobank fields and dates. Specify whether a code matches exactly
or by prefix and flag any screening, history or time restrictions. Different
validated approaches can coexist under one phenotype ID.

Keep participant data, identifiers and private materials out of issues and
pull requests. The tables in `public/` are generated from reviewed sources.
Propose clinical changes through an issue so that the source and definition
version can be checked together. For code and documentation changes, run
`make` locally and include the test result.
