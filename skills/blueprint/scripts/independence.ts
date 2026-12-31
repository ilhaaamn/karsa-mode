import fs from "node:fs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { schedule } from "../src/timeline.ts";

const dir = fs.mkdtempSync("/tmp/blueprint-independent-");
const read = (path: string) => fs.readFileSync(dir + "/" + path, "utf8");
const write = (path: string, data: string) =>
  fs.writeFileSync(dir + "/" + path, data);
const sha = (data: string) => createHash("sha256").update(data).digest("hex");
function build() {
  execFileSync(process.execPath, [
    "src/cli.ts",
    "build",
    dir + "/manifest.json",
  ]);
  return { json: read("dist/diagram.json"), html: read("dist/diagram.html") };
}
try {
  fs.cpSync("example", dir, {
    recursive: true,
    filter: (p) => !p.endsWith("/dist"),
  });
  const manifest = JSON.parse(read("manifest.json"));
  const paths = [
    "manifest.json",
    ...manifest.modelFiles,
    ...manifest.viewFiles,
    ...manifest.flowFiles,
    "checkout.mjs",
  ];
  const sources = () => Object.fromEntries(paths.map((p) => [p, read(p)]));
  const original = sources(),
    before = build();
  const path = "flows/retry.json";
  const retry = JSON.parse(original[path]);
  retry.steps.find((s: { id: string }) => s.id === "again").durationMs = 1750;
  write(path, JSON.stringify(retry, null, 2) + "\n");
  const changed = build();
  assert.notEqual(changed.html, before.html);
  const expected = JSON.parse(before.json);
  const actual = JSON.parse(changed.json);
  for (const id of ["checkout", "failure"]) {
    const plan = (b: typeof expected) =>
      schedule(b.flows.find((f: { id: string }) => f.id === id));
    assert.deepEqual(plan(actual), plan(expected));
  }
  const index = expected.flows.findIndex(
    (f: { id: string }) => f.id === "retry",
  );
  assert.notDeepEqual(
    schedule(expected.flows[index]),
    schedule(actual.flows[index]),
  );
  const retryEnd = (f: Parameters<typeof schedule>[0]) =>
    schedule(f)
      .get("services")!
      .items.find((i) => i.step.id === "again")!.end;
  assert.equal(
    retryEnd(actual.flows[index]) - retryEnd(expected.flows[index]),
    750,
  );
  expected.flows[index] = retry;
  assert.deepEqual(actual, expected);
  write("dist/diagram.json", "{}");
  write("dist/diagram.html", "stale");
  assert.deepEqual(build(), changed);
  assert.deepEqual(sources(), {
    ...original,
    [path]: JSON.stringify(retry, null, 2) + "\n",
  });
  write(path, original[path]);
  assert.deepEqual(build(), before);
  assert.deepEqual(sources(), original);
  console.log(
    "Original and restored",
    sha(before.json),
    "Edited",
    sha(changed.json),
  );
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
