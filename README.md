# Contrast Kit

[![Tests](https://github.com/oraldo-doci/contrast-kit/actions/workflows/test.yml/badge.svg)](https://github.com/oraldo-doci/contrast-kit/actions/workflows/test.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-6042dc)](LICENSE)

![Contrast Kit. Check contrast and audit color tokens.](docs/social-preview.png)

[Open Contrast Kit](https://oraldo-doci.github.io/contrast-kit/)

A browser tool for checking text contrast, building color scales and finding hard-to-read combinations in CSS design tokens. Everything runs locally in the browser. No framework, external API or build step.

<details>
<summary>Preview the checker, audit and palette</summary>

![Three views of Contrast Kit, showing a passing contrast ratio, a CSS token audit and an eleven-shade palette.](media/demo.gif)

[Checker screenshot](media/checker.png) · [Audit screenshot](media/audit.png) · [Palette screenshot](media/palette.png)

</details>

## Try it

1. Open **Audit** and paste a set of CSS custom properties, or keep the example.
2. Select a contrast target and switch on **Fails only**. Select a pair to preview its first color as text on the second.
3. Swap the colors if needed. **Adjust text to meet AA** moves the text color toward black or white until it meets 4.5:1.
4. Update the tokens to rerun the audit. Review other affected pairs before exporting.
5. Use **Export CSS** to copy or download the current view's variables.

```css
:root {
  --surface: #ffffff;
  --ink: #271c50;
  --muted: #898698;
  --brand: #6246e9;
}
```

**Palette** creates 11 tints and shades in sRGB with the seed at 500. Select a swatch to check it against whichever of black or white gives better contrast.

## How to interpret results

| Use                                          |    AA |   AAA |
| -------------------------------------------- | ----: | ----: |
| Normal text                                  | 4.5:1 |   7:1 |
| Large text                                   |   3:1 | 4.5:1 |
| Required visual information in UI components |   3:1 |     — |

Large text starts at 18 pt (24 CSS px), or 14 pt (about 18.67 CSS px) when bold. Scores use unrounded relative luminance ratios. The display truncates to two decimal places. The preview size slider does not change the thresholds.

The preview approximates protanopia, deuteranopia, tritanopia and grayscale. It keeps contrast measurements tied to the original colors. Color simulations cannot reproduce any individual's perception.

The audit checks all unordered pairs, including combinations you may never use together. It accepts 2–40 distinct variables with literal three- or six-digit opaque hex values, treating them as one flat collection. Paste a single theme at a time. Later supported definitions override earlier ones. Export includes supported colors only. Changes live in memory until you refresh. Review the exported variables before integrating them.

The checker does not evaluate actual page layouts, alpha blending, CSS inheritance, gradients or full WCAG compliance.

## Local development

Open `docs/index.html` directly or serve the folder locally for clipboard support.

```sh
python -m http.server 8080 --directory docs
```

Open http://localhost:8080. Run the tests with Node.js 20 or later.

```sh
node --test tests/colors.test.cjs
```

- `docs/colors.js` contains contrast math, simulations, palette generation and token parsing.
- `docs/app.js` handles UI events and export.
- GitHub Pages serves `docs/` from the main branch.

See [Contributing](CONTRIBUTING.md) to submit changes and the [roadmap](ROADMAP.md) for planned features.

The application code is available under the [MIT License](LICENSE).

## References

- WCAG 2.2 [minimum contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [enhanced contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html) and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- Machado, Oliveira and Fernandes (2009), [A Physiologically-based Model for Simulation of Color Vision Deficiency](https://doi.org/10.1109/TVCG.2009.113). Full-severity matrices applied in linear RGB.
- Inter is distributed under the [SIL Open Font License](docs/OFL.txt).
