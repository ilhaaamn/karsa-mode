import { paper, pngExport } from "./png.ts";
import { playback } from "./playback.ts";
import { inspection } from "./inspector.ts";
import { navigation } from "./navigation.ts";
import { check } from "./schema.ts";
function html<K extends keyof HTMLElementTagNameMap>(
  name: K,
  parent: HTMLElement,
  text = "",
) {
  const element = document.createElement(name);
  element.textContent = text;
  parent.append(element);
  return element;
}
html(
  "style",
  document.head,
  `
*{box-sizing:border-box}
body{margin:0;background:#101318;color:#eff4fa;font:14px system-ui;display:flex;flex-direction:column;height:100dvh;color-scheme:dark}
header,footer{background:#151920;padding:15px 24px;display:flex;gap:16px;align-items:center;flex-wrap:wrap;border-bottom:1px solid #2b333e}
dialog{color:#eff4fa;background:#171e26;border:1px solid #455464;border-radius:14px;padding:24px;max-width:min(360px,92vw)}dialog::backdrop{background:#05080bb0}dialog h2{margin:0 0 16px;font-size:18px}dialog label{display:block;margin:12px 0}dialog select{margin-right:8px}dialog button:last-child{background:#86e2d1;color:#101318;border-radius:6px}dialog button:disabled{opacity:.5}dialog p{color:#f1c17f}
strong{letter-spacing:-.5px;font-size:18px}
strong:before{content:'◈';color:#66e8d2;margin-right:9px}
h1{font-size:15px;font-weight:500;color:#bcc9d9;margin:0 auto 0 0}
input[type=search],select,label{font:inherit;background:#202832;color:inherit;border:1px solid #3e4a59;border-radius:8px;padding:8px 12px;cursor:pointer;max-width:100%}
label{color:#8bf6df}
label:focus-within{outline:2px solid}
#open{position:absolute;opacity:0;width:1px;height:1px}
nav{padding:6px 20px;color:#a8b8c9;white-space:nowrap;overflow:auto;flex-shrink:0}
button{cursor:pointer;background:none;border:0;color:#8bf6df;font:inherit;padding:6px 10px}
button[aria-current]{color:white;margin-right:14px}
[role=button]{cursor:pointer}
[aria-pressed=true]>rect:first-child{stroke:#75decf;stroke-width:3}
.canvas{display:flex;min-height:0;flex:1}
main{min-width:0;touch-action:none;overflow:auto;flex:1;background-image:radial-gradient(#252b34 1px,transparent 1px);background-size:18px 18px;display:grid}
svg{margin:auto;display:block;max-width:100%;height:auto}
aside{width:min(305px,30vw);background:#171d25;border-left:1px solid #34414e;overflow:auto;overflow-wrap:anywhere;padding:18px;line-height:1.5}
aside:empty{display:none}
aside button{float:right}
.explore{margin:8px 0}.explore small{display:block}.explore button{float:none;text-decoration:underline}
[data-unrelated]{opacity:.22}
#possibilities:not(:empty){padding:6px 12px;max-height:22vh;overflow:auto;overflow-wrap:anywhere}
#possibilities button{border:1px solid currentColor;border-radius:6px;margin-left:8px}
aside h2{font-size:18px;margin:0 0 4px}
aside h3,aside small{font:12px monospace;letter-spacing:1px;text-transform:uppercase;color:#83dcca}
aside h3{margin:20px 0 6px}
aside p{margin:6px 0;color:#d0dae7}
summary{cursor:pointer;color:#b8c6d8}
details{overflow-wrap:anywhere}
aside details{margin-top:20px}
body>details{padding:6px 28px 10px;max-height:20vh;overflow:auto;font-size:13px}
body>details p{margin:5px 14px}
[aria-pressed=true]>polyline{stroke-width:4}
[role=button]:focus-visible{outline:2px solid #f4c988;outline-offset:2px}
#simulation{background:#171e26;border-top:1px solid #34414e;padding:10px 22px;max-height:30vh;overflow:auto;flex-shrink:0}
#simulation div{display:flex;align-items:center;flex-wrap:wrap;gap:5px}
#simulation select{margin:0;padding:6px 9px}
#simulation small{color:#aab8cc;margin-left:auto}
#simulation button{border:1px solid #3e4a59;border-radius:6px}
#simulation button:first-of-type{background:#86e2d1;color:#101318;font-weight:600}
#simulation button:disabled{opacity:.5;cursor:default}
#simulation output{display:block;padding-top:7px;color:#d7e0ec;overflow-wrap:anywhere}
[data-trace=idle]:not([aria-pressed=true]){opacity:.38}
[data-trace=complete] polyline[marker-end]{stroke:#55ab9f;stroke-width:2.5}
[data-trace=active] polyline[marker-end]{stroke:#98ffeb;stroke-width:4}
[data-trace=active] text{fill:#98ffeb;font-weight:600}
.packet{pointer-events:none;fill:#dffffa;stroke:#158b80;stroke-width:2}
@media(max-width:760px){#simulation{padding:6px 10px;font-size:12px}#simulation button{padding:5px 7px}#simulation small{margin-left:0}}
footer{border-top:1px solid #2b333e;color:#a8b8c9;font-size:12px;gap:24px}
[role=alert]:not(:empty){padding:10px 24px;background:#36261b;color:#ffc079;max-height:90px;overflow:auto;overflow-wrap:anywhere}
@media(max-width:760px){.canvas{flex-direction:column}aside{width:100%;max-height:42%;padding:12px;border-top:1px solid #34414e}body>details{padding:5px 14px}nav{padding:5px}header,footer{padding:10px;gap:8px}h1{width:100%;order:3}select{max-width:42vw;margin-left:auto}}
h1{overflow-wrap:anywhere}
@media(max-height:620px),(max-width:360px){
 header,footer,#simulation div{flex-wrap:nowrap;overflow:auto;padding:4px;gap:5px}
 header>*,footer>*,#simulation div>*{flex-shrink:0;white-space:nowrap}
 h1{width:auto}nav,#simulation{padding:3px}
 #simulation{max-height:25vh}#simulation output{padding-top:2px}
 footer{font-size:11px;gap:12px}
}
.light{color-scheme:light;background:#fafaf7;color:#192530}
.light :is(header,footer,aside,#simulation,dialog){background:#edf1f3;color:#192530}
.light :is(input,select,label){background:white;color:#192530}
.light :is(button,aside small,aside h3,summary,strong:before){color:#00665b}
.light :is(h1,aside p,#simulation output,#simulation small){color:#36495b}
.light dialog p{color:#88520c}
.light main{background-image:radial-gradient(#d6dcdf 1px,transparent 1px)}
.light [role=button]:focus-visible{outline-color:#88520c}
.light [data-drill] circle{fill:#c6eee9}
${Object.entries(paper)
  .map(
    ([dark, light]) =>
      `.light [fill="${dark}"]{fill:${light}}.light [stroke="${dark}"]{stroke:${light}}`,
  )
  .join("")}
.light [aria-pressed=true]>rect:first-child,.light [data-trace=complete] polyline[marker-end]{stroke:#00665b}
.light [data-trace=active] polyline[marker-end]{stroke:#88520c}
.light [data-trace=active] text{fill:#88520c}
.light footer span{color:#36495b!important}

`,
);
const header = html("header", document.body);
html("strong", header, "Blueprint");
const heading = html("h1", header);
const search = html("input", header);
search.type = "search";
search.placeholder = "Find view or entity";
search.setAttribute("aria-label", "Find view or entity");
const results = html("div", document.body);
results.style.cssText = "max-height:24vh;overflow:auto";
results.setAttribute("aria-live", "polite");
function clearSearch() {
  search.value = "";
  results.replaceChildren();
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && (search.value || results.childElementCount)) {
    e.stopPropagation();
    clearSearch();
    search.focus();
  }
});
search.onkeydown = (e) => {
  if (e.key === "Enter") results.querySelector("button")?.click();
  if (e.key === "ArrowDown") {
    e.preventDefault();
    results.querySelector("button")?.focus();
  }
};
const select = html("select", header);
select.setAttribute("aria-label", "View");
const file = html("input", html("label", header, "Open JSON"));
file.type = "file";
file.id = "open";
file.accept = ".json";
const alert = html("div", document.body);
alert.setAttribute("role", "alert");
const nav = html("nav", document.body);
nav.setAttribute("aria-label", "View path");
let controller: ReturnType<typeof navigation>;
const context = html("details", document.body);
const canvas = html("div", document.body);
canvas.className = "canvas";
const main = html("main", canvas);
main.tabIndex = 0;
const invalidateExport = pngExport(header, main, () => player?.pause());
const theme = html("button", header, "Light mode");
theme.setAttribute("aria-pressed", "false");
theme.onclick = () =>
  theme.setAttribute(
    "aria-pressed",
    String(document.body.classList.toggle("light")),
  );
