import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright-core";

const dir = fs.mkdtempSync("/tmp/simulation-");
fs.cpSync("example", dir, {
  recursive: true,
  filter: (p) => !p.endsWith("/dist"),
});
execFileSync(process.execPath, ["src/cli.ts", "build", dir + "/manifest.json"]);
const html = fs.readFileSync(dir + "/dist/diagram.html", "utf8");
const json = fs.readFileSync(dir + "/dist/diagram.json", "utf8");
test("offline playback, cancellation, nested drill and alternatives", async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({
      offline: true,
      viewport: { width: 1400, height: 900 },
    });
    page.setDefaultTimeout(5000);
    const errors: string[] = [];
    page
      .on("request", (r) => errors.push(r.url()))
      .on("pageerror", (e) => errors.push(e.message))
      .on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
    await page.setContent(html);
    const bar = page.locator("#simulation");
    const click = (name: string) =>
      bar.getByRole("button", { name, exact: true }).click();
    const title = () => bar.locator("output").innerText();
    const at = (id: string) =>
      page.locator('main [data-id="' + id + '"]').getAttribute("data-trace");
    const drill = (id: string) =>
      page.locator('main [data-drill="' + id + '"]').press("Enter");
    const view = () => page.inputValue("header select");
    const speed = bar.getByLabel("Playback speed");
    const scenario = bar.getByLabel("Scenario");
    const dots = page.locator("main .packet");
    const next = () => click("Next");
    assert.match(await bar.innerText(), /Simulated/);
    assert.equal(await dots.count(), 0);
    await speed.selectOption("0.5");
    await click("Play");
    assert.equal(await view(), "services");
    await page.waitForFunction(
      () =>
        Number(document.querySelector("main .packet")?.getAttribute("cx")) > 0,
    );
    await click("Pause");
    const stopped = await dots.first().getAttribute("cx");
    await page.waitForTimeout(80);
    assert.equal(await dots.first().getAttribute("cx"), stopped);
    await click("Restart");
    assert.equal(await at("submit"), "active");
    await next();
    assert.equal(await at("announce"), "active");
    await next();
    assert.equal(await dots.count(), 2);
    assert.equal(await at("reserve"), "active");
    assert.equal(await at("charge"), "active");
    assert.equal(await at("reject"), "idle");
    assert.equal(await at("announce"), "complete");
    await page.screenshot({ path: dir + "/fanout.png" });
    await click("Previous");
    assert.equal(await at("charge"), "idle");
    await next();
    await click("Play");
    await drill("payment");
    assert.equal(await at("deliver"), "active");
    assert.equal(await scenario.inputValue(), "checkout");
    assert.equal(
      await bar.getByRole("button", { name: "Play", exact: true }).count(),
      1,
    );
    await next();
    assert.equal(await at("handle"), "active");
    await drill("sequence");
    assert.equal(await at("receive"), "active");
    await page.waitForSelector("div[inert]", { state: "detached" });
    await page.screenshot({ path: dir + "/sequence.png" });
    for (const id of [
      "validate",
      "record",
      "insert",
      "saved",
      "status",
      "decide",
      "complete",
    ]) {
      await next();
      assert.equal(await at(id), "active", id);
    }
    await next();
    assert.match(await title(), /Segment complete/);
    await speed.selectOption("2");
    await click("Resume parent");
    assert.equal(await view(), "payment");
    assert.equal(await at("emit"), "active");
    await page.waitForSelector("#simulation button:text-is('Resume parent')");
    await click("Resume parent");
    assert.equal(await view(), "services");
    await click("Pause");
    assert.equal(await at("reserve"), "active");
    assert.equal(await at("confirm"), "complete");
    assert.equal(await at("notify"), "active");
    assert.equal(await at("observe"), "idle");
    await next();
    assert.equal(await at("observe"), "active");
    await next();
    assert.match(await title(), /Scenario complete/);
    await scenario.selectOption("retry");
    for (let i = 0; i < 5; i++) await next();
    assert.match(await title(), /Retry the write once/);
    await drill("payment");
    assert.match(await title(), /No deeper trace authored/);
    assert(await bar.getByRole("button", { name: "Restart" }).isDisabled());
    await click("Return to trace");
    assert.match(await title(), /Retry the write once/);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await scenario.selectOption("failure");
    await next();
    await next();
    assert.equal(await dots.count(), 0);
    assert.equal(await at("charge"), "active");
    await next();
    assert.equal(await at("reject"), "active");
    assert.equal(await at("persist"), "idle");
    assert.equal(await at("confirm"), "idle");
    await page.screenshot({ path: dir + "/mobile.png" });
    await click("Restart");
    // Intercept the browser frame queue to deliver stale callbacks on demand.
    await page.evaluate(() => {
      const w = window as any;
      w.queue = new Map();
      w.counter = 0;
      window.requestAnimationFrame = (fn) => {
        w.late = fn;
        w.queue.set(++w.counter, fn);
        return w.counter;
      };
      window.cancelAnimationFrame = (id) => w.queue.delete(id);
    });
    const frames = () => page.evaluate(() => (window as any).queue.size);
    const trigger = async (name: string) =>
      bar
        .getByRole("button", { name, exact: true })
        .evaluate((el) => (el as HTMLButtonElement).click());
    await trigger("Play");
    assert.equal(await frames(), 1);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: true,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    assert.equal(await frames(), 0);
    await page.evaluate(() => {
      delete (document as any).hidden;
      document.dispatchEvent(new Event("visibilitychange"));
    });
    assert.equal(await frames(), 0);
    await trigger("Play");
    await trigger("Restart");
    await page.evaluate(() => (window as any).late(performance.now() + 60000));
    assert.equal(await at("submit"), "active");
    assert.equal(await frames(), 0);
    await trigger("Play");
    await page.setInputFiles("#open", {
      name: "another.json",
      mimeType: "application/json",
      buffer: Buffer.from(json.replace("Order processing", "Imported")),
    });
    await page.waitForFunction(() => document.title === "Imported", null, {
      polling: 50,
    });
    await page.evaluate(() => (window as any).late(performance.now() + 60000));
    assert.equal(await frames(), 0);
    assert.equal(await view(), "overview");
    assert.equal(await dots.count(), 0);
    assert.deepEqual(errors, []);
    console.log("screenshots", dir);
  } finally {
    await browser.close();
  }
});

