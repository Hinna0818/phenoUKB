# Phenotype definitions

Use this directory for phenotype definitions and their code lists. Describe
the intended population, relevant UK Biobank fields, coding systems and
exclusions. State whether codes match exactly or include subcodes.

Where timing matters, distinguish prevalent disease from incident events
and specify how to handle missing or conflicting dates. Link each definition
to its [supporting evidence](../evidence/).

## Start from a working definition

For a single hospital endpoint, see [chronic pain](curated/symptoms/chronic_pain.yaml).
For multiple branches, see [COPD](curated/respiratory/copd.yaml). Use the
[field dictionary](../schema/field_dictionary.md) to select the supported
rules. Preserve reference locations for each branch.

For a Pomegranate example, see [viral diseases](pomegranate/infections/viral.yaml).
Keep the original event type on every code and check both diagnosis positions.

Add a YAML file under `curated/<group>/` or `pomegranate/<group>/`, then run the build and validation
commands in the [project guide](../README.md). The catalog is generated
from the YAML, so changes made only to a CSV export will be lost.