const panel = html("aside", canvas);
panel.setAttribute("aria-label", "Inspector");
panel.setAttribute("aria-live", "polite");
const possibilities = html("div", document.body);
possibilities.id = "possibilities";
possibilities.setAttribute("aria-live", "polite");
const bar = html("section", document.body);
bar.id = "simulation";
bar.setAttribute("aria-label", "Scenario playback");
let player: ReturnType<typeof playback>;
const footer = html("footer", document.body);
function svg(
  name: string,
  parent: Element | null,
  attrs: Record<string, any>,
  text = "",
) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attrs))
    element.setAttribute(key, value);
  element.textContent = text;
  parent?.append(element);
  return element;
}
const colors = ["#75decf", "#c2aaff", "#a0b1c7"];
function render(bundle: any, id: string) {
  invalidateExport();
  clearSearch();
  const view = bundle.views.find((v: any) => v.id === id);
  const seq = view.viewType === "sequence";
  const { width, height, nodes, edges, bars, frames } = bundle.layouts[id];
  const root = svg("svg", null, {
    width,
    height,
    viewBox: [0, 0, width, height].join(" "),
    role: "group",
    "aria-label": view.title ?? id,
  });
  root.style.minWidth = Math.ceil(width * 0.72) + "px";
  const state = controller.state();
  function action(target: SVGElement, label: string, run: () => void) {
    target.setAttribute("role", "button");
    target.setAttribute("tabindex", "0");
    target.setAttribute("aria-label", label);
    target.onclick = run;
    target.onkeydown = (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        run();
      }
    };
  }

  possibilities.replaceChildren();
  function exitExplore() {
    if (!possibilities.childElementCount) return;
    possibilities.replaceChildren();
    root
      .querySelectorAll("[data-unrelated]")
      .forEach((el) => el.removeAttribute("data-unrelated"));
    player?.explore(false);
  }
  const info = inspection(
    bundle,
    view,
    panel,
    context,
    (title, { nodes, links }) => {
      player?.explore(true);
      for (const el of root.querySelectorAll<SVGElement>(
        "[data-kind],[data-owner]",
      )) {
        const ids = el.dataset.kind === "edge" ? links : nodes;
        el.toggleAttribute(
          "data-unrelated",
          !ids.has(el.dataset.owner ?? el.dataset.id!),
        );
      }
      possibilities.replaceChildren();
      html(
        "span",
        possibilities,
        "Possible dependencies · " + title + " · Static graph",
      );
      const back = html(
        "button",
        possibilities,
        player ? "Return to trace" : "Exit exploration",
      );
      back.onclick = () => {
        exitExplore();
        root
          .querySelector<SVGElement>("[aria-pressed=true]")
          ?.focus({ preventScroll: true });
      };
    },
  );
  context.open = state.contextOpen;
  context.ontoggle = () => {
    state.contextOpen = context.open;
  };
  function bind(group: SVGElement, item: any, prefix: string) {
    const key = prefix + item.id;
    const show = () => {
      exitExplore();
      info.show(item, key, () => {
        exitExplore();
        panel.replaceChildren();
        group.setAttribute("aria-pressed", "false");
        state.selected = "";
        group.focus({ preventScroll: true });
      });
    };
    group.setAttribute("aria-pressed", String(state.selected === key));
    group.dataset.kind = prefix.slice(0, -1);
    if (state.selected === key) show();
    action(group, prefix === "node:" ? item.label : info.action(item), () => {
      main
        .querySelector("[aria-pressed=true]")
        ?.setAttribute("aria-pressed", "false");
      group.setAttribute("aria-pressed", "true");
      state.selected = key;
      show();
      group.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  }
  function badge(
    child: string,
    label: string,
    anchor: SVGElement,
    x: number,
    y: number,
  ) {
    const target = svg("g", root, {
      "data-drill": child,
      "data-owner": anchor.getAttribute("data-id"),
      transform: "translate(" + x + " " + y + ")",
    });
    svg("circle", target, { r: 13, fill: "#24433f" });
    svg("path", target, {
      d: "M-5 -5L5 5M-4 5H5V-4",
      stroke: colors[0],
      "stroke-width": 2,
      fill: "none",
    });
    action(target, "Explore " + label, () => {
      controller.go(child, true, anchor);
    });
  }
  const defs = svg("defs", root, {});
  colors.forEach((fill, i) => {
    const marker = svg("marker", defs, {
      id: "arrow" + i,
      markerUnits: "userSpaceOnUse",
      markerWidth: 10,
      markerHeight: 10,
      refX: 9,
      refY: 5,
      orient: "auto",
    });
    svg("path", marker, {
      d: i === 0 ? "M0 0L10 5L0 10Z" : "M1 1L9 5L1 9",
      fill: i === 0 ? fill : "none",
      stroke: fill,
      "stroke-width": 1.5,
    });
  });
  for (const f of frames) {
    svg("rect", root, {
      x: f.x,
      y: f.y,
      width: f.width,
      height: f.height,
      fill: "none",
      stroke: "#9b8057",
      rx: 8,
    });
    svg(
      "text",
      root,
      { x: f.x + 12, y: f.y + 20, fill: "#f1c17f", "font-size": 13 },
      f.label,
    );
  }
  if (seq)
    for (const n of nodes) {
      const x = n.x + n.width / 2;
      svg("line", root, {
        x1: x,
        x2: x,
        y1: n.y + n.height,
        y2: height - 12,
        "stroke-dasharray": "4 5",
        stroke: "#596576",
      });
    }
  for (const b of bars)
    svg("rect", root, { ...b, fill: "#2e575b", stroke: "#6cd6c6", rx: 2 });
  const relations = new Map<string, any>(
    (seq ? view.messages : bundle.relationships).map((r: any) => [r.id, r]),
  );
  for (const e of edges) {
    const r = relations.get(e.id);
    const color = ["consume", "publish", "async"].includes(r.kind)
      ? 1
      : ["return", "response"].includes(r.kind)
        ? 2
        : 0;
    const group = svg("g", root, { "data-id": e.id });
    bind(group, r, "edge:");
    const child =
      seq &&
      view.drilldowns?.find((d: any) => d.messageId === e.id)?.childViewId;
    if (child)
      badge(
        child,
        r.label,
        group,
        e.points[0].x + (e.points.at(-1).x < e.points[0].x ? 15 : -15),
        e.points[0].y - 14,
      );
    if (info.boundaries.has("edge:" + e.id)) {
      group.setAttribute("data-boundary", "true");
      svg("circle", group, {
        cx: e.points[0].x,
        cy: e.points[0].y,
        r: 4,
        fill: "#f1c17f",
      });
    }
    svg("polyline", group, {
      points: e.points.map((p: any) => p.x + "," + p.y).join(" "),
      fill: "none",
      stroke: "transparent",
      "stroke-width": 12,
    });
    svg("polyline", group, {
      points: e.points.map((p: any) => p.x + "," + p.y).join(" "),
      stroke: colors[color],
      fill: "none",
      "stroke-width": 1.7,
      "stroke-dasharray": ["none", "3 4", "8 4"][color],
      "marker-end": "url(#arrow" + color + ")",
    });
    svg(
      "text",
      group,
      {
        x: e.labelX,
        y: e.labelY + 4,
        "text-anchor": "middle",
        fill: colors[color],
        stroke: "#101318",
        "stroke-width": 5,
        "paint-order": "stroke",
        "font-size": 13,
      },
      r.label ??
        bundle.events.find((event: any) => event.id === r.eventId)?.label ??
        r.kind,
    );
  }
  const entities = new Map<string, any>(
    bundle.entities.map((e: any) => [e.id, e]),
  );
  for (const n of nodes) {
    const e = entities.get(n.id);
    const group = svg("g", root, {
      "data-id": n.id,
      transform: "translate(" + n.x + " " + n.y + ")",
    });
    svg("rect", group, {
      width: n.width,
      height: n.height,
      rx: 10,
      fill: "#1c232d",
      stroke: "#455464",
    });
    bind(group, e, "node:");
    const child = view.drilldowns?.find(
      (d: any) => d.entityId === n.id,
    )?.childViewId;
    if (child) badge(child, e.label, group, n.x + n.width - 15, n.y + 15);
    if (info.boundaries.has("node:" + n.id)) {
      group.setAttribute("data-boundary", "true");
      svg("rect", group, {
        x: 4,
        y: 10,
        width: 3,
        height: n.height - 20,
        rx: 1.5,
        fill: "#f1c17f",
      });
    }
    const type = e.type;
    const glyph =
      (
        {
          actor: "◎",
          database: "▤",
          eventBus: "≋",
          queue: "≋",
          service: "◇",
          component: "◫",
        } as Record<string, string>
      )[type] ?? "▫";
    svg(
      "text",
      group,
      {
        x: 16,
        y: 22,
        fill: type === "eventBus" ? colors[1] : colors[0],
        "font-size": 11,
        "letter-spacing": 1,
        "font-family": "monospace",
      },
      glyph + "  " + type.replace(/([a-z])([A-Z])/g, "$1 $2").toUpperCase(),
    );
    svg(
      "text",
      group,
      { x: 16, y: 45, fill: "#f4f7fd", "font-size": 15, "font-weight": 600 },
      e.label,
    );
  }
  main.replaceChildren(root);
  footer.replaceChildren();
  html(
    "span",
    footer,
    seq
      ? "Sequence · " + edges.length + " messages"
      : "Graph · " + nodes.length + " entities",
  );
  ["━━  Call / data", "┈┈  Event", "╌╌  Return"].forEach(
    (s, i) => (html("span", footer, s).style.color = colors[i]),
  );
}
function load(raw: string) {
  const bundle = check(JSON.parse(raw));

  select.replaceChildren();
  for (const view of bundle.views)
    html("option", select, view.title ?? view.id).value = view.id;
  select.value = bundle.rootViewId;
  controller?.stop();
  player?.dispose();
  player = playback(bundle, main, bar, (id) => controller.go(id));
  controller = navigation(bundle, main, nav, select, (id) => {
    render(bundle, id);
    player?.enter(id);
  });
  controller.go(bundle.rootViewId, false);
  search.value = "";
  results.replaceChildren();
  const entities = new Map(bundle.entities.map((e) => [e.id, e]));
  search.oninput = () => {
    results.replaceChildren();
    const q = search.value.trim().toLowerCase();
    if (!q) return;
    for (const view of bundle.views) {
      const title = view.title ?? view.id;
      const ids = view.viewType === "graph" ? view.nodes : view.participants;
      function hit(entity?: (typeof bundle.entities)[number]) {
        const result = html(
          "button",
          results,
          entity ? entity.label + " · " + title : title,
        );
        result.onclick = () => {
          clearSearch();
          controller.go(view.id);
          if (!entity) {
            select.focus();
            return;
          }
          const target = main.querySelector<SVGElement>(
            '[data-kind=node][data-id="' + entity.id + '"]',
          )!;
          target.dispatchEvent(new MouseEvent("click"));
          target.focus({ preventScroll: true });
          target.scrollIntoView({ block: "center", inline: "center" });
        };
      }
      if (title.toLowerCase().includes(q)) hit();
      for (const id of ids) {
        const e = entities.get(id)!;
        if ([e.label, e.technology].some((t) => t?.toLowerCase().includes(q)))
          hit(e);
      }
    }
    if (!results.childElementCount) results.textContent = "No matches";
  };
  document.title = heading.textContent = bundle.title;
  alert.textContent = "";
}
let importGeneration = 0;
async function importFile(source?: File) {
  const generation = ++importGeneration;
  try {
    if (!source || !/\.json$/i.test(source.name))
      throw Error("Choose one local JSON file.");
    if (source.size > 5000000) throw Error("File exceeds 5 MB");
    const raw = await source.text();
    if (generation === importGeneration) load(raw);
  } catch (error) {
    if (generation === importGeneration)
      alert.textContent = "Cannot open diagram. " + String(error).slice(0, 350);
  }
}
file.onchange = () => {
  const source = file.files?.[0];
  file.value = "";
  if (source) void importFile(source);
};
document.ondragover = (e) => e.preventDefault();
document.ondrop = (e) => {
  e.preventDefault();
  const files = e.dataTransfer?.files;
  void importFile(files?.length === 1 ? files[0] : undefined);
};
load(document.getElementById("data")!.textContent!);
