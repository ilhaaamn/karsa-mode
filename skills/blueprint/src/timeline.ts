import type { Source } from "./schema.ts";

export type Flow = Source["flows"][number];
export type Step = Flow["steps"][number];
export type Interval = { step: Step; start: number; end: number };
export type Segment = {
  view: string;
  parent?: string;
  start: number;
  end: number;
  items: Interval[];
  marks: number[];
};

export function key(step: Step) {
  return step.relationshipId ?? step.messageId!;
}

// All levels share one clock. Child actions partition their parent interval
// and never add another execution to the root dependency graph.
export function schedule(flow: Flow) {
  const byId = new Map(flow.steps.map((s) => [s.id, s]));
  const parts = new Map<string, Step[]>();
  const parent = new Map<string, string>();
  for (const m of flow.refinements ?? []) {
    parent.set(m.childViewId, m.parentViewId);
    for (const id of m.childSteps) {
      const s = byId.get(id)!;
      const group = parts.get(s.parentStepId!) ?? [];
      group.push(s);
      parts.set(s.parentStepId!, group);
    }
  }
  // Compute the critical path within each parent step. Dependencies on
  // another group are checked again after projecting to absolute time.
  const offsets = new Map<string, Interval>();
  const visiting = new Set<string>();
  function local(step: Step): Interval {
    const cached = offsets.get(step.id);
    if (cached) return cached;
    if (visiting.has(step.id)) throw Error(step.id + " dependency cycle");
    visiting.add(step.id);
    const start = step.after.reduce((t, id) => {
      const dep = byId.get(id)!;
      return dep.parentStepId === step.parentStepId
        ? Math.max(t, local(dep).end)
        : t;
    }, 0);
    const children = parts.get(step.id);
    const ms = children
      ? children.reduce((t, c) => Math.max(t, local(c).end), 0)
      : (step.durationMs ?? 1000);
    if (step.durationMs !== undefined && step.durationMs !== ms)
      throw Error(step.id + " duration does not match its refinement");
    const item = { step, start, end: start + ms };
    offsets.set(step.id, item);
    visiting.delete(step.id);
    return item;
  }
  const intervals = new Map<string, Interval>();
  function put(step: Step, origin: number) {
    const offset = local(step);
    const start = origin + offset.start,
      end = origin + offset.end;
    if (!Number.isSafeInteger(end)) throw Error(step.id + " unsafe end time");
    intervals.set(step.id, { step, start, end });
    for (const child of parts.get(step.id) ?? []) put(child, start);
  }
  for (const step of flow.steps) if (!step.parentStepId) put(step, 0);
  const segments = new Map<string, Segment>();
  for (const step of flow.steps) {
    const view = step.viewId ?? flow.rootViewId;
    const interval = intervals.get(step.id);
    if (!interval) throw Error(step.id + " unreachable refinement");
    let segment = segments.get(view);
    if (!segment) {
      segment = {
        view,
        parent: parent.get(view),
        start: Infinity,
        end: 0,
        items: [],
        marks: [],
      };
      segments.set(view, segment);
    }
    segment.start = Math.min(segment.start, interval.start);
    segment.end = Math.max(segment.end, interval.end);
    segment.items.push(interval);
  }
  for (const segment of segments.values()) {
    segment.items.sort((a, b) => a.start - b.start);
    segment.marks = [
      ...new Set(segment.items.map((i) => i.start)),
      segment.end,
    ];
    if (segment.parent)
      for (const { step, start } of segment.items) {
        const ready = step.after.reduce(
          (t, id) => Math.max(t, intervals.get(id)!.end),
          segment.start,
        );
        if (start !== ready)
          throw Error(step.id + " dependency and parent cursor disagree");
      }
  }
  return segments;
}
export function frame(segment: Segment, time: number) {
  const active: Interval[] = [],
    completed: Interval[] = [];
  for (const i of segment.items) {
    if (i.start > time) break;
    if (i.end <= time) completed.push(i);
    else active.push(i);
  }
  return { active, completed };
}
export function seek(segment: Segment, time: number, direction: 1 | -1) {
  const marks = segment.marks;
  return direction === 1
    ? (marks.find((t) => t > time) ?? segment.end)
    : (marks.findLast((t) => t < time) ?? segment.start);
}
