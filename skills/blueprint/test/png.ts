import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { pngSize } from "../src/png.ts";

test("PNG allocation honors both canvas limits and never enlarges the request", () => {
  assert.deepEqual(pngSize(1000, 1000, 4), {
    width: 4000,
    height: 4000,
    scale: 4,
  });
  assert.equal(pngSize(1001, 1000, 4).scale, 2);
  assert.equal(pngSize(2049, 10, 4).scale, 2);
  assert.equal(pngSize(8192, 10, 4).scale, 1);
  assert.throws(() => pngSize(8193, 10, 4));
  assert.throws(() => pngSize(4001, 4000, 1));
  assert.throws(() => pngSize(0, 10, 1));
});
test("download and decode full graph and sequence PNGs from a cropped offline viewport", async () => {
  const dir = fs.mkdtempSync("/tmp/png-");
  fs.cpSync("example", dir, {
    recursive: true,
    filter: (p) => !p.endsWith("/dist"),
  });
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
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      offline: true,
      acceptDownloads: true,
    });
    const errors: string[] = [];
    page
      .on("pageerror", (e) => errors.push(e.message))
      .on("request", (r) => {
        if (!r.url().startsWith("blob:")) errors.push(r.url());
      });
    page.setDefaultTimeout(10000);
    await page.setContent(fs.readFileSync(dir + "/dist/diagram.html", "utf8"));
    const open = page.getByRole("button", { name: "Export PNG" });
    const save = page.getByRole("button", { name: "Save PNG" });
    const size = page.getByLabel("PNG scale");
    const theme = page.getByLabel("PNG theme");
    const bundle = JSON.parse(
      fs.readFileSync(dir + "/dist/diagram.json", "utf8"),
    );
    for (const id of ["services", "sequence"]) {
      await page.selectOption("header select", id);
      await page.getByLabel("Zoom in").click();
      await page.locator("main").evaluate((el) => el.scrollTo(550, 260));
      const layout = bundle.layouts[id];
      const w = Math.ceil(layout.width) + 64,
        h = Math.ceil(layout.height) + 160;
      for (const [mode, factor] of [
        ["Dark", 1],
        ["Light", 2],
      ] as const) {
        await open.click();
        await theme.selectOption(mode);
        await size.selectOption(factor + "×");
        const [file] = await Promise.all([
          page.waitForEvent("download"),
          save.click(),
        ]);
        assert.equal(file.suggestedFilename(), "blueprint.png");
        assert.equal(await file.failure(), null);
        const name = dir + "/" + id + "-" + factor + "x.png";
        await file.saveAs(name);
        const bytes = fs.readFileSync(name);
        assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
        assert.equal(bytes.readUInt32BE(16), w * factor);
        assert.equal(bytes.readUInt32BE(20), h * factor);
        const stats = await page.evaluate(
          async ({ data, w, h, nodes, sequence }) => {
            const img = await createImageBitmap(
              new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], {
                type: "image/png",
              }),
            );
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d")!;
            ctx.drawImage(img, 0, 0, w, h);
            const pixels = ctx.getImageData(0, 0, w, h).data;
            function ink(x: number, y: number, width: number, height: number) {
              let count = 0;
              for (let j = Math.floor(y); j < y + height; j++)
                for (let i = Math.floor(x); i < x + width; i++) {
                  const off = (j * w + i) * 4;
                  if (
                    Math.abs(pixels[off] - pixels[0]) +
                      Math.abs(pixels[off + 1] - pixels[1]) +
                      Math.abs(pixels[off + 2] - pixels[2]) >
                    100
                  )
                    count++;
                }
              return count;
            }
            return {
              bg: [...pixels.slice(0, 4)],
              title: ink(20, 10, w - 40, 65),
              legend: ink(20, h - 55, w - 40, 50),
              cards: nodes.map((n) =>
                ink(n.x + 32, n.y + 92, n.width, n.height),
              ),
              bottom: sequence ? ink(0, h - 166, w, 96) : null,
            };
          },
          {
            data: bytes.toString("base64"),
            w,
            h,
            nodes: layout.nodes as {
              x: number;
              y: number;
              width: number;
              height: number;
            }[],
            sequence: id === "sequence",
          },
        );
        assert.deepEqual(
          stats.bg,
          mode === "Dark" ? [16, 19, 24, 255] : [250, 250, 247, 255],
        );
        assert(
          stats.title > 200 &&
            stats.legend > 100 &&
            stats.cards.every((n) => n > 50),
          JSON.stringify(stats),
        );
        if (id === "sequence") assert(stats.bottom! > 100);
      }
    }
    await page.selectOption("header select", "services");
    await page.getByRole("button", { name: "Play", exact: true }).click();
    await open.click();
    await size.selectOption("4×");
    assert.match(await page.locator("dialog p").innerText(), /Reduced to 2×/);
    // Changing camera and active step must leave the clean export identical.
    const [clean] = await Promise.all([
      page.waitForEvent("download"),
      save.click(),
    ]);
    await clean.saveAs(dir + "/clean.png");
    assert(
      fs
        .readFileSync(dir + "/clean.png")
        .equals(fs.readFileSync(dir + "/services-2x.png")),
    );
    await open.click();
    await page.getByLabel("Include simulated highlights").check();
    const [trace] = await Promise.all([
      page.waitForEvent("download"),
      save.click(),
    ]);
    await trace.saveAs(dir + "/trace.png");
    assert(
      !fs
        .readFileSync(dir + "/clean.png")
        .equals(fs.readFileSync(dir + "/trace.png")),
    );
    assert.equal(
      fs.readFileSync(dir + "/trace.png").readUInt32BE(16),
      (Math.ceil(bundle.layouts.services.width) + 64) * 2,
    );
    assert.equal(
      await page.getByRole("button", { name: "Play", exact: true }).count(),
      1,
    );
    await page.selectOption("header select", "overview");
    await open.click();
    assert.match(await page.locator("dialog p").innerText(), /2560 × 1088/);
    const [small] = await Promise.all([
      page.waitForEvent("download"),
      save.click(),
    ]);
    await small.saveAs(dir + "/overview-4x.png");
    assert.equal(
      fs.readFileSync(dir + "/overview-4x.png").readUInt32BE(16),
      2560,
    );
    await page.selectOption("header select", "services");
    await open.click();
    assert.match(await page.locator("dialog p").innerText(), /Reduced to 2×/);
    await page.goBack();
    await page.waitForFunction(
      () =>
        document.querySelector<HTMLSelectElement>("header select")?.value ===
        "overview",
    );
    assert.equal(await page.locator("dialog").isVisible(), false);
    await open.click();
    assert.match(await page.locator("dialog p").innerText(), /2560 × 1088/);
    await page.goForward();
    await page.waitForFunction(
      () =>
        document.querySelector<HTMLSelectElement>("header select")?.value ===
        "services",
    );
    assert.equal(await page.locator("dialog").isVisible(), false);
    assert.deepEqual(errors, []);
    console.log("PNG files", dir);
  } finally {
    await browser.close();
  }
});
