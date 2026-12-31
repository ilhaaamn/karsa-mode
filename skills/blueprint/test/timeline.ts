import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { source, validate } from "../src/schema.ts";
import { frame, key, schedule, seek } from "../src/timeline.ts";
const read = (file: string) =>
  JSON.parse(fs.readFileSync("example/" + file, "utf8"));
const { viewFiles, flowFiles, modelFiles, ...header } = read("manifest.json");
const demo = source.parse({
  ...header,
  ...read(modelFiles[0]),
  views: viewFiles.map(read),
  flows: flowFiles.map(read),
});
const [success, retry, failure] = demo.flows;
const plan = schedule(success);
const root = plan.get("services")!;
const active = (time: number, view = "services") =>
  frame(plan.get(view)!, time).active.map((i) => key(i.step));
test("parallel deliveries depend on one emission and join waits for both branches", () => {
  validate(demo);
  assert.deepEqual(active(1999), ["announce"]);
  assert.deepEqual(active(2000), ["charge", "reserve"]);
  assert.deepEqual(active(11000), ["reserve", "confirm"]);
  assert.deepEqual(active(12000), ["reserve", "notify"]);
  assert.deepEqual(active(14999), ["reserve"]);
  assert.deepEqual(active(15000), ["observe"]);
  assert.equal(frame(root, 16000).completed.length, 9);
  assert.deepEqual(active(16000), []);
  assert.deepEqual(
    root.marks,
    [0, 1000, 2000, 5000, 7000, 11000, 12000, 15000, 16000],
  );
  assert.equal(seek(root, 2000, 1), 5000);
  assert.equal(seek(root, 5000, -1), 2000);
  assert.equal(seek(root, 0, -1), 0);
  assert.equal(seek(root, root.end, 1), root.end);
  const reversed = schedule({ ...success, steps: success.steps.toReversed() });
  for (const [view, segment] of plan)
    for (const i of segment.items) {
      assert.deepEqual(
        reversed.get(view)!.items.find((j) => j.step.id === i.step.id),
        i,
      );
    }
});
test("nested trace partitions exact parent time, without completing independent work", () => {
  const seq = plan.get("sequence")!;
  assert.equal(seq.start, 3000);
  assert.equal(seq.end, 11000);
  assert.deepEqual(
    seq.items.map((i) => key(i.step)),
    [
      "receive",
      "validate",
      "record",
      "insert",
      "saved",
      "status",
      "decide",
      "complete",
    ],
  );
  assert.deepEqual(active(4750, "sequence"), ["validate"]);
  assert.deepEqual(active(4750, "payment"), ["handle"]);
  assert.deepEqual(active(4750), ["charge", "reserve"]);
  assert.deepEqual(active(seq.end, "payment"), ["emit"]);
  assert.deepEqual(active(plan.get("payment")!.end), ["reserve", "notify"]);
  for (const segment of plan.values())
    for (const i of segment.items) {
      if (!i.step.parentStepId) continue;
      const p = plan
        .get(segment.parent!)!
        .items.find((p) => p.step.id === i.step.parentStepId)!;
      assert(i.start >= p.start && i.end <= p.end);
    }
});
test("chosen alternatives alone control repeated writes and failure", () => {
  const route = (f: typeof success) =>
    schedule(f)
      .get("services")!
      .items.map((i) => key(i.step));
  assert.deepEqual(route(retry), [
    "submit",
    "announce",
    "charge",
    "reserve",
    "persist",
    "result",
    "persist",
    "result",
    "confirm",
    "notify",
    "observe",
  ]);
  assert.deepEqual(route(failure), [
    "submit",
    "announce",
    "charge",
    "reserve",
    "reject",
  ]);
});
const bad: Record<
  string,
  (
    steps: Record<string, (typeof success.steps)[number]>,
    flow: typeof success,
  ) => void
> = {
  "wrong causal emission": (s) => (s.receipt.receives = "order-1"),
  "disconnected graph": (s) => (s.first.after = ["stock"]),
  "reused event instance": (s) => (s.publish.emits = "order-1"),
  "missing publisher": (s) => (s.stock.after = ["order"]),
  cycle: (s) => (s.post.after = ["order", "publish"]),
  "child false emission": (s) => (s["pay-emit"].emits = "other"),
  "unmapped ingress": (s) => (s["pay-deliver"].receives = "missing"),
  "unmapped view": (s) => (s.first.viewId = "payment"),
  "skipped refinement": (_, f) => f.refinements!.pop(),
  "write attributed to saved response": (s) =>
    (s["pay-write"].parentStepId = "saved"),
  "response attributed to write": (s) =>
    (s["pay-written"].parentStepId = "first"),
  "reordered cursor": (s) => (s["seq-validate"].parentStepId = "pay-write"),
  "inconsistent timing": (s) => (s.first.durationMs = 1),
  "missing boundary": (_, f) => f.refinements![0].parentSteps.pop(),
  "duplicate mapping": (_, f) => f.refinements!.push(f.refinements![0]),
};
for (const [name, edit] of Object.entries(bad))
  test("reject " + name, () => {
    const b = structuredClone(demo);
    const f = b.flows[0];
    edit(Object.fromEntries(f.steps.map((s) => [s.id, s])), f);
    assert.throws(() => validate(b), /checkout/);
  });

test("every refined crossing needs its own explicit boundary", () => {
  const copy = structuredClone(demo);
  delete copy.views[2].boundaryMap!.persist;
  assert.throws(() => validate(copy), /first.*boundary/);
  const seq = structuredClone(demo);
  const child = seq.views[3];
  if (child.viewType !== "sequence") throw Error("expected sequence");
  delete child.boundaryMessages!.status;
  assert.throws(() => validate(seq), /pay-status.*boundary/);
});
