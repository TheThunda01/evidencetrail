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

    def test_review_uses_the_portfolio_sections(self):
        guide = (DOCS / "literature-review.md").read_text(encoding="utf-8")
        self.assertEqual(re.findall(r"^## (.+)$", guide, re.MULTILINE), [
            "Question and scope", "Search record", "What the sources support",
            "Changes made", "Remaining work", "Limits of this review",
        ])

    def test_search_logs_have_selection_criteria_and_decisions(self):
        for path in [DOCS / "search-log.json", *DOCS.glob("search-update-*.json")]:
            with self.subTest(log=path.name):
                log = load(path.name)
                for key in ("search_date", "scope", "inclusion_criteria", "exclusion_criteria",
                            "searches", "screening"):
                    self.assertTrue(log.get(key), key)
                self.assertIsInstance(log["searches"], list)
                self.assertIsInstance(log["screening"], (list, dict))

    def test_follow_up_records_and_new_citations_reconcile(self):
        search = load("search-update-03.json")
        entries = search["screening"]
        query, = search["searches"]
        self.assertEqual(len(entries), query["returned_count"])
        self.assertCountEqual([item["pmid"] for item in entries], query["retrieved_ids"])
        self.assertEqual(len({item["pmid"] for item in entries}), len(entries))
        included = {item["pmid"]: item["doi"] for item in entries if item["decision"] == "include"}
        self.assertCountEqual(included, search["newly_retained_pmids"])
        sources = {item["pmid"]: item["doi"] for item in load("reference-audit.json")["references"]
                   if item.get("pmid")}
        for pmid, doi in included.items():
            self.assertEqual(sources[pmid], doi)
