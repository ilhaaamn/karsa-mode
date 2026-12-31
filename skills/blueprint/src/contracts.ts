import { z } from "zod";
import fs from "node:fs";
import { manifest, model, view, flow, source, bundle } from "./schema.ts";
for (const [key, schema] of Object.entries({
  manifest,
  model,
  view,
  flow,
  source,
  bundle,
})) {
  fs.writeFileSync(
    "schemas/" + key + ".v1.json",
    JSON.stringify(z.toJSONSchema(schema), null, 2) + "\n",
  );
}
