import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";
import { z } from "zod";
import * as schema from "./schema.ts";
import { layout } from "./layout.ts";
const [command, input] = process.argv.slice(2);
const limit = 5000000;
function read(file: string, type: z.ZodType) {
  try {
    const stat = fs.statSync(file);
    if (!stat.isFile() || stat.size > limit)
      throw Error("Expected JSON file up to 5 MB");
    return type.parse(JSON.parse(fs.readFileSync(file, "utf8"))) as any;
  } catch (e) {
    throw Error(file + " " + e);
  }
}
async function main() {
  if (
    !["validate", "build", "demo"].includes(command) ||
    (!input && command !== "demo")
  )
    throw Error("Usage: blueprint validate|build <manifest.json> or demo");
  const entry = fs.realpathSync(
    command === "demo"
      ? path.join(import.meta.dirname, "../example/manifest.json")
      : input,
  );
  const root = path.dirname(entry),
    origins = new Map<object, string>();
  function load(file: string, type: z.ZodType) {
    const target = fs.realpathSync(path.join(root, file));
    if (
      !target.startsWith(root + path.sep) ||
      target.startsWith(path.join(root, "dist") + path.sep)
    )
      throw Error("Path escape or output reference " + file);
    const value = read(target, type);
    if (value.id) origins.set(value, file);
    else
      for (const list of Object.values(value) as any[][])
        for (const v of list) origins.set(v, file);
    return value;
  }
  let data: schema.Source;
  if (
    "modelFiles" in
    read(entry, z.object({ modelFiles: z.unknown().optional() }).passthrough())
  ) {
    const { modelFiles, viewFiles, flowFiles, ...header } =
      schema.manifest.parse(read(entry, schema.manifest));
    const models = modelFiles.map((f) => load(f, schema.model));
    const collect = (key: string) => models.flatMap((m) => m[key] ?? []);
    data = {
      ...header,
      entities: collect("entities"),
      events: collect("events"),
      relationships: collect("relationships"),
      views: viewFiles.map((f) => load(f, schema.view)),
      flows: flowFiles.map((f) => load(f, schema.flow)),
    };
  } else data = read(entry, schema.source);
  schema.validate(data, origins);
  const layouts = Object.create(null);
  for (const view of data.views) layouts[view.id] = await layout(data, view);
  const json = JSON.stringify(schema.check({ ...data, layouts }));
  if (Buffer.byteLength(json) > limit) throw Error("Bundle exceeds 5 MB");
  console.log(
    data.views.length,
    "views",
    data.flows.length,
    "flows",
    Buffer.byteLength(json),
    "bytes sha256",
    createHash("sha256").update(json).digest("hex"),
  );
  if (command === "validate") return;
  const js = (
    await build({
      entryPoints: [path.join(import.meta.dirname, "viewer.ts")],
      banner: {
        js:
          "/*! " +
          fs.readFileSync(
            path.join(import.meta.dirname, "../node_modules/zod/LICENSE"),
            "utf8",
          ) +
          " */",
      },
      bundle: true,
      write: false,
      minify: true,
      legalComments: "inline",
      target: "es2022",
    })
  ).outputFiles[0].text;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'"><title>Blueprint</title></head><body><script type="application/json" id="data">${json.replaceAll("<", "\\u003c")}</script><script>${js.replace(/<\/script/gi, "<\\/script")}</script></body></html>`;
  const dist = path.join(root, "dist"),
    temp = fs.mkdtempSync(path.join(root, ".blueprint-"));
  try {
    for (const [name, value] of Object.entries({
      "diagram.html": html,
      "diagram.json": json,
    }))
      fs.writeFileSync(path.join(temp, name), value);
    if (!fs.existsSync(dist)) fs.mkdirSync(dist);
    if (!fs.lstatSync(dist).isDirectory()) throw Error("Unsafe dist");
    const written: string[] = [];
    try {
      for (const name of ["diagram.json", "diagram.html"]) {
        const dest = path.join(dist, name);
        if (fs.lstatSync(dest, { throwIfNoEntry: false })) {
          if (!fs.lstatSync(dest).isFile()) throw Error("Unsafe " + dest);
          fs.linkSync(dest, path.join(temp, name + ".old"));
        }
        fs.renameSync(path.join(temp, name), dest);
        written.push(name);
      }
    } catch (e) {
      for (const name of written) {
        const old = path.join(temp, name + ".old"),
          dest = path.join(dist, name);
        if (fs.existsSync(old)) fs.renameSync(old, dest);
        else fs.unlinkSync(dest);
      }
      throw e;
    }
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
  console.log(
    dist,
    Buffer.byteLength(html),
    "HTML bytes",
    gzipSync(js).length,
    "viewer gzip bytes",
  );
}
main().catch((e) => {
  console.error(input ?? "demo", String(e));
  process.exitCode = 1;
});
