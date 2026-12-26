const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  normalize,
  contrast,
  adjust,
  simulate,
  palette,
  parseTokens,
  audit,
} = require("../docs/colors");
test("normalize shorthand and reject alpha or malformed values", () => {
  assert.equal(normalize(" #a3f "), "#AA33FF");
  for (const s of ["invalid", "#ggg", "#ffeedd00", "#1234", ""])
    assert.equal(normalize(s), null);
});
test("WCAG boundary values and symmetry", () => {
  assert.equal(contrast("#000000", "#FFFFFF"), 21);
  assert.equal(contrast("#123456", "#123456"), 1);
  assert.ok(contrast("#777777", "#FFFFFF") < 4.5);
  assert.ok(contrast("#767676", "#FFFFFF") >= 4.5);
  assert.equal(contrast("#FF0000", "#FFFFFF"), contrast("#FFFFFF", "#FF0000"));
});
test("AA correction across neutral backgrounds", () => {
  for (let i = 0; i < 256; i++) {
    const bg = "#" + i.toString(16).padStart(2, "0").repeat(3);
    for (const a of [bg, "#c9582b", "#192ab3"]) {
      const fixed = adjust(a, bg);
      assert.ok(contrast(fixed, bg) >= 4.5);
      if (contrast(a, bg) >= 4.5) assert.equal(fixed, a.toUpperCase());
    }
  }
});
test("palette preserves seed and orders shades", () => {
  const colors = palette("#ABC123");
  assert.equal(colors.length, 11);
  assert.equal(colors[5], "#ABC123");
  for (let i = 1; i < colors.length; i++)
    assert.ok(
      contrast(colors[i - 1], "#FFFFFF") <= contrast(colors[i], "#FFFFFF"),
    );
});
test("simulation reference values", () => {
  for (const mode of [
    "Protanopia",
    "Deuteranopia",
    "Tritanopia",
    "Grayscale",
  ]) {
    assert.equal(simulate("#FFFFFF", mode), "#FFFFFF");
    assert.equal(simulate("#000000", mode), "#000000");
  }
  assert.equal(simulate("#FF0000", "Grayscale"), "#7F7F7F");
  assert.equal(simulate("#FF0000", "Protanopia"), "#6D5F00");
});
test("comments, duplicate declarations, skipped formats and sorted pairs", () => {
  const { entries, ignored } = parseTokens(
    ":root{--ink:#bbb;/*--old:#444;*/--paper:#fff;--ink:#000;--brand:#888;--skip:var(--ink)}",
  );
  assert.equal(ignored.length, 1);
  assert.equal(entries.length, 3);
  const pairs = audit(entries);
  assert.equal(pairs.length, 3);
  assert.equal(pairs[2].ratio, 21);
  assert.equal(pairs[0].n, "--paper");
});
