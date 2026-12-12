# Evidence behind the reviewer comparison and archive checks

[Missed fields](#when-every-submitted-row-matches) · [Compare two tables](#how-to-check-a-comparison) · [Check an archive](#how-to-check-an-archive) · [Search record](#search-record) · [References](references.md)

## Question and scope

**What can two extraction tables tell us about the source reports?** EvidenceTrail can show which rows match, which answers differ and which records need a source check. Both reviewers can overlook the same field. To find a shared omission, compare the submitted rows with a separate list of expected reports and fields.

A second question concerns the audit ZIP. **Did the recipient get the files the sender intended?** The answer depends on whether the recipient can compare the archive with an independently retained digest. A matching archive can still contain an incorrect extraction.

## Search record

| Search | Records considered | Selection |
| --- | --- | --- |
| [20 October 2026, extraction](search-log.json) | PubMed, publication dates 1 January 2022 to 20 October 2026. The broad query returned 293 records and the title query returned 55. Only the first ten relevance-ranked results from each were screened, covering 20 distinct titles. | Two papers were selected for closer inspection, Gartlehner et al. and Kataoka et al. |
| [20 October 2026, integrity](search-update-02.json) | A separate PubMed query on checksums and research data integrity returned two records for the same period. | Both were versions of one study on sequence representations. Neither addressed exact ZIP bytes. The technical guidance above comes from the specification and the Python documentation. |
| [11 December 2026, extraction update](search-update-03.json) | The title query covered publication dates 21 October to 11 December 2026. All four returned records were screened. | Two letters with distinct identifiers had already appeared in October. A third concerned one umbrella review. The remaining paper, Taffache, was retained. |

The follow-up repeated only the title query, `"data extraction"[Title] AND (review*[Title] OR meta-analysis[Title])`. Publication dates can differ from when a record first appears in PubMed. The search logs retain the original boundaries and decisions. The [earlier assessment of related software](research-review-2026-10-13.md) remains available separately.

## What the sources support

### When every submitted row matches

Imagine that the extraction form asks for setting, year and study design. Both reviewers submit the same setting and year. Each has 2 of 2 rows paired. Comparing the tables with the form reveals that only 2 of the 3 planned fields are present. [Try the example](reviewer-workflow.md#what-if-both-reviewers-omit-a-field).

A published evaluation illustrates how the denominator changes the question. [Taffache (2026)](https://pubmed.ncbi.nlm.nih.gov/43098531/) evaluated a separate automated extraction method using 15 trial reports. The study defined a reference set of cells containing information in the source reports.

| Question in that study | Calculation | Result |
| --- | ---: | ---: |
| Of the positive claims returned, how many had both exact content and adequate source support? | 821 / 897 | 91.53% |
| Of all eligible cells, how many met **both** criteria? | 821 / 1,657 | 49.55% |
| Of all eligible cells, how many did the workflow return at all? | 897 / 1,657 | 54.13% |

The last row is the study’s completeness measure. **760 cells were omitted.** The first two rows use the same 821 successes. Only the second includes missed cells in its denominator. The study used a fixed corpus and a separate reference standard. These percentages do not describe EvidenceTrail or estimate how often two people will miss the same field.

In another study, [Gartlehner et al. (2025)](https://pubmed.ncbi.nlm.nih.gov/41183336/) compared two extraction workflows across 9,341 data elements from 63 studies in six reviews. A person verified the automated extractions. Missed items were the most frequent error in both workflows. In a [trial of 100 participants](https://pubmed.ncbi.nlm.nih.gov/39764599/), Tang et al. found that some errors remained after cross-checking binary adverse outcomes. The studies used different tasks and reference procedures, so this guide does not pool their rates.

### How to check a comparison

1. **Define the expected rows.** Give each report an identifier and link reports of the same study. Pilot the extraction form and decide how to resolve discrepancies. See [Cochrane Handbook, chapter 5](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-05) and, for scoping reviews, [JBI section 10.2.7](references.md#jbi-2024).
2. **Inspect the records on each side.** Correct missing or duplicated keys. Review rows present on just one side. Then check the planned rows against both files. A blank cell, an explicit `Not reported` label and an absent row have different meanings. See the [data dictionary](data-dictionary.md#reviewer-comparison).
3. **Read the source.** Check the answer, evidence status and locator together. [Afifi et al. (2023), step 10](https://pmc.ncbi.nlm.nih.gov/articles/PMC10691069/), describe comparing reviewers’ entries and adjudicating differences. Their Epi Info and R example is historical. [CDC](https://www.cdc.gov/epiinfo/index.html) ended Epi Info development and technical assistance in September 2025.
4. **Record the decision.** Save the reviewer, rationale and supporting location. Export before leaving. The decision log retains the latest decision per pair. Keep dated exports separately if the team needs earlier decisions.

The [comparison metrics](methods-and-limitations.md#comparison-metrics) describe the submitted text. The meaning of a match depends on the variable. [Kataoka et al. (2026), Table 5 and Discussion](https://pmc.ncbi.nlm.nih.gov/articles/PMC12823200/), report results by dataset and variable type. They modified the extraction method for Dataset 3. The batch result therefore cannot measure how an unchanged method would perform on unseen data. Likewise, comparisons here cannot establish source accuracy or certainty of evidence.

### How to check an archive

| What the recipient has | What to check | What a match establishes |
| --- | --- | --- |
| The audit ZIP | The [verifier](../evidencetrail/bundle.py) checks the manifest, paths, sizes and SHA-256 digests without extracting files. | The payload matches the enclosed manifest. Someone could replace both together. |
| The ZIP and a digest obtained independently from a trusted record | Supply the expected 64 hexadecimal characters with `--expected-sha256`. Inspect `external_reference.matches` separately from `consistent`. | The digest of the received ZIP matches the supplied reference. The recipient must still establish who provided the reference and how it was kept. |

The [Python exporter](../evidencetrail/reports.py) writes a custom `artifact-manifest.json`. [RFC 8493 §5.4](https://www.rfc-editor.org/rfc/rfc8493#section-5.4) explains the integrity limits of package manifests. EvidenceTrail does not implement the BagIt format. [Python’s hashlib documentation](https://docs.python.org/3.12/library/hashlib.html) specifies the byte and digest operations. Neither check authenticates the author. The [worked handoff](practical-use.md) uses a synthetic archive, and the [CLI](../evidencetrail/verify_bundle.py) distinguishes a mismatch from an invalid package.

## Changes made

- **Reviewer comparison.** The [browser](site.mjs) groups values, statuses and source locations by reviewer. Both the browser and the [Python app](../app.py) show how two complete-looking tables can omit the same field. The [worked comparison](reviewer-workflow.md) gives the counts behind each rate.
- **Audit handoff.** The Python app includes a payload manifest. The optional whole-ZIP comparison lets a recipient check a separate reference. The [verification tests](../tests/test_bundle_verification.py) cover mismatches and invalid inputs.

## Remaining work

Compare both tables with a list of expected fields kept outside the app. Teams that need authenticated delivery or a full decision history must also maintain those records separately. A future evaluation could give reviewers the same reports and measure which omissions they find, whether their corrections agree with a reference extraction and how long the work takes.

## Limits of this review

The October appraisal used the first 12,000 of 36,578 body characters for Kataoka et al. and could not retrieve the full article for Gartlehner et al. The December update checked the methods, results and limitations in the article text for Kataoka et al. and Afifi et al. It used PubMed abstracts for the other six papers in the [reference audit](reference-audit.json), including Gartlehner and Taffache. Supplements were outside this check.

This targeted review used one database, English search terms and one screening pass. It had no preregistration, independent second screen or comprehensive search for all prior papers. Publication and indexing delays can affect coverage. A separate evaluation with reviewers and reference extractions would be needed to measure whether EvidenceTrail saves time or reduces errors.
