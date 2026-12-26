const $ = (id) => document.getElementById(id);
const levels = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const example = `:root {
  --surface: #FFFFFF;
  --ink: #271C50;
  --muted: #898698;
  --primary: #6246E9;
  --accent: #C5B6FF;
}`;
const format = (n) => (Math.floor(n * 100) / 100).toFixed(2) + ":1";
const badge = (pass) =>
  '<span class="badge' +
  (pass ? "" : " bad") +
  '">' +
  (pass ? "✓ Pass" : "× Fail") +
  "</span>";
const color = (id) => $(id).value.toUpperCase();
let page = "checker",
  selected = null,
  timer;
function toast(message) {
  clearTimeout(timer);
  $("toast").textContent = message;
  $("toast").hidden = false;
  timer = setTimeout(() => ($("toast").hidden = true), 2400);
}
function set(id, value) {
  $(id).value = value;
  $(id + "Hex").value = value.toUpperCase();
  $(id + "Hex").removeAttribute("aria-invalid");
}
function navigate() {
  const requested = location.hash.slice(1);
  page = ["checker", "palette", "audit"].includes(requested)
    ? requested
    : "checker";
  document
    .querySelectorAll("section")
    .forEach((section) => (section.hidden = section.id !== page));
  for (const a of document.querySelectorAll("nav a")) {
    if (a.hash === "#" + page) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  window.scrollTo(0, 0);
  render();
}
function check(a, b) {
  set("fg", a);
  set("bg", b);
  location.hash = "checker";
  navigate();
}
function swatch(h, index, full) {
  const btn = document.createElement("button");
  const black = contrast(h, "#000000"),
    white = contrast(h, "#FFFFFF");
  const ink = black > white ? "#000000" : "#FFFFFF";
  btn.style.background = h;
  btn.style.color = ink;
  btn.title = (full ? "Test pair with " : "Use background ") + h;
  if (full) btn.disabled = !$("seedError").hidden;
  if (full)
    btn.innerHTML =
      "<strong>" +
      levels[index] +
      " · " +
      h +
      "</strong><span>Black " +
      format(black) +
      "</span><span>White " +
      format(white) +
      "</span>";
  else {
    btn.disabled = !$("invalid").hidden;
    btn.setAttribute("aria-label", btn.title);
    if (index === 5) btn.textContent = "✓";
  }
  btn.onclick = () => check(full ? ink : color("fg"), h);
  return btn;
}
function preview() {
  const mode = $("vision").value;
  const a = simulate(color("fg"), mode),
    b = simulate(color("bg"), mode);
  const s = $("sample").style;
  s.color = a;
  s.backgroundColor = b;
  s.setProperty("--text", a);
  s.setProperty("--bg", b);
  $("note").hidden = mode === "Normal vision";
  $("sample").querySelector("h3 + div").style.fontSize = $("size").value + "px";
  $("px").value = $("size").value + " px";
}
function checker() {
  const a = color("fg"),
    b = color("bg"),
    n = contrast(a, b);
  const valid = ["fg", "bg"].every((id) => normalize($(id + "Hex").value));
  $("invalid").hidden = valid;
  $("swap").disabled = !valid;
  $("export").disabled = !valid;
  $("ratio").textContent = valid ? format(n) : "—";
  $("grade").textContent = !valid
    ? "Invalid"
    : n >= 7
      ? "✓ AAA"
      : n >= 4.5
        ? "✓ AA"
        : n >= 3
          ? "Large text only"
          : "Low contrast";
  $("grade").classList.toggle("bad", n < 4.5 || !valid);
  for (const [id, limit] of Object.entries({
    aa: 4.5,
    aaa: 7,
    large: 3,
    large3: 4.5,
    ui: 3,
  })) {
    $(id).innerHTML = valid ? badge(n >= limit) : "—";
  }
  $("fix").hidden = !valid || n >= 4.5;
  $("quick").replaceChildren(...palette(b).map((h, i) => swatch(h, i, false)));
  preview();
}
function tokens() {
  if (page === "palette")
    return palette(color("seed")).map((h, i) => ["--color-" + levels[i], h]);
  if (page === "audit") return parseTokens($("css").value).entries;
  return [
    ["--text", color("fg")],
    ["--background", color("bg")],
  ];
}
function report() {
  const { entries, ignored } = parseTokens($("css").value);
  const valid = entries.length >= 2 && entries.length <= 40;
  $("export").disabled = !valid;
  $("warnings").textContent = [
    valid ? "" : "Provide 2–40 distinct color variables.",
    ignored.length
      ? ignored.length +
        " unsupported declarations skipped. Only literal hex colors are included."
      : "",
  ]
    .join(" ")
    .trim();
  const pairs = valid ? audit(entries) : [];
  const min = Number($("target").value);
  const failures = pairs.filter((p) => p.ratio < min);
  $("summary").textContent =
    failures.length + " of " + pairs.length + " pairs below target";
  const visible = $("fail").checked ? failures : pairs;
  const rows = visible.map(({ n, a, m, b, ratio }) => {
    const row = document.createElement("button");
    row.className = "match";
    row.title = "Open in checker";
    for (const [name, value] of [
      [n, a],
      [m, b],
    ]) {
      const label = document.createElement("span"),
        chip = document.createElement("i");
      chip.style.backgroundColor = value;
      label.append(chip, name);
      row.append(label);
    }
    row.append(format(ratio));
    row.insertAdjacentHTML("beforeend", badge(ratio >= min));
    row.onclick = () => {
      selected = { n, m, original: $("css").value };
      check(a, b);
    };
    return row;
  });
  $("pairs").replaceChildren(...rows);
  if (valid && !rows.length)
    $("pairs").textContent = "Every pair meets this target.";
}
function render() {
  if (page === "checker") {
    checker();
    $("apply").hidden = !selected;
    if (selected)
      $("apply").textContent =
        "Update " + selected.n + " and " + selected.m + " in audit";
    $("apply").disabled = !$("invalid").hidden;
  }
  if (page === "palette") {
    $("seedError").hidden = !!normalize($("seedHex").value);
    $("export").disabled = !$("seedError").hidden;
    $("scale").replaceChildren(
      ...palette(color("seed")).map((h, i) => swatch(h, i, true)),
    );
  }
  if (page === "audit") report();
}
for (const id of ["fg", "bg", "seed"]) {
  const input = $(id + "Hex");
  $(id).oninput = () => {
    set(id, color(id));
    render();
  };
  input.oninput = () => {
    const h = normalize(input.value);
    input.setAttribute("aria-invalid", String(!h));
    if (h) $(id).value = h;
    render();
  };
  input.onchange = () => {
    if (normalize(input.value)) set(id, color(id));
  };
}
$("swap").onclick = () => {
  const a = color("fg");
  set("fg", color("bg"));
  set("bg", a);
  if (selected) [selected.n, selected.m] = [selected.m, selected.n];
  render();
};
$("reset").onclick = () => {
  selected = null;
  for (const id of ["fg", "bg"]) set(id, $(id).defaultValue);
  $("vision").selectedIndex = 0;
  $("size").value = 16;
  render();
};
$("apply").onclick = () => {
  if (!selected) return;
  const changes = new Map([
    [selected.n, color("fg")],
    [selected.m, color("bg")],
  ]);
  $("css").value = selected.original.replace(
    /\/\*[\s\S]*?\*\/|(--[\w-]+)(\s*:\s*)#[a-fA-F0-9]+(?=\s*(?:;|}|$))/g,
    (match, key, space) =>
      changes.has(key) ? key + space + changes.get(key) : match,
  );
  selected = null;
  location.hash = "audit";
  toast("Updated both tokens. Review all affected pairs.");
};
$("fix").onclick = () => {
  set("fg", adjust(color("fg"), color("bg")));
  render();
};
$("vision").onchange = preview;
$("size").oninput = preview;
$("random").onclick = () => {
  set("seed", hex(Array.from({ length: 3 }, () => Math.random() * 255)));
  render();
};
$("use").onclick = () => {
  set("seed", color("bg"));
  render();
};
$("css").value = example;
$("css").oninput = () => {
  selected = null;
  report();
};
$("example").onclick = () => {
  selected = null;
  $("css").value = example;
  report();
};
$("target").onchange = $("fail").onchange = report;
$("export").onclick = () => {
  $("out").value =
    ":root {\n" +
    tokens()
      .map(([name, value]) => "  " + name + ": " + value + ";")
      .join("\n") +
    "\n}";
  $("copied").textContent = "";
  document.querySelector("dialog").showModal();
};
$("close").onclick = () => document.querySelector("dialog").close();
$("download").onclick = () => {
  const link = document.createElement("a");
  link.download = "contrast-kit-" + page + ".css";
  link.href = URL.createObjectURL(
    new Blob([$("out").value], { type: "text/css" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("out").value);
    $("copied").textContent = "Copied CSS";
  } catch {
    $("out").select();
    $("copied").textContent = "Press Ctrl+C or ⌘C to copy.";
  }
};
for (const btn of document.querySelectorAll("[data-copy]"))
  btn.onclick = async () => {
    const id = btn.dataset.copy;
    if (!normalize($(id + "Hex").value)) {
      toast("Enter a valid hex color");
      return;
    }
    try {
      await navigator.clipboard.writeText(color(id));
      toast("Copied " + color(id));
    } catch {
      $(id + "Hex").select();
      toast("Press Ctrl+C or ⌘C to copy.");
    }
  };
window.addEventListener("hashchange", () => {
  if (location.hash !== "#checker") selected = null;
  navigate();
});
navigate();
