import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { reachable } from "../src/reach.ts";

test("exploration terminates on cycles and retains parallel edges and self loops", () => {
  const edges = ["ab", "bc", "cb", "bb", "bc", "cd", "xy"].map(
    ([from, to], i) => ({ from, to, id: String(i) }),
  );
  const down = reachable(edges, "b", "Downstream");
  assert.deepEqual(down.nodes, new Set(["b", "c", "d"]));
  assert.deepEqual(down.links, new Set(["1", "2", "3", "4", "5"]));
  const up = reachable(edges, "b", "Upstream");
  assert.deepEqual(up.nodes, new Set(["a", "b", "c"]));
  assert.deepEqual(up.links, new Set(["0", "1", "2", "3", "4"]));
  assert.equal(reachable(edges, "d", "Downstream").links.size, 0);
});
test("possible dependencies isolate the paused trace and local drops validate first", async () => {
  const dir = fs.mkdtempSync("/tmp/blueprint-reach-");
  fs.cpSync("example", dir, {
    recursive: true,
    filter: (p) => !p.endsWith("/dist"),
  });
  execFileSync(process.execPath, [
    "src/cli.ts",
    "build",
    dir + "/manifest.json",
  ]);
  const read = (name: string) =>
    fs.readFileSync(dir + "/dist/diagram." + name, "utf8");
  const html = "html",
    json = "json";
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({ offline: true });
    page.setDefaultTimeout(5000);
    const errors: string[] = [];
    page
      .on("pageerror", (e) => errors.push(e.message))
      .on("request", (r) => errors.push(r.url()));
    await page.setContent(read(html));
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const item = (id: string) => page.locator('main [data-id="' + id + '"]');
    const explore = async (direction: string) =>
      button(direction).press("Enter");
    await button("Restart").click();
    await button("Next").click();
    await button("Next").click();
    assert.match(await page.innerText("footer"), /Call.*Event.*Return/s);
    await item("payment").press("Enter");
    assert.match(await page.innerText("aside"), /Payment service/);
    const active = () =>
      page
        .locator("main [data-trace=active]")
        .evaluateAll((els) =>
          els.map((el) => el.getAttribute("data-id")).sort(),
        );
    assert.deepEqual(await active(), ["charge", "reserve"]);
    const cursor = await page.innerText("#simulation output");
    await explore("Downstream");
    assert.match(
      await page.innerText("#possibilities"),
      /Possible dependencies/,
    );
    assert.equal(
      await page.locator("main [data-trace],main .packet").count(),
      0,
    );
    assert(await page.locator("#simulation").isHidden());
    const dimmed = (id: string) =>
      item(id).evaluate((el) => getComputedStyle(el).opacity !== "1");
    for (const id of [
      "charge",
      "confirm",
      "persist",
      "result",
      "reserve",
      "inventory",
      "notify",
    ])
      assert.equal(await dimmed(id), false, id);
    for (const id of ["customer", "submit", "orders", "announce"])
      assert.equal(await dimmed(id), true, id);
    await explore("Upstream");
    assert.equal(await dimmed("submit"), false);
    assert.equal(await dimmed("reserve"), true);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await button("Export PNG").click();
    assert(await page.locator("dialog input[type=checkbox]").isDisabled());
    await page.keyboard.press("Escape");
    await button("Return to trace").click();
    assert.equal(await page.innerText("#simulation output"), cursor);
    assert.deepEqual(await active(), ["charge", "reserve"]);
    assert.equal(await page.locator("[data-unrelated]").count(), 0);
    await page.getByLabel("Playback speed").selectOption("0.5");
    await button("Play").click();
    await explore("Upstream");
    assert.equal(await page.locator("[data-trace]").count(), 0);
    await button("Return to trace").click();
    assert(await button("Play").isVisible());
    const drop = (raw: string) =>
      page.evaluate((raw) => {
        const dt = new DataTransfer();
        dt.items.add(
          new File([raw], "bundle.json", { type: "application/json" }),
        );
        document.dispatchEvent(
          new DragEvent("drop", {
            dataTransfer: dt,
            bubbles: true,
            cancelable: true,
          }),
        );
      }, raw);
    const bad = JSON.parse(read(json));
    bad.title = "<script>";
    await drop(JSON.stringify(bad));
    await page.waitForSelector("[role=alert]:not(:empty)");
    assert.equal(await page.inputValue("header select"), "services");
    assert.deepEqual(await active(), ["charge", "reserve"]);
    await drop(read(json).replace("Order processing", "Dropped diagram"));
    await page.waitForFunction(() => document.title === "Dropped diagram");
    assert.equal(await page.inputValue("header select"), "overview");
    assert.equal(await page.locator("[data-trace]").count(), 0);
    await page.selectOption("header select", "sequence");
    await item("processor").press("Enter");
    assert.equal(await button("Upstream").count(), 0);
    assert.doesNotMatch(await page.innerText("main"), /\w+\s*\(/);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
