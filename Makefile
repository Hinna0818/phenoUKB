PYTHON ?= python3
RSCRIPT ?= Rscript
export RSCRIPT
.PHONY: all database site check catalog test ci

all: site
	$(MAKE) test

database:
	$(PYTHON) -B scripts/build_sqlite.py

site: database
	$(PYTHON) -B scripts/build_site.py

check:
	$(PYTHON) -B scripts/build_sqlite.py --check
	$(PYTHON) -B scripts/build_site.py --check
	$(MAKE) test

test:
	$(PYTHON) -B scripts/build_index.py --check
	$(RSCRIPT) --vanilla checks/check_query.R
	$(RSCRIPT) --vanilla checks/check_update.R
	$(RSCRIPT) --vanilla examples/query.R > /dev/null

catalog:
	$(PYTHON) -B scripts/build_index.py

ci:
	$(PYTHON) -B checks/check_tree.py
	$(MAKE) all
	$(PYTHON) -B scripts/build_site.py --check
