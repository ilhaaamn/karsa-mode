import { test } from "node:test";
import { strict as assert } from "node:assert";
import { chromium } from "playwright-core";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { check } from "../src/schema.ts";

const dir = fs.mkdtempSync("/tmp/hierarchy-");
fs.cpSync("example", dir, {
  recursive: true,
  filter: (p) => !p.endsWith("/dist"),
});
execFileSync(process.execPath, ["src/cli.ts", "build", dir + "/manifest.json"]);
const html = fs.readFileSync(dir + "/dist/diagram.html", "utf8");
const data = JSON.parse(fs.readFileSync(dir + "/dist/diagram.json", "utf8"));

test("reject unmapped, missing and reversed sequence boundaries", () => {
  for (const mapping of [
    { bogus: "receive" },
    { save: "missing" },
    { handle: "complete" },
  ]) {
    const copy = structuredClone(data);
    copy.views[3].boundaryMessages = mapping;
    assert.throws(() => check(copy));
  }
  const copy = structuredClone(data);
  delete copy.views[3].boundaryMessages;
  assert.throws(() => check(copy), /boundary/);
  copy.flows = copy.flows.filter((f: any) => !f.refinements);
  check(copy);
});
for (const width of [1360, 390]) {
  test("offline hierarchy and inspection at " + width, async () => {
    const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
      args: ["--no-sandbox"],
    });
    try {
      const page = await browser.newPage({
        offline: true,
        viewport: { width, height: 900 },
        hasTouch: true,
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
      const node = (id: string) => page.locator('main [data-id="' + id + '"]');
      const drill = (id: string) =>
        page.locator('main [data-drill="' + id + '"]');
      const panel = page.locator("aside");
      const current = () => page.inputValue("header select");
      const settle = async () => {
        await page.waitForSelector("div[inert]", { state: "detached" });
        assert.equal(await page.locator("svg").count(), 1);
      };

      await drill("services").evaluate((el) =>
        el.dispatchEvent(new MouseEvent("click")),
      );
      await settle();
      assert.equal(await current(), "services");
      await node("reserve").press("Enter");
      assert.match(await panel.innerText(), /orders.created/);
      assert.equal(await panel.locator("details").getAttribute("open"), null);
      await panel.locator("summary").click();
      assert.match(await panel.innerText(), /checkout.mjs@/);
      await node("inventory").press("Space");
      assert.match(await panel.innerText(), /Reserves stock/);
      assert.equal(await current(), "services");
      await page.screenshot({ path: dir + "/inspector" + width + ".png" });
      await panel.getByRole("button", { name: "Close inspector" }).click();
      assert.equal(await panel.isVisible(), false);
      if (width === 390) {
        const session = await page.context().newCDPSession(page);
        const box = (await page.locator("main").boundingBox())!;
        const size = () =>
          page
            .locator("main svg")
            .evaluate((el) => el.getBoundingClientRect().width);
        const gesture = async (
          type: "touchStart" | "touchMove" | "touchEnd",
          xs: number[],
        ) =>
          session.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: xs.map((x, id) => ({
              x,
              y: box.y + box.height / 2,
              id,
            })),
          });
        const base = await size();
        await gesture("touchStart", [140, 240]);
        await gesture("touchMove", [120, 260]);
        await gesture("touchMove", [90, 290]);
        await gesture("touchEnd", []);
        assert((await size()) > base * 1.65, "pinch zoom");
        const left = () => page.locator("main").evaluate((el) => el.scrollLeft);
        const start = await left();
        await gesture("touchStart", [310]);
        await gesture("touchMove", [220]);
        await gesture("touchMove", [110]);
        await gesture("touchEnd", []);
        assert((await left()) > start + 125, "touch pan");
        await page.getByRole("button", { name: "Fit", exact: true }).click();
        assert((await size()) <= 391);
        const fitted = await size();
        await page.getByRole("button", { name: "Zoom out" }).click();
        assert((await size()) <= fitted);
      }
      await drill("payment").evaluate((e) =>
        e.scrollIntoView({ inline: "center" }),
      );
      // Sample the outgoing keyframe before compositor timing can expire.
      const delta = await page.evaluate(() => {
        const main = document.querySelector("main")!.getBoundingClientRect();
        const item = document
          .querySelector('[data-id="payment"]')!
          .getBoundingClientRect();
        const svg = document.querySelector("svg")!.getBoundingClientRect();
        document
          .querySelector('[data-drill="payment"]')!
          .dispatchEvent(new MouseEvent("click"));
        const effect = document
          .querySelector("div[inert] svg")!
          .getAnimations()[0].effect as KeyframeEffect;
        const matrix = new DOMMatrix(
          String(effect.getKeyframes().at(-1)!.transform),
        );
        const point = matrix.transformPoint(
          new DOMPoint(
            item.x + item.width / 2 - svg.x,
            item.y + item.height / 2 - svg.y,
          ),
        );
        return Math.hypot(
          svg.x + point.x - main.x - main.width / 2,
          svg.y + point.y - main.y - main.height / 2,
        );
      });
      assert(delta < 1, "selected node zoom ends at viewport center");
      await settle();
      await page.locator("body>details summary").click();
      assert.match(
        await page.locator("body>details").innerText(),
        /In from Event broker/,
      );
      await drill("sequence").press("Enter");
      await settle();
      await node("receive").press("Enter");
      assert.match(await panel.innerText(), /In from Order handler/);
      assert.equal(await page.locator("main [data-boundary]").count(), 6);
      await page.screenshot({ path: dir + "/sequence" + width + ".png" });
      const search = page.getByRole("searchbox");
      await search.fill("JavaScript Set");
      await search.press("ArrowDown");
      await page.keyboard.press("Escape");
      assert.equal(await current(), "sequence");
      assert.equal(await search.inputValue(), "");
      await search.press("Escape");
      assert.equal(await current(), "payment");
      await search.fill("JavaScript Set");
      await page
        .getByRole("button", { name: "Payment records · Payment components" })
        .click();
      assert.equal(await node("db").getAttribute("aria-pressed"), "true");
      await search.fill("JavaScript Set");
      await page
        .getByRole("button", { name: "Inventory · Order services" })
        .click();
      assert.equal(await current(), "services");
      assert.equal(
        await node("inventory").getAttribute("aria-pressed"),
        "true",
      );
      // Exercise both sequence anchor types without adding invented demo behavior.
      const more = structuredClone(data);
      more.views[3].drilldowns = [
        { entityId: "processor", childViewId: "participant" },
        { messageId: "record", childViewId: "message" },
      ];
      for (const id of ["participant", "message"]) {
        more.views.push({ ...data.views[0], id, title: id, drilldowns: [] });
        more.layouts[id] = data.layouts.overview;
      }
      more.entities[0].evidence = undefined;
      await page.setInputFiles("#open", {
        name: "extended.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify(more)),
      });
      await page.waitForFunction(
        () => document.querySelectorAll("header option").length === 6,
      );
      await node("customer").press("Enter");
      assert.equal(await panel.locator("summary").count(), 0);
      for (const id of ["participant", "message"]) {
        await page.selectOption("header select", "sequence");
        await drill(id).press("Enter");
        await settle();
        assert.equal(await current(), id);
      }
      assert.deepEqual(errors, []);
      console.log("Screenshots", dir);
    } finally {
      await browser.close();
    }
  });
}
