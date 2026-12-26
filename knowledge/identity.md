# Identifier collision and duplicate rows
An identifier is a string. Preserve leading zeroes and case. Never silently convert 0012 to 12. Repeated keys on either side require review before comparison. Do not select the first, cheapest or last entry automatically.

P02. Old key 0012 has no exact candidate when only 12 appears. Return UNMATCHED. P03. Two new rows with identical keys but different quantities produce DUPLICATE. Report every row reference. Missing from a revision does not mean discontinued.
