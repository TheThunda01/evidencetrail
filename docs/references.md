# References and source roles

[Extraction workflows](#extraction-workflows) · [Evaluation studies](#evaluation-studies) · [Review guidance](#review-guidance) · [Related software](#related-software) · [Files and hosting](#files-and-hosting)

Updated 11 December 2026. The [methods guide](literature-review.md) connects these sources to specific decisions about comparing tables and checking exports. The [reference audit](reference-audit.json) records access, versions and corrections. The [December search log](search-update-03.json) lists all four records returned by the follow-up search.

## Research and methodological articles

The appraisal used article text for Afifi et al. and Kataoka et al. and PubMed abstracts for the other six papers. It did not assess supplementary files. Each result describes the workflow studied in that paper.

### Extraction workflows

<a id="pmid-37286149"></a>
**Roland Brian Büchter et al. (2023).** Systematic reviewers used various approaches to data extraction and expressed several research needs: a survey. *Journal of Clinical Epidemiology*, 159, 214–224. [DOI 10.1016/j.jclinepi.2023.05.027](https://doi.org/10.1016/j.jclinepi.2023.05.027) · [PubMed 37286149](https://pubmed.ncbi.nlm.nih.gov/37286149/)

Of 162 survey respondents, 83% used spreadsheets and 65% used adapted extraction forms. Respondents volunteered. The survey cannot establish how often all review teams use these approaches.

<a id="pmid-39764599"></a>
**Lijun Tang et al. (2025).** Effects of double data extraction on errors in evidence synthesis: a crossover, multicenter, investigator-blinded, randomized controlled trial. *Postgraduate Medical Journal*, 101(1197), 603–611. [DOI 10.1093/postmj/qgae195](https://doi.org/10.1093/postmj/qgae195) · [PubMed 39764599](https://pubmed.ncbi.nlm.nih.gov/39764599/)

Cross-checking reduced errors in a binary adverse-outcome task, and some errors remained. The trial included 100 participants. Study-level and cell-level error rates use different denominators.

<a id="pmid-38041161"></a>
**Mohamed Afifi, Henrik Stryhn, Javier Sanchez (2023).** Data extraction and comparison for complex systematic reviews: a step-by-step guideline and an implementation example using open-source software. *Systematic Reviews*, 12(1), 226. [DOI 10.1186/s13643-023-02322-1](https://doi.org/10.1186/s13643-023-02322-1) · [PubMed 38041161](https://pubmed.ncbi.nlm.nih.gov/38041161/) · [Article text](https://pmc.ncbi.nlm.nih.gov/articles/PMC10691069/)

Step 10 describes comparing two reviewers’ entries and resolving differences in a workflow using Epi Info and R. A worked methods example cannot establish the accuracy of EvidenceTrail.

### Evaluation studies

<a id="pmid-43098531"></a>
**Paolo Taffache (2026).** External Validation of Stateless Large Language Model Data Extraction for Systematic Review Reconstruction. *Methods of Information in Medicine*, 5 December 2026, online ahead of print. [DOI 10.1055/a-3015-1202](https://doi.org/10.1055/a-3015-1202) · [PubMed 43098531](https://pubmed.ncbi.nlm.nih.gov/43098531/)

In a fixed set of 15 trial reports, 821 entries met both the exact content and source support criteria. That is 91.53% of 897 returned positive claims and 49.55% of 1,657 evaluable cells. The authors reported completeness separately as 54.13%. The tested extraction method used one fixed corpus. These figures cannot estimate accuracy, completeness or reviewer agreement in EvidenceTrail.

<a id="pmid-41183336"></a>
**Gerald Gartlehner et al. (2025).** Artificial Intelligence-Assisted Data Extraction With a Large Language Model: A Study Within Reviews. *Annals of Internal Medicine*, 178(12), 1763–1771. [DOI 10.7326/ANNALS-25-00739](https://doi.org/10.7326/ANNALS-25-00739) · [PubMed 41183336](https://pubmed.ncbi.nlm.nih.gov/41183336/)

Missed items were the most frequent error in both approaches across six reviews, 63 studies and 9,341 data elements. A person checked the automated extractions. The authors noted judgment in classifying errors. These estimates apply to the approaches they tested.

<a id="pmid-41626895"></a>
**Yuki Kataoka et al. (2026).** Automating the data extraction process for systematic reviews using GPT-4o and o3. *Research Synthesis Methods*, 17(1), 42–62. [DOI 10.1017/rsm.2025.10030](https://doi.org/10.1017/rsm.2025.10030) · [PubMed 41626895](https://pubmed.ncbi.nlm.nih.gov/41626895/) · [Article text](https://pmc.ncbi.nlm.nih.gov/articles/PMC12823200/)

The authors report different results by variable type and dataset. Table 5 compares the original and modified batch methods on Dataset 3. The authors changed the method for Dataset 3. The revised result cannot serve as a test of an unchanged method on unseen data.

<a id="pmid-41396533"></a>
**Thorben Jansen et al. (2025).** Data extraction by generative artificial intelligence: Assessing determinants of accuracy using human-extracted data from systematic review databases. *Psychological Bulletin*, 151(10), 1280–1306. [DOI 10.1037/bul0000501](https://doi.org/10.1037/bul0000501) · [PubMed 41396533](https://pubmed.ncbi.nlm.nih.gov/41396533/)

Accuracy varied by variable. More detailed definitions were associated with higher accuracy. The study used human reference extractions. The association does not establish causality.

<a id="pmid-38895747"></a>
**Amanda Konet et al. (2024).** Performance of two large language models for data extraction in evidence synthesis. *Research Synthesis Methods*, 15(5), 818–824. [DOI 10.1002/jrsm.1732](https://doi.org/10.1002/jrsm.1732) · [PubMed 38895747](https://pubmed.ncbi.nlm.nih.gov/38895747/)

Document parsing and the supplied input affected results in a ten-article model comparison. The comparison was small and training-data overlap was unknown.

## Guidance, standards, and software

### Review guidance

<a id="cochrane-05"></a>
**[Chapter 5: Collecting data](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-05)** · Li T, Higgins JP, Deeks JJ (2024) · Handbook v6.5

Link reports to studies, pilot the form and plan how reviewers will resolve differences. Chapter updated October 2019, cited in Handbook version 6.5 (2024).

<a id="jbi-2024"></a>
**[JBI Manual for Evidence Synthesis](https://jbi-global-wiki.refined.site/download/attachments/355599504/JBI%20Manual%20for%20Evidence%20Synthesis%202024.pdf)** · Aromataris E, Lockwood C, Porritt K, Pilla B, Jordan Z, editors (2024) · March 2024

Section 10.2.7 recommends testing a scoping review form on two or three sources with at least two team members and allows transparent alternatives. March 2024 edition, printed page 170. Section numbers can change between editions.

<a id="cochrane-14"></a>
**[Chapter 14: Completing Summary of findings tables and grading the certainty of the evidence](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-14)** · Schünemann HJ et al. (2024) · Handbook v6.5

GRADE assesses certainty for each outcome across a body of evidence. Chapter updated August 2023. A count of completed fields cannot establish certainty.

### Related software

<a id="covidence-extraction-1"></a>
**[How to do comparison and consensus in Extraction 1](https://support.covidence.org/en/help/comparison-and-consensus)** · Covidence (2026) · Updated 2026-08-16

In Extraction 1, blank fields or different entries require a consensus decision. These instructions apply to Extraction 1.

<a id="covidence-extraction-2"></a>
**[How to do comparison and consensus in Extraction 2](https://support.covidence.org/help/consensus-9831e0af)** · Covidence (2026) · Updated 2026-08-14

In Extraction 2, when both reviewers leave a field blank, the software raises no conflict. These instructions apply to Extraction 2. A shared blank can still merit review.

<a id="redcap"></a>
**[REDCap software](https://projectredcap.org/software/)** · REDCap Consortium

REDCap supports data dictionaries, online surveys and databases. Features depend on the implementation.

<a id="epi-info"></a>
**[Epi Info product notice](https://www.cdc.gov/epiinfo/index.html)** · Centers for Disease Control and Prevention (2025)

CDC reports that Epi Info product development and technical assistance ended in September 2025. The example in Afifi et al. describes a historical workflow.

<a id="asreview-repository"></a>
**[ASReview LAB repository](https://github.com/asreview/asreview)** · ASReview developers · Version 3

ASReview uses human screening labels to prioritize records. Screening order is separate from the comparison of extracted values.

<a id="revtools"></a>
**[revtools: Tools to support research synthesis in R](https://github.com/mjwestgate/revtools)** · Westgate MJ and contributors

The project describes importing, deduplicating and interactively displaying bibliographic records in R. The README describes version 0.4.1.

<a id="revman"></a>
**[RevMan](https://www.cochrane.org/products-and-services/review-writing-software)** · Cochrane

Cochrane describes study-data management, analysis and reporting features. The product page describes its features without comparing outcomes against EvidenceTrail.

### Files and hosting

<a id="rfc8493"></a>
**[The BagIt File Packaging Format (V1.0)](https://www.rfc-editor.org/rfc/rfc8493)** · Kunze J, Littman J, Madden E, Scancella J, Adams C (2018) · RFC 8493

Section 5.4 distinguishes integrity checks with manifests from protection against deliberate changes. EvidenceTrail uses a custom ZIP manifest. It does not implement BagIt.

<a id="python-hashlib"></a>
**[hashlib — Secure hashes and message digests](https://docs.python.org/3.12/library/hashlib.html)** · Python Software Foundation · Python 3.12 documentation

SHA-256 hashes byte inputs and can emit hexadecimal digests. A digest alone cannot identify the sender or establish the accuracy of a file’s contents.

<a id="github-pages-privacy"></a>
**[What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)** · GitHub

GitHub Pages logs visitor IP addresses even without sign-in. The host receives page requests even when selected CSV files remain in browser memory.

<a id="github-pages-publishing"></a>
**[Configuring a publishing source for your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)** · GitHub

A branch can publish from its root or its docs folder. The publishing source and branch depend on repository settings and permissions.
