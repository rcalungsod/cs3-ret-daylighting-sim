# Optional Fab Assets

The website does not need Fab assets to run. Marketplace files are intentionally
not repackaged here: a zero-dollar listing can still have license conditions
that restrict redistribution of raw source files.

Candidate listings located during project preparation:

- [Creative Characters FREE](https://www.fab.com/listings/94fd60a2-5659-4fc4-af1d-a8cdd2681c2e)
- [Cartoon City Free](https://www.fab.com/listings/e41364e1-c811-40db-85f5-84441192591d)
- [Cartoon Lowpoly Small City Free Pack](https://www.fab.com/listings/c7ababf6-3685-4309-93f4-73a7d80aaa51)

Before adding a Fab download:

1. Sign in to Fab and open the current listing.
2. Confirm the price, standard license tier, attribution terms, and whether raw
   file redistribution is permitted.
3. Download the GLB/glTF version when available.
4. Preserve its license and credits in a subfolder here.
5. Optimize very large textures and models before using them on the web.
6. Update `ASSET_MANIFEST.csv` and `CREDITS.md`.

Do not replace the default CC0 assets unless you also update the loading paths
in `js/scene.js`.
