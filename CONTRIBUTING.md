# Contributing

Open an issue for a bug or feature. Include a minimal color pair or CSS snippet, the expected behavior, and the browser you used. Use sample values you can share publicly.

To work on a fix, serve `docs/` with `python -m http.server 8080 --directory docs`. Run `node --test tests/colors.test.cjs` before opening a pull request. For UI changes, include how you tested the relevant workflow with a keyboard and at a narrow viewport.

GitHub Actions runs the unit suite and exercises the audit, checker, export and palette in Chromium. Keep production code dependency-free and add test cases when changing contrast math or token parsing.
