import argparse
import csv
import hashlib
import json
import sqlite3
import sys
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "checks"))
from check_public import check, load, verify, verify_baseline

PUBLIC = ROOT / "public"
DIST = ROOT / "dist"
FILENAME = "phenoUKB.sqlite"


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def approved():
    # Each approved version identifies one set of public inputs.
    version = (ROOT / "VERSION").read_text(encoding="ascii").strip()
    with (ROOT / "metadata/versions.csv").open(encoding="utf-8", newline="") as f:
        releases = list(csv.DictReader(f))
    versions = [tuple(map(int, row["version"].split("."))) for row in releases]
    check(versions and versions == sorted(set(versions)) and
          all(len(v) == 3 and min(v) >= 0 for v in versions), "Invalid version history")
    lock = releases[-1]
    check(lock["version"] == version == ".".join(map(str, versions[-1])), "VERSION differs from version history")
    manifest = PUBLIC / "manifest.json"
    check(sha(manifest) == lock["public_sha256"], "Public input differs from metadata/versions.csv")
    doc = json.loads(manifest.read_bytes())
    check(doc["database_version"] == version and
          doc["database_schema_version"] == int(lock["schema_version"]), "Incompatible public version")
    return dict(database_version=version, database_schema_version=doc["database_schema_version"],
                public_sha256=lock["public_sha256"], counts=doc["counts"])


def validate(db, info):
    check(db.execute("PRAGMA user_version").fetchone()[0] == info["database_schema_version"],
          "Unexpected SQLite schema")
    metadata = dict(db.execute("SELECT key, value FROM database_metadata"))
    check(metadata["database_version"] == info["database_version"] and
          metadata["schema_version"] == str(info["database_schema_version"]), "Database version mismatch")
    verify(db, info["counts"])
    if info["database_version"] == "1.0.0":
        verify_baseline(db, info["counts"])


def compare(db, table, columns=None):
    # Compare stored values byte for byte, including case and source row indices.
    if columns is None:
        fields = db.execute(f'PRAGMA main.table_info("{table}")')
        columns = ", ".join(f'"{row[1]}" COLLATE BINARY' for row in fields)
    left = f'SELECT {columns} FROM main."{table}"'
    right = f'SELECT {columns} FROM saved."{table}"'
    for a, b in ((left, right), (right, left)):
        check(db.execute(f"{a} EXCEPT {b} LIMIT 1").fetchone() is None, "Difference in " + table)


def verify_disk(folder, info):
    path = folder / FILENAME
    check(folder.resolve() == folder and
          {p.name for p in folder.iterdir()} == {FILENAME, "manifest.json"} and
          all(p.is_file() and not p.is_symlink() for p in folder.iterdir()), "Unexpected distribution files")
    manifest = json.loads((folder / "manifest.json").read_bytes())
    check(manifest == dict(info, filename=FILENAME, sha256=sha(path)), "Distribution manifest mismatch")
    uri = path.as_uri() + "?mode=ro"
    with closing(sqlite3.connect(uri, uri=True)) as saved:
        saved.execute("PRAGMA temp_store=MEMORY")
        check(saved.execute("PRAGMA integrity_check").fetchall() == [("ok",)] and
              not saved.execute("PRAGMA foreign_key_check").fetchall(), "Saved database failed integrity checks")
        validate(saved, info)
    with closing(sqlite3.connect(":memory:", uri=True)) as ref:
        check(load(PUBLIC, ref) == info["counts"], "Public counts changed")
        ref.commit()
        ref.execute("ATTACH DATABASE ? AS saved", (uri,))
        compare(ref, "sqlite_master", "type, name, tbl_name, sql")
        for name in info["counts"]:
            compare(ref, name)


def build(check_only):
    info = approved()
    version = info["database_version"]
    dest = DIST / version
    check(dest.resolve() == dest, "Unexpected destination")
    if check_only or dest.exists():
        check(dest.is_dir(), f"Missing {dest}. Run make database.")
        verify_disk(dest, info)
        action = "Verified"
    else:
        DIST.mkdir(exist_ok=True)
        # Publish the validated directory with a same-filesystem rename.
        with TemporaryDirectory(dir=DIST, prefix=".build-") as tmp:
            stage = Path(tmp)
            path = stage / FILENAME
            with closing(sqlite3.connect(path)) as db:
                check(load(PUBLIC, db) == info["counts"], "Public counts changed")
                db.commit()
            manifest = dict(info, filename=FILENAME, sha256=sha(path))
            (stage / "manifest.json").write_text(
                json.dumps(manifest, sort_keys=True, indent=2) + "\n", encoding="utf-8")
            verify_disk(stage, info)
            check(approved() == info and not dest.exists(), "Version or destination changed during build")
            stage.rename(dest)
        action = "Built"
    print(action, (dest / FILENAME).relative_to(ROOT), sha(dest / FILENAME))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build or verify a pinned local phenoUKB database")
    parser.add_argument("--check", action="store_true", help="Verify the existing database without rebuilding")
    build(parser.parse_args().check)
