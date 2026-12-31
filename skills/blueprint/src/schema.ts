import { schedule, key } from "./timeline.ts";
import * as z from "zod";
const obj = z.strictObject,
  arr = z.array,
  id = z.string().regex(/^(?!constructor$|prototype$)[a-zA-Z][\w.-]{0,79}$/),
  ids = arr(id),
  label = z
    .string()
    .min(1)
    .max(80)
    .regex(/^[^<>\x00-\x1f]+$/),
  note = z.string().max(500).optional();
const header = { schemaVersion: z.literal(1), title: label, rootViewId: id };
const files = arr(z.string().regex(/^(?:[\w-]+\/)*[\w.-]+\.json$/));
export const manifest = obj({
  ...header,
  modelFiles: files.min(1),
  viewFiles: files.min(1),
  flowFiles: files,
});
const item = {
  id,
  label,
  evidence: note,
  description: note,
  protocol: label.optional(),
};
const endpoints = {
  from: id,
  to: id,
  kind: z.enum([
    "request",
    "call",
    "return",
    "publish",
    "consume",
    "data",
    "self",
    "response",
  ]),
  eventId: id.optional(),
};
const modelFields = {
  entities: arr(obj({ ...item, type: id, technology: label.optional() })),
  events: arr(obj({ ...item, channel: label, payloadSummary: note })),
  relationships: arr(obj({ ...item, label: label.optional(), ...endpoints })),
};
export const model = obj(modelFields).partial();
const common = {
  id,
  title: label.optional(),
  boundaryMap: z.record(id, id).optional(),
  drilldowns: arr(
    obj({ entityId: id.optional(), messageId: id.optional(), childViewId: id }),
  ).optional(),
};
const span = { start: id, end: id };
export const view = z.discriminatedUnion("viewType", [
  obj({
    ...common,
    viewType: z.literal("graph"),
    direction: z.enum(["RIGHT", "DOWN"]).optional(),
    nodes: ids.min(1),
    relationships: ids,
  }),
  obj({
    ...common,
    viewType: z.literal("sequence"),
    participants: ids.min(1),
    boundaryMessages: z.record(id, id).optional(),
    messages: arr(
      obj({ ...item, ...endpoints, relationshipId: id.optional() }),
    ).min(1),
    activations: arr(obj({ ...span, participantId: id })).optional(),
    fragments: arr(
      obj({ ...span, kind: z.enum(["alt", "par", "loop"]), label }),
    ).optional(),
  }),
]);
export const flow = obj({
  id,
  label,
  rootViewId: id,
  steps: arr(
    obj({
      id,
      after: ids,
      parentStepId: id.optional(),
      payloadSummary: note,
      relationshipId: id.optional(),
      messageId: id.optional(),
      viewId: id.optional(),
      emits: id.optional(),
      receives: id.optional(),
      label: label.optional(),
      durationMs: z.int().positive().optional(),
    }),
  ).min(1),
  refinements: arr(
    obj({
      parentViewId: id,
      childViewId: id,
      parentSteps: ids.min(1),
      childSteps: ids.min(1),
    }),
  ).optional(),
});
const sourceFields = {
  ...header,
  ...modelFields,
  views: arr(view),
  flows: arr(flow),
};
export const source = obj(sourceFields);
const n = z.number().nonnegative().max(1e6),
  size = n.positive(),
  point = { x: n, y: n },
  box = { ...point, width: size, height: size };
