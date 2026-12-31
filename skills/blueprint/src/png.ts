// Use conservative canvas limits even on browsers with larger backing stores.
export function pngSize(width: number, height: number, requested: number) {
  if (
    ![1, 2, 4].includes(requested) ||
    ![width, height].every((n) => Number.isSafeInteger(n) && n > 0)
  )
    throw Error("Invalid image dimensions.");
  for (const scale of [4, 2, 1]) {
    const w = width * scale,
      h = height * scale;
    if (scale <= requested && w <= 8192 && h <= 8192 && w * h <= 16000000)
      return { width: w, height: h, scale };
  }
  throw Error(
    "This view exceeds the 8,192 pixel side or 16 megapixel limit even at 1×.",
  );
}

export const paper: Record<string, string> = {
  "#101318": "#fafaf7",
  "#1c232d": "#ffffff",
  "#455464": "#7f8d9a",
  "#f4f7fd": "#192530",
  "#75decf": "#00665b",
  "#c2aaff": "#69449c",
  "#a0b1c7": "#485d78",
  "#9b8057": "#95723c",
  "#f1c17f": "#88520c",
  "#2e575b": "#b8e4de",
  "#6cd6c6": "#116b65",
  "#596576": "#73818f",
};
function bounds(svg: SVGSVGElement) {
  const box = svg.viewBox.baseVal;
  const content = svg.getBBox();
  const x = Math.floor(Math.min(0, content.x)),
    y = Math.floor(Math.min(0, content.y));
  const w = Math.ceil(Math.max(box.width, content.x + content.width)) - x;
  const h = Math.ceil(Math.max(box.height, content.y + content.height)) - y;
  return { x, y, w, h, width: Math.max(640, w + 64), height: h + 160 };
}
async function raster(
  svg: SVGSVGElement,
  title: string,
  requested: number,
  light: boolean,
  trace: boolean,
  caption: string,
) {
  // Capture synchronously before decoding, so playback cannot change the snapshot.
  const b = bounds(svg);
  const { width, height, scale } = pngSize(b.width, b.height, requested);
  const color = (value: string) => (light ? (paper[value] ?? value) : value);
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.removeAttribute("style");
  copy.setAttribute("font-family", "system-ui, sans-serif");
  copy.setAttribute("width", String(width));
  copy.setAttribute("height", String(height));
  copy.setAttribute(
    "viewBox",
    [b.x - (b.width - b.w) / 2, b.y - 92, b.width, b.height].join(" "),
  );
  copy
    .querySelectorAll("[data-drill],.packet,polyline[stroke=transparent]")
    .forEach((el) => el.remove());
  for (const el of copy.querySelectorAll("[stroke],[fill]")) {
    for (const attr of ["stroke", "fill"]) {
      const value = el.getAttribute(attr);
      if (value) el.setAttribute(attr, color(value));
    }
  }
  const highlighted = trace && !!copy.querySelector("[data-trace]");
  if (highlighted)
    for (const el of copy.querySelectorAll<SVGGElement>("[data-trace]")) {
      const path = el.querySelector("polyline")!;
      const active = el.dataset.trace === "active";
      if (el.dataset.trace === "idle") el.setAttribute("opacity", ".55");
      else {
        path.setAttribute("stroke-width", active ? "4" : "2.5");
        path.setAttribute(
          "stroke",
          active ? color("#f1c17f") : color("#75decf"),
        );
      }
    }
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(copy)], {
      type: "image/svg+xml",
    }),
  );
  const canvas = document.createElement("canvas");
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Canvas unavailable. Try a smaller scale.");
    ctx.fillStyle = color("#101318");
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    ctx.scale(scale, scale);
    ctx.fillStyle = color("#a0b1c7");
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText(title, 32, 34, b.width - 64);
    ctx.fillStyle = color("#f4f7fd");
    ctx.font = "600 23px system-ui, sans-serif";
    ctx.fillText(svg.getAttribute("aria-label")!, 32, 68, b.width - 64);
    ctx.font = "14px system-ui, sans-serif";
    let x = 32;
    const y = b.height - 34;
    for (const [name, tint, dash] of [
      ["Call / data", "#75decf", []],
      ["Event", "#c2aaff", [3, 4]],
      ["Return", "#a0b1c7", [8, 4]],
    ] as const) {
      ctx.strokeStyle = color(tint);
      ctx.setLineDash([...dash]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 30, y);
      ctx.stroke();
      ctx.fillText(name, x + 38, y + 5);
      x += 126;
    }
    if (highlighted) {
      ctx.fillStyle = color("#f1c17f");
      ctx.fillText("Simulated · " + caption, x, y + 5, b.width - x - 24);
    }
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (data) =>
          data ? resolve(data) : reject(Error("Could not encode PNG.")),
        "image/png",
      ),
    );
  } finally {
    URL.revokeObjectURL(url);
    canvas.width = canvas.height = 0;
  }
}

