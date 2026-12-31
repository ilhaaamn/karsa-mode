import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright-core";
import { check, validate } from "../src/schema.ts";
const dir = fs.mkdtempSync("/tmp/blueprint-");
fs.cpSync("example", dir, {
  recursive: true,
  filter: (p) => !p.endsWith("/dist"),
});
const run = (cmd: string, status = 0) => {
  const r = spawnSync(
    process.execPath,
    ["src/cli.ts", cmd, dir + "/manifest.json"],
    { encoding: "utf8" },
  );
  assert.equal(r.status, status, r.stderr);
  return r.stderr;
};
const read = (name: string) => fs.readFileSync(dir + "/" + name, "utf8");
const write = (name: string, data: string) =>
  fs.writeFileSync(dir + "/" + name, data);
const json = "dist/diagram.json",
  html = "dist/diagram.html";
test("modular build, rejected edit, deterministic recovery, path containment", () => {
  run("validate");
  run("build");
  const pair = [read(json), read(html)],
    file = "views/services.json",
    original = read(file);
  write(file, original.replace('"submit"', '"missing"'));
  assert.match(run("build", 1), /services.json.*missing/);
  assert.deepEqual([read(json), read(html)], pair);
  write(file, original);
  const manifest = read("manifest.json");
  for (const invalid of [
    "{",
    manifest.replace("model.json", "../model.json"),
    manifest.replace("model.json", "/model.json"),
    manifest.replace("model.json", "absent.json"),
  ]) {
    write("manifest.json", invalid);
    run("build", 1);
    assert.deepEqual([read(json), read(html)], pair);
  }
  write("manifest.json", manifest);
  write(json, "stale");
  run("build");
  assert.deepEqual([read(json), read(html)], pair);
  fs.renameSync(dir + "/" + file, dir + "/backup");
  fs.symlinkSync("/etc/hosts", dir + "/" + file);
  assert.match(run("build", 1), /escape/);
  fs.unlinkSync(dir + "/" + file);
  fs.renameSync(dir + "/backup", dir + "/" + file);
});
for (const [name, edit] of Object.entries<(b: any) => void>({
  disconnected: (b) => (b.flows[0].steps[4].after = []),
  overlap: (b) =>
    Object.assign(b.layouts.services.nodes[1], {
      x: b.layouts.services.nodes[0].x,
      y: b.layouts.services.nodes[0].y,
    }),
  detached: (b) =>
    (b.layouts.services.edges[0].points = [
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]),
  duplicate: (b) => b.entities.push(b.entities[0]),
  orphan: (b) => (b.views[0].drilldowns = []),
  cycle: (b) => (b.flows[0].steps[0].after = ["post"]),
  contract: (b) => (b.flows[0].steps[2].receives = "different"),
  participant: (b) => (b.views[3].messages[0].to = "ghost"),
  activation: (b) => (b.views[3].activations[0].end = "ghost"),
  boundary: (b) => (b.views[1].boundaryMap.checkout = "db"),
  geometry: (b) => (b.layouts.services.edges[0].points = []),
  oversized: (b) => (b.title = "x".repeat(81)),
  unknown: (b) => (b.entities[0].html = "<script>"),
  injection: (b) => (b.entities[0].label = "</script>"),
})) {
  test("reject " + name, () => {
    const b = JSON.parse(read(json));
    edit(b);
    assert.throws(() => check(b));
  });
}
test("offline viewer and file recovery", async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    for (const width of [1360, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        offline: true,
        reducedMotion: "reduce",
      });
      const issues: string[] = [];
      page
        .on("pageerror", (e) => issues.push(e.message))
        .on("request", (r) => {
          if (!r.url().startsWith("file:")) issues.push(r.url());
        })
        .on("console", (m) => {
          if (m.type() === "error") issues.push(m.text());
        });
      if (process.env.TEST_FILE_URL)
        await page.goto("file://" + dir + "/" + html);
      else await page.setContent(read(html));
      assert.equal(
        await page.locator("header option").count(),
        4,
        issues.join(),
      );
      const drill = (id: string) => page.locator('[data-drill="' + id + '"]');
      const active = async (id: string) => {
        await page.waitForFunction(
          (id) =>
            document.querySelector<HTMLSelectElement>("header select")
              ?.value === id,
          id,
          { timeout: 3000 },
        );
        assert.equal(await page.locator("nav [aria-current]").count(), 1);
      };
      assert.equal(await drill("services").count(), 1);
      await drill("services").press("Enter");
      await active("services");
      assert.equal(
        await page.evaluate(() => document.getAnimations().length),
        0,
      );
      const widthNow = () =>
        page.locator("svg").evaluate((el) => el.getBoundingClientRect().width);
      const initial = await widthNow();
      await page.getByRole("button", { name: "Zoom out" }).click();
      assert((await widthNow()) < initial);
      await page.getByRole("button", { name: "Zoom in" }).click();
      assert.equal(await widthNow(), initial);
      const leaf = page.locator('[data-id="inventory"]');
      assert.equal(await page.locator("[data-drill]").count(), 1);
      await leaf.click();
      assert.equal(await leaf.getAttribute("aria-pressed"), "true");
      await page.getByRole("button", { name: "Zoom in" }).click();
      await drill("payment").evaluate((el) =>
        el.scrollIntoView({ inline: "center", block: "nearest" }),
      );
      const camera = () =>
        page.evaluate(() => [
          document.querySelector("main")!.scrollLeft,
          document.querySelector("svg")!.getBoundingClientRect().width,
        ]);
      const before = await camera();
      assert(before[0] > 0);
      await drill("payment").click();
      await drill("sequence").click();
      await active("sequence");
      await page.goBack();
      await active("payment");
      assert(
        await drill("sequence").evaluate((el) => document.activeElement === el),
      );
      await page.goForward();
      await active("sequence");
      await page
        .getByRole("button", { name: "Order services", exact: true })
        .click();
      await active("services");
      assert.deepEqual(await camera(), before);
      assert.equal(await leaf.getAttribute("aria-pressed"), "true");
      await page.keyboard.press("Escape");
      await active("overview");
      assert(
        await drill("services").evaluate((el) => document.activeElement === el),
      );
      for (const id of ["services", "payment", "sequence"]) {
        await page.selectOption("header select", id);
        assert.equal(await page.locator("svg").count(), 1);
        await page
          .locator("svg")
          .screenshot({ path: dir + "/" + id + width + ".png" });
      }
      const open = async (raw: string) =>
        page.setInputFiles("#open", {
          name: "test.json",
          mimeType: "application/json",
          buffer: Buffer.from(raw),
        });
      await open(" ".repeat(5000001));
      await page.waitForFunction(() =>
        document.querySelector("[role=alert]")!.textContent!.includes("5 MB"),
      );
      await active("sequence");
      await open("{");
      await page.waitForFunction(() =>
        document
          .querySelector("[role=alert]")!
          .textContent!.includes("SyntaxError"),
      );
      assert.equal(await page.inputValue("header select"), "sequence");
      await open(read(json).replace("Order processing", "Second diagram"));
      await page.waitForFunction(() => document.title === "Second diagram");
      await active("overview");
      await drill("services").click();
      await active("services");
      assert.equal(await leaf.getAttribute("aria-pressed"), "false");
      await page.goBack();
      await active("overview");
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await drill("services").press("Enter");
      assert.equal(
        await page.evaluate(() => document.getAnimations().length),
        2,
      );
      await page.goBack();
      await active("overview");
      await page.goForward();
      await active("services");
      await page.evaluate(() =>
        Promise.all(document.getAnimations().map((a) => a.finished)),
      );
      assert.equal(await page.locator("svg").count(), 1);
      await active("services");
      const search = page.getByRole("searchbox", {
        name: "Find view or entity",
      });
      await search.fill("DATA ACCESS");
      await page
        .getByRole("button", { name: "Data access · Payment on first attempt" })
        .press("Enter");
      await active("sequence");
      await search.fill("system context");
      await search.press("Enter");
      await active("overview");
      assert.deepEqual(issues, []);
      await page.close();
    }
    console.log(browser.version(), dir);
  } finally {
    await browser.close();
  }
});
test("single-file build escapes evidence and survives failed second output", () => {
  const b = JSON.parse(read(json));
  delete b.layouts;
  b.entities[0].evidence = "</script><script>alert(1)</script>";
  write("manifest.json", JSON.stringify(b));
  const before = read(json);
  fs.renameSync(dir + "/" + html, dir + "/old.html");
  fs.mkdirSync(dir + "/" + html);
  assert.match(run("build", 1), /Unsafe/);
  assert.equal(read(json), before);
  fs.rmdirSync(dir + "/" + html);
  run("build");
  assert(!read(html).includes(b.entities[0].evidence));
  assert.equal(
    JSON.parse(read(json)).entities[0].evidence,
    b.entities[0].evidence,
  );
});

