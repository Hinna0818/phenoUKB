import argparse
import json
import re
import subprocess
from binascii import crc32
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OVERVIEW = "inst/pkg.png"
TABLES = set("""aliases branches categories checks database_metadata definition_references
definitions endpoint_windows event_references event_rules gp_mappings ontologies phenotypes
references relationships rule_references rules sources""".split())
FILES = {OVERVIEW} | {f"public/{table}.csv" for table in TABLES} | set("""
public/database.sql public/manifest.json metadata/versions.csv VERSION README.md
CONTRIBUTING.md .gitignore .gitattributes Makefile R/phenoUKB.R
checks/check_public.py checks/check_query.R checks/check_update.R checks/check_tree.py
scripts/build_sqlite.py scripts/build_rds.R scripts/build_index.py docs/catalog.md docs/guide.md examples/query.R
.github/workflows/pages.yml .github/workflows/release.yml checks/browser.cjs
metadata/dictionaries.json scripts/build_site.py web/index.html web/style.css
web/icons.js web/prefix.js web/exports.js web/definition.js web/app.js web/terms.csv
""".split())
PRIVATE = re.compile(rb"(?im)(/users/|/home/|[a-z]:[\\/]users[\\/]|\.rds\b|\.rda\b|\.rdata\b|"
                     rb"(?<![a-z0-9_])eid(?![a-z0-9_])|reference_details[.]zip|work/reference_views|"
                     rb"population_[a-z0-9_]+_processed|participant_id|[a-z0-9_]+_review[.]csv|maintenance[.]md|"
                     rb"reference_views/|work/candidates/|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|"
                     rb"github_pat_[a-z0-9_]{30,}|gh[pousr]_[a-z0-9]{30,}|local_candidate|review_only|private_key)")
HAN = re.compile(r"[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\U00020000-\U000323af]")
# Only text references to the generated public asset are allowed in these files.
RDS_MENTIONS = {"scripts/build_sqlite.py", ".github/workflows/release.yml",
                "README.md", "docs/guide.md"}
RDS_NAME = re.compile(rb"(?<![\w.-])phenoUKB[.]rds(?![\w.-])")


def verify_layout(root, complete=True, staged=False):
    if (root / ".git").exists():
        git = ["git", "--no-optional-locks", "-C", str(root)]
        raw = subprocess.check_output(git + ["ls-files", "--stage", "-z"])
        present = set()
        for item in raw.decode().split("\0"):
            if not item:
                continue
            meta, name = item.split("\t", 1)
            mode, _, stage = meta.split()
            if mode != "100644" or stage != "0":
                raise ValueError(f"Unexpected index entry: {name}")
            present.add(name)
        extra = subprocess.check_output(git + ["ls-files", "--others", "--exclude-standard", "-z"])
        if staged and extra:
            raise ValueError("Untracked files outside the ignore rules. Inspect git status.")
        present.update(path for path in extra.decode().split("\0") if path)
        if staged:
            subprocess.run(git + ["diff", "--quiet", "--no-ext-diff", "--"], check=True)
    else:
        if staged:
            raise ValueError("An indexed checkout is required")
        present = set()
        for entry in root.iterdir():
            if entry.name in ("dist", "site") and entry.is_dir() and not entry.is_symlink():
                continue
            for path in [entry, *entry.rglob("*")] if entry.is_dir() else [entry]:
                if path.is_symlink():
                    raise ValueError(f"Unexpected symlink: {path}")
                if not path.is_dir():
                    present.add(path.relative_to(root).as_posix())
    if present - FILES or (complete and present != FILES):
        raise ValueError(f"Unexpected files {present - FILES}, missing {FILES - present}")


def verify_overview(data):
    if not data.startswith(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"):
        raise ValueError(f"Invalid PNG header: {OVERVIEW}")
    pos = 8
    has_pixels = False
    while pos + 12 <= len(data):
        size = int.from_bytes(data[pos:pos + 4], "big")
        kind = data[pos + 4:pos + 8]
        end = pos + 8 + size
        if end + 4 > len(data) or crc32(data[pos + 4:end]) != int.from_bytes(data[end:end + 4], "big"):
            raise ValueError(f"Corrupt PNG chunk: {OVERVIEW}")
        pos = end + 4
        if kind == b"IDAT" and size:
            has_pixels = True
        if kind == b"IEND":
            if has_pixels and size == 0 and pos == len(data):
                return
            break
    raise ValueError(f"Incomplete PNG or trailing data: {OVERVIEW}")


def verify_content(root):
    for name in sorted(FILES):
        path = root / name
        if path.is_symlink() or not path.is_file() or path.resolve() != path:
            raise ValueError(f"Invalid public path: {name}")
        data = path.read_bytes()
        if name == OVERVIEW:
            verify_overview(data)
            if PRIVATE.search(data):
                raise ValueError(f"Check public file for private material: {name}")
            continue
        if HAN.search(data.decode("utf-8")):
            raise ValueError(f"Non-English text in {name}")
        scan = RDS_NAME.sub(b"phenoUKB", data) if name in RDS_MENTIONS else data
        if b"\0" in data or (name != "checks/check_tree.py" and PRIVATE.search(scan)):
            raise ValueError(f"Check public file for private material: {name}")
    doc = json.loads((root / "public/manifest.json").read_bytes())
    if set(doc["counts"]) != TABLES:
        raise ValueError("Unexpected table selection")
    for name in ("README.md", "docs/guide.md", "docs/catalog.md", "CONTRIBUTING.md"):
        path = root / name
        for url in re.findall(r"\]\(([^)]+)\)", path.read_text(encoding="utf-8")):
            dest = url.split("#", 1)[0]
            if dest and not dest.startswith("https://"):
                link = (path.parent / dest).resolve().relative_to(root).as_posix()
                if link not in FILES and not any(f.startswith(link + "/") for f in FILES):
                    raise ValueError(f"Missing public link: {url}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Check the public file list and content")
    parser.add_argument("--staged", action="store_true", help="Require the worktree to match the index")
    args = parser.parse_args()
    verify_layout(ROOT, staged=args.staged)
    verify_content(ROOT)
    print("Verified public checkout with", len(FILES), "files.")
