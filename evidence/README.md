# Supporting evidence

Record the public sources behind each phenotype definition. Cite UK Biobank
field or coding pages and relevant publications by DOI or PMID. Identify
the exact section, table or supplement containing the codes.

If sources disagree, document the difference and explain the choice made
in the [phenotype definition](../phenotypes/). Link to source materials
rather than uploading copies.

## Register a source

1. Enter each publication once in [publications.csv](publications.csv).
   Use `pmid_` followed by its PubMed ID for the reference key. If no PMID
   has been verified, leave it blank. Use `doi_` followed by the lowercase
   DOI with each run of non-alphanumeric characters replaced by an underscore.
   Preserve a cited preprint's own DOI. Record the DOI and canonical URL.
   Register coding pages, software, supplements and UKB resources
   in [source_manifest.csv](source_manifest.csv).
2. Add the UKB fields in [ukb_fields.csv](ukb_fields.csv), including date,
   source and behaviour fields. Add matching terms to [code_labels.csv](code_labels.csv)
   using the pair of code system and code as the key.
3. In each YAML file, give the location and role of each cited reference.
   Cite the resource IDs on the branches or rules they support. Indicate
   where the package adapts the published criteria. For UKB algorithm-only
   phenotypes cite the relevant UKB resource, pages and field pair. Code
   dictionaries document individual terms. Each definition also needs a
   direct reference with the `code_definition` role.

The `ukba` entry identifies the upstream project. The comparison runs against
the local checkout supplied by the caller, which can include unpublished
changes. The package version alone does not identify a checkout.

For Pomegranate, cite Torralbo et al. (PMID 40634319) and the specific
algorithm file under its pinned Git revision. Each branch also cites
the corresponding UKB coding dictionary and the `ukba_pomegranate`
adaptation. The dictionary provides code labels. The algorithm file
determines inclusion, source and historical flags. Preserve the original
case of the algorithm filename in all links. Where the algorithm uses a
different label from the UKB dictionary, record it as `upstream_code_label`
on the relevant code. Both source labels are verified during comparison.