test("short mobile toolbar, keyboard theme and modal focus", async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({
      offline: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(5000);
    const issues: string[] = [];
    page
      .on("request", (r) => issues.push(r.url()))
      .on("pageerror", (e) => issues.push(e.message));
    await page.setContent(read(html));
    assert.equal(await page.locator("#data").count(), 1);
    await page.selectOption("header select", "sequence");
    for (const [width, height] of [
      [320, 568],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height });
      assert(
        await page.locator("main").evaluate((el) => el.clientHeight >= 150),
      );
      assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
      const theme = page.getByRole("button", { name: "Light mode" });
      await theme.press("Space");
      assert.equal(
        await page
          .locator("main svg [fill='#f4f7fd']")
          .first()
          .evaluate((el) => getComputedStyle(el).fill),
        "rgb(25, 37, 48)",
      );
      const png = page.getByRole("button", { name: "Export PNG" });
      await png.press("Enter");
      await page.waitForSelector("dialog[open]");
      await page.keyboard.press("Escape");
      await page.waitForSelector("dialog[open]", { state: "hidden" });
      assert(await png.evaluate((el) => document.activeElement === el));
      assert.equal(await page.inputValue("header select"), "sequence");
      await theme.tap();
      assert.equal(await theme.getAttribute("aria-pressed"), "false");
      await page.getByLabel("Playback speed").selectOption("2");
    }
    assert.deepEqual(issues, []);
  } finally {
    await browser.close();
  }
});
