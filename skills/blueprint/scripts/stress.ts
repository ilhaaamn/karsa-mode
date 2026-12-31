import fs from "node:fs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright-core";
import { create } from "./workload.ts";
const dir = fs.mkdtempSync("/tmp/blueprint-stress-") + "/";
const read = (path: string) => JSON.parse(fs.readFileSync(dir + path, "utf8"));
const write = (path: string, obj: unknown) =>
  fs.writeFileSync(dir + path, JSON.stringify(obj));
function build() {
  const start = performance.now();
  execFileSync(
    process.execPath,
    ["src/cli.ts", "build", dir + "manifest.json"],
    { stdio: "inherit", timeout: 120000 },
  );
  console.log({ buildMs: Math.round(performance.now() - start) });
  return read("dist/diagram.json");
}
try {
  create(dir, 100, 50, false);
  const manifest = read("manifest.json");
  manifest.flowFiles.push("second.json");
  write("manifest.json", manifest);
  const flow = read("flow.json");
  write("second.json", {
    ...flow,
    id: "second",
    label: "Short route",
    steps: flow.steps.slice(0, 20),
  });
  const bundle = build();
  const raw = fs.readFileSync(dir + "dist/diagram.json", "utf8");
  const html = fs.readFileSync(dir + "dist/diagram.html", "utf8");
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({
      offline: true,
      viewport: { width: 1440, height: 900 },
    });
    const errors: string[] = [];
    page
      .on("request", (r) => errors.push(r.url()))
      .on("pageerror", (e) => errors.push(e.message));
    const session = await page.context().newCDPSession(page);
    const heap = async () =>
      (await session.send("Runtime.getHeapUsage")).usedSize;
    const initial = await heap();
    const settled = () =>
      page.evaluate(
        () =>
          new Promise<void>((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r())),
          ),
      );
    const start = performance.now();
    await page.setContent(html);
    await settled();
    console.log({
      browser: browser.version(),
      openMs: Math.round(performance.now() - start),
      heapDeltaBytes: (await heap()) - initial,
    });
    assert.equal(await page.locator("main [data-kind=node]").count(), 100);
    assert.equal(await page.locator("header select option").count(), 50);
    const drill = performance.now();
    await page.locator("main [data-drill=level1]").press("Enter");
    await page.waitForSelector("div[inert]", { state: "detached" });
    await settled();
    assert.equal(await page.inputValue("header select"), "level1");
    assert.equal(await page.locator("main [data-kind=node]").count(), 100);
    console.log({
      drillMs: Math.round(performance.now() - drill),
      isolatedParseMs: await page.evaluate((raw) => {
        const now = performance.now();
        JSON.parse(raw);
        return Math.round(performance.now() - now);
      }, raw),
    });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
  const last = read("level49.json");
  last.title = "Revised title";
  write("level49.json", last);
  const edited = build();
  assert.equal(bundle.views[49].title, "Level 49");
  bundle.views[49].title = last.title;
  assert.deepEqual(edited, bundle);
  console.log("Only views[49].title changed");
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
