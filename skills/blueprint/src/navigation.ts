import { gestures } from "./gestures.ts";
import type { Source } from "./schema.ts";

export function navigation(
  bundle: Source,
  main: HTMLElement,
  nav: HTMLElement,
  select: HTMLSelectElement,
  render: (id: string) => void,
) {
  const views = new Map(bundle.views.map((v) => [v.id, v]));
  const parent = new Map<string, string>();
  for (const v of bundle.views)
    for (const d of v.drilldowns ?? []) parent.set(d.childViewId, v.id);
  const session = crypto.getRandomValues(new Uint32Array(2)).join("-");
  const states = new Map(
    bundle.views.map((v) => [
      v.id,
      {
        x: 0,
        y: 0,
        zoom: 1,
        selected: "",
        contextOpen: false,
        baseWidth: 0,
        screen: 0,
      },
    ]),
  );
  let current = "";
  const state = () => states.get(current)!;
  function scale() {
    const svg = main.querySelector("svg")!;
    const zoom = state().zoom;
    const base = Number(svg.getAttribute("width"));
    const camera = state();
    if (!camera.baseWidth || camera.screen !== window.innerWidth) {
      camera.screen = window.innerWidth;
      camera.baseWidth = Math.min(
        base,
        Math.max(main.clientWidth, Math.ceil(base * 0.72)),
      );
    }
    svg.style.width = camera.baseWidth * zoom + "px";
    svg.style.maxWidth = "none";
    svg.style.minWidth = "0";
  }
  function setZoom(value: number) {
    state().zoom = Math.min(3, Math.max(Math.min(0.5, state().zoom), value));
    scale();
  }
  const stopGestures = gestures(main, () => state().zoom, setZoom);
  function button(text: string, action: () => void) {
    const el = document.createElement("button");
    el.textContent = text;
    el.onclick = action;
    nav.append(el);
    return el;
  }
  let cancel = () => {};
  function go(id: string, push = true, anchor?: SVGElement) {
    cancel();
    const animate =
      anchor && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const old = animate ? main.querySelector("svg") : null;
    const box = old?.getBoundingClientRect();
    const node = animate ? anchor.getBoundingClientRect() : null;
    const viewport = main.getBoundingClientRect();
    if (!views.has(id) || current === id) return;
    if (current)
      Object.assign(state(), { x: main.scrollLeft, y: main.scrollTop });
    if (push) history.pushState({ session, id }, "");
    const previous = current;
    current = select.value = id;
    nav.replaceChildren();
    const path = [id];
    while (parent.has(path[0])) path.unshift(parent.get(path[0])!);
    for (const key of path) {
      const el = button(views.get(key)!.title ?? key, () => go(key));
      if (key === id) el.setAttribute("aria-current", "page");
      else nav.append(" › ");
    }
    for (const delta of [-0.25, 0.25]) {
      const el = button(delta > 0 ? "+" : "−", () => {
        setZoom(state().zoom + delta);
      });
      el.setAttribute("aria-label", delta > 0 ? "Zoom in" : "Zoom out");
    }
    button("Fit", () => {
      const svg = main.querySelector("svg")!;
      const ratio =
        Number(svg.getAttribute("width")) / Number(svg.getAttribute("height"));
      state().zoom = 1;
      scale();
      const width = Number.parseFloat(svg.style.width);
      state().zoom = Math.min(
        1,
        main.clientWidth / width,
        (main.clientHeight * ratio) / width,
      );
      scale();
      main.scrollTo(0, 0);
    });
    render(id);
    scale();
    main.scrollTo(state().x, state().y);
    if (previous) {
      // Restore the entry point without changing the saved camera.
      const badge = main.querySelector<SVGElement>(
        '[data-drill="' + previous + '"]',
      );
      (badge ?? main).focus({ preventScroll: true });
    }
    // Commit navigation synchronously. Only the outgoing visual survives the swap.
    if (old && box && node && node.width && node.height) {
      const layer = document.createElement("div");
      layer.inert = true;
      layer.style.cssText =
        "position:fixed;overflow:hidden;pointer-events:none";
      Object.assign(layer.style, {
        left: viewport.left + "px",
        top: viewport.top + "px",
        width: viewport.width + "px",
        height: viewport.height + "px",
      });
      Object.assign(old.style, {
        position: "absolute",
        left: box.left - viewport.left + "px",
        top: box.top - viewport.top + "px",
        width: box.width + "px",
        height: box.height + "px",
        maxWidth: "none",
        transformOrigin: "0 0",
      });
      old.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
      layer.append(old);
      document.body.append(layer);
      const zoom =
        Math.min(viewport.width / node.width, viewport.height / node.height) *
        0.88;
      const x =
        viewport.left +
        viewport.width / 2 -
        box.left -
        (node.left + node.width / 2 - box.left) * zoom;
      const y =
        viewport.top +
        viewport.height / 2 -
        box.top -
        (node.top + node.height / 2 - box.top) * zoom;
      const timing = { duration: 380, easing: "ease-in-out" };
      const outgoing = old.animate(
        [
          { transform: "none", opacity: 1 },
          {
            transform: "translate(" + x + "px," + y + "px) scale(" + zoom + ")",
            opacity: 0,
          },
        ],
        timing,
      );
      const incoming = main.animate(
        [
          { opacity: 0, transform: "scale(.94)" },
          { opacity: 1, transform: "none" },
        ],
        timing,
      );
      cancel = () => {
        outgoing.onfinish = null;
        outgoing.cancel();
        incoming.cancel();
        layer.remove();
        cancel = () => {};
      };
      outgoing.onfinish = cancel;
    }
  }
  history.scrollRestoration = "manual";
  history.replaceState({ session, id: bundle.rootViewId }, "");
  window.onpopstate = (e) => {
    if (e.state?.session === session) go(e.state.id, false);
  };
  window.onkeydown = (e) => {
    if (e.key === "Escape" && parent.has(current)) go(parent.get(current)!);
  };
  select.onchange = () => go(select.value);
  return {
    go,
    state,
    stop: () => {
      cancel();
      stopGestures();
    },
  };
}
