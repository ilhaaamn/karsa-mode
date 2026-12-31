import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright-core";
import { source, validate } from "../src/schema.ts";
import { schedule, frame, key } from "../src/timeline.ts";

// Add a containing system in a disposable modular workspace. Reuse the demo's
// real subscriptions and joins instead of maintaining parallel copies.
const dir = fs.mkdtempSync("/tmp/cross-level-");
fs.cpSync("example", dir, {
  recursive: true,
  filter: (p) => !p.endsWith("/dist"),
});
const read = (p: string) => JSON.parse(fs.readFileSync(dir + "/" + p, "utf8"));
function edit(p: string, change: (data: any) => void) {
  const data = read(p);
  change(data);
  fs.writeFileSync(dir + "/" + p, JSON.stringify(data));
}
const { viewFiles, modelFiles, flowFiles, ...header } = read("manifest.json");
edit("model.json", (m) =>
  m.relationships.push({
    id: "observed",
    from: "shop",
    to: "observer",
    kind: "data",
    label: "Check the outcome",
  }),
);
edit("views/overview.json", (v) => {
  v.nodes.push("observer");
  v.relationships.push("observed");
});
edit("views/services.json", (v) => (v.boundaryMap.observed = "observer"));
for (const file of flowFiles)
  edit(file, (f) => {
    const children = f.steps.filter((s: any) => !s.viewId);
    f.rootViewId = "overview";
    for (const s of children) {
      s.viewId = "services";
      s.parentStepId = s === children.at(-1) ? "finish" : "begin";
    }
    f.steps.unshift(
      { id: "begin", relationshipId: "checkout", after: [] },
      { id: "finish", relationshipId: "observed", after: ["begin"] },
    );
    f.refinements ??= [];
    f.refinements.push({
      parentViewId: "overview",
      childViewId: "services",
      parentSteps: ["begin", "finish"],
      childSteps: children.map((s: any) => s.id),
    });
  });
const fixture = source.parse({
  ...header,
  ...read(modelFiles[0]),
  flows: flowFiles.map(read),
  views: viewFiles.map(read),
});
test("nested subscriber timelines project onto the exact parent cursor", () => {
  validate(fixture);
  for (const flow of fixture.flows) {
    const plan = schedule(flow);
    const at = (view: string, t: number) =>
      frame(plan.get(view)!, t).active.map((i) => key(i.step));
    assert.deepEqual(at("services", 2300), ["charge", "reserve"]);
    assert.deepEqual(at("overview", 14999), ["checkout"]);
    assert.deepEqual(at("overview", 15000), ["observed"]);
    assert.equal(plan.get("overview")!.end, 16000);
    if (flow.id === "checkout") {
      assert.deepEqual(at("sequence", 6500), ["insert"]);
      assert.deepEqual(at("payment", 6500), ["write"]);
      assert.deepEqual(at("services", 6500), ["reserve", "persist"]);
    }
    if (flow.id === "failure")
      assert.deepEqual(at("services", 15000), ["reject"]);
    if (flow.id === "retry")
      assert.deepEqual(at("services", 5000), ["reserve", "persist"]);
  }
});
test("invalid child cycles, lost joins and uncorrelated emissions fail", () => {
  for (const edit of [
    (s: any) => (s.join.after = ["receipt"]),
    (s: any) => s.stock.after.push("join"),
    (s: any) => (s.stock.receives = "wrong"),
    (s: any) => (s.publish.emits = "order-1"),
  ]) {
    const bad = structuredClone(fixture);
    edit(Object.fromEntries(bad.flows[0].steps.map((s) => [s.id, s])));
    assert.throws(() => validate(bad));
  }
});
test("generated viewer pauses inside parallel work, restores progress and returns once", async () => {
  execFileSync(process.execPath, [
    "src/cli.ts",
    "build",
    dir + "/manifest.json",
  ]);
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({ offline: true });
    page.setDefaultTimeout(4000);
    await page.setContent(fs.readFileSync(dir + "/dist/diagram.html", "utf8"));
    await page.evaluate(() => {
      const w = window as any;
      let clock = 0;
      Object.defineProperty(performance, "now", { value: () => clock });
      window.requestAnimationFrame = (cb) => {
        w.late = w.pending = cb;
        return 1;
      };
      window.cancelAnimationFrame = () => {
        w.pending = null;
      };
      w.advance = (ms: number) => {
        const cb = w.pending;
        w.pending = null;
        cb((clock += ms));
      };
    });
    const click = (sel: string) =>
      page
        .locator(sel)
        .evaluate((el) =>
          (el as HTMLElement).dispatchEvent(new MouseEvent("click")),
        );
    const play = () => click("#simulation button:first-of-type");
    const drill = (v: string) => click('main [data-drill="' + v + '"]');
    const advance = (ms: number) =>
      page.evaluate((ms) => (window as any).advance(ms), ms);
    const active = () =>
      page
        .locator('main [data-trace="active"]')
        .evaluateAll((els) => els.map((e) => e.getAttribute("data-id")).sort());
    const dot = () => page.locator("main .packet").first().getAttribute("cx");
    await play();
    await advance(6500);
    const cursor = await dot();
    await drill("services");
    await page.evaluate(() => (window as any).late(50000));
    assert.deepEqual(await active(), ["persist", "reserve"]);
    await page.goBack();
    assert.equal(await dot(), cursor);
    await page.goForward();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await drill("payment");
    await drill("sequence");
    assert.deepEqual(await active(), ["insert"]);
    assert.equal(await page.locator("main .packet").count(), 0);
    await play();
    await advance(4500);
    await play();
    await advance(1000);
    await play();
    assert.deepEqual(await active(), ["notify", "reserve"]);
    await advance(2999);
    assert.deepEqual(await active(), ["reserve"]);
    await advance(1);
    assert.deepEqual(await active(), ["observe"]);
    await advance(1000);
    await play();
    assert.equal(await page.inputValue("header select"), "overview");
    assert.equal(await page.locator("main [data-trace=complete]").count(), 2);
    assert.equal(await page.evaluate(() => !!(window as any).pending), false);
  } finally {
    await browser.close();
  }
});
test("the last subscriber determines the parent join, regardless of branch order", () => {
  for (const [duration, expected] of [
    [400, 13000],
    [30000, 32000],
  ]) {
    const b = structuredClone(fixture);
    b.flows[0].steps.find((s) => s.id === "stock")!.durationMs = duration;
    validate(b);
    const plan = schedule(b.flows[0]);
    assert.equal(plan.get("overview")!.items[1].start, expected);
    assert.equal(plan.get("services")!.items.at(-1)!.start, expected);
  }
});
