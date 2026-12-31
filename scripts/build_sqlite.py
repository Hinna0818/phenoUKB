import argparse
import csv
import hashlib
import json
import os
import shutil
import sqlite3
import subprocess
import sys
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "checks"))
from check_public import check, load, verify, verify_baseline
from check_tree import TABLES

PUBLIC = ROOT / "public"
DIST = ROOT / "dist"
FILENAME = "phenoUKB.sqlite"
RDS = "phenoUKB.rds"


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
    check(set(doc["counts"]) == TABLES, "Unexpected public tables")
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


def run_rds(folder, mode):
    subprocess.run([os.environ.get("RSCRIPT", "Rscript"), "--vanilla", "scripts/build_rds.R",
                    mode, str(folder / FILENAME), str(folder / RDS)], cwd=ROOT, check=True)


def release_manifest(folder, info, legacy=False):
    doc = dict(info, filename=FILENAME, sha256=sha(folder / FILENAME))
    if not legacy:
        path = folder / RDS
        doc["rds"] = dict(filename=RDS, sha256=sha(path), size_bytes=path.stat().st_size,
                          compression="xz", serialization_version=3)
    return doc


def verify_disk(folder, info, legacy=False):
    path = folder / FILENAME
    files = {FILENAME, "manifest.json"} if legacy else {FILENAME, RDS, "manifest.json"}
    check(folder.resolve() == folder and
          {p.name for p in folder.iterdir()} == files and
          all(p.is_file() and not p.is_symlink() for p in folder.iterdir()), "Unexpected distribution files")
    manifest = json.loads((folder / "manifest.json").read_bytes())
    check(manifest == release_manifest(folder, info, legacy), "Distribution manifest mismatch")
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
    if not legacy:
        run_rds(folder, "--check")


def build(check_only):
    info = approved()
    version = info["database_version"]
    dest = DIST / version
    check(dest.resolve() == dest, "Unexpected destination")
    # Upgrade only a verified SQLite-only build. Never repair a damaged current release.
    upgrade = not check_only and dest.is_dir() and not (dest / RDS).exists()
    if check_only or (dest.exists() and not upgrade):
        check(dest.is_dir(), f"Missing {dest}. Run make database.")
        verify_disk(dest, info)
        action = "Verified"
    else:
        DIST.mkdir(exist_ok=True)
        if upgrade:
            verify_disk(dest, info, legacy=True)
        with TemporaryDirectory(dir=DIST, prefix=".build-") as tmp:
            stage = Path(tmp)
            path = stage / FILENAME
            if upgrade:
                shutil.copyfile(dest / FILENAME, path)
            else:
                with closing(sqlite3.connect(path)) as db:
                    check(load(PUBLIC, db) == info["counts"], "Public counts changed")
                    db.commit()
            run_rds(stage, "--build")
            manifest = release_manifest(stage, info)
            (stage / "manifest.json").write_text(
                json.dumps(manifest, sort_keys=True, indent=2) + "\n", encoding="utf-8")
            verify_disk(stage, info)
            check(approved() == info, "Version changed during build")
            if upgrade:
                check(sha(dest / FILENAME) == manifest["sha256"] and
                      json.loads((dest / "manifest.json").read_bytes()) == release_manifest(stage, info, legacy=True),
                      "Distribution changed during upgrade")
                os.link(stage / RDS, dest / RDS)
                try:
                    (stage / "manifest.json").replace(dest / "manifest.json")
                except OSError:
                    # Roll back only the new link created by this upgrade.
                    if (dest / RDS).samefile(stage / RDS):
                        (dest / RDS).unlink()
                    raise
            else:
                check(not dest.exists(), "Destination changed during build")
                stage.rename(dest)
        action = "Built"
    for name in (FILENAME, RDS):
        print(action, (dest / name).relative_to(ROOT), sha(dest / name))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build or verify a pinned local phenoUKB database")
    parser.add_argument("--check", action="store_true", help="Verify the existing database without rebuilding")
    build(parser.parse_args().check)
