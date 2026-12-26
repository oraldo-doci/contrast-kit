// Opaque sRGB colors. Compare unrounded ratios against WCAG 2.2 thresholds.
function normalize(s) {
  let v = s.trim().replace(/^#/, "");
  if (/^[a-f0-9]{3}$/i.test(v)) v = [...v].map((x) => x + x).join("");
  return /^[a-f0-9]{6}$/i.test(v) ? "#" + v.toUpperCase() : null;
}
const rgb = (h) =>
  h
    .slice(1)
    .match(/../g)
    .map((c) => parseInt(c, 16));
const hex = (arr) =>
  "#" +
  arr
    .map((v) =>
      Math.max(0, Math.min(255, Math.round(v)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")
    .toUpperCase();
const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const encoded = (c) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const light = (h) => rgb(h).map((x) => linear(x / 255));
const luminance = (h) => dot(light(h), [0.2126, 0.7152, 0.0722]);
function contrast(a, b) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function mix(a, b, t) {
  const end = rgb(b);
  return hex(rgb(a).map((v, i) => v + (end[i] - v) * t));
}
function adjust(a, b, min = 4.5) {
  for (let i = 0; i <= 255; i++)
    for (const target of ["#000000", "#FFFFFF"]) {
      const c = mix(a, target, i / 255);
      if (contrast(c, b) >= min) return c;
    }
  return null;
}
// Machado, Oliveira & Fernandes (2009), full severity, applied in linear RGB.
const matrices = {
  Protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  Deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  Tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};
function simulate(h, mode) {
  if (mode === "Grayscale")
    return hex(Array(3).fill(255 * encoded(luminance(h))));
  if (!matrices[mode]) return h;
  return hex(matrices[mode].map((row) => 255 * encoded(dot(row, light(h)))));
}
function palette(seed) {
  return [
    0.94, 0.84, 0.68, 0.48, 0.24, 0, -0.18, -0.36, -0.56, -0.76, -0.88,
  ].map((t) => mix(seed, t > 0 ? "#FFFFFF" : "#000000", Math.abs(t)));
}
function parseTokens(css) {
  const entries = new Map(),
    ignored = [];
  for (const part of css.replace(/\/\*[\s\S]*?\*\//g, "").split(/[;{}]/)) {
    if (!part.trim()) continue;
    const m = part.trim().match(/^(--[\w-]+)\s*:\s*(#[\da-f]+)$/i);
    if (!m || !normalize(m[2])) {
      if (!part.trim().startsWith(":root")) ignored.push(part.trim());
      continue;
    }
    entries.set(m[1], normalize(m[2]));
  }
  return { entries: [...entries], ignored };
}
function audit(entries) {
  return entries
    .flatMap(([n, a], i) =>
      entries
        .slice(i + 1)
        .map(([m, b]) => ({ n, a, m, b, ratio: contrast(a, b) })),
    )
    .sort((x, y) => x.ratio - y.ratio);
}
if (typeof module !== "undefined")
  module.exports = {
    normalize,
    contrast,
    adjust,
    simulate,
    palette,
    parseTokens,
    audit,
  };