export const bundle = obj({
  ...sourceFields,
  layouts: z.record(
    id,
    obj({
      width: size,
      height: size,
      nodes: arr(obj({ id, ...box })),
      edges: arr(
        obj({ id, points: arr(obj(point)).min(2), labelX: n, labelY: n }),
      ),
      bars: arr(obj(box)),
      frames: arr(obj({ ...box, label })),
    }),
  ),
});
export type Source = z.infer<typeof source>;
function ok(test: unknown, ref: string): asserts test {
  if (!test) throw Error("Invalid or missing " + ref);
}
function index<T extends { id: string }>(items: T[]) {
  const map = new Map<string, T>();
  for (const v of items) {
    if (map.has(v.id)) throw Error("Duplicate " + v.id);
    map.set(v.id, v);
  }
  return (key: string) => {
    const v = map.get(key);
    ok(v, key);
    return v;
  };
}
function unique(keys: string[]) {
  index(keys.map((id) => ({ id })));
}
type View = Source["views"][number];
const nodes = (v: View) => (v.viewType === "graph" ? v.nodes : v.participants);
export function validate(b: Source, origins = new Map<object, string>()) {
  const entity = index(b.entities),
    event = index(b.events),
    rel = index(b.relationships),
    get = index(b.views);
  index(b.flows);
  index([...b.entities, ...b.events, ...b.relationships]);
  get(b.rootViewId);
  function at(item: { id: string }, run: () => void) {
    try {
      run();
    } catch (e) {
      throw Error((origins.get(item) ?? "") + " " + item.id + " " + e);
    }
  }
  function contract(r: Source["relationships"][number]) {
    entity(r.from);
    entity(r.to);
    const async = r.kind === "publish" || r.kind === "consume";
    ok(async === !!r.eventId && (r.label || async), r.id + " event or label");
    if (r.eventId) event(r.eventId);
    if (r.kind === "self") ok(r.from === r.to, r.id);
  }
  for (const r of b.relationships) at(r, () => contract(r));
  const parents = new Map<string, string>();
  function edge(v: View, key: string) {
    if (v.viewType === "graph") {
      ok(v.relationships.includes(key), key);
      return rel(key);
    }
    const m = v.messages.find((m) => m.id === key);
    ok(m, key);
    return m;
  }
  for (const v of b.views)
    at(v, () => {
      const ns = nodes(v);
      unique(ns);
      ns.forEach(entity);
      const keys =
        v.viewType === "graph" ? v.relationships : v.messages.map((m) => m.id);
      unique(keys);
      for (const k of keys) {
        const r = edge(v, k);
        contract(r);
        ok(ns.includes(r.from) && ns.includes(r.to), k + " endpoints");
        if ("relationshipId" in r && typeof r.relationshipId === "string") {
          const p = rel(r.relationshipId);
          ok(
            p.from === r.from &&
              p.to === r.to &&
              p.kind === r.kind &&
              p.eventId === r.eventId,
            k,
          );
        }
      }
      if (v.viewType === "sequence") {
        for (const s of [...(v.activations ?? []), ...(v.fragments ?? [])]) {
          const a = keys.indexOf(s.start),
            z = keys.indexOf(s.end);
          ok(a >= 0 && z >= a, s.start + ".." + s.end);
          if ("participantId" in s)
            ok(
              ns.includes(s.participantId) &&
                [a, z].every((i) =>
                  [v.messages[i].from, v.messages[i].to].includes(
                    s.participantId,
                  ),
                ),
              s.participantId,
            );
        }
      }
      const anchors = new Set<string>();
      for (const d of v.drilldowns ?? []) {
        const child = get(d.childViewId),
          anchor = d.entityId ?? d.messageId!,
          anchorKey = (d.entityId ? "node:" : "edge:") + anchor;
        ok(
          !!d.entityId !== !!d.messageId &&
            !anchors.has(anchorKey) &&
            child.id !== b.rootViewId &&
            !parents.has(child.id),
          child.id + " anchor",
        );
        anchors.add(anchorKey);
        parents.set(child.id, v.id);
        if (d.entityId) ok(ns.includes(anchor), anchor);
        else ok(v.viewType === "sequence" && keys.includes(anchor), anchor);
        if (child.viewType === "sequence") {
          for (const [key, messageId] of Object.entries(
            child.boundaryMessages ?? {},
          )) {
            const external = child.boundaryMap?.[key];
            const parentEdge = edge(v, key),
              message = edge(child, messageId);
            ok(
              external &&
                (parentEdge.from === external ? message.from : message.to) ===
                  external &&
                parentEdge.eventId === message.eventId &&
                (!("relationshipId" in message) ||
                  !message.relationshipId ||
                  v.viewType !== "graph" ||
                  message.relationshipId === key) &&
                (!parentEdge.eventId || parentEdge.kind === message.kind),
              child.id + " boundary message " + key + " → " + messageId,
            );
          }
        }
        for (const [k, x] of Object.entries(child.boundaryMap ?? {})) {
          const r = edge(v, k);
          ok(
            nodes(child).includes(x) &&
              (d.entityId
                ? (r.from === anchor && r.to === x) ||
                  (r.to === anchor && r.from === x)
                : k === anchor && [r.from, r.to].includes(x)),
            child.id + " boundary " + k,
          );
        }
      }
    });
  const root = get(b.rootViewId);
  ok(
    !root.boundaryMap &&
      !(root.viewType === "sequence" && root.boundaryMessages),
    "root boundary",
  );
  for (let v of b.views) {
    const seen = new Set<string>();
    while (v.id !== b.rootViewId) {
      ok(!seen.has(v.id) && parents.has(v.id), v.id + " cycle or orphan");
      seen.add(v.id);
      v = get(parents.get(v.id)!);
    }
  }
  for (const f of b.flows)
    at(f, () => {
      get(f.rootViewId);
      const step = index(f.steps),
        instances = new Map<string, string>(),
        mirrored = new Set<string>(),
        projections = new Set<string>();
      type Step = (typeof f.steps)[number];
      const where = (s: Step) => s.viewId ?? f.rootViewId;
      function route(s: Step) {
        const v = get(where(s));
        ok(
          !!s.relationshipId !== !!s.messageId &&
            (v.viewType === "graph") === !!s.relationshipId,
          s.id,
        );
        return edge(v, s.relationshipId ?? s.messageId!);
      }
      for (const s of f.steps) {
        unique(s.after);
        const r = route(s);
        for (const k of s.after)
          ok(where(step(k)) === where(s), s.id + " dependency " + k);
        ok(
          (r.kind === "publish") === !!s.emits &&
            (r.kind === "consume") === !!s.receives,
          s.id + " correlation",
        );
        if (s.after.length)
          ok(
            s.after.some((k) => route(step(k)).to === r.from),
            s.id + " discontinuity",
          );
        if (where(s) === f.rootViewId) {
          ok(!s.parentStepId, s.id + " parent");
          if (s.emits) {
            ok(!instances.has(s.emits), s.emits + " duplicate emission");
            instances.set(s.emits, s.id);
          }
        } else ok(s.parentStepId, s.id + " missing parent step");
      }
      const childViews = new Set<string>(),
        refined = new Set<string>();
      const mapped = new Set<string>();
      const boundaries: {
        parent: string;
        child: string;
        side: "start" | "end";
      }[] = [];
      for (const m of f.refinements ?? []) {
        const child = get(m.childViewId);
        ok(parents.get(child.id) === m.parentViewId, child.id);
        ok(
          child.id !== f.rootViewId && !childViews.has(child.id),
          child.id + " duplicate segment",
        );
        childViews.add(child.id);
        unique(m.parentSteps);
        unique(m.childSteps);
        m.parentSteps.forEach((k, j) => {
          const p = step(k);
          ok(
            !refined.has(k) &&
              where(p) === m.parentViewId &&
              (!j ||
                (p.after.length === 1 && p.after[0] === m.parentSteps[j - 1])),
            k + " parent path",
          );
          refined.add(k);
        });
        const groups = new Map<string, Step[]>();
        let position = -1;
        const prior = new Set<string>();
        const sinks = new Set<string>();
        m.childSteps.forEach((k, j) => {
          const c = step(k);
          ok(
            where(c) === child.id &&
              (j === 0
                ? !c.after.length
                : c.after.length > 0 && c.after.every((id) => prior.has(id))),
            k + " child path",
          );
          prior.add(k);
          sinks.add(k);
          for (const dep of c.after) sinks.delete(dep);
          if (c.parentStepId === m.parentSteps[position + 1]) position++;
          ok(
            position >= 0 && c.parentStepId === m.parentSteps[position],
            k + " cursor mapping",
          );
          const p = step(c.parentStepId!);
          const group = groups.get(p.id) ?? [];
          group.push(c);
          groups.set(p.id, group);
          const a = route(p),
            b = route(c);
          if (child.viewType === "sequence") {
            const mappedMessage = child.boundaryMessages?.[key(p)];
            if (
              mappedMessage &&
              Object.values(child.boundaryMessages!).includes(key(c))
            )
              ok(mappedMessage === key(c), k + " boundary cursor");
            if (p.relationshipId && "relationshipId" in b && b.relationshipId)
              ok(
                p.relationshipId === b.relationshipId,
                k + " canonical cursor",
              );
          }
          if (
            b.eventId &&
            a.eventId &&
            ((p.emits && p.emits === c.emits) ||
              (p.receives && p.receives === c.receives))
          ) {
            projections.add(k);
            ok(
              !mirrored.has(p.id) &&
                a.kind === b.kind &&
                a.eventId === b.eventId &&
                p.emits === c.emits &&
                p.receives === c.receives &&
                (c.emits ? a.to === b.to : a.from === b.from),
              k + " event boundary",
            );
            mirrored.add(p.id);
          }
          mapped.add(k);
        });
        ok(
          sinks.size === 1 && position === m.parentSteps.length - 1,
          child.id + " incomplete cursor mapping",
        );
        // Every external crossing has its own cursor, including intermediate
        // writes and responses. Internal steps need no external participant.
        const anchor = get(m.parentViewId).drilldowns!.find(
          (d) => d.childViewId === child.id,
        )!.entityId;
        for (const [i, id] of m.parentSteps.entries()) {
          const p = step(id),
            edge = route(p),
            external = child.boundaryMap?.[key(p)];
          const begins = i === 0,
            ends = i === m.parentSteps.length - 1;
          const crosses =
            anchor && (edge.from === anchor) !== (edge.to === anchor);
          if (!external && !begins && !ends && !crosses) continue;
          ok(
            external &&
              (!begins || edge.from === external) &&
              (!ends || edge.to === external),
            id + " missing or reversed boundary",
          );
          const incoming = edge.from === external;
          const bound = groups.get(id)!.at(incoming ? 0 : -1)!;
          const actual = route(bound);
          boundaries.push({
            parent: id,
            child: bound.id,
            side: incoming ? "start" : "end",
          });
          ok(
            actual[incoming ? "from" : "to"] === external &&
              edge.eventId === actual.eventId &&
              (!edge.eventId || projections.has(bound.id)) &&
              (child.viewType !== "sequence" ||
                child.boundaryMessages?.[key(p)] === key(bound)),
            id + " boundary at " + bound.id,
          );
        }
      }
      // A mapped event is the same occurrence at a different level.
      // Internal child emissions have their own scenario-wide instance IDs.
      for (const s of f.steps)
        if (s.parentStepId && s.emits && !projections.has(s.id)) {
          ok(!instances.has(s.emits), s.id + " duplicate emission");
          instances.set(s.emits, s.id);
        }
      const roots = new Set<string>();
      for (const s of f.steps) {
        if (!s.after.length) {
          ok(!roots.has(where(s)), s.id + " disconnected start");
          roots.add(where(s));
        }
        ok(where(s) === f.rootViewId || mapped.has(s.id), s.id + " unmapped");
        if (refined.has(s.id) && route(s).eventId)
          ok(mirrored.has(s.id), s.id + " missing mirrored event");
        if (s.receives && !projections.has(s.id)) {
          const pub = instances.get(s.receives);
          ok(
            pub &&
              where(step(pub)) === where(s) &&
              s.after.includes(pub) &&
              route(step(pub)).eventId === route(s).eventId &&
              route(step(pub)).to === route(s).from,
            s.id + " emission",
          );
        }
      }
      ok(roots.has(f.rootViewId), f.id + " no root");
      const segments = schedule(f);
      const times = new Map(
        Array.from(segments.values()).flatMap((s) =>
          s.items.map((i) => [i.step.id, i] as const),
        ),
      );
      for (const { parent, child, side } of boundaries)
        ok(
          times.get(parent)![side] === times.get(child)![side],
          child + " boundary timing",
        );

      for (const segment of segments.values()) {
        if (get(segment.view).viewType === "sequence") {
          segment.items.forEach((item, i) =>
            ok(
              !i || item.start >= segment.items[i - 1].end,
              item.step.id + " parallel sequence",
            ),
          );
        }
      }
    });
}
export function check(raw: unknown) {
  const b = bundle.parse(raw);
  validate(b);
  checkLayouts(b);
  return b;
}