export function pngExport(
  header: HTMLElement,
  main: HTMLElement,
  pause: () => void,
) {
  const open = document.createElement("button");
  open.textContent = "Export PNG";
  header.append(open);
  const dialog = document.createElement("dialog");
  dialog.setAttribute("aria-label", "Export PNG");
  document.body.append(dialog);
  const heading = document.createElement("h2");
  heading.textContent = "Export full view";
  dialog.append(heading);
  function picker(label: string, choices: string[]) {
    const el = document.createElement("select");
    el.setAttribute("aria-label", label);
    for (const text of choices) el.add(new Option(text, text));
    dialog.append(el);
    return el;
  }
  const theme = picker("PNG theme", ["Dark", "Light"]);
  const size = picker("PNG scale", ["1×", "2×", "4×"]);
  const label = document.createElement("label");
  const trace = document.createElement("input");
  trace.type = "checkbox";
  label.append(trace, " Include simulated highlights");
  const info = document.createElement("p");
  info.setAttribute("role", "status");
  const save = document.createElement("button"),
    cancel = document.createElement("button");
  save.textContent = "Save PNG";
  cancel.textContent = "Cancel";
  dialog.append(label, info, cancel, save);
  const source = () => main.querySelector("svg")!;
  const factor = () => parseInt(size.value);
  function preview() {
    try {
      const b = bounds(source());
      const result = pngSize(b.width, b.height, factor());
      info.textContent =
        (result.scale !== factor()
          ? "Canvas limit reached. Reduced to " + result.scale + "×. "
          : "") +
        result.width +
        " × " +
        result.height +
        " px";
      save.disabled = false;
    } catch (e) {
      info.textContent = String(e);
      save.disabled = true;
    }
  }
  let session = 0;
  open.onclick = () => {
    session++;
    size.disabled = theme.disabled = false;
    pause();
    trace.disabled = !source().querySelector("[data-trace]");
    trace.checked = false;
    preview();
    dialog.showModal();
  };
  dialog.onkeydown = (e) => e.stopPropagation();
  cancel.onclick = () => dialog.close();
  size.onchange = preview;
  save.onclick = async () => {
    const active = session;
    save.disabled = size.disabled = theme.disabled = true;
    try {
      const data = await raster(
        source(),
        document.title,
        factor(),
        theme.value === "Light",
        trace.checked,
        document
          .querySelector("#simulation output")
          ?.textContent?.split(" — ")[0] ?? "",
      );
      if (!dialog.open || session !== active) return;
      const link = document.createElement("a");
      link.download = "blueprint.png";
      link.href = URL.createObjectURL(data);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      dialog.close();
    } catch (e) {
      if (session === active) info.textContent = "Export failed. " + String(e);
    } finally {
      if (session === active)
        save.disabled = size.disabled = theme.disabled = false;
    }
  };
  // History navigation can change the active view even under a modal.
  return () => {
    session++;
    if (dialog.open) dialog.close();
  };
}
