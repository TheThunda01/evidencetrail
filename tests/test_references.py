"""Check the links between the reading list, source records and search decisions."""

import json
from pathlib import Path
import re
import unittest


DOCS = Path(__file__).resolve().parents[1] / "docs"


def load(name):
    return json.loads((DOCS / name).read_text(encoding="utf-8"))


class ReferenceTests(unittest.TestCase):
    def test_every_reference_has_one_anchor_and_a_matching_source(self):
        entries = load("reference-audit.json")["references"]
        page = (DOCS / "references.md").read_text(encoding="utf-8")
        parts = re.split(r'<a id="([^"]+)"></a>', page)
        ids = [entry["id"] for entry in entries]
        self.assertTrue(ids)
        self.assertEqual(len(ids), len(set(ids)))
        self.assertCountEqual(parts[1::2], ids)
        sections = dict(zip(parts[1::2], parts[2::2]))

        for entry in entries:
            with self.subTest(source=entry["id"]):
                section = sections[entry["id"]]
                self.assertIn(entry["title"], section)
                self.assertIn(entry["url"], section)
                self.assertTrue(entry["supported_claims"])
                self.assertTrue(entry["limitations"])
                if entry.get("pmid"):
                    self.assertIn("https://pubmed.ncbi.nlm.nih.gov/" + entry["pmid"] + "/", section)
                    self.assertIn("https://doi.org/" + entry["doi"], section)

    def test_follow_up_records_and_new_citations_reconcile(self):
        search = load("search-update-03.json")
        entries = search["screened"]
        self.assertEqual(len(entries), search["returned_count"])
        self.assertEqual(len({item["pmid"] for item in entries}), len(entries))
        included = {item["pmid"]: item["doi"] for item in entries if item["decision"] == "include"}
        self.assertCountEqual(included, search["newly_retained_pmids"])
        sources = {item["pmid"]: item["doi"] for item in load("reference-audit.json")["references"]
                   if item.get("pmid")}
        for pmid, doi in included.items():
            self.assertEqual(sources[pmid], doi)
