# Copyright (c) 2026 Christopher Yamba. All rights reserved. See LICENSE.
PYTHON ?= python3
PAPER  := Merkurius_Mathematical_Analysis

.PHONY: check verify audit figures paper

check: verify audit

verify:
	$(PYTHON) src/verify_math.py

audit:
	$(PYTHON) src/analyze_musicxml.py score/Merkurius.musicxml

figures:
	$(PYTHON) src/generate_figures.py

paper:
	cd paper && lualatex -interaction=nonstopmode $(PAPER).tex && lualatex -interaction=nonstopmode $(PAPER).tex
