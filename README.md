# Before They Crash website (draft, not deployed)

This is a static site with no build step needed to host it. The source data and generator are in /workspace/btc-website-tools/ (data.py and build.py). Run `python3 build.py` to rebuild.

- index.html: skippable nurse intro (about 3.3 s, plays once per session, skipped when the visitor has reduced motion turned on), then the FREE cards, the books (hover or tap to see preview pages, prices, Amazon links), and the coming-soon volumes.
- free/*.html: one page per RN-cleared free card. Each has a big title, a page-1 preview, and the Google Drive download.
- Hosting plan, pending Rory's OK: a GitHub Pages repo under beforetheycrash-sketch, set up the same way as beforetheycrash-teleprompter. All paths are relative, so it works under /<repo>/.
