# EvidenceTrail

**Check a CSV extraction table for missing source locations, compare two reviewers’ entries and export the decisions.**

[Open the browser demo](https://thethunda01.github.io/evidencetrail/) and select **Run demo audit**. Look at spreadsheet row 6. Record `R005` names a responsible organization but leaves the source locator empty. The [20-row example](examples/demo_records.csv) has five planted findings. Choose **Load clean table**, then **Run audit**, to compare the results.

[Compare two reviewers](#compare-reviewers-and-record-decisions) · [Inspect the example results](#example-results) · [Open the CSV template](examples/extraction_template.csv) · [Run the Python app](#quick-start)

This is an early working prototype, version **0.3.0**. EvidenceTrail checks table structure and consistency. Review the sources to assess scientific accuracy.

## Why this project

If two reviewers enter the same answer, both may still have missed a qualification in the source. Save the report identifier, page or table location and the reason for any correction so another reader can retrace the decision. The [Cochrane Handbook, chapter 5](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-05) discusses extracting data, linking reports of the same study and resolving disagreements.

![EvidenceTrail browser demo with the row 6 example loaded and the Run demo audit button](docs/images/web-demo.jpg)

## What it does

- Reads extraction tables after you map your column names to seven required fields.
- Checks identifiers, status labels, values, and source locations, with explanations and suggested next steps.
- Summarizes recorded review progress and evidence completeness by extraction field.
- Exports status counts by field and source-locator coverage, showing how many rows require a locator and how many provide one.
- Compares two reviewer tables by report and field, keeping differences in answers separate from differences in source locations.
- Shows how much of each table could be paired and how often nonblank entries match, with the counts behind each rate.
- Records your choice, name or identifier, and reason for a reviewer decision, while preserving both submitted answers.
- Exports findings and reviewer decisions with input-file fingerprints and other details about their source. The Python app also provides a ZIP archive of audit reports.
- Adds a SHA-256 file manifest (a list of exact-byte fingerprints) to Python audit bundles, with an offline verifier for missing or changed payloads.
- Includes a 20-row demonstration with five planted findings, a clean table, a blank template, and paired reviewer examples.

There are two ways to use EvidenceTrail:

| | Browser demo | Full Python app |
| --- | --- | --- |
| Input | Comma-separated values (CSV) | CSV or an Excel `.xlsx` workbook sheet |
| Checks, column mapping, progress and field summaries | Yes | Yes |
| Reviewer comparison and decision CSV/JSON | Yes | Yes |
| Audit ZIP bundle | No | Yes |
| Processing | In your browser; selected file contents are not uploaded | On the machine running the Python app |
| Setup | Static site, designed for GitHub Pages | Local Python installation |

Both versions leave your input files unchanged and keep working data temporarily in memory. Each file can be up to **5 MiB**, with up to **10,000 data rows** and **50 columns**. A mebibyte (MiB) is 1,048,576 bytes. In the Python app, Excel workbooks also have a 25 MiB limit on expanded contents, and the selected sheet must contain values rather than formulas.

Several exports use JavaScript Object Notation (JSON), a structured-text format.

The [live demo](https://thethunda01.github.io/evidencetrail/) is published from this repository with GitHub Pages. The [hosting guide](docs/deployment.md) explains how it is maintained. See [getting started](docs/getting-started.md) for the differences between versions.

## Quick start

You need Python **3.10 or later** and Git. Open a terminal, then run:

```sh
git clone https://github.com/TheThunda01/evidencetrail.git
cd evidencetrail
python -m venv .venv
```

If your system uses the command `python3`, use `python3 -m venv .venv` for that last step.

Activate the environment on macOS or Linux:

```sh
source .venv/bin/activate
```

Or in Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Then install the dependencies and start the app:

```sh
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

Open the local address printed in the terminal. The [getting-started guide](docs/getting-started.md) walks through the demo and your first audit.

The **Audit a table** workspace opens with **Demo with five issues** selected. Review the findings, compare the **Clean example**, or choose **Upload a file** to check your own table. The [demo's expected-findings file](examples/expected_findings.json) records the deliberately planted issues.

To make and check a synthetic audit bundle from the command line:

```sh
python scripts/bundle_example.py evidencetrail-demo.zip
python -m evidencetrail.verify_bundle evidencetrail-demo.zip
```

The relative output path works from the repository root on Windows, macOS, and Linux. Choose a new output path: the example builder refuses to overwrite a file. The verifier checks five payload files against an unsigned manifest; it does not authenticate the reviewer or the evidence.

To compare a bundle with a separately obtained expected ZIP fingerprint, add `--expected-sha256`. This command illustrates the option using the pinned synthetic example:

```sh
python -m evidencetrail.verify_bundle examples/audit_bundle_v1.zip --expected-sha256 9475c42008d56afae7cd7f869620bc6faf62822c07c2f1b95958ebfbd036a820
```

For an actual handoff, obtain the expected digest through an independently trusted record. Copying it from the same received ZIP or replacing both together defeats that comparison. A matching reference is not a signature or a scientific check.

## Example results

The [editable reviewer-workflow diagram](docs/reviewer-workflow.md) separates pairing coverage, agreement denominators, source-location differences, and human decisions using the synthetic example below.

The synthetic audit contains 20 rows and five deliberately planted findings. The reviewer example yields 19 comparable pairs, 17 exact agreements and two differences. These are software fixtures, not research results. The bundle verifier reports five checked payloads and `consistent: true` for an unmodified new bundle; changing a payload without updating its manifest produces a mismatch.

## Practical use and limitations

### Table format

Use **one row per extracted field**. Each row has its own `record_id`; several rows can share a `report_id` when they describe the same report.

| Required column | Purpose |
| --- | --- |
| `record_id` | A unique identifier for this extraction row. |
| `report_id` | The identifier of the report being described. |
| `field` | The question or attribute being extracted. |
| `value` | The extracted answer, when available. |
| `evidence_status` | Whether and how the source supports an answer. |
| `source_locator` | A page, section, table, figure, or other location in the source. |
| `review_status` | The current review state of the row. |

Your source columns can have different names: map each one to its role in the app. Mapping changes column names in a working copy, not cell values or status labels. Optional columns include `reviewer`, `notes`, and `source_url`. Start with [the blank CSV template](examples/extraction_template.csv), and see the [data dictionary](docs/data-dictionary.md) for allowed labels and examples.

For reviewer comparison, each combination of `report_id` and `field` must occur once in each table. The reviewers' `record_id` values can differ. Missing or ambiguous comparison keys are blocked rather than paired automatically.

### What a finding means

A finding is a reason to inspect a record. For example, a row marked `Reported` with no source location needs a source check. A duplicated `record_id` needs a decision about the identifiers or the rows. A `Disagreement` needs researcher review.

Findings distinguish required table corrections from missing supporting information and disagreements. Downloads label these categories `error` and `review`; neither label is a judgment of scientific accuracy. The browser shows explanations and next steps in its findings table. In the Python app, choose **Inspect a finding** for those details.

**Zero findings means only that these checks found no issues.** A table can pass every check and still contain an incorrect extraction, an incomplete source location, or a mistaken interpretation. Likewise, `Verified` is a status supplied by the researcher, not a certification from the app.

The [methods and limitations](docs/methods-and-limitations.md) explain exactly what the checks cover.

### Compare reviewers and record decisions

Choose **Compare reviewers** and select **Load reviewer demo** in each browser panel or **Demo reviewers** in the Python app. The synthetic tables [reviewer_a.csv](examples/reviewer_a.csv) and [reviewer_b.csv](examples/reviewer_b.csv) contain 19 comparable pairs. Of these, 17 agree on answer and evidence status, and two differ. Each table also has one unmatched record. Two matched pairs use different source locations.

**What if both reviewers skip a field?** Suppose the form asks for setting, year and study design. Both reviewers enter the same setting and year. All submitted rows pair, but only two of the three planned fields appear. Check the report against the form. See the [worked example](docs/reviewer-workflow.md#what-if-both-reviewers-omit-a-field) and [research on missed items](docs/literature-review.md#when-every-submitted-row-matches).

**Pairing coverage** divides the number of comparable pairs by all submitted rows on that side, including rows excluded because their keys are missing or duplicated. For the demo, that is 19 of 20 rows, or 95%, for each reviewer.

**Nonblank agreement** is calculated separately for `value` and `evidence_status`. Only matched pairs with text on both sides enter that column’s denominator. The summary counts one-sided blanks and joint blanks separately. The rate is undefined when the denominator is zero.

The **Agreements** count includes pairs whose values and evidence statuses match, even when some entries are blank. A blank answer can be appropriate for `Not reported` or `Not applicable`, so blankness alone is not an extraction error. These summaries describe the submitted text, not extraction accuracy, reviewer reliability, or readiness for synthesis. See the [metric definitions](docs/methods-and-limitations.md#comparison-metrics) before interpreting a percentage.

For a matched pair, you can use either reviewer's answer, enter a different answer, or defer the decision. Each saved decision needs a reviewer name or identifier and a reason.

Saving again for the same pair replaces its current decision. If a replacement CSV fails to load in the browser, the current comparison and its decisions stay available. Download a copy before clearing the session or leaving the app. The app does not maintain a persistent research database or preserve every earlier decision.

Decisions do not alter the source tables or automatically mark their rows as `Verified`. A recorded decision is your documented choice, not source verification performed by the app.

### Data handling

Both versions keep working data and current reviewer decisions in memory. They do not fetch source links or send records to an external analysis service. Downloaded files are saved wherever you choose in your browser.

The Python app's audit ZIP excludes the original upload and extracted answer values, but includes record IDs, field labels, source filenames, mappings, and other audit metadata. The browser audit JSON also contains identifiers and field summaries. Reviewer comparison and decision downloads include the submitted answers and locators. Inspect exports before sharing them.

In the **browser demo**, selected CSV contents and decisions stay in browser memory. The demo does not transmit them, use a backend database, save them to browser storage, or load code from a third-party content delivery network (CDN). GitHub still receives normal requests for the page and its assets; its hosting documentation describes [visitor Internet Protocol (IP) address logging](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).

In the **Python app**, processing occurs on the machine running it. A local session uses your computer; a separately hosted instance sends uploaded files to that host, where administrators and infrastructure may have access to runtime data. The repository examples are synthetic; do not add participant data or confidential research records to the public repository. Neither version is a persistent research repository.

The optional whole-ZIP check reports `external_reference.matches` separately from the existing `consistent` payload result. With the option supplied, either mismatch makes the CLI exit with status 1. Without it, the previous receipt format and behavior are preserved. See [how to check an archive](docs/literature-review.md#how-to-check-an-archive) for the reasoning.

## Documentation

| Page | Purpose |
| --- | --- |
| [Glossary](docs/glossary.md) | Definitions of scientific, statistical, and software terms |
| [Assumptions](docs/assumptions.md) | Rationale, checks, and consequences of each material assumption |
| [Reference list](docs/references.md) | Complete citations and the role of each source |
| [Reference audit](docs/reference-audit.json) | Source checks, access levels, and remaining limitations |
| [Methods and evidence](docs/literature-review.md) | Shared omissions, source checks, archive integrity and the December search update |
| [Reviewer workflow](docs/reviewer-workflow.md) | Worked counts and an editable diagram |
| [Project context](docs/project-context.md) | Background, rationale, and key themes |
| [Biology and concepts](docs/biology-and-concepts.md) | Studies, reports, missingness, agreement, and certainty |
| [Methods and limitations](docs/methods-and-limitations.md) | Exact checks, denominators, and boundaries |
| [Data provenance](docs/data-provenance.md) | Synthetic examples and user-supplied records |
| [Practical use](docs/practical-use.md) | Input/output contract and worked handoff |
| [Getting started](docs/getting-started.md) / [Data dictionary](docs/data-dictionary.md) | App walkthrough and allowed values |

Earlier checks from October 2026 cover [related tools](docs/research-review-2026-10-13.md), [editorial changes](docs/review-2026-10-20.md), [source checks](docs/review-2026-10-21.md) and [example commands](docs/review-2026-10-26.md).

## Development and reuse

### Check the code

Run the Python checks from the project directory:

```sh
python -m unittest discover -s tests -v
```

For the browser core, use Node.js 22 or later:

```sh
node --test tests/web-core.test.mjs
```

The Python suite rebuilds the browser examples and expected results in a temporary directory and compares them with `docs/web-examples.json` and `docs/web-parity.json`. The Node.js suite checks the browser logic against those expected results. After an intentional change to the synthetic examples or Python behavior, run `python scripts/build_web_fixtures.py`, inspect both JSON files for changes and rerun both suites.

These tests check the example cases. Effectiveness in real reviews still needs separate evaluation. For ways to help, see [CONTRIBUTING.md](CONTRIBUTING.md).

### Research basis and next steps

The [methods guide](docs/literature-review.md#question-and-scope) explains how to check for missing fields, document a decision and compare a ZIP with an independent reference. The [search record](docs/literature-review.md#search-record) lists what was screened and which articles could be checked in full.

A user evaluation would need to measure whether reviewers can map columns, identify known issues and resolve them against the original reports. The synthetic examples establish expected software behavior only.

See [CHANGELOG.md](CHANGELOG.md) for the version history.

### Reuse and citation

The code is available under the [MIT license](LICENSE). If you use EvidenceTrail in research, the repository includes [citation metadata](CITATION.cff). Record the version you used so others can identify the same implementation.