test("clocked offline viewer traverses every service step at each speed", async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({ offline: true });
    await page.setContent(html);
    const results = await page.evaluate(() => {
      let now = 0,
        pending: FrameRequestCallback | undefined;
      Object.defineProperty(performance, "now", { value: () => now });
      window.requestAnimationFrame = (cb) => {
        if (pending) throw Error("two frames");
        pending = cb;
        return 1;
      };
      window.cancelAnimationFrame = () => {
        pending = undefined;
      };
      const sample = () =>
        [...document.querySelectorAll<SVGGElement>("main [data-trace=active]")]
          .map((e) => e.dataset.id)
          .sort();
      const speed = document.querySelector<HTMLSelectElement>(
        '[aria-label="Playback speed"]',
      )!;
      const button =
        document.querySelector<HTMLButtonElement>("#simulation button")!;
      const observed: string[][] = [];
      const advance = (dt: number) => {
        if (!pending) throw Error("scheduler stopped early");
        now += dt;
        const cb = pending;
        pending = undefined;
        cb(now);
        observed.push(sample() as string[]);
      };
      const rate = (v: string) => {
        speed.value = v;
        speed.dispatchEvent(new Event("change"));
      };
      button.click();
      rate("0.5");
      advance(1998);
      advance(2);
      rate("2");
      advance(500);
      rate("1");
      for (const dt of [3000, 2000, 4000, 1000, 1000, 2000, 1000]) advance(dt);
      return { observed, pending: !!pending, label: button.textContent };
    });
    assert.deepEqual(results.observed, [
      ["submit"],
      ["announce"],
      ["charge", "reserve"],
      ["persist", "reserve"],
      ["reserve", "result"],
      ["confirm", "reserve"],
      ["notify", "reserve"],
      ["reserve"],
      ["observe"],
      [],
    ]);
    assert.equal(results.pending, false);
    assert.equal(results.label, "Replay");
  } finally {
    await browser.close();
  }
});

test("Play enters each authored level locally and preserves downstream time", async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({
      offline: true,
      reducedMotion: "reduce",
    });
    const errors: string[] = [];
    page
      .on("pageerror", (e) => errors.push(e.message))
      .on("request", (r) => errors.push(r.url()));
    const go = (id: string) => page.selectOption("header select", id);
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const active = () =>
      page
        .locator("main [data-trace=active]")
        .evaluateAll((els) => els.map((e) => e.getAttribute("data-id")).sort());
    for (const [view, edge] of [
      ["services", "submit"],
      ["payment", "deliver"],
      ["sequence", "receive"],
    ]) {
      await page.setContent(html);
      await go(view);
      await page.getByLabel("Playback speed").selectOption("0.5");
      await button("Play").click();
      assert.equal(await page.inputValue("header select"), view);
      assert.deepEqual(await active(), [edge]);
      await button("Pause").click();
      await button("Restart").click();
      assert.deepEqual(await active(), [edge]);
    }
    assert.equal(
      await page.locator('[aria-label="Scenario"] option:disabled').count(),
      2,
    );
    for (let i = 0; i < 8; i++) await button("Next").click();
    await button("Resume parent").click();
    assert.deepEqual(await active(), ["emit"]);
    await button("Next").click();
    await button("Resume parent").click();
    assert.deepEqual(await active(), ["notify", "reserve"]);
    await button("Pause").click();
    await go("sequence");
    await button("Start here").click();
    assert.deepEqual(await active(), ["receive"]);
    const data = JSON.parse(json);
    data.flows = data.flows.filter((f: any) => f.id === "retry");
    await page.setContent(
      html.replace(
        /(<script type="application\/json" id="data">).*?(<\/script>)/s,
        () =>
          '<script type="application/json" id="data">' +
          JSON.stringify(data) +
          "</script>",
      ),
    );
    await go("sequence");
    assert(await button("Play").isDisabled());
    assert.match(await page.innerText("#simulation output"), /No scenario/);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
