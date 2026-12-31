---
name: blueprint
description: >-
  Use /blueprint to create or update an interactive offline architecture map with drill-down graphs, implementation sequences and simulated scenarios grounded in source evidence.
  Use explore for a code-path answer alone or architect to decide between designs.
---

# Blueprint

**Start with** the reader's question, the repository revision, an entry point and any existing diagram manifest. Agree on the behavior to illustrate and the evidence safe to share.

```mermaid
flowchart TD
    A[Read the entry point] --> B[Map roles and evidence]
    B --> C[Author views and named scenarios]
    C --> D{Validate references and layout}
    D -->|Error| B
    D -->|Pass| E[Build and check the offline viewer]
```

## Procedure

1. Trace calls, decisions, writes and asynchronous boundaries from source. Do not execute arbitrary target code. Cite path, revision, symbol and line range for material behavior. Label proposed or unresolved facts and omit secrets.
2. Read the manifest and relevant model, view and flow files. Use the [guide](README.md) and [example](example/README.md) to edit only affected JSON. Keep canonical IDs stable. Follow the [overview granularity rules](README.md#overview-granularity): group by evidenced domain or responsibility, retain significant individual components and cross-domain relationships, and defer implementation detail to drilldowns. Apply the [shared resource and feedback guidance](README.md) to every shared or repeatedly visited entity, not just messaging infrastructure. Preserve canonical identity, genuine return edges and source-evidenced logical channel distinctions. Label actions in plain language and map only evidenced drill boundaries.
3. Author each outcome separately. Link event instances to their publishers and consumers, specify dependencies and bound retries. Keep independent subscribers independent. See the [flow contract](CONTRACT.md).
4. From this skill directory, use Node 24 and run `npm ci` once for local generation. Run `npm run blueprint -- validate /absolute/path/manifest.json` then `npm run blueprint -- build /absolute/path/manifest.json`. Correct failures in the sources. Leave generated files untouched.
5. Open the generated HTML. Inspect evidence and drill into a sequence. Follow the selected scenario through its return. Use Upstream or Downstream for possible dependencies only. Check the complete view for long returns, obscured arrows and overlapping labels before exporting a PNG.

## Red flags

- **The overview collapses distinct services or workflows into a few generic boxes.** Retain meaningful components and their dependencies; use drilldowns for internal detail, not to conceal topology.
- **A route appears only because two services share a broker.** Require a matching event instance and explicit causal steps.
- **An implementation step lacks a source.** Mark the uncertainty and leave its deeper trace uncovered.
- **An old diagram survives a failed build.** Report the failure and validate again before handing off the output.

## Worked example

Run `npm run blueprint -- demo` and open `example/dist/diagram.html`. Choose Successful checkout and press Play. Payment and Inventory both receive the order event. Drill into Payment service and Payment check. Returning after the payment result must leave the longer inventory branch pending. Only the observer joins both branches.

**Finish with** the HTML and JSON locations, checked scenarios, evidence gaps and any requested PNG. Keep outputs local unless sharing is authorized.

## Verification checklist

- [ ] The manifest validates and rebuilding produces the same JSON and HTML.
- [ ] The overview preserves significant components, domain boundaries, shared resources and cross-domain dependencies without function-level clutter.
- [ ] The overview, drill targets and sequence labels match the cited revision.
- [ ] The selected scenario preserves event identity, branch timing and cursor across mapped drills.
- [ ] The viewer distinguishes simulated activity from static dependencies.
- [ ] Shared outputs exclude confidential payloads and unsupported claims.
