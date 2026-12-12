# Why compare extraction tables?

[Glossary](glossary.md) · [Assumptions](assumptions.md) · [Methods and evidence](literature-review.md)

## Where this fits

Use [Review Compass](https://github.com/TheThunda01/review-compass) to plan a review question and search. EvidenceTrail works with the tables a team prepares after reading the reports. The two tools do not transfer data to one another. Both appear in the [project guide](https://github.com/TheThunda01/TheThunda01/blob/main/PROJECT_GUIDE.md).

## The question behind the project

After a review team collects answers from research reports, what should it check before combining the evidence?

An extraction spreadsheet can look complete yet contain missing source locations, inconsistent labels, duplicate records, or unresolved reviewer differences. EvidenceTrail flags these issues and connects review decisions to the submitted records. Researchers still need to check the underlying sources.

## Why build it?

The [Cochrane Handbook, chapter 5](references.md#cochrane-05), discusses piloting forms, extracting data independently and planning how to resolve disagreements. [Afifi et al. (2023)](references.md#pmid-38041161) show how a team can define, compare and adjudicate extraction records. The [methods guide](literature-review.md) explains which parts of those workflows the app supports.

In a [survey of 162 reviewers](references.md#pmid-37286149), 83% reported using spreadsheets. Researchers can map their column names, inspect findings and export records that need attention.

## What it does

- Checks extraction-row identifiers, evidence labels, required answers, and source locations.
- Compares two reviewers by report and extraction field, preserving both answers.
- Shows pairing coverage and nonblank text agreement with their denominators and missingness counts.
- Records a reviewer's decision and rationale, then exports findings, decisions, and input fingerprints.

The browser version processes CSV files locally in the browser. The Python app also accepts Excel and provides an audit bundle. Both use temporary working state; the included examples are synthetic.

## What still needs a source check

EvidenceTrail aims to help reviewers find a flagged record, understand the problem, check the source, and document their decision.

Matching text can still be wrong, and different wording can mean the same thing. A clean audit, a high agreement rate, or a row marked `Verified` does not establish scientific accuracy. Claims of fewer extraction errors or faster reviews would require a separate evaluation.

If both reviewers leave out the same field, the comparison cannot flag it. The [worked example](reviewer-workflow.md#what-if-both-reviewers-omit-a-field) shows how to catch that omission using a separate list of planned fields.

Start with the [synthetic examples](../README.md#compare-reviewers-and-record-decisions), then read the [methods and limitations](methods-and-limitations.md) before adapting the workflow.
