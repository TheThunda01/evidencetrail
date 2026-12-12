# How to interpret a reviewer comparison

Start with the rows each reviewer submitted. Check which rows pair, compare their answers and then review each difference against the original report.

![Pairing, agreement, and human decisions](diagrams/reviewer-comparison.svg)

## Read the demo results

The [first reviewer](../examples/reviewer_a.csv) and [second reviewer](../examples/reviewer_b.csv) each submitted 20 synthetic rows. In the [browser demo](https://thethunda01.github.io/evidencetrail/), open **Compare reviewers** and run the comparison.

| What to inspect | Demo result | How to interpret it |
| --- | --- | --- |
| Pairing coverage | 19 / 20 on each side (95%) | One row appears only in the first file and one only in the second. Missing or duplicated keys also count in the denominator if present. |
| Agreements | 17 of 19 pairs | Both the value and evidence status match after trimming outer whitespace. This count can include blanks. |
| Differences | 2 of 19 pairs | Choose **Differences only** to compare each reviewer’s answer with its evidence status and source location. |
| Source locations | 2 of 19 pairs differ | Choose **Source locator changes**. One of these two pairs agrees on value and evidence status. |
| Nonblank values | 14 / 15 (93.3%) | Three pairs have two blank values and one has a blank on just one side. Those four pairs are outside this denominator. |
| Nonblank evidence statuses | 18 / 19 (94.7%) | Every pair has an evidence status on both sides. |

The [metric definitions](methods-and-limitations.md#comparison-metrics) explain how the two column rates differ from the overall agreement count. A saved decision records a choice. Check the source before calling an answer verified.

## What if both reviewers omit a field?

Imagine that a review form calls for three fields for one report. Here is the independent checklist, including the field that neither reviewer supplied.

| Planned field | First file | Second file | What appears in the comparison |
| --- | --- | --- | --- |
| Setting | National, Reported | National, Reported | Agreement |
| Year | 2020, Reported | 2020, Reported | Agreement |
| Study design | No row | No row | Nothing |

**Each file has 2 of 2 rows paired, yet the files contain only 2 of the 3 planned fields.** A row absent from both files creates neither a blank cell nor an unmatched record. Keep the expected report and field combinations separately. Check the report before deciding whether to enter a value or an explicit evidence status.

The [Python](../tests/test_comparison.py) and [browser](../tests/web-core.test.mjs) tests reproduce this example. The [methods guide](literature-review.md#when-every-submitted-row-matches) explains how published studies counted omissions using independent reference data.

## Edit and reproduce

Open [reviewer-comparison.drawio](diagrams/reviewer-comparison.drawio) in draw.io Desktop to edit the diagram. Run the following command from the repository root to regenerate both previews.

```sh
python scripts/export_workflow.py --drawio /path/to/draw.io
```

On Windows, supply the full path to `draw.io.exe` in quotes. The export script replaces only the two diagram previews. The recorded rendering tool is draw.io Desktop 32.6.1. Keep the counts synchronized with the synthetic fixtures and the comparison tests if those fixtures change.
