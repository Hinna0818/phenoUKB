import argparse
import csv
import hashlib
import json
import sqlite3
from contextlib import closing
from pathlib import Path

# Validate the public tables independently of the maintenance environment.
ROOT = Path(__file__).resolve().parents[1]
BASELINE = {
    "categories": 19, "phenotypes": 555, "definitions": 601, "aliases": 30,
    "relationships": 87, "branches": 1899, "rules": 19002, "references": 515,
    "rule_references": 109144, "definition_references": 5808, "gp_mappings": 23538,
    "endpoint_windows": 59, "ontologies": 1272,
}


def check(ok, message):
    if not ok:
        raise ValueError(message)


def load(folder, db):
    doc = json.loads((folder / "manifest.json").read_bytes())
    expected = set(doc["sha256"]) | {"manifest.json"}
    check({p.name for p in folder.iterdir()} == expected, "Unexpected or missing release files")
    for name, fingerprint in doc["sha256"].items():
        path = folder / name
        check(path.is_file() and not path.is_symlink(), f"Unexpected path: {name}")
        check(hashlib.sha256(path.read_bytes()).hexdigest() == fingerprint, f"Checksum failed: {name}")
    db.execute("PRAGMA temp_store = MEMORY")
    db.executescript((folder / "database.sql").read_text(encoding="utf-8"))
    check(db.execute("PRAGMA foreign_keys").fetchone()[0] == 1, "Foreign keys disabled")
    check(db.execute("PRAGMA user_version").fetchone()[0] == doc["database_schema_version"],
          "Unexpected schema version")
    names = [v[0] for v in db.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY rowid")]
    check(set(names) == doc["counts"].keys() and
          set(doc["sha256"]) == {n + ".csv" for n in names} | {"database.sql"}, "Unknown tables")
    for table in names:
        with (folder / (table + ".csv")).open(encoding="utf-8", newline="") as f:
            reader = csv.reader(f)
            fields = next(reader)
            check(fields == [c[1] for c in db.execute(f'PRAGMA table_info("{table}")')],
                  "Unexpected columns in " + table)
            marks = ",".join("?" for _ in fields)
            db.executemany(f'INSERT INTO "{table}" VALUES ({marks})',
                           ([s or None for s in row] for row in reader))
        check(db.execute(f'SELECT count(*) FROM "{table}"').fetchone()[0] == doc["counts"][table],
              f"Unexpected row count in {table}")
    check(db.execute("PRAGMA integrity_check").fetchall() == [("ok",)] and
          not db.execute("PRAGMA foreign_key_check").fetchall(), "Integrity check failed")
    return doc["counts"]


def verify(db, counts):
    def empty(sql, message):
        failure = db.execute(sql).fetchone()
        check(failure is None, f"{message}: {failure}")

    empty("SELECT phenotype_id FROM phenotypes EXCEPT SELECT phenotype_id FROM definitions",
          "Concept without definitions")
    empty("SELECT definition_id FROM definitions EXCEPT SELECT definition_id FROM phenotype_catalog",
          "Missing concept or check")
    empty("SELECT definition_id FROM definitions EXCEPT SELECT definition_id FROM rules WHERE role='include'",
          "Definition without case rule")
    empty("""SELECT definition_id,branch_id,code_index FROM rules EXCEPT
             SELECT definition_id,branch_id,code_index FROM rule_references
             WHERE link_role='code_definition'""", "Missing direct citation")
    empty("""SELECT r.definition_id, r.reference_id FROM rule_references r
             JOIN definition_references d USING(definition_id,reference_id)
             WHERE r.link_role<>d.evidence_role""", "Inconsistent citation role")
    empty("""SELECT reference_id FROM "references" WHERE instr(url,'#')>0 OR url NOT LIKE 'https://%'
             OR length(trim(citation))=0""", "Invalid short citation or internal locator")
    empty("""SELECT subject_id,object_id FROM relationships r
             JOIN definitions s ON s.definition_id=r.subject_definition_id
             JOIN definitions o ON o.definition_id=r.object_definition_id
             WHERE scope='concept' AND (s.phenotype_id<>r.subject_id OR o.phenotype_id<>r.object_id)""",
          "Relationship scope mismatch")
    empty("SELECT alias FROM aliases JOIN phenotypes ON aliases.alias=phenotypes.phenotype_id", "Ambiguous alias")
    empty("""SELECT definition_id, code_system, code FROM gp_lookup
             GROUP BY 1,2,3 HAVING count(DISTINCT event_type)>1""", "GP timing conflict")
    empty("""SELECT definition_id FROM rule_catalog WHERE data_source='gp_clinical'
             AND (normalization IS NULL OR mapping_status NOT IN ('normalized','dictionary_matched'))""",
          "Unverified GP mapping")
    empty("""SELECT definition_id FROM definitions WHERE event_rule IS NOT NULL
             EXCEPT SELECT definition_id FROM event_references""", "Uncited event rule")
    check(db.execute("SELECT count(*) FROM rule_catalog").fetchone()[0] == counts["rules"],
          "Rule join changed the row count")


def verify_baseline(db, counts):
    for table, n in BASELINE.items():
        check(counts[table] == n, "Baseline changed: " + table)
    for sql, n in [
        ("SELECT count(*) FROM gp_lookup", 20056),
        ("SELECT count(*) FROM rules WHERE role='history_only'", 13),
        ("SELECT count(*) FROM rules WHERE role='screening_only' AND code='5730'", 1),
        ("SELECT count(*) FROM rule_catalog WHERE code IS NULL AND data_source='algorithm'", 21),
        ("SELECT count(*) FROM definitions WHERE phenotype_id='copd'", 3),
        ("SELECT count(*) FROM definitions WHERE phenotype_id='mace'", 2),
        ("SELECT count(*) FROM rule_catalog WHERE data_source='cancer_registry' AND behaviour_policy='unrestricted' AND ukbanalytica_behaviour='3'", 166),
        ("SELECT count(*) FROM rule_catalog WHERE definition_id='curated_thyroid_disorders' AND data_source='death_registry'", 0),
        ("SELECT count(*) FROM rule_catalog WHERE definition_id='curated_chronic_liver_disease' AND code='B18' AND data_source='first_occurrence'", 0),
        ("SELECT count(*) FROM rule_catalog WHERE definition_id='curated_diabetes' AND data_source='death_registry' AND code LIKE 'O24%'", 0),
    ]:
        check(db.execute(sql).fetchone()[0] == n, "Baseline failed: " + sql)
    rule = json.loads(db.execute("SELECT parameters_json FROM event_rules WHERE definition_id='curated_mace_3p'").fetchone()[0])
    check(rule["exclude_death_within_days"] == 30 and rule["death_position"] == "primary" and
          rule["components"] == ["nonfatal_mi", "nonfatal_stroke", "cardiovascular_death"] and
          rule["algorithm_history_only"] == [0] and rule["algorithm_clinical_sources"] == [1, 11, 21],
          "MACE_3P event parameters changed")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Verify public phenoUKB tables in memory")
    parser.add_argument("--phase-one", action="store_true", help="Also check the 601-definition baseline")
    args = parser.parse_args()
    with closing(sqlite3.connect(":memory:")) as conn:
        totals = load(ROOT / "public", conn)
        verify(conn, totals)
        if args.phase_one:
            verify_baseline(conn, totals)
        print("Verified public SQLite import, references and scope:", totals["definitions"], "definitions,",
              totals["phenotypes"], "concepts,", totals["rules"], "rules.")
