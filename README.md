# PackCheck
A local supplier price review pack for Knolo MCP. A case fell from $24 to $18, yet the cost of a bottle went up 50%. What changed? Six bottles replaced twelve. This pack helps an agent explain the discrepancy and flag the source rows for a buyer.

## Try it

Use Node 26 and npm. The repo includes a pinned V5 image, five small reference cards, a read-only policy and a portable receipt for the query **hidden unit increase**. All inputs are synthetic. No API key, model or hosted database is needed.

    npm ci --ignore-scripts
    npm test

The test runs ten pricing cases, rebuilds the image in memory and checks the exact bytes against the included image. It mounts that image through @knolo/mcp over stdio, tests five phrase searches and one missing term, then exports, verifies and cites a fresh search receipt. It also checks the saved outputs for the bundled receipt. New audit runs get their own receipt IDs. Machine-specific paths stay under the ignored .work directory.

To check just the included receipt from the project directory, run

    node_modules/.bin/knolo receipt verify receipt.json --pack packcheck.knolo
    node_modules/.bin/knolo receipt cite receipt.json --pack packcheck.knolo

Compare with [verify.txt](verify.txt), [cite.txt](cite.txt) and [pin.json](pin.json). The receipt verifies retrieval integrity. The calculation is independently exercised in cases.mjs. Neither authenticates an external quotation.

## Adapt it

Start with one old row and a single supplier revision. Pass both to compare() using the schema in cases.mjs. Preserve SKU strings. Amounts are positive safe integers in cents and counts represent discrete units. The returned change is a signed numerator and positive denominator expressed as strings. The unit cost comparison uses integer cross products, so even an increase smaller than a displayed cent is detectable.

| Cases | Try asking the agent about | Decision |
|---|---|---|
| P01 | hidden unit increase | Check the new order multiple and show both rows |
| P02–03 | identifier collision | Hold unmatched or duplicated identifiers |
| P04–06 | commercial basis | Reconcile currency, tax treatment and item type |
| P07–08 | missing quantities | Request corrected rows |
| P09–10 | rounding masks | Detect sub-cent increases and unchanged rates with changed packs |

These examples assume a unique old SKU, an already established product identity and a single price tier. Do not infer a deletion or apply a price automatically. To create a new edition, change only the named reference files, remove the old demo receipt in your own working copy, run `node demo.mjs --build`, review the changed pin and outputs, then run the tests again.

## Provenance

Original synthetic example for [Knolo challenge 294](https://github.com/HiveForensics-AI/knolo-core/issues/294), lane 3. Codex authored and tested the pack and code for entrant JC230903. Built with the Knolo V5 core constructor, MCP and CLI. Distributed under [Apache-2.0](LICENSE).
