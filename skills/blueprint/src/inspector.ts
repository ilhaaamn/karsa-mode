import { reachable } from "./reach.ts";
import type { Source } from "./schema.ts";
type View = Source["views"][number];
type Entity = Source["entities"][number];
type Edge = Source["relationships"][number] & { relationshipId?: string };

function append(parent: HTMLElement, tag: string, text: string) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}
export function inspection(
  bundle: Source,
  view: View,
  panel: HTMLElement,
  context: HTMLElement,
  explore: (title: string, result: ReturnType<typeof reachable>) => void,
) {
  const entities = new Map(bundle.entities.map((e) => [e.id, e]));
  const links = new Map(bundle.relationships.map((r) => [r.id, r]));
  const events = new Map(bundle.events.map((e) => [e.id, e]));
  const label = (key: string) => entities.get(key)!.label;
  const action = (r: Edge) => r.label ?? events.get(r.eventId!)!.label;
  const visible = (v: View): Edge[] =>
    v.viewType === "sequence"
      ? v.messages
      : v.relationships.map((k) => links.get(k)!);
  const edges = visible(view);
  const parent = bundle.views.find((v) =>
    v.drilldowns?.some((d) => d.childViewId === view.id),
  );
  const boundaries = new Map<string, string[]>();
  context.replaceChildren();
  panel.replaceChildren();
  if (parent) {
    const rows = visible(parent).filter((r) => view.boundaryMap?.[r.id]);
    const heading = parent.title ?? parent.id;
    append(
      context,
      "summary",
      heading +
        " · " +
        (rows.length
          ? rows.length + " mapped connection" + (rows.length === 1 ? "" : "s")
          : "No connections mapped"),
    );
    for (const r of rows) {
      const external = view.boundaryMap![r.id];
      const message =
        view.viewType === "sequence"
          ? view.boundaryMessages?.[r.id]
          : undefined;
      const text =
        (r.from === external ? "In from " : "Out to ") +
        label(external) +
        " · " +
        action(r) +
        (message ? " → " + action(edges.find((e) => e.id === message)!) : "");
      append(context, "p", text);
      for (const key of [
        "node:" + external,
        ...(message ? ["edge:" + message] : []),
      ]) {
        boundaries.set(key, [...(boundaries.get(key) ?? []), text]);
      }
    }
  }
  context.hidden = !parent;
  context.removeAttribute("open");
  function show(item: Entity | Edge, key: string, close: () => void) {
    panel.replaceChildren();
    const dismiss = append(panel, "button", "Close");
    dismiss.setAttribute("aria-label", "Close inspector");
    dismiss.onclick = close;
    const isNode = "type" in item;
    const canonical =
      !isNode && item.relationshipId
        ? links.get(item.relationshipId)
        : undefined;
    const event =
      !isNode && item.eventId ? events.get(item.eventId) : undefined;
    append(panel, "h2", isNode ? item.label : action(item));
    if (isNode && view.viewType === "graph") {
      const controls = append(panel, "div", "");
      controls.className = "explore";
      append(controls, "small", "Possible dependencies");
      for (const direction of ["Upstream", "Downstream"] as const) {
        const button = append(controls, "button", direction);
        button.onclick = () =>
          explore(
            direction + " · " + item.label,
            reachable(edges, item.id, direction),
          );
      }
    }
    append(
      panel,
      "small",
      [
        (isNode ? item.type : item.kind).replace(/([a-z])([A-Z])/g, "$1 $2"),
        isNode ? item.technology : "",
        item.protocol ?? canonical?.protocol,
      ]
        .filter(Boolean)
        .join(" · "),
    );
    const desc = item.description ?? canonical?.description;
    if (desc) append(panel, "p", desc);
    function section(title: string, lines: string[]) {
      if (!lines.length) return;
      append(panel, "h3", title);
      for (const line of lines) append(panel, "p", line);
    }
    section("Parent connections", boundaries.get(key) ?? []);
    if (isNode) {
      section(
        "Inputs",
        edges
          .filter((r) => r.to === item.id)
          .map((r) => label(r.from) + " → " + action(r)),
      );
      section(
        "Outputs",
        edges
          .filter((r) => r.from === item.id)
          .map((r) => action(r) + " → " + label(r.to)),
      );
    } else {
      section("Route", [label(item.from) + " → " + label(item.to)]);
      if (event)
        section("Event", [
          event.label + " · " + event.channel,
          ...(event.payloadSummary ? [event.payloadSummary] : []),
        ]);
    }
    const refs = new Set(
      [item.evidence, canonical?.evidence, event?.evidence].filter(Boolean),
    );
    if (refs.size) {
      const details = append(panel, "details", "");
      append(details, "summary", "Source evidence");
      for (const ref of refs) append(details, "p", ref!);
    }
    panel.scrollTop = 0;
  }
  return { show, action, boundaries };
}
