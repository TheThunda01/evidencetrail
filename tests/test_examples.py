"""Keep the public demonstration's promises tied to exact expected findings."""

import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from evidencetrail.audit import audit_table
from evidencetrail.io import load_table
from scripts.build_web_fixtures import build_web_fixtures

ROOT = Path(__file__).resolve().parents[1]


class ExampleTests(unittest.TestCase):
    def test_browser_examples_and_expected_results_are_current(self):
        with TemporaryDirectory() as directory:
            output = Path(directory)
            build_web_fixtures(output)
            for name in ("web-examples.json", "web-parity.json"):
                with self.subTest(filename=name):
                    committed = json.loads((ROOT / "docs" / name).read_text(encoding="utf-8"))
                    generated = json.loads((output / name).read_text(encoding="utf-8"))
                    self.assertEqual(
                        committed, generated,
                        f"Review changes to docs/{name} after running python scripts/build_web_fixtures.py",
                    )

    def test_demo_matches_five_documented_findings(self):
        content = (ROOT / "examples/demo_records.csv").read_bytes()
        result = audit_table(load_table("demo_records.csv", content))
        expected = json.loads((ROOT / "examples/expected_findings.json").read_text())
        actual = [{"code": f.code, "row_numbers": list(f.row_numbers)} for f in result.findings]
        self.assertEqual(actual, expected)
        self.assertEqual(result.records_count, 20)
        self.assertEqual(result.report_count, 5)

    def test_clean_example_has_no_findings(self):
        result = audit_table(load_table("clean_records.csv", (ROOT / "examples/clean_records.csv").read_bytes()))
        self.assertEqual(result.findings, [])

    def test_excel_sheets_match_csv_examples(self):
        content = (ROOT / "examples/demo_records.xlsx").read_bytes()
        for sheet, filename in [("Demo", "demo_records.csv"), ("Clean", "clean_records.csv")]:
            with self.subTest(sheet=sheet):
                actual = load_table("demo_records.xlsx", content, sheet_name=sheet)
                expected = load_table(filename, (ROOT / "examples" / filename).read_bytes())
                self.assertTrue(actual.equals(expected))


if __name__ == "__main__":
    unittest.main()
