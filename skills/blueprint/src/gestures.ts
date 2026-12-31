// Coordinates stay relative to the SVG so pinch also works on a centered diagram.
export function gestures(
  main: HTMLElement,
  zoom: () => number,
  scale: (z: number) => void,
) {
  const points = new Map<number, { x: number; y: number }>();
  let dragged = false;
  function position() {
    const [a, b] = points.values();
    return b
      ? {
          x: (a.x + b.x) / 2,
          y: (a.y + b.y) / 2,
          d: Math.hypot(a.x - b.x, a.y - b.y),
        }
      : { ...a, d: 0 };
  }
  main.onpointerdown = (e) => {
    if (e.button !== 0) return;
    if (!points.size) dragged = false;
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  main.onpointermove = (e) => {
    if (!points.has(e.pointerId)) return;
    const before = position(),
      p = points.get(e.pointerId)!;
    if (!dragged && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 5) return;
    dragged = true;
    main.setPointerCapture(e.pointerId);
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const after = position();
    const svg = main.querySelector("svg")!;
    const box = svg.getBoundingClientRect();
    if (before.d && after.d) scale((zoom() * after.d) / before.d);
    const now = svg.getBoundingClientRect();
    main.scrollBy(
      now.left + ((before.x - box.left) * now.width) / box.width - after.x,
      now.top + ((before.y - box.top) * now.height) / box.height - after.y,
    );
  };
  main.onlostpointercapture = (e) => {
    if (e.target === main) points.delete(e.pointerId);
  };
  main.onpointerup = main.onpointercancel = (e) => {
    points.delete(e.pointerId);
  };
  main.onpointerleave = (e) => {
    if (!main.hasPointerCapture(e.pointerId)) points.delete(e.pointerId);
  };
  const suppress = (e: MouseEvent) => {
    if (dragged && e.detail) {
      e.stopPropagation();
      e.preventDefault();
    }
  };
  main.addEventListener("click", suppress, true);
  return () => {
    points.clear();
    main.removeEventListener("click", suppress, true);
  };
}
