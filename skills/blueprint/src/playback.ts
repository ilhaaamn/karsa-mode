import type { Source } from "./schema.ts";
import { frame, key, schedule, seek, type Interval } from "./timeline.ts";

function element<K extends keyof HTMLElementTagNameMap>(
  parent: HTMLElement,
  tag: K,
  text = "",
) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}

export function playback(
  bundle: Source,
  main: HTMLElement,
  bar: HTMLElement,
  go: (id: string) => void,
) {
  bar.replaceChildren();
  bar.hidden = !bundle.flows.length;
  if (bar.hidden) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const toolbar = element(bar, "div");
  const scenario = element(toolbar, "select");
  scenario.setAttribute("aria-label", "Scenario");
  for (const f of bundle.flows)
    element(scenario, "option", f.label).value = f.id;
  const play = element(toolbar, "button", "Play");
  const restart = element(toolbar, "button", "Restart");
  const local = element(toolbar, "button", "Start here");
  const prev = element(toolbar, "button", "Previous");
  const next = element(toolbar, "button", "Next");
  const speed = element(toolbar, "select");
  speed.setAttribute("aria-label", "Playback speed");
  for (const n of [0.5, 1, 2])
    element(speed, "option", n + "×").value = String(n);
  speed.value = "1";
  element(toolbar, "small", "Simulated · Illustrative timing");
  const caption = element(bar, "output");
  caption.setAttribute("aria-live", "polite");
  const events = new Map(bundle.events.map((e) => [e.id, e]));
  const links = new Map(bundle.relationships.map((r) => [r.id, r]));
  const views = new Map(bundle.views.map((v) => [v.id, v]));
  // A containing overview may launch a descendant scenario, but only
  // explicitly mapped segments can start on the graph itself.
  const parents = new Map<string, string>();
  for (const view of bundle.views)
    for (const d of view.drilldowns ?? []) parents.set(d.childViewId, view.id);
  const entries = bundle.flows.map((f) => {
    const ids = new Set([
      f.rootViewId,
      ...(f.refinements ?? []).map((r) => r.childViewId),
    ]);
    for (let p = parents.get(f.rootViewId); p; p = parents.get(p)) ids.add(p);
    return ids;
  });
  let available = false;
  let flow = bundle.flows[0],
    segments = schedule(flow);
  function choose(index: number) {
    scenario.selectedIndex = index;
    flow = bundle.flows[index];
    segments = schedule(flow);
  }
  let returnView = flow.rootViewId;
  let current = "",
    time = 0,
    running = false,
    armed = false,
    last = 0,
    generation = 0,
    request = 0;
  let svg: SVGSVGElement;
  const paths = new Map<
    string,
    { group: SVGGElement; path: SVGPolylineElement; length?: number }
  >();
  let packets: {
    dot: SVGCircleElement;
    path: SVGPolylineElement;
    length: number;
    item: Interval;
  }[] = [];
  let signature = "";
  const root = () => segments.get(flow.rootViewId)!;
  function segment() {
    const s = segments.get(current);
    return s && s.start <= time && time <= s.end ? s : undefined;
  }
  function describe(item: Interval) {
    const v = views.get(current)!;
    const r =
      v.viewType === "sequence"
        ? v.messages.find((m) => m.id === key(item.step))!
        : links.get(key(item.step))!;
    const event = r.eventId && events.get(r.eventId);
    return [
      item.step.label ?? r.label ?? (event && event.label),
      event && event.channel,
      item.step.payloadSummary,
    ]
      .filter(Boolean)
      .join(" · ");
  }
  function clearPackets() {
    for (const p of packets) p.dot.remove();
    packets = [];
  }
  function position() {
    for (const { item, dot, path, length } of packets) {
      const p = path.getPointAtLength(
        (length * (time - item.start)) / (item.end - item.start),
      );
      dot.setAttribute("cx", String(p.x));
      dot.setAttribute("cy", String(p.y));
    }
  }
  let exploring = false;
  function draw(follow = false) {
    if (exploring) return;
    const s = segment();
    const unavailable = !available && !armed;
    if (play.disabled !== unavailable) play.disabled = unavailable;
    const hideLocal = !armed || !!s || restart.disabled;
    if (local.hidden !== hideLocal) local.hidden = hideLocal;
    const finished = s && time === s.end;
    const returning = finished && s.parent;
    const control = running
      ? "Pause"
      : returning
        ? "Resume parent"
        : !s && armed
          ? "Return to trace"
          : finished
            ? "Replay"
            : "Play";
    if (play.textContent !== control) play.textContent = control;
    const first = !s || time <= s.start;
    const end = unavailable || (armed && (!s || !!finished));
    if (prev.disabled !== first) prev.disabled = first;
    if (next.disabled !== end) next.disabled = end;
    if (!armed || !s) {
      clearPackets();
      for (const { group } of paths.values()) delete group.dataset.trace;
      signature = "";
      caption.textContent = unavailable
        ? "No scenario authored for this view."
        : !armed
          ? "Play starts in " +
            (segments.has(current)
              ? "this view"
              : (views.get(flow.rootViewId)!.title ?? flow.rootViewId))
          : "No deeper trace authored for this step. Simulation paused.";
      return;
    }
    returnView = current;
    const { active, completed } = frame(s, time);
    const stamp =
      active.map((i) => i.step.id).join(",") +
      "|" +
      completed.length +
      "|" +
      motion.matches;
    if (stamp !== signature) {
      // Measure only moving paths, before changing the SVG for this step.
      if (!motion.matches)
        for (const i of active) {
          const entry = paths.get(key(i.step))!;
          entry.length ??= entry.path.getTotalLength();
        }
      clearPackets();
      signature = stamp;
      const count = s.items.length;
      const states = new Map<string, string>();
      for (const i of completed) states.set(key(i.step), "complete");
      for (const i of active) states.set(key(i.step), "active");
      for (const [id, { group }] of paths) {
        const state = states.get(id) ?? "idle";
        if (group.dataset.trace !== state) group.dataset.trace = state;
      }
      for (const i of active) {
        if (!motion.matches) {
          const { path, length } = paths.get(key(i.step))!;
          const dot = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "circle",
          );
          dot.setAttribute("class", "packet");
          dot.setAttribute("r", "5");
          svg.append(dot);
          packets.push({ dot, path, length: length!, item: i });
        }
      }
      const prefix = finished
        ? returning
          ? "Segment complete"
          : "Scenario complete"
        : active.map((i) => String(s.items.indexOf(i) + 1)).join(" + ");
      const lastFinished = completed.reduce<Interval | undefined>(
        (latest, i) => (!latest || latest.end < i.end ? i : latest),
        undefined,
      );
      caption.textContent =
        (finished
          ? prefix + " · " + count + "/" + count
          : "Step " + prefix + " of " + count) +
        " — " +
        (finished ? [lastFinished!] : active).map(describe).join("  /  ");
      if (follow && active.length) {
        const newest = active.at(-1)!;
        paths
          .get(key(newest.step))!
          .group.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
    position();
  }
  function stop() {
    generation++;
    cancelAnimationFrame(request);
    running = false;
  }
  function tick(now: number) {
    const s = segment()!;
    time = Math.min(s.end, time + Math.max(0, now - last) * rate);
    last = Math.max(last, now);
    if (time === s.end) stop();
    draw(true);
  }
  function pause() {
    if (running) tick(performance.now());
    stop();
    draw();
  }
  let rate = 1;
  speed.onchange = () => {
    if (running) tick(performance.now());
    rate = Number(speed.value);
  };
  function start() {
    if (document.hidden) return;
    running = true;
    last = performance.now();
    const token = ++generation;
    function loop(now: number) {
      if (token !== generation || !running) return;
      if (document.hidden) {
        stop();
        draw();
        return;
      }
      tick(now);
      if (running) request = requestAnimationFrame(loop);
    }
    signature = "";
    draw(true);
    request = requestAnimationFrame(loop);
  }
  function reset() {
    if (restart.disabled) return;
    stop();
    const entry = segments.get(current) ?? root();
    time = entry.start;
    armed = true;
    signature = "";
    if (entry.view !== current) go(entry.view);
    draw(true);
  }
  play.onclick = () => {
    if (running) {
      pause();
      return;
    }
    if (!armed || (time === root().end && current === flow.rootViewId)) reset();
    const s = segment();
    if (!s) {
      go(returnView);
      return;
    }
    if (time === s.end && s.parent) {
      go(s.parent);
      if (time === segment()!.end) return;
    }
    start();
  };
  restart.onclick = reset;
  local.onclick = () => {
    reset();
    start();
  };
  scenario.onchange = () => {
    choose(scenario.selectedIndex);
    restart.disabled = false;
    reset();
  };
  function move(direction: 1 | -1) {
    if (!armed) reset();
    stop();
    const s = segment();
    if (s) time = seek(s, time, direction);
    draw(true);
  }
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  function visibility() {
    if (document.hidden && running) pause();
  }
  function preference() {
    draw();
  }
  document.addEventListener("visibilitychange", visibility);
  motion.addEventListener("change", preference);
  return {
    pause,
    explore(enabled: boolean) {
      if (enabled === exploring) return;
      if (enabled) pause();
      exploring = enabled;
      bar.hidden = enabled;
      signature = "";
      if (enabled) {
        clearPackets();
        for (const { group } of paths.values()) delete group.dataset.trace;
      } else draw();
    },
    enter(id: string) {
      exploring = false;
      bar.hidden = false;
      stop();
      current = id;
      const first = entries.findIndex((ids) => ids.has(id));
      entries.forEach(
        (ids, i) => (scenario.options[i].disabled = !ids.has(id)),
      );
      if (!armed && first >= 0 && scenario.selectedOptions[0].disabled)
        choose(first);
      available = first >= 0;
      scenario.disabled = !available;
      restart.disabled = scenario.selectedOptions[0].disabled;
      signature = "";
      paths.clear();
      svg = main.querySelector("svg")!;
      for (const group of svg.querySelectorAll<SVGGElement>(
        '[data-kind="edge"]',
      )) {
        const path = group.querySelector<SVGPolylineElement>(
          "polyline[marker-end]",
        )!;
        paths.set(group.dataset.id!, {
          group,
          path,
        });
      }
      draw();
    },
    dispose() {
      stop();
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", preference);
    },
  };
}
