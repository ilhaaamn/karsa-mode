import fs from "node:fs";
import os from "node:os";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright-core";

import { create } from "./workload.ts";

// Run separately with --frames. Tracing adds overhead. Chromium events do
// not establish presentation on physical display hardware.
async function frames(html: string) {
  const page = await browser.newPage({
    offline: true,
    viewport: { width: 1440, height: 900 },
  });
  await page.setContent(html);
  await page.waitForSelector("#simulation button");
  const session = await page.context().newCDPSession(page);
  const counts: Record<string, number> = {
    BeginFrame: 0,
    DrawFrame: 0,
    DroppedFrame: 0,
    FireAnimationFrame: 0,
    Paint: 0,
    Layout: 0,
  };
  session.on("Tracing.dataCollected", ({ value }) => {
    for (const event of value)
      if (Object.hasOwn(counts, event.name)) counts[event.name]++;
  });
  await session.send("Tracing.start", {
    categories:
      "devtools.timeline,disabled-by-default-devtools.timeline.frame,cc,benchmark",
    transferMode: "ReportEvents",
  });
  await page.evaluate(async () => {
    document.querySelector<HTMLButtonElement>("#simulation button")!.click();
    await new Promise((resolve) => setTimeout(resolve, 2500));
  });
  const done = new Promise<void>((resolve) =>
    session.once("Tracing.tracingComplete", () => resolve()),
  );
  await session.send("Tracing.end");
  await done;
  console.log(counts);
  assert(counts.DrawFrame > 0 && counts.FireAnimationFrame > 0);
  await page.close();
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
console.log(os.cpus()[0].model, process.version, browser.version());
try {
  for (const [count, depth, dense] of [
    [100, 1, true],
    [30, 1, false],
    [100, 5, false],
  ] as const) {
    const trace = process.argv.includes("--frames");
    if (trace && count !== 30) continue;
    const dir = fs.mkdtempSync("/tmp/blueprint-measure-");
    try {
      create(dir, count, depth, dense);
      const start = performance.now();
      const build = execFileSync(
        process.execPath,
        ["src/cli.ts", "build", dir + "/manifest.json"],
        { encoding: "utf8", timeout: 30000 },
      );
      console.log(
        { count, depth, dense, buildMs: Math.round(performance.now() - start) },
        build.trim(),
      );
      const html = fs.readFileSync(dir + "/dist/diagram.html", "utf8");
      if (trace) {
        await frames(html);
        continue;
      }
      const loads = [];
      for (let trial = 0; trial < 3; trial++) {
        const page = await browser.newPage({
          offline: true,
          viewport: { width: 1440, height: 900 },
        });
        const errors: string[] = [];
        page
          .on("pageerror", (e) => errors.push(e.message))
          .on("request", (r) => errors.push(r.url()));
        const session = await page.context().newCDPSession(page);
        await session.send("Performance.enable");
        const metrics = async () =>
          Object.fromEntries(
            (await session.send("Performance.getMetrics")).metrics.map((m) => [
              m.name,
              m.value,
            ]),
          );
        // CDP duration counters are seconds. Report their deltas in ms.
        async function report(stage: string, before: Record<string, number>) {
          const after = await metrics();
          console.log(
            stage,
            Object.fromEntries(
              [
                "LayoutCount",
                "RecalcStyleCount",
                "LayoutDuration",
                "RecalcStyleDuration",
                "ScriptDuration",
                "TaskDuration",
              ].map((k) => [
                k,
                Math.round(
                  (after[k] - before[k]) * (k.endsWith("Duration") ? 1000 : 1),
                ),
              ]),
            ),
          );
        }
        const initial = await metrics();
        const t = performance.now();
        await page.setContent(html);
        await page.evaluate(
          () =>
            new Promise<void>((done) =>
              requestAnimationFrame(() => requestAnimationFrame(() => done())),
            ),
        );
        loads.push(Math.round(performance.now() - t));
        await report("load", initial);
        assert.equal(
          await page.locator('main [data-kind="node"]').count(),
          count,
        );
        assert.equal(
          await page.locator('main [data-kind="edge"]').count(),
          dense ? 200 : count - 1,
        );
        if (trial === 2 && depth === 5) {
          // The synthetic route is authored entirely on level zero.
          const result = await page.evaluate(async () => {
            const seen: string[] = [];
            const start = performance.now();
            document
              .querySelector<HTMLButtonElement>("#simulation button")!
              .click();
            while (performance.now() - start < 15000) {
              const edge = document.querySelector<SVGGElement>(
                "main [data-trace=active]",
              )?.dataset.id;
              if (edge && seen.at(-1) !== edge) seen.push(edge);
              if (
                document
                  .querySelector("#simulation")!
                  .textContent!.includes("Scenario complete")
              )
                break;
              await new Promise(requestAnimationFrame);
            }
            return {
              seen,
              elapsedMs: Math.round(performance.now() - start),
              completed: document.querySelectorAll("main [data-trace=complete]")
                .length,
            };
          });
          console.log({
            observed: result.seen.length,
            completed: result.completed,
            elapsedMs: result.elapsedMs,
          });
          assert.equal(result.completed, 50);
          assert.match(
            await page.innerText("#simulation output"),
            /Scenario complete/,
          );
          assert.deepEqual(
            result.seen,
            Array.from({ length: 50 }, (_, i) => "level0e" + i),
          );
          for (let d = 1; d < depth; d++) {
            await page
              .locator('main [data-drill="level' + d + '"]')
              .press("Enter");
            await page.waitForSelector("div[inert]", {
              state: "detached",
              timeout: 3000,
            });
            assert.equal(await page.inputValue("header select"), "level" + d);
            assert.equal(
              await page.locator('main [data-kind="node"]').count(),
              100,
            );
          }
        }
        if (count === 30) {
          const before = await metrics();
          const sample = await page.evaluate(async () => {
            document
              .querySelector<HTMLButtonElement>("#simulation button")!
              .click();
            const ts: number[] = [],
              coords = new Set<string>(),
              steps = new Set<string>();
            do {
              ts.push(
                await new Promise<number>((resolve) =>
                  requestAnimationFrame(resolve),
                ),
              );
              const dot = document.querySelector("main .packet");
              if (dot) coords.add(dot.getAttribute("cx")!);
              steps.add(
                document
                  .querySelector("main [data-trace=active]")
                  ?.getAttribute("data-id") ?? "",
              );
            } while (ts.at(-1)! - ts[0] < 2500);
            const gaps = ts
              .slice(1)
              .map((t, i) => t - ts[i])
              .sort((a, b) => a - b);
            return {
              gapsOver25ms: gaps.filter((g) => g > 25).length,
              callbacksPerSec: +(
                (1000 * gaps.length) /
                (ts.at(-1)! - ts[0])
              ).toFixed(1),
              p95ms: +gaps[Math.ceil(0.95 * gaps.length) - 1].toFixed(1),
              positions: coords.size,
              edges: steps.size,
            };
          });
          await report("play", before);
          assert(sample.positions > 10 && sample.edges > 10);
          console.log(sample);
        }
        assert.deepEqual(errors, []);
        await page.close();
      }
      console.log({ loads });
    } catch (e) {
      console.error(count, depth, String(e));
      process.exitCode = 1;
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
} finally {
  await browser.close();
}
