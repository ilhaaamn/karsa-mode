import assert from "node:assert/strict";
import { test } from "node:test";
import { layout } from "../src/layout.ts";
import { check, view } from "../src/schema.ts";

test("vertical routing shortens a shared Kafka return after twenty stages", async () => {
  const stages = Array.from({ length: 20 }, (_, i) => "stage" + i);
  const nodes = ["producer", "kafka", ...stages, "audit", "sink"];
  const relationships = [
    {
      id: "send",
      from: "producer",
      to: "kafka",
      kind: "publish",
      eventId: "A",
    },
    { id: "start", from: "kafka", to: "stage0", kind: "consume", eventId: "A" },
    { id: "log", from: "kafka", to: "audit", kind: "consume", eventId: "A" },
    { id: "join", from: "audit", to: "stage1", kind: "call", label: "Confirm" },
    ...stages
      .slice(1)
      .map((to, i) => ({
        id: "next" + i,
        from: stages[i],
        to,
        kind: "call",
        label: "Forward",
      })),
    { id: "back", from: "stage19", to: "kafka", kind: "publish", eventId: "B" },
    { id: "finish", from: "kafka", to: "sink", kind: "consume", eventId: "B" },
  ];
  const graph = {
    id: "pipeline",
    viewType: "graph",
    nodes,
    relationships: relationships.map((r) => r.id),
  };
  const source = {
    schemaVersion: 1,
    title: "Pipeline",
    rootViewId: graph.id,
    entities: nodes.map((id) => ({
      id,
      label: id === "kafka" ? "Project Kafka" : id,
      type: id === "kafka" ? "broker" : "service",
    })),
    events: ["A", "B"].map((id) => ({
      id,
      label: "Topic " + id,
      channel: "project." + id,
    })),
    relationships,
    flows: [],
  };
  assert(!view.safeParse({ ...graph, direction: "LEFT" }).success);
  async function build(v: typeof graph & { direction?: string }) {
    const layouts = { pipeline: await layout(source, v) };
    return check({ ...source, views: [v], layouts }).layouts.pipeline;
  }
  const right = await build(graph),
    down = await build({ ...graph, direction: "DOWN" });
  assert.deepEqual(right, await build({ ...graph, direction: "RIGHT" }));
  function length(l: typeof down) {
    const p = l.edges.find((e) => e.id === "back")!.points;
    return p
      .slice(1)
      .reduce(
        (s, b, i) => s + Math.abs(b.x - p[i].x) + Math.abs(b.y - p[i].y),
        0,
      );
  }
  assert(length(down) < length(right));
  for (const e of down.edges) {
    const r = relationships.find((r) => r.id === e.id)!;
    const from = down.nodes.find((n) => n.id === r.from)!;
    const to = down.nodes.find((n) => n.id === r.to)!;
    assert.equal(e.points[0].y, from.y + from.height);
    assert.equal(e.points.at(-1)!.y, to.y);
  }
});

test("a shared database keeps both cycles with shorter upward paths", async () => {
  const nodes = [
    "client",
    "checkout",
    "store",
    "inventory",
    "pricing",
    "payment",
    "writer",
    "notifier",
  ];
  const entities = [
    "Customer",
    "Checkout API",
    "Orders database",
    "Inventory service",
    "Pricing service",
    "Payment service",
    "Order writer",
    "Notification service",
  ].map((label, i) => ({
    id: nodes[i],
    label,
    type: i === 0 ? "actor" : i === 2 ? "database" : "service",
  }));
  const relationships = [
    ["submit", "client", "checkout", "request", "Submit order"],
    ["read", "checkout", "store", "call", "Read cart"],
    ["cart", "store", "checkout", "return", "Return cart data"],
    ["reserve", "checkout", "inventory", "call", "Check availability"],
    ["price", "inventory", "pricing", "call", "Calculate total"],
    ["charge", "pricing", "payment", "call", "Authorize payment"],
    ["write", "payment", "writer", "call", "Record order"],
    ["save", "writer", "store", "call", "Persist order"],
    ["saved", "store", "writer", "return", "Confirm saved"],
    ["notify", "writer", "notifier", "call", "Send confirmation"],
  ].map(([id, from, to, kind, label]) => ({ id, from, to, kind, label }));
  const graph = {
    id: "overview",
    viewType: "graph",
    direction: "DOWN",
    nodes,
    relationships: relationships.map((r) => r.id),
  };
  const source = {
    schemaVersion: 1,
    title: "Orders",
    rootViewId: graph.id,
    entities,
    relationships,
    events: [],
    views: [graph],
    flows: [],
  };
  const overview = await layout(source, graph);
  assert.deepEqual(overview, await layout(source, graph));
  const result = check({ ...source, layouts: { overview } }).layouts.overview;
  // Fixed sides required four bends each and lengths of 495 and 910.
  for (const id of ["cart", "save"]) {
    const p = result.edges.find((e) => e.id === id)!.points;
    assert(p[0].y > p.at(-1)!.y);
    assert(p.length <= 4);
    assert(
      p
        .slice(1)
        .reduce((s, b, i) => s + Math.hypot(b.x - p[i].x, b.y - p[i].y), 0) <
        (id === "cart" ? 150 : 510),
    );
  }
});
