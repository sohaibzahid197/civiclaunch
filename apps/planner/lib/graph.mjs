// Layered dependency map. Columns = how many prerequisites deep a step is.
// Built with DOM APIs only (no innerHTML), so authority text can never become markup.
const NS = "http://www.w3.org/2000/svg";
const el = (tag, attrs = {}, text) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (text !== undefined) n.textContent = text;
  return n;
};

export function layout(steps) {
  const byId = new Map(steps.map(s => [s.rule_id, s]));
  const depth = new Map();
  const d = (id, seen = new Set()) => {
    if (depth.has(id)) return depth.get(id);
    if (seen.has(id)) return 0;
    seen.add(id);
    const s = byId.get(id);
    const v = s.waits_for.filter(w => byId.has(w)).reduce((m, w) => Math.max(m, d(w, seen) + 1), 0);
    depth.set(id, v); return v;
  };
  steps.forEach(s => d(s.rule_id));
  const cols = [];
  for (const s of steps) (cols[depth.get(s.rule_id)] ||= []).push(s);
  return { cols, depth };
}

export function renderGraph(container, steps, colors, { onSelect, highlight = new Set() } = {}) {
  container.replaceChildren();
  if (!steps.length) { container.append(Object.assign(document.createElement("p"), { className: "empty", textContent: "No outstanding requirements to map." })); return; }
  const { cols } = layout(steps);
  const W = 228, H = 64, GX = 64, GY = 18, PAD = 16;
  const width = PAD * 2 + cols.length * W + (cols.length - 1) * GX;
  const height = PAD * 2 + Math.max(...cols.map(c => c.length)) * (H + GY) - GY;
  const svg = el("svg", { viewBox: `0 0 ${width} ${height}`, width, height, role: "img", "aria-label": "Dependency map of your launch steps" });
  const pos = new Map();
  cols.forEach((col, ci) => col.forEach((s, ri) => pos.set(s.rule_id, { x: PAD + ci * (W + GX), y: PAD + ri * (H + GY) })));
  const defs = el("defs");
  const marker = el("marker", { id: "arrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" });
  marker.append(el("path", { d: "M0,0 L10,5 L0,10 z", class: "g-arrowhead" }));
  defs.append(marker); svg.append(defs);
  for (const s of steps) for (const w of s.waits_for) {
    const a = pos.get(w), b = pos.get(s.rule_id); if (!a || !b) continue;
    const x1 = a.x + W, y1 = a.y + H / 2, x2 = b.x - 4, y2 = b.y + H / 2, mx = (x1 + x2) / 2;
    const cross = steps.find(t => t.rule_id === w)?.authority !== s.authority;
    svg.append(el("path", { d: `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`, class: `g-edge${cross ? " g-cross" : ""}`, "marker-end": "url(#arrow)" }));
  }
  for (const s of steps) {
    const { x, y } = pos.get(s.rule_id);
    const g = el("g", { class: `g-node${highlight.has(s.rule_id) ? " g-hot" : ""}${s.status === "NEEDS_INFO" ? " g-info" : ""}`, tabindex: 0, role: "button", "aria-label": `${s.authority}: ${s.title}` });
    g.append(el("rect", { x, y, width: W, height: H, rx: 10, class: "g-box" }));
    g.append(el("rect", { x, y, width: 6, height: H, rx: 3, fill: colors[s.authority] || "#888" }));
    g.append(el("text", { x: x + 16, y: y + 20, class: "g-auth" }, `${s.n}. ${s.authority}${s.status === "NEEDS_INFO" ? " · needs info" : ""}`));
    const words = s.title.split(" "); let line = "", lines = [];
    for (const w of words) { if ((line + " " + w).trim().length > 30) { lines.push(line.trim()); line = w; } else line += " " + w; }
    lines.push(line.trim()); if (lines.length > 2) { lines = lines.slice(0, 2); lines[1] = lines[1].replace(/.{0,2}$/, "…"); }
    lines.forEach((t, i) => g.append(el("text", { x: x + 16, y: y + 38 + i * 15, class: "g-title" }, t)));
    const title = el("title", {}, s.title); g.append(title);
    g.addEventListener("click", () => onSelect?.(s.rule_id));
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect?.(s.rule_id); } });
    svg.append(g);
  }
  container.append(svg);
}
