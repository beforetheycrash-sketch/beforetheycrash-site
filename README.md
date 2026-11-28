# Before They Crash website v2 (draft, not deployed)

This is v2 of the static site. It adds big Instagram and TikTok Follow buttons on the home page, every free page, and the footer. Nothing has been published from this folder.

This is a static site with no build step needed to host it. Rebuild only with:

    python3 /workspace/btc-website-tools/build_v2.py

That writes into `/workspace/btc-website-v2/` only. Do not run `build.py` (that targets the original `/workspace/btc-website/` folder).

- index.html: skippable nurse intro (about 3.3 s, plays once per session, skipped when the visitor has reduced motion turned on), then a Follow along section (Instagram and TikTok), the FREE cards, the books (hover or tap to see preview pages, prices, Amazon links), and the coming-soon volumes.
- free/*.html: one page per RN-cleared free card. Each has a big title, a page-1 preview, the Google Drive download, and the same Follow buttons.
- Hosting plan, pending Rory's OK: a GitHub Pages repo under beforetheycrash-sketch, set up the same way as beforetheycrash-teleprompter. All paths are relative, so it works under /<repo>/.
