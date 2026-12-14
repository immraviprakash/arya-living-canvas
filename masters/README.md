# Original artwork inventory

The 50 records in index.json cover the 46 original objects, three masks and one intermediate restoration. The master field is the original workspace path. The stored field points to the exact bytes included in this package. Where the production JPEG already contains the unchanged original stream, the ZIP includes one copy. Nothing has been re-encoded.

Before editing any artwork, run `node scripts/restore-masters.mjs` from the project root. This verifies every stored hash, creates the 39 separate working copies and checks all 50 original paths without overwriting files. This step is independent of site rendering. Keep this handover ZIP as an immutable reference.

The source PDF is public/portfolio.pdf because the error view links to it. See ../manifest.json for object IDs, placements, masks and restoration records. See ../docs/ASSETS.md and ../docs/BakBak-Comparison.png for methods and comparisons. Keep this folder outside the web root.
