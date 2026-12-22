import routes from "./routes203.json";
const { sin, cos, PI, hypot } = Math,
  T = 2 * PI;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const nodes = routes.nodes;
const edges = routes.paths.flatMap((p) =>
  p.nodes.slice(1).map((key, i) => [nodes[p.nodes[i]], nodes[key]]),
);
// Project the start and goal onto segments, including taps between two stops.
function snap(p) {
  let best = { d: Infinity };
  for (const edge of edges) {
    const [a, b] = edge,
      t = clamp(
        ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) /
          dist(a, b) ** 2,
        0,
        1,
      );
    const point = mix(a, b, t),
      d = dist(point, p);
    if (d < best.d) best = { d, point, edge };
  }
  return best;
}
export function route(from, to) {
  const A = snap(from),
    B = snap(to);
  if (A.edge === B.edge) return [B.point];
  const segments = [
    ...edges,
    ...[A, B].flatMap((s) => s.edge.map((n) => [s.point, n])),
  ];
  const queue = [[0, A.point, []]],
    seen = new Set();
  while (queue.length) {
    queue.sort((a, b) => b[0] - a[0]);
    const [cost, p, path] = queue.pop();
    if (seen.has(p)) continue;
    if (p === B.point) return path;
    seen.add(p);
    for (const [a, b] of segments) {
      const n = p === a ? b : p === b ? a : null;
      if (n && !seen.has(n)) queue.push([cost + dist(n, p), n, [...path, n]]);
    }
  }
  return [];
}
export async function art203(progress) {
  let done = 0;
  return Promise.all(
    ["day", "night", "duo", "crew"].map(async (key) => {
      const image = new Image();
      image.src = "/juju203/" + key + ".webp";
      await image.decode();
      progress(++done, 4);
      return image;
    }),
  );
}
export function world(
  canvas,
  [D, N, duo, crew],
  settings,
  preview = false,
  onVisit = null,
) {
  const c = canvas.getContext("2d", { alpha: false });
  let t = 0,
    frame = 0,
    last = 0,
    w,
    h,
    ratio,
    s,
    left,
    top,
    zoom = 1,
    returning = false,
    cx = 961,
    cy = 409,
    following = true,
    active = true,
    dirty = true;
  const ju = { at: nodes.start, path: [], dir: 1 },
    goat = { at: nodes.pathEast, path: [], dir: 1 };
  let automatic = true,
    wait = 1,
    goal = null,
    next = 0;
  const contacts = new Map();
  const rooms = [
    ["sew", 705, 220, "sewing"],
    ["doll", 1052, 226, "mirror"],
    ["profile", 1253, 242, "bed"],
    ["library", 651, 442, "library"],
    ["stickers", 809, 455, "stitch"],
    ["vault", 1209, 439, "bake"],
    ["garden", 1482, 421, "glass"],
    ["mail", 1806, 570, "post"],
  ].map(([key, x, y, stop]) => ({ key, x, y, stop, pos: null }));
  let selected = null,
    arrived = false;
  function visitRoom(key) {
    const r = rooms.find((room) => room.key === key);
    if (!onVisit || !r) return;
    selected = r;
    arrived = false;
    onVisit(key, false);
    recenter();
    walk(r.stop === "sewing" ? snap([627, 379]).point : nodes[r.stop]);
  }
  function dismiss() {
    if (!selected) return;
    selected = null;
    arrived = false;
    ju.path = [];
    goat.path = [];
    goal = null;
    onVisit(null, false);
    wake();
  }
  // Classify the viewport, never the much smaller home-page canvas.
  let phone = false;
  const touch = matchMedia("(pointer: coarse)");
  function fit() {
    const cover = Math.max(w / 1922, h / 818);
    // Fixed framing: camera scale does not depend on the actors' separation.
    const close = preview
      ? Math.min(w / 442, h / 293)
      : w <= h
        ? Math.min(w / 343, h / 693)
        : h / 354;
    s = Math.max(cover, phone ? close : 0) * zoom;
    cx = clamp(cx, w / 2 / s, 1922 - w / 2 / s);
    cy = clamp(cy, h / 2 / s, 818 - h / 2 / s);
    left = cx - w / 2 / s;
    top = cy - h / 2 / s;
  }
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const mobile =
      Math.min(innerWidth, innerHeight) <= 540 &&
      (touch.matches || innerWidth <= 540);
    if (mobile !== phone) {
      phone = mobile;
      if (automatic && !t && phone) {
        ju.at = snap([834, 650]).point;
        goat.at = snap([834 + (preview ? 177 : 140), 665]).point;
      }
    }
    ratio = Math.min(
      devicePixelRatio || 1,
      preview ? 1.25 : 2,
      Math.sqrt(2400000 / (w * h)),
    );
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    contacts.clear();
    fit();
    wake();
  }
  function recenter() {
    following = true;
    returning = true;
    wake();
  }
  function walk(point) {
    automatic = false;
    goal = point;
    following = true;
    ju.path = route(ju.at, point);
    if (phone) {
      // Share the route on long trips. Two independent shortest paths can
      // go around opposite sides of the garden and split the pair.
      const trail = [ju.at, ...ju.path];
      let remaining = 126;
      for (let i = trail.length - 1; i > 0; i--) {
        const d = dist(trail[i], trail[i - 1]);
        if (d >= remaining) {
          const stop = mix(trail[i], trail[i - 1], remaining / d);
          const path = [...trail.slice(1, i), stop];
          goat.path = [...route(goat.at, path[0]), ...path.slice(1)];
          wake();
          return;
        }
        remaining -= d;
      }
      // For a short tap, keep the goat nearby on the same walkway.
      const choices = [goat.at, ju.at];
      for (const sign of [-1, 1]) {
        for (const [dx, dy] of [
          [128, 0],
          [0, 108],
        ]) {
          choices.push(
            snap([point[0] + sign * dx, point[1] + sign * dy]).point,
          );
        }
      }
      function score(n) {
        let length = 0,
          prev = point;
        for (const step of route(point, n)) {
          length += dist(prev, step);
          prev = step;
        }
        return Math.abs(length - 126) + 0.4 * dist(goat.at, n);
      }
      const buddy = choices
        .filter((n) => dist(point, n) <= 143)
        .map((n) => ({ n, cost: score(n) }))
        .sort((a, b) => a.cost - b.cost)[0];
      goat.path = route(goat.at, buddy?.n || ju.at);
      wake();
      return;
    }
    const options = Object.values(nodes).filter(
      (n) => dist(point, n) > 98 && dist(point, n) < 184,
    );
    const buddy =
      options.sort((a, b) => dist(goat.at, a) - dist(goat.at, b))[0] ||
      snap([point[0] + (point[0] > 960 ? -125 : 125), point[1]]).point;
    goat.path = route(goat.at, buddy);
    wake();
  }
  function move(actor, budget) {
    while (actor.path.length) {
      const n = actor.path[0],
        d = dist(actor.at, n);
      if (Math.abs(n[0] - actor.at[0]) > 0.3)
        actor.dir = Math.sign(n[0] - actor.at[0]);
      if (d > budget) {
        actor.at = mix(actor.at, n, budget / d);
        return;
      }
      budget -= d;
      actor.at = actor.path.shift();
    }
  }
  function update(dt, still) {
    if (returning) {
      zoom = still ? 1 : 1 + (zoom - 1) * Math.exp(-dt * 6);
      if (zoom < 1.002) {
        zoom = 1;
        returning = false;
      }
      fit();
    }
    if (!still) t += dt;
    if (
      !still &&
      automatic &&
      !ju.path.length &&
      !goat.path.length &&
      (wait -= dt) <= 0
    ) {
      const [a, b] = [
        ["pathEast", "edge"],
        ["pathWest", "start"],
        ["start", "pathEast"],
      ][next++ % 3];
      if (phone) {
        const x = a === "pathWest" ? 715 : a === "start" ? 900 : 1150;
        const gap = preview ? 177 : 140;
        ju.path = route(ju.at, snap([x, 670]).point);
        goat.path = route(goat.at, snap([x + gap, 670]).point);
      } else {
        ju.path = route(ju.at, nodes[a]);
        goat.path = route(goat.at, nodes[b]);
      }
      wait = 1.2;
    }
    move(ju, still ? Infinity : dt * (automatic ? 115 : 160));
    const pace = phone
      ? automatic
        ? 115
        : dist(ju.at, goat.at) > 130
          ? 205
          : 160
      : automatic
        ? 125
        : 183;
    move(goat, still ? Infinity : dt * pace);
    if (!ju.path.length) goal = null;
    if (following) {
      const tight = dist(ju.at, goat.at) < (w / s) * 0.72;
      const offset = clamp(
        (goat.at[0] - ju.at[0]) / 2,
        -Math.max(0, w / s / 2 - 95),
        Math.max(0, w / s / 2 - 95),
      );
      const target = phone
        ? [ju.at[0] + offset, preview ? 569 : ju.at[1] - (w > h ? 102 : 116)]
        : preview
          ? [956 + 90 * sin(t * 0.28), 409]
          : [tight ? (ju.at[0] + goat.at[0]) / 2 : ju.at[0], ju.at[1] - 116];
      const a = still || t < 0.025 ? 1 : 1 - Math.exp(-dt * (phone ? 13 : 7));
      cx += (target[0] - cx) * a;
      cy += (target[1] - cy) * a;
      fit();
    }
  }
  function paint(night) {
    const bg = night ? N : D,
      local = 12 * (1 - Math.abs(1 - ((t / 12) % 2)));
    c.setTransform(
      ratio * s,
      0,
      0,
      ratio * s,
      -left * s * ratio,
      -top * s * ratio,
    );
    c.drawImage(bg, 0, 0);
    function sp(r, phase, x, y, h, j = 0, tilt = 0, stretch = 1, dir = 1) {
      if (
        x < left - h ||
        x > left + w / s + h ||
        y < top - 50 ||
        y > top + canvas.clientHeight / s + 2 * h
      )
        return;
      const z = h / 204;
      c.save();
      c.translate(x, y);
      if (![5, 11, 12, 13].includes(r)) {
        c.fillStyle = "rgba(78,36,10," + 0.27 / (1 + j / 44) + ")";
        c.beginPath();
        c.ellipse(0, 0, h * 0.31, h * 0.037, 0, 0, T);
        c.fill();
      }
      c.translate(0, -j);
      c.rotate(tilt);
      c.scale((dir * z) / stretch, z * stretch);
      const isJu = r < 4,
        n = isJu ? 32 : 24,
        size = isJu ? 240 : 144,
        k =
          (isJu ? r : [4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15].indexOf(r)) * n +
          (Math.round(phase * n) % n);
      c.drawImage(
        isJu ? duo : crew,
        (k % 12) * size,
        Math.floor(k / 12) * size,
        size,
        size,
        -120,
        -222,
        240,
        240,
      );
      c.restore();
    }
    function glow(x, y, r, a, col = "255,198,77") {
      let g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(" + col + "," + a + ")");
      g.addColorStop(1, "rgba(" + col + ",0)");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function dot(x, y, r, fill) {
      c.fillStyle = fill;
      c.beginPath();
      c.arc(x, y, r, 0, T);
      c.fill();
    }
    function sway(x, y, w, h, angle, curtain = false) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.translate(-x, -y);
      c.beginPath();
      if (curtain) {
        c.moveTo(0, 0);
        c.lineTo(323, 0);
        c.bezierCurveTo(245, 134, 64, 129, 0, 327);
        c.closePath();
      } else c.ellipse(x, y - h / 2, w / 2, h / 2, 0, 0, T);
      c.clip();
      c.drawImage(bg, 0, 0);
      c.restore();
    }
    sway(0, 0, 0, 0, 0.016 * (1 + sin(t * 1.6)), true);
    sway(1758, 208, 224, 205, 0.022 * sin(t * 1.22));
    sway(480, 687, 160, 79, 0.036 * sin(t * 2));
    sway(1371, 678, 150, 73, 0.04 * sin(t * 1.8));
    if (!night)
      for (let j = 0; j < 16; j++)
        glow(
          150 * j + 42 * sin(t * 0.91 + j),
          708 + 58 * sin(j * 1.42 + t * 0.49),
          86,
          0.135,
          "83,59,42",
        );
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      let a = (t * 0.28 + j / 3) % 1;
      for (let m = 0; m < 50; m++) {
        let f = m / 50,
          x = 70 + 39 * j + 9 * sin(t * 2 + f * 5 + j) + 12 * f,
          y = 337 - 132 * f;
        c.lineTo(x, y);
      }
      c.strokeStyle = "rgba(255,252,245," + (0.13 + 0.18 * sin(PI * a)) + ")";
      c.lineWidth = 3;
      c.stroke();
    }
    let dog = local / 12;
    sp(
      4,
      t * 0.76,
      267 + 200 * dog,
      423 - 36 * dog - 6 * sin(dog * PI),
      120,
      1.8 * (1 - cos(t * T * 1.52)),
    );
    sp(5, t * 0.31, 710, 331, 92, 0, 0.018 * sin(t * 3));
    c.drawImage(bg, 655, 330, 120, 37, 655, 330, 120, 37);
    sp(8, t * 0.71, 835, 374, 87);
    sp(9, t * 0.39, 1093, 368, 111, 0, 0.029 * sin(2.45 * t));
    sp(10, t * 0.32, 815, 587, 115);
    let climb = (1 - cos(t * 1.13)) * 0.5;
    sp(
      12,
      t * 0.56,
      623 - 20 * climb,
      527 - 51 * climb,
      96,
      0,
      -0.03 * sin(t * 4),
    );
    sp(6, 0.25 - 0.25 * cos((T * (t + 0.6)) / 5), 710, 562, 86, 1 + sin(t * 2));
    sp(13, t * 0.57, 1280, 544, 115, 0, 0.021 * sin(t * 3.6));
    c.drawImage(bg, 1210, 532, 134, 23, 1210, 532, 134, 23);
    sp(14, t * 0.22, 1582, 637, 103);
    if (cos(T * t * 0.22) < -0.28)
      for (let j = 0; j < 6; j++) {
        let f = (t * 2.3 + j / 6) % 1;
        dot(1544 - 18 * f, 607 + 27 * f * f, 1.65, "#d6faff");
      }
    sp(
      15,
      t * 0.89,
      1817 - 93 * dog,
      649 - 10 * dog,
      95,
      2 * (1 - cos(T * t * 1.78)),
    );
    sp(
      11,
      t * 1.9,
      1582 - 159 * dog + 6 * sin(t * 2),
      145 + 25 * sin(t * 1.57),
      111,
      0,
      0.04 * sin(t * 2),
    );
    if (goal) {
      c.strokeStyle = "#fff2c1";
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(...goal, 19 + 3 * sin(t * 7), 8, 0, 0, T);
      c.stroke();
    }
    for (const actor of [goat, ju].sort((a, b) => a.at[1] - b.at[1])) {
      const [x, y] = actor.at,
        moving = actor.path.length > 0;
      const scale = 0.66 + 0.34 * clamp((y - 592) / 70, 0, 1);
      if (actor === goat) {
        const g = (t * 1.28) % 1,
          air = clamp((g - 0.14) / 0.78, 0, 1);
        const jump = moving
          ? 4 * air * (1 - air) * (37 + 14 * sin(t * 2.2)) * scale
          : 0;
        sp(
          2,
          moving ? g : 0,
          x,
          y,
          182 * scale,
          jump,
          -0.065 * sin(T * g),
          1 - (moving ? 0.06 : 0.018) * cos(T * g),
          actor.dir,
        );
      } else {
        const stairs = y > 380 && y < 600 && x > 850 && x < 970,
          run = moving && !stairs && y > 623;
        const ph = t * (run ? 1.44 : 0.98);
        sp(
          stairs ? 3 : run ? 1 : 0,
          moving ? ph : 0.25,
          x,
          y,
          (run ? 211 : 192) * scale,
          moving ? (run ? 9 : 3) * (1 - cos(T * ph * 2)) : 0,
          0.022 * sin(T * ph),
          1 - 0.012 * cos(T * ph * 2),
          stairs ? -actor.dir : actor.dir,
        );
      }
    }
    // Repaint only the foreground wood from the matching day/night plate.
    function railing(path, posts) {
      c.save();
      const mask = new Path2D(path);
      for (const [x, y, h, w] of posts) mask.rect(x, y, w, h);
      c.clip(mask);
      c.drawImage(bg, 0, 0);
      c.restore();
    }
    if (
      [ju, goat].some((a) => a.at[0] > 787 && a.at[0] < 1060 && a.at[1] < 600)
    ) {
      railing(
        night
          ? "M864 407 C856 449 970 470 978 507 L973 514 C960 480 857 456 864 407"
          : "M864 407 C853 452 978 468 982 508 L976 509 C968 477 852 454 864 407",
        night
          ? [
              [873, 438, 43, 4],
              [886, 447, 48, 4],
              [900, 458, 44, 5],
              [918, 468, 51, 4],
              [936, 477, 47, 4],
              [956, 487, 47, 4],
              [971, 505, 58, 5],
            ]
          : [
              [872, 435, 42, 4],
              [886, 448, 43, 4],
              [900, 456, 46, 5],
              [918, 466, 49, 4],
              [933, 475, 55, 4],
              [950, 484, 48, 4],
              [979, 504, 68, 5],
            ],
      );
    }
    railing(
      "M277 395 Q307 402 335 381 Q352 388 374 374 Q394 384 419 372 L452 369 L452 373 L419 376 Q394 388 374 378 Q352 392 335 385 Q307 406 277 399Z",
      [
        [275, 396, 26, 7],
        [330, 378, 30, 8],
        [368, 369, 32, 9],
        [414, 368, 30, 9],
      ],
    );
    if ([ju, goat].some((a) => a.at[0] > 1580 && a.at[1] < 570))
      railing("M1640 526 Q1704 481 1799 540 L1800 530 Q1700 470 1640 516Z", [
        [1651, 479, 39, 10],
        [1701, 466, 38, 11],
        [1751, 478, 39, 11],
        [1795, 502, 36, 12],
      ]);
    if (night) {
      c.globalCompositeOperation = "screen";
      for (let [x, y, r] of [
        [804, 213, 129],
        [536, 492, 86],
        [1025, 463, 99],
        [1350, 245, 80],
        [1520, 467, 153],
        [1750, 308, 135],
        [650, 438, 86],
      ])
        glow(x, y, r, 0.27 + 0.11 * sin(x + t * 2.3) + 0.05 * sin(y + t * 4));
      for (let l = 0; l < 55; l++) {
        let X = ((l * 351) % 1922) + 21 * sin(0.7 * t + l),
          Y = 337 + ((l * 59) % 357) + 17 * cos(t * 1.12 + l),
          a = 0.54 + 0.45 * sin(t * 2 + l);
        glow(X, Y, 14, a * 0.6);
        dot(X, Y, 2.55 * a, "#ffef96");
      }
      c.globalCompositeOperation = "source-over";
    }
  }
  function wake() {
    dirty = true;
    if (!frame && active && !document.hidden)
      frame = requestAnimationFrame(loop);
  }
  function loop(ms) {
    frame = 0;
    if (!active || document.hidden || !w || !h) return;
    const { still, night } = settings.current;
    if (!dirty && preview && ms - last < 40) {
      frame = requestAnimationFrame(loop);
      return;
    }
    const dt = last ? Math.min(0.055, (ms - last) / 1000) : 0.016;
    last = ms;
    dirty = false;
    update(dt, still);
    paint(night);
    if (!preview && onVisit) {
      const pins = settings.current.pins;
      c.save();
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      for (const r of rooms) {
        const x = (r.x - left) * s,
          y = (r.y - top) * s;
        r.pos = null;
        if (
          !pins ||
          x < 17 ||
          x > w - 17 ||
          y < 66 ||
          y > h - 65 ||
          (selected && selected !== r)
        )
          continue;
        r.pos = [x, y];
        c.save();
        c.translate(x, y);
        const pulse = 0.5 + 0.5 * sin(t * 2.6 + r.x);
        c.fillStyle = "rgba(255,236,167," + (0.16 + 0.21 * pulse) + ")";
        c.beginPath();
        c.arc(0, 0, 19 + pulse * 3, 0, 7);
        c.fill();
        c.shadowColor = "#66301688";
        c.shadowBlur = 6;
        c.shadowOffsetY = 2;
        c.fillStyle = "#fff6df";
        c.beginPath();
        c.arc(0, 0, 13, 0, 7);
        c.fill();
        c.shadowBlur = 0;
        c.shadowOffsetY = 0;
        c.strokeStyle = "#b67753";
        c.lineWidth = 1.2;
        c.stroke();
        c.beginPath();
        for (let i = 0; i < 8; i++) {
          let a = (i * Math.PI) / 4,
            l = i % 2 ? 3.2 : 9;
          c.lineTo(l * cos(a), l * sin(a));
        }
        c.closePath();
        c.fillStyle = "#c67366";
        c.fill();
        c.restore();
      }
      c.restore();

      if (selected && !goal && !goat.path.length && !arrived) {
        arrived = true;
        onVisit(selected.key, true);
      }
    }
    if (!still) frame = requestAnimationFrame(loop);
  }
  function visibility() {
    last = 0;
    contacts.clear();
    wake();
  }
  function pt(e) {
    const rect = canvas.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top];
  }
  function down(e) {
    if (e.button !== 0 || contacts.size >= 2) return;
    const p = pt(e);
    contacts.set(e.pointerId, { p, start: p, drag: false });
    canvas.setPointerCapture(e.pointerId);
    if (contacts.size === 2) contacts.forEach((q) => (q.drag = true));
  }
  function transform(a, b, f) {
    const x = left + a[0] / s,
      y = top + a[1] / s;
    returning = false;
    zoom = clamp(zoom * f, 1, 2.5);
    following = false;
    fit();
    cx = x + (w / 2 - b[0]) / s;
    cy = y + (h / 2 - b[1]) / s;
    fit();
    wake();
  }
  function pan(e) {
    const q = contacts.get(e.pointerId);
    if (!q) return;
    const p = pt(e);
    if (!q.drag && dist(q.start, p) < 7) return;
    q.drag = true;
    const other = [...contacts.values()].find((k) => k !== q);
    if (other)
      transform(
        mix(q.p, other.p, 0.5),
        mix(p, other.p, 0.5),
        dist(p, other.p) / Math.max(1, dist(q.p, other.p)),
      );
    else transform(q.p, p, 1);
    q.p = p;
  }
  function up(e) {
    const q = contacts.get(e.pointerId);
    contacts.delete(e.pointerId);
    if (!q || e.type !== "pointerup" || q.drag || dist(pt(e), q.start) > 8)
      return;
    const hit =
      settings.current.pins &&
      rooms.find(
        (r) =>
          r.pos && hypot(r.pos[0] - q.start[0], r.pos[1] - q.start[1]) < 29,
      );
    if (hit) {
      visitRoom(hit.key);
      return;
    }
    const target = snap([left + q.start[0] / s, top + q.start[1] / s]);
    if (target.d < 86) {
      dismiss();
      walk(target.point);
    }
  }
  function wheel(e) {
    e.preventDefault();
    transform(pt(e), pt(e), Math.exp(-e.deltaY * 0.0015));
  }
  function keys(e) {
    const changes = {
      ArrowUp: [0, 68],
      ArrowDown: [0, -68],
      ArrowLeft: [68, 0],
      ArrowRight: [-68],
      "+": [0, 0, 1.2],
      "-": [0, 0, 0.83],
    };
    if (e.key === "Home") recenter();
    else if (Object.hasOwn(changes, e.key)) {
      const [x, y = 0, f = 1] = changes[e.key];
      transform([w / 2, h / 2], [w / 2 + x, h / 2 + y], f);
    } else return;
    e.preventDefault();
  }
  const listeners = {
    pointerdown: down,
    pointermove: pan,
    pointerup: up,
    pointercancel: up,
    lostpointercapture: up,
    wheel,
    keydown: keys,
  };
  if (!preview)
    for (const [name, fn] of Object.entries(listeners))
      canvas.addEventListener(name, fn, { passive: false });
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener("resize", resize);
  const watch = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    visibility();
  });
  watch.observe(canvas);
  document.addEventListener("visibilitychange", visibility);
  resize();
  return {
    wake,
    recenter,
    visitRoom,
    dismiss,
    dispose() {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      watch.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      for (const [name, fn] of Object.entries(listeners))
        canvas.removeEventListener(name, fn);
    },
  };
}