export function checkLayouts(
  b: Pick<z.infer<typeof bundle>, "views" | "layouts" | "relationships">,
) {
  for (const v of b.views) {
    const l = b.layouts[v.id];
    ok(l, v.id);
    for (const [keys, items] of [
      [nodes(v), l.nodes],
      [
        v.viewType === "graph" ? v.relationships : v.messages.map((m) => m.id),
        l.edges,
      ],
    ] as const) {
      ok(keys.length === items.length, v.id + " layout");
      keys.forEach(index<{ id: string }>(items));
    }
    if (v.viewType === "graph") {
      const box = index(l.nodes),
        rel = index(b.relationships);
      function touches(key: string, p: { x: number; y: number }) {
        const { x, y, width, height } = box(key);
        const dx = Math.abs(p.x - x - width / 2) - width / 2,
          dy = Math.abs(p.y - y - height / 2) - height / 2;
        return Math.abs(Math.max(dx, dy)) < 0.01;
      }
      for (const [i, a] of l.nodes.entries()) {
        for (let j = 0; j < i; j++) {
          const c = l.nodes[j];
          ok(
            a.x + a.width <= c.x ||
              c.x + c.width <= a.x ||
              a.y + a.height <= c.y ||
              c.y + c.height <= a.y,
            a.id + " overlaps " + c.id,
          );
        }
      }
      for (const e of l.edges) {
        const r = rel(e.id);
        ok(
          touches(r.from, e.points[0]) && touches(r.to, e.points.at(-1)!),
          e.id + " detached",
        );
        for (let i = 1; i < e.points.length; i++) {
          const a = e.points[i - 1],
            c = e.points[i];
          ok(
            Math.abs(a.x - c.x) < 0.01 || Math.abs(a.y - c.y) < 0.01,
            e.id + " diagonal",
          );
          for (const n of l.nodes)
            ok(
              Math.max(a.x, c.x) <= n.x + 0.01 ||
                Math.min(a.x, c.x) >= n.x + n.width - 0.01 ||
                Math.max(a.y, c.y) <= n.y + 0.01 ||
                Math.min(a.y, c.y) >= n.y + n.height - 0.01,
              e.id + " crosses " + n.id,
            );
        }
      }
    }
    for (const a of [...l.nodes, ...l.frames, ...l.bars])
      ok(
        a.x + a.width <= l.width + 1 && a.y + a.height <= l.height + 1,
        v.id + " bounds",
      );
    for (const e of l.edges)
      ok(
        e.points.every((p) => p.x <= l.width && p.y <= l.height) &&
          e.points.some((p) => p.x !== e.points[0].x || p.y !== e.points[0].y),
        e.id,
      );
  }
}
