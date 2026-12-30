import argparse
import csv
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "docs/catalog.md"
SOURCES = {"ukbanalytica_curated": "Curated", "pomegranate": "Pomegranate", "ukb_direct_icd": "Literature"}


def read(name):
    with (ROOT / "public" / (name + ".csv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def generate():
    concepts = read("phenotypes")
    definitions = read("definitions")
    categories = sorted(read("categories"), key=lambda r: r["category_name"])
    by_category = defaultdict(list)
    by_id = defaultdict(list)
    for p in concepts:
        by_category[p["category_id"]].append(p)
    for d in definitions:
        by_id[d["phenotype_id"]].append(d)
    if (set(by_id) != {p["phenotype_id"] for p in concepts} or
            set(by_category) != {c["category_id"] for c in categories}):
        raise ValueError("Unresolved catalog key")
    version = (ROOT / "VERSION").read_text(encoding="ascii").strip()
    lines = ["# Disease catalog", "",
             f"Version {version} covers **{len(concepts)} phenotypes** with **{len(definitions)} definitions** "
             f"in **{len(categories)} categories**.", "",
             "Use `pheno_get(\"copd\")` to compare definitions or `pheno_get(\"curated_copd\")` "
             "to retrieve one. [Query examples](../examples/query.R) · [Guide](guide.md)", "",
             "| Category | Category ID | Phenotypes | Definitions |", "|---|---|---:|---:|"]
    details = []
    for item in categories:
        cid, name = item["category_id"], item["category_name"]
        group = sorted(by_category[cid], key=lambda p: p["preferred_name"].casefold())
        n = sum(len(by_id[p["phenotype_id"]]) for p in group)
        anchor = re.sub(r"[^a-z0-9 -]", "", name.lower()).replace(" ", "-")
        lines.append(f"| [{name}](#{anchor}) | `{cid}` | {len(group)} | {n} |")
        details.extend(["", f"## {name}", "", f'`pheno_search(category = "{cid}")`', "",
                        "| Phenotype | Phenotype ID | Definition IDs by source |", "|---|---|---|"])
        for p in group:
            key = p["phenotype_id"]
            ids = sorted(by_id[key], key=lambda d: d["definition_id"])
            labels = "<br>".join(f'{SOURCES[d["source"]]} · `{d["definition_id"]}`' for d in ids)
            label = p["preferred_name"].replace("|", "&#124;")
            details.append(f"| {label} | `{key}` | {labels} |")
        details.extend(["", "[Back to categories](#disease-catalog)"])
    return "\n".join(lines + details) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate or verify the disease catalog")
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    data = generate().encode("utf-8")
    if OUTPUT.resolve() != OUTPUT:
        raise ValueError("Unexpected catalog path")
    if args.check:
        if OUTPUT.read_bytes() != data:
            raise ValueError("Outdated disease catalog. Run make catalog.")
    elif not OUTPUT.exists() or OUTPUT.read_bytes() != data:
        OUTPUT.parent.mkdir(parents=True, exist_ok=True)
        OUTPUT.write_bytes(data)
    print("Verified disease index" if args.check else "Built disease index", OUTPUT.name)
