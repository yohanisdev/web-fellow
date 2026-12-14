/**
 * The Crown: a layered mountain massif carries a planted cross at its highest
 * peak. Nearby contour strokes ease toward the pointer on Hairline's spring.
 */
const {
  Cam, clamp, facing, fit, open, poly, prism, proj, rings, rrect,
  spring, stepS, disposer, mk, pointer, put, register, solid, unproj,
} = HL;

const PEAK_Y = -12, PEAK_Z = 64;
const layers = [
  { name: "back", y: -48, width: 110, depth: 48, top: 37, side: 43, cls: "lo" },
  { name: "ridge", y: PEAK_Y, width: 102, depth: 58, top: PEAK_Z, side: 31, cls: "sil" },
  { name: "front", y: 28, width: 92, depth: 54, top: 34, side: 27, cls: "sil" },
];
const curve = (x, layer) => {
  const u = Math.abs(x) / layer.width;
  const peak = layer.top * Math.max(0, 1 - u) ** 0.82;
  const shoulders = layer.side * Math.exp(-(((Math.abs(x) - layer.width * 0.56) / (layer.width * 0.17)) ** 2));
  return Math.max(0, peak, shoulders * (1 - u * 0.25));
};
const linePoints = (layer, t) => {
  const span = layer.width * (1 - 0.18 * t), out = [];
  for (let k = 0; k <= 48; k++) {
    const x = -span + 2 * span * k / 48;
    const z = curve(x / (1 - 0.18 * t), layer) * (1 - t * 0.88);
    out.push({ x, y: layer.y + layer.depth * t, z });
  }
  return out;
};
const distanceToScreen = (p, pts) => {
  let d = Infinity;
  for (const q of pts) d = Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1]));
  return d;
};
const rotated = (ring, x, y, angle) => ring.map((q) => {
  const c = Math.cos(angle), s = Math.sin(angle);
  return { u: x + q.u * c - q.v * s, v: y + q.u * s + q.v * c,
    nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c };
});

function mount({ stage, svg, read }, value) {
  const bag = disposer(), C = Cam(45, 0.5, 1.12);
  fit(C, [[-112, -64, 0], [112, 94, 0], [0, PEAK_Y, 99]], 200, 178);
  const P = proj(C), front = facing(C), group = mk("g", {}, svg);
  let reach = value, over = null;
  let screenOver = null;
  const lines = [];

  for (const layer of layers) {
    const top = linePoints(layer, 0);
    const foot = top.slice().reverse().map((p) => ({ x: p.x, y: layer.y + layer.depth, z: 0 }));
    const face = mk("path", { class: layer.cls }, group);
    const contours = [0.2, 0.39, 0.58, 0.77].map((t) => {
      const pts = linePoints(layer, t), el = mk("path", { class: "nf lo" }, group);
      const sp = spring(0, { eps: 0.025 });
      lines.push({ layer, pts, screenPts: pts.map((q) => P(q.x, q.y, q.z)), el, sp, drawn: "" });
      return pts;
    });
    layer.face = face;
    layer.outline = top;
    layer.foot = foot;
    layer.contours = contours;
    const profile = layer.outline.map((q) => P(q.x, q.y, q.z));
    const base = layer.foot.map((q) => P(q.x, q.y, q.z));
    layer.face.setAttribute("d", poly(profile.concat(base)));
  }

  // Cross stem and crossbar are rounded solids. The bar is turned to sit level
  // across the isometric view; the stem begins exactly on the summit.
  const stem = solid(group), beam = solid(group);
  const [sr, si] = rings(-1.8, PEAK_Y - 1.8, 1.8, PEAK_Y + 1.8, 0.75, 0.7);
  put(stem, prism(P, front, sr, si, PEAK_Z, 98));
  const br = rotated(rrect(-13, -2.1, 13, 2.1, 0.85, 5), 0, PEAK_Y, -Math.PI / 4);
  const bi = rotated(rrect(-11.7, -1.1, 11.7, 1.1, 0.45, 5), 0, PEAK_Y, -Math.PI / 4);
  put(beam, prism(P, front, br, bi, 79, 84));
  stem.sil.classList.add("hi");
  beam.sil.classList.add("hi");

  const B = register(stage, (dt) => {
    let moving = false;
    for (const line of lines) {
      if (stepS(line.sp, dt)) moving = true;
      const amount = line.sp.x;
      const points = line.pts.map((q) => {
        if (!over || amount < 0.002) return P(q.x, q.y, q.z);
        const s = P(q.x, q.y, q.z), target = unproj(C, screenOver[0], screenOver[1], q.z);
        const dx = target[0] - q.x, dy = target[1] - q.y;
        const sx = screenOver[0] - s[0], sy = screenOver[1] - s[1];
        const local = Math.exp(-(sx * sx + sy * sy) / (reach * reach * 0.2));
        const pull = 2.4 * amount * local;
        return P(q.x + clamp(dx, -1, 1) * pull, q.y + clamp(dy, -1, 1) * pull, q.z + 0.65 * pull);
      });
      const d = open(points.concat([points[0]]));
      if (d !== line.drawn) { line.drawn = d; line.el.setAttribute("d", d); }
    }
    return moving;
  });
  bag.add(B.unregister);

  function retarget() {
    let nearest = Infinity, closest = null, closestLine = null;
    for (const line of lines) {
      const d = screenOver ? distanceToScreen(screenOver, line.screenPts) : Infinity;
      if (d < nearest) { nearest = d; closest = line.layer; closestLine = line; }
      line.sp.t = over ? Math.exp(-2 * (d / reach) ** 2) : 0;
    }
    const summit = P(0, PEAK_Y, 82);
    const nearSummit = screenOver && Math.hypot(screenOver[0] - summit[0], screenOver[1] - summit[1]) < 16;
    const active = over && nearest < reach * 1.45 && !nearSummit ? closestLine : null;
    stem.sil.classList.toggle("hi", !active);
    beam.sil.classList.toggle("hi", !active);
    for (const line of lines) {
      const bright = line === active;
      line.el.classList.toggle("hi", bright);
      line.el.classList.toggle("lo", !bright);
    }
    if (nearSummit) read.textContent = "summit";
    else if (active) read.textContent = closest.name;
    else read.textContent = "rest";
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { screenOver = p; over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; screenOver = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  return {
    set: (v) => { reach = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "the-crown",
  means: "A planted cross crowns a layered mountain whose contours ease toward the pointer.",
  rules: [1, 3, 4, 5, 6, 7, 8, 9, 10],
  range: [22, 34, 48],
  tour: [[200, 112], [160, 184], [242, 207], null],
  mount,
});
