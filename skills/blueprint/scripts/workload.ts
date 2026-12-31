import fs from "node:fs";
export function create(
  dir: string,
  count: number,
  depth: number,
  dense: boolean,
) {
  const write = (file: string, data: unknown) =>
    fs.writeFileSync(dir + "/" + file, JSON.stringify(data));
  const entities = [],
    relationships: import("../src/schema.ts").Source["relationships"] = [],
    viewFiles = [];
  for (let d = 0; d < depth; d++) {
    const id = "level" + d;
    const nodes = Array.from({ length: count }, (_, i) => id + "n" + i);
    const refs: string[] = [];
    for (const n of nodes)
      entities.push({
        id: n,
        label: "Service " + n.split("n")[1],
        type: "service",
      });
    function connect(i: number, j: number) {
      const ref = id + "e" + refs.length;
      refs.push(ref);
      relationships.push({
        id: ref,
        from: nodes[i],
        to: nodes[j],
        kind: "call",
        label: "Send record",
      });
    }
    if (dense) {
      // Ten layers of ten services, 2–3 different downstream calls per sender.
      for (let i = 0; i < 90; i++)
        for (let k = 0; k < (i < 20 ? 3 : 2); k++)
          connect(i, 10 * (1 + Math.floor(i / 10)) + ((i + k) % 10));
    } else for (let i = 0; i < count - 1; i++) connect(i, i + 1);
    viewFiles.push(id + ".json");
    write(id + ".json", {
      id,
      title: "Level " + d,
      viewType: "graph",
      nodes,
      relationships: refs,
      drilldowns:
        d + 1 < depth
          ? [{ entityId: nodes[0], childViewId: "level" + (d + 1) }]
          : [],
    });
  }
  const steps = Array.from(
    { length: dense ? 9 : Math.min(count - 1, 50) },
    (_, i) => ({
      id: "s" + i,
      relationshipId:
        "level0e" + (dense ? [0, 30, 60, 80, 100, 120, 140, 160, 180][i] : i),
      durationMs: 150,
      after: i ? ["s" + (i - 1)] : [],
    }),
  );
  write("model.json", { entities, relationships, events: [] });
  write("flow.json", {
    id: "sample",
    label: "Synthetic route",
    rootViewId: "level0",
    steps,
  });
  write("manifest.json", {
    schemaVersion: 1,
    title: "Synthetic load",
    rootViewId: "level0",
    modelFiles: ["model.json"],
    viewFiles,
    flowFiles: ["flow.json"],
  });
}
