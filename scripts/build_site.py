import argparse
import base64
import csv
import gzip
import json
import sqlite3
from collections import defaultdict
from contextlib import closing
from pathlib import Path

from build_sqlite import DIST, ROOT, approved, check, sha, verify_disk
from check_tree import TABLES

WEB = ROOT / "web"
OUTPUT = ROOT / "site"
ASSETS = ("style.css", "icons.js", "prefix.js", "exports.js", "definition.js", "app.js")


def read_terms():
    source = json.loads((ROOT / "metadata/dictionaries.json").read_bytes())
    path = WEB / "terms.csv"
    check(sha(path) == source["terms_sha256"], "Unexpected dictionary snapshot")
    terms = defaultdict(dict)
    with path.open(encoding="utf-8", newline="") as handle:
        rows = csv.reader(handle)
        check(next(rows) == ["system", "code", "meaning", "selectable", "node_id", "parent_id"],
              "Incorrect dictionary header")
        for system, code, meaning, selectable, node, parent in rows:
            check(code and meaning and code not in terms[system] and selectable in ("", "Y", "N"),
                  f"Invalid dictionary entry: {system} {code}")
            terms[system][code] = [meaning, selectable, node, parent]
    return source, terms


def expand(system, meta, terms, roots):
    # Limit prefix matching to published dictionary codes and retain grouping nodes.
    entries = {code: row for code, row in terms.items()
               if any(code[:i] in roots for i in range(1, len(code) + 1))}
    check(roots <= entries.keys(), f"Missing dictionary prefixes for {system}: {roots - entries.keys()}")
    parents = {row[2]: row[3] for row in entries.values()}
    check(len(parents) == len(entries) and "" not in parents, f"Invalid {system} hierarchy")
    coverage = {root: [] for root in sorted(roots)}
    for code, (_, selectable, node, parent) in sorted(entries.items()):
        check(selectable in ("Y", "N"), f"Missing eligibility for {system} {code}")
        ancestors = set()
        while parent in parents:
            check(parent not in ancestors, f"Hierarchy cycle for {system} {code}")
            ancestors.add(parent)
            parent = parents[parent]
        for i in range(1, len(code)):
            prefix = code[:i]
            if prefix in roots:
                kind = "descendant" if entries[prefix][2] in ancestors else "prefix_only"
                coverage[prefix].append([code, kind if selectable == "Y" else "group"])
    for root, matches in coverage.items():
        check(entries[root][1] == "Y" or any(k != "group" for _, k in matches),
              f"No selectable codes for {system} {root}")
    return {**meta, "url": f"https://biobank.ndph.ox.ac.uk/ukb/coding.cgi?id={meta['coding']}",
            "entries": entries, "coverage": coverage}


def dictionaries(db):
    source, terms = read_terms()
    systems = source["prefix_systems"]
    required = defaultdict(set)
    prefixes = defaultdict(set)
    for system, code, match in db.execute("""SELECT DISTINCT code_system, code, match_rule
            FROM rule_catalog WHERE code IS NOT NULL AND match_rule <> 'regex'
            AND data_source <> 'gp_clinical'"""):
        required[system].add(code)
        if match == "prefix":
            prefixes[system].add(code)
    books = {sys: expand(sys, systems[sys], terms[sys], roots) for sys, roots in prefixes.items()}
    labels = {"fields": {}, "systems": {}, "gp": {}}
    used = defaultdict(set)
    for system, codes in sorted(required.items()):
        if system in systems:
            number = systems[system]["coding"]
        else:
            number = int(system.removeprefix("UKB_Coding"))
            check(str(number) in source["coding_sha256"], f"Unknown coding {number}")
        used[system].update(codes)
        labels["systems"][system] = {
            "number": number, "terms": {c: terms[system][c][:2] for c in sorted(codes)}}
    for system, book in books.items():
        used[system].update(book["entries"])
    for field, in db.execute("SELECT DISTINCT field_id FROM branches ORDER BY field_id"):
        used["Field"].add(field)
        labels["fields"][field] = terms["Field"][field][0]
    for system, token in db.execute("""SELECT DISTINCT system, code_normalized FROM gp_mappings
            JOIN rules USING(definition_id, branch_id, code_index) ORDER BY 1, 2"""):
        used[system].add(token)
        labels["gp"].setdefault(system, {})[token] = terms[system][token][0]
    check(used == {s: set(t) for s, t in terms.items()}, "Dictionary scope differs from the release")
    return books, labels


def pack(obj):
    data = json.dumps(obj, separators=(",", ":"), ensure_ascii=False).encode()
    return base64.b64encode(gzip.compress(data, compresslevel=9, mtime=0)).decode("ascii")


def render():
    info = approved()
    folder = DIST / info["database_version"]
    verify_disk(folder, info)
    manifest = json.loads((folder / "manifest.json").read_bytes())
    check(set(manifest["counts"]) == TABLES, "Unexpected release tables")
    uri = (folder / "phenoUKB.sqlite").as_uri() + "?mode=ro&immutable=1"
    tables = {}
    with closing(sqlite3.connect(uri, uri=True)) as db:
        db.execute("PRAGMA temp_store=MEMORY")
        for name in sorted(TABLES):
            result = db.execute(f'SELECT * FROM "{name}"')
            tables[name] = {"columns": [c[0] for c in result.description], "rows": result.fetchall()}
        books, labels = dictionaries(db)
    parts = {name: (WEB / name).read_text(encoding="utf-8") for name in ASSETS}
    parts.update(snapshot=pack({"release": manifest, "tables": tables}),
                 dictionaries=pack(books), labels=pack(labels))
    html = (WEB / "index.html").read_text(encoding="utf-8")
    for key, value in parts.items():
        marker = f"@@{key}@@"
        check(html.count(marker) == 1, f"Missing or duplicate template marker {marker}")
        html = html.replace(marker, value)
    check("@@" not in html, "Unresolved site template")
    return html.encode("utf-8")


def build(check_only):
    # The Pages artifact must contain only a freshly verified regular file.
    target = OUTPUT / "index.html"
    check(target.resolve() == target and not target.is_symlink(), "Unexpected site destination")
    if OUTPUT.exists():
        check(all(entry == target and entry.is_file() and entry.stat().st_nlink == 1
                  for entry in OUTPUT.iterdir()), "Unexpected Pages artifact contents")
    data = render()
    if not check_only:
        OUTPUT.mkdir(exist_ok=True)
        if not target.exists() or target.read_bytes() != data:
            stage = OUTPUT / "index.new"
            with stage.open("xb") as f:
                f.write(data)
            stage.replace(target)
    check(target.is_file() and target.read_bytes() == data, "Rebuild the site with make site")
    print("Verified site/index.html", len(data), "bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build the phenoUKB explorer from public inputs")
    parser.add_argument("--check", action="store_true")
    build(parser.parse_args().check)
