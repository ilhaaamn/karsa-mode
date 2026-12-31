import ElkModule, {
  type ELK as Engine,
  type ElkNode,
} from "elkjs/lib/elk.bundled.js";
const ELK = ElkModule as unknown as new () => Engine;

type Point = { x: number; y: number };
const widthOf = (label: string) =>
  Math.ceil(
    [...label].reduce(
      (n, c) => n + (/[^\x00-\x7F]/.test(c) ? 15 : /[A-Zmw]/.test(c) ? 10 : 7),
      0,
    ),
  );
function sequence(view: any, names: Map<string, string>) {
  const ids: string[] = view.participants,
    messages: any[] = view.messages;
  const widths = ids.map((id) => Math.max(162, widthOf(names.get(id)!) + 48));
  const gaps = widths.map((w, i) => w / 2 + (widths[i + 1] ?? 0) / 2 + 36);
  for (const m of messages) {
    const i = Math.min(ids.indexOf(m.from), ids.indexOf(m.to));
    gaps[i] = Math.max(gaps[i], widthOf(m.label) + 74);
  }
  const xs = [48 + widths[0] / 2];
  for (const gap of gaps) xs.push(xs.at(-1)! + gap);
  const center = (id: string) => xs[ids.indexOf(id)];
  const nodes = ids.map((id, i) => ({
    id,
    x: xs[i] - widths[i] / 2,
    y: 20,
    width: widths[i],
    height: 60,
  }));
  const width = Math.max(
    xs.at(-1)! + 48,
    ...(view.fragments ?? []).map((f: any) => widthOf(f.label) + 160),
  );
  let y = 92;
  const starts = new Map<any, number>();
  const edges = messages.map((m) => {
    const from = center(m.from),
      to = center(m.to);
    const self = from === to;
    y += 62;
    for (const f of view.fragments ?? [])
      if (f.start === m.id) {
        starts.set(f, y - 34);
        y += 35;
      }
    const points = [{ x: from, y }];
    if (self)
      points.push(
        { x: from + 48, y },
        { x: from + 48, y: y + 24 },
        { x: from, y: y + 24 },
      );
    else points.push({ x: to, y });
    const edge = {
      id: m.id,
      points,
      labelX: self ? from + widthOf(m.label) / 2 + 18 : (from + to) / 2,
      labelY: y - 16,
    };
    if (self) y += 24;
    for (const f of view.fragments ?? []) if (f.end === m.id) y += 24;
    return edge;
  });
  const row = (id: string) => edges.find((e) => e.id === id)!.points;
  const bars = (view.activations ?? []).map((a: any) => {
    const y = row(a.start)[0].y;
    return {
      x: center(a.participantId) - 5,
      y,
      width: 10,
      height: row(a.end).at(-1)!.y - y + 6,
    };
  });
  const frames = (view.fragments ?? []).map((f: any) => {
    const y = starts.get(f)!;
    return {
      x: 14,
      y,
      width: width - 28,
      height: row(f.end).at(-1)!.y - y + 16,
      label: f.kind + "  ·  " + f.label,
    };
  });
  return { width, height: y + 44, nodes, edges, bars, frames };
}

export async function layout(bundle: any, view: any) {
  const names = new Map<string, string>(
    bundle.entities.map((e: any) => [e.id, e.label]),
  );
  if (view.viewType === "sequence") return sequence(view, names);
  const down = view.direction === "DOWN";
  const relations = new Map<string, any>(
    bundle.relationships.map((e: any) => [e.id, e]),
  );
  const children = view.nodes.map((id: string) => ({
    id,
    width: Math.max(160, widthOf(names.get(id)!) + 56),
    height: 64,
    layoutOptions: { "elk.portConstraints": "FIXED_SIDE" },
    ports: [] as any[],
  }));
  const edges = view.relationships.map((id: string, i: number) => {
    const r = relations.get(id);
    const label =
      r.label ??
      bundle.events.find((event: any) => event.id === r.eventId)?.label ??
      r.kind;
    function port(entityId: string, side: string) {
      const key = "@" + side + i;
      children
        .find((n: any) => n.id === entityId)
        .ports.push({
          id: key,
          width: 0,
          height: 0,
          layoutOptions: { "elk.port.side": side },
        });
      return key;
    }
    return {
      id,
      sources: [port(r.from, down ? "SOUTH" : "EAST")],
      targets: [port(r.to, down ? "NORTH" : "WEST")],
      labels: [{ text: label, width: widthOf(label) + 22, height: 26 }],
    };
  });
  const graph = await new ELK().layout<ElkNode>({
    id: "@root",
    children,
    edges,
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": view.direction ?? "RIGHT",
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.layered.spacing.nodeNodeBetweenLayers": "46",
      "elk.spacing.nodeNode": "48",
      "elk.spacing.edgeNode": "24",
      "elk.spacing.edgeEdge": "24",
      "elk.padding": "[top=24,left=28,bottom=24,right=28]",
      "elk.randomSeed": "1",
    },
  });
  return {
    width: graph.width!,
    height: graph.height!,
    nodes: graph.children!.map(({ id, x, y, width, height }) => ({
      id,
      x,
      y,
      width,
      height,
    })),
    edges: graph.edges!.map((e: any) => {
      const section = e.sections[0],
        l = e.labels[0];
      const points: Point[] = [
        section.startPoint,
        ...(section.bendPoints ?? []),
        section.endPoint,
      ];
      return {
        id: e.id,
        points: points.map(({ x, y }) => ({ x, y })),
        labelX: l.x + l.width / 2,
        labelY: l.y + l.height / 2,
      };
    }),
    bars: [],
    frames: [],
  };
}
