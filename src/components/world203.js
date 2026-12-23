import {pose207, journey} from "./companions207";
import { scenes, objects, draw206 } from "./actions206";
import routes from "./routes203.json";
import { cast, furniture, bubble } from "./lives205";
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
    ["day", "night", "duo", "crew", "quiet", "lives", "friends"].map(async (key) => {
      const image = new Image();
      image.src =
        key === "friends" ? "/juju207/friends.webp" : key === "lives"
          ? "/juju206/lives.webp"
          : (key === "quiet" ? "/juju205/" : "/juju203/") + key + ".webp";
      await image.decode();
      progress(++done, 7);
      return image;
    }),
  );
}
export function world(
  canvas,
  [D, N, duo, crew, quiet, atlas, companions],
  settings,
  preview = false,
  onVisit = null,
  onFriend = null,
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
  const positions = new Map();
  let friend = null,
    tracking = false,
    effect = null,
    since = -100,
    timeout,
    greeting = null,
    greeted = -10;
  // Count actual foreground time only after BOTH walkers have arrived.
  const host = preview ? null : canvas.closest?.(".j200");
  const menu = host?.querySelector("dialog");
  let idleStart = null;
  const interacted = () => {
    idleStart = null;
  };
  const inputEvents = ["pointerdown", "pointerup", "wheel", "keydown", "click"];
  function resumeAfterIdle(ms, still) {
    if (
      preview ||
      !settings.current.playing ||
      still ||
      selected ||
      tracking ||
      contacts.size ||
      menu?.open ||
      ju.path.length ||
      goat.path.length ||
      (automatic && !friend)
    ) {
      idleStart = null;
      return;
    }
    idleStart ??= ms;
    if (ms - idleStart < 12000) return;
    idleStart = null;
    clearFriend();
    automatic = true;
    wait = 0;
    // A viewer who panned away keeps control of the camera.
  }
  function libraryPair(id) {
    if (phone) return id === 6 ? [810, 927] : [708, 903];
    return id === 6 ? [839, 968] : [692, 934];
  }
  let event = null,
    lamp = null,
    randomAt = 17,
    lastTap = 0,
    lastActor = null,
    hold,
    finish;
  function stopEvent() {
    clearTimeout(finish);
    if (event) {
      following = event.follow;
      if (event.focus) returning = true;
      event = null;
    }
  }
  function playScene(id, focus = true, at = null) {
    stopEvent();
    dismiss();
    clearFriend();
    interacted();
    const info = scenes.find((a) => a[0] === id);
    if (id === "lamp") lamp = !lamp;
    const center = info?.slice(2) ?? at ?? ju.at;
    event = {
      id,
      start: t,
      follow: following,
      focus,
      center,
      at: at ?? (id === "pet" ? [860, 664] : center),
      night: settings.current.night,
    };
    if (focus) returning = false;
    randomAt = t + 22;
    finish = setTimeout(() => {
      stopEvent();
      wake();
    }, 4500);
    wake();
  }
  function actorAt([px, py]) {
    for (const [name, obj] of [
      ["goat", goat],
      ["ju", ju],
    ]) {
      const k = obj.at[1] < 600 ? 0.66 : 1;
      if (name==="goat" && settings.current.night && settled!=null && !event &&
          (friend===6 || friend===10) && !goat.path.length &&
          (t-settled)%12>3 && (t-settled)%12<10 &&
          hypot(left+px/s-obj.at[0]+(friend===6?10:phone?36:72),top+py/s-obj.at[1]+35)<62)
        return name;
      if (
        hypot(
          (left + px / s - obj.at[0]) / (65 * k),
          (top + py / s - obj.at[1] + 80 * k) / (74 * k),
        ) < 1
      )
        return name;
    }
  }
  function touchActor(name, kind) {
    const now = performance.now(),
      twice = lastActor === name && now - lastTap < 600;
    lastActor = name;
    lastTap = now;
    if (name === "goat" && kind === "pet") {
      const v = clamp(
        goat.at[0],
        left + Math.min(125, w / s / 2),
        left + w / s - Math.min(125, w / s / 2),
      );
      playScene("pet", false, [v, goat.at[1]]);
    } else
      playScene(
        name === "ju"
          ? kind === "hold"
            ? "love"
            : twice
              ? "pout"
              : "wave"
          : twice
            ? "tongue"
            : "jump",
        false,
      );
  }
  function notify() {
    onFriend?.(friend == null ? null : { id: friend, tracking });
  }
  function clearFriend() {
    clearTimeout(timeout);
    effect = null;
    greeting = null;
    if (friend != null) {
      friend = null;
      tracking = false;
      notify();
    }
  }
  let rendezvous = 0, settled = null;
  function meet(id) {
    automatic = true;
    goal = null;
    settled = null;
    const [x,buddy] = libraryPair(id);
    ju.path = [...route(ju.at,snap([x,660]).point), [x,664]];
    goat.path = route(goat.at,snap([buddy,670]).point);
    rendezvous = t + clamp(Math.max(journey(ju), journey(goat))/530, .48, 1.45);
    wait = 5;
  }
  function react(id, track = false) {
    stopEvent();
    clearTimeout(hold);
    if (!onFriend || !cast.some((a) => a[0] === id)) return;
    interacted();
    dismiss();
    clearFriend();
    friend = id;
    // Leave the reader and embroiderer visible by walking around their seats.
    if (id === 6 || id === 10) meet(id);
    tracking = track;
    following = false;
    since = t;
    if (track) returning = false;
    notify();
    wake();
  }
  function toggleFollow() {
    if (friend == null) return;
    interacted();
    tracking = !tracking;
    if (tracking && (friend===6 || friend===10)) meet(friend);
    following = false;
    returning = false;
    notify();
    wake();
  }
  function visitRoom(key) {
    clearFriend();
    const r = rooms.find((room) => room.key === key);
    if (!onVisit || !r) return;
    selected = r;
    arrived = false;
    onVisit(key, false);
    recenter();
    walk(r.stop === "sewing" ? snap([627, 379]).point : nodes[r.stop]);
  }
  function dismiss() {
    interacted();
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
    s = Math.max(cover, Math.max(cover, phone ? close : 0) * zoom);
    cx = clamp(cx, w / 2 / s, 1922 - w / 2 / s);
    cy = clamp(cy, h / 2 / s, 818 - h / 2 / s);
    left = cx - w / 2 / s;
    top = cy - h / 2 / s;
  }
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    interacted();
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
    stopEvent();
    clearTimeout(hold);
    interacted();
    clearFriend();
    following = true;
    returning = true;
    wake();
  }
  function walk(point) {
    stopEvent();
    clearTimeout(hold);
    interacted();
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
      if (Math.abs(zoom - 1) < 0.002) {
        zoom = 1;
        returning = false;
      }
      fit();
    }
    if (!still) t += dt;
    if (
      event &&
      (event.night !== settings.current.night || !settings.current.playing)
    )
      stopEvent();
    if (
      !preview &&
      settings.current.playing &&
      !still &&
      !event &&
      automatic &&
      following &&
      !friend &&
      !selected &&
      !contacts.size &&
      !menu?.open &&
      t >= randomAt
    ) {
      const pool = settings.current.night
        ? ["quilt", "drop", "snack", "lamp", "tea"]
        : ["tea", "help", "drop", "snack", "spool", "hide", "ribbon"];
      playScene(pool[Math.floor(Math.random() * pool.length)]);
    }
    if (event) {
      if (event.focus) {
        const a = still ? 1 : 1 - Math.exp(-dt * 6);
        zoom += ((phone ? 0.83 : 1) - zoom) * a;
        cx += (event.center[0] - cx) * a;
        cy += (event.center[1] - cy) * a;
        fit();
      }
      return;
    }
    const nocturnal = settings.current.night && !preview;
    const group = automatic && (friend===6 || friend===10);
    const pausing = automatic && greeting?.near && t - greeted < 1.1;
    if (pausing) ju.dir = positions.get(greeting.id).x < ju.at[0] ? -1 : 1;
    if (!preview && automatic && still) {
      const [x, buddy] = libraryPair(
        friend === 6 || (friend !== 10 && nocturnal) ? 6 : 10,
      );
      ju.at = group ? [x,664] : snap([x, 660]).point;
      goat.at = snap([buddy, 670]).point;
      ju.path = [];
      goat.path = [];
    }
    if (
      !still &&
      automatic &&
      !ju.path.length &&
      !goat.path.length &&
      friend !== 6 &&
      friend !== 10 &&
      (wait -= dt) <= 0
    ) {
      const [a, b] = [
        ["pathEast", "edge"],
        ["pathWest", "start"],
        ["start", "pathEast"],
      ][next++ % 3];
      if (nocturnal) {
        const x = next % 2 ? 820 : 919;
        ju.path = route(ju.at, snap([x, 660]).point);
        goat.path = route(goat.at, snap([x + 130, 675]).point);
      } else if (phone) {
        const x = a === "pathWest" ? 715 : a === "start" ? 900 : 1150;
        const gap = preview ? 177 : 140;
        ju.path = route(ju.at, snap([x, 670]).point);
        goat.path = route(goat.at, snap([x + gap, 670]).point);
      } else {
        ju.path = route(ju.at, nodes[a]);
        goat.path = route(goat.at, nodes[b]);
      }
      wait = nocturnal ? 5 : 1.2;
    }
    // Share an arrival deadline, shortening the remaining route each frame.
    const fraction = clamp(dt / Math.max(dt, rendezvous - t + dt, .001),0,1);
    if (group) {
      for (const actor of [ju,goat])
        move(actor, still || fraction>=1 ? Infinity : journey(actor)*fraction);
      if (!goat.path.length && !ju.path.length) settled ??= t;
    } else {
    move(
      ju,
      still
        ? Infinity
        : pausing
          ? 0
          : dt * (automatic ? (nocturnal ? 60 : 115) : 160),
    );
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
    }
    if (!ju.path.length) goal = null;
    if (
      !preview &&
      !still &&
      t - greeted > 5 &&
      !selected &&
      !friend &&
      (ju.path.length || goat.path.length)
    ) {
      for (const [id, pos] of positions) {
        const near = dist(ju.at, [pos.x, pos.y]) < 96;
        if (near || dist(goat.at, [pos.x, pos.y]) < 124) {
          greeting = { id, near };
          greeted = t;
          break;
        }
      }
    }
    if (tracking && positions.has(friend)) {
      const pos = positions.get(friend),
        a = still ? 1 : 1 - Math.exp(-dt * 6);
      // A small push-in also lets wide screens follow characters near the edges.
      if (!phone && zoom < 1.32) zoom += (1.32 - zoom) * a;
      let targetX = pos.x,
        targetY = pos.y - pos.height * 0.65;
      if (phone || friend === 6 || friend === 10) {
        // Keep the companion group in view without resizing the world or
        // following Ju across the map when a distant worker is selected.
        const library = friend === 6 || friend === 10;
        const closeBy =
          Math.abs(ju.at[0] - pos.x) < 260 &&
          Math.abs(goat.at[0] - pos.x) < 315 &&
          Math.abs(ju.at[1] - pos.y) < 170 &&
          Math.abs(goat.at[1] - pos.y) < 170;
        const scaleBase = Math.max(
          w / 1922,
          h / 818,
          w <= h ? Math.min(w / 343, h / 693) : h / 354,
        );
        const desiredScale = Math.max(
          w / 1922,
          h / 818,
          Math.min(w / 396, h / 440),
        );
        if (phone) zoom += (Math.min(1, desiredScale / scaleBase) - zoom) * a;
        else if (zoom > 1.32) zoom += (1.32 - zoom) * a;
        if (library && (automatic || closeBy)) {
          const [jx,gx] = [ju.at[0], goat.at[0]];
          const lo = Math.min(pos.x - pos.height * 0.5, jx - 72, gx - 80);
          const hi = Math.max(pos.x + pos.height * 0.5, jx + 72, gx + 99);
          const slack = Math.max(
            0,
            w /
              (2 *
                (phone ? desiredScale : Math.max(w / 1922, h / 818) * 1.32)) -
              pos.height * 0.55 -
              12,
          );
          targetX = clamp((lo + hi) / 2, pos.x - slack, pos.x + slack);
          targetY = pos.y - 16;
          if (group && (ju.path.length || goat.path.length)) {
            // Stay with the walkers, then ease into the embroidery close-up.
            const room = w/(2*s);
            const focus = (jx+gx)/2;
            targetX = hi-lo <= 2*room ? (lo+hi)/2 : focus;
            targetX = clamp(targetX,gx-room+85,gx+room-85);
            targetY = (pos.y+goat.at[1]+ju.at[1])/3 - 65;
          }
        }
      }
      cx += (targetX - cx) * (group ? (still ? 1 : 1-Math.exp(-dt*11)) : a);
      cy += (targetY - cy) * a;
      fit();
    } else if (following) {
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
    const gathering = !preview && !event && automatic && (friend===6 || friend===10);
    const together = gathering && !goat.path.length && !ju.path.length;
    const age = settings.current.still ? (phone ? 5 : 1) : (t-(settled ?? t))%12;
    const rest = together && age>3 && age<10;
    const hush =
      night && !preview && (automatic || (!selected && ju.at[0] < 1000));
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
      if (r >= 4 && !preview) {
        if (event && ({oven:13,books:12,mirror:9,tea:4})[event.id] === r && !settings.current.still) {
          const age = t - event.start;
          if (age < 2) {
            const beat = Math.sin(age * PI / 2);
            tilt += beat * 0.16 * sin(age * 9);
            j += beat * (r === 13 ? 18 : 6) * Math.abs(sin(age * 6));
          }
        }
        const active =
          friend === r ? t - since : greeting?.id === r ? t - greeted : 99;
        const rest = (t + r * 3) % 18 > 15,
          play = (t + r * 3) % 18 < 2;
        if (active < 2.6) {
          const beat = sin((active * PI) / 2.6);
          tilt += beat * 0.14 * sin(active * (3 + (r % 5)));
          j +=
            beat *
            (r === 11 ? 19 : r === 4 ? 5 : 9) *
            Math.abs(sin(active * ((r % 4) + 3)));
          phase += active * ((r % 4) + 1) * 0.4;
          if (r === 4) tilt -= 0.19 * beat;
          if (r === 5) stretch += 0.07 * beat;
          if (r === 8) phase += 0.35 * beat;
          if (r === 9) tilt -= 0.15 * beat;
          if (r === 10 && !night) j += 12 * beat;
          if (r === 13) tilt += 0.1 * sin(16 * active) * beat;
          if (r === 14) tilt -= 0.17 * beat;
          if (r === 15) j += 11 * beat;
          if (r === 12) y += (night ? 1 : -1) * beat * 18;
          if (r === 11) x += beat * 22 * sin(active * 3);
        } else if (rest) {
          phase = 0;
          tilt += 0.045 * sin(t * 2);
        } else if (play) {
          j += 3 * (1 - cos(T * t));
        }
        if (night && r === 6) {
          phase = 0.5;
          tilt = 0.07 + 0.025 * sin(t * 1.8);
          j = 0;
        }
        positions.set(r, { x, y: y - j, height: h });
        if (r===10 && (gathering || (greeting?.id===10 && t-greeted<3))) {
          pose207(c,companions,1,x,y+9,119,together ? .045*sin(t*3) : .09, together ? 3+3*sin(t*3):0);
          return;
        }
        if (night && r===6 && !event) {
          pose207(c,companions,4,x,y,96,0,1+sin(t*1.8));
          return;
        }
      }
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
    if (event?.id !== "quilt")
      sp(
        6,
        0.25 - 0.25 * cos((T * (t + 0.6)) / 5),
        710,
        562,
        86,
        1 + sin(t * 2),
      );
    sp(13, t * 0.57, 1280, 544, 115, 0, 0.021 * sin(t * 3.6));
    c.drawImage(bg, 1210, 532, 134, 23, 1210, 532, 134, 23);
    sp(14, t * 0.22, 1582, 637, 103);
    if (cos(T * t * 0.22) < -0.28 || (friend === 14 && t - since < 2))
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
    if (!preview && effect) {
      const [ex, ey] = effect;
      for (let i = 0; i < 6; i++) {
        const a = (i * T) / 6 + t * 0.6;
        glow(ex + 38 * cos(a), ey + 26 * sin(a), 12, 0.62);
        dot(ex + 38 * cos(a), ey + 26 * sin(a), 2, "#fff9c5");
      }
    }
    if (goal) {
      c.strokeStyle = "#fff2c1";
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(...goal, 19 + 3 * sin(t * 7), 8, 0, 0, T);
      c.stroke();
    }
    // Satin ribbon, anchored to the running goat, with a loose trailing tail.
    if (together && rest && !night) {
      c.save();
      c.lineCap="round";
      c.beginPath();
      c.moveTo(ju.at[0]+35,ju.at[1]-39);
      c.bezierCurveTo(ju.at[0]+64,ju.at[1]-40,ju.at[0]+42,675,goat.at[0]-10,656+3*sin(t*3));
      for(const [width,color] of [[12,"#ce7772"],[10,"#ffa59b"],[3,"#ffd2bd"]]){
        c.strokeStyle=color;
        c.lineWidth=width;
        c.stroke();
      }
      c.restore();
    }
    if (!together && !event && !preview && !night && automatic && goat.at[1] > 620) {
      const [x, y] = goat.at,
        dir = goat.dir;
      const g = (t * 1.28) % 1,
        u = clamp((g - 0.14) / 0.78, 0, 1);
      const lift = goat.path.length
        ? 4 * u * (1 - u) * (37 + 14 * sin(t * 2.2))
        : 0;
      c.save();
      c.translate(x, y - 87 - lift);
      c.scale(dir, 1);
      c.lineCap = "round";
      for (const [width, color] of [
        [12, "#bb6061"],
        [10, "#ed949e"],
        [4, "#ffbdbe"],
      ]) {
        c.beginPath();
        c.moveTo(59, 2);
        c.bezierCurveTo(-60, 55, -106, -64 + 23 * sin(t * 5), -164, 1);
        c.quadraticCurveTo(-183, 20, -205, 8 + 13 * sin(t * 4));
        c.lineWidth = width;
        c.strokeStyle = color;
        c.stroke();
      }
      c.restore();
    }
    for (const actor of [goat, ju].sort((a, b) => a.at[1] - b.at[1])) {
      if (together) {
        const [x,y] = actor.at;
        const breath = sin(t*(night?1.9:3.2));
        if (actor===ju) {
          const k = night ? (rest?8:3) : (rest?6:0);
          pose207(c,companions,k,x+(night&&rest?54:0),y,night&&rest?162:138,.018*breath,1+breath);
        } else if (night && rest) {
          pose207(c,companions,7,x-(friend===6?10:phone?36:72),y+2,150,0,1+breath);
        } else {
          const sniff = !night && rest ? .5-.5*cos((age-3)*T/3.5) : 0;
          pose207(c,companions,night?5:2,x-24*sniff,y-8*sniff,night?108:147,
            .22*sniff+.025*breath,night?3+3*breath:4+4*breath);
        }
        continue;
      }
      if (actor===ju && (friend===5 || (!friend && greeting?.id===5 && t-greeted<3)) && !event) continue;
      if (event) {
        const id = event.id;
        if (
          ["quilt", "spool", "ribbon", "pet"].includes(id) ||
          (actor === ju
            ? ["wave", "pout", "love", "help"]
            : ["jump", "tongue", "hide", "snack"]
          ).includes(id)
        )
          continue;
      }
      const [x, y] = actor.at,
        moving =
          actor.path.length > 0 &&
          !(actor === ju && automatic && greeting?.near && t - greeted < 1.1);
      const scale = 0.66 + 0.34 * clamp((y - 592) / 70, 0, 1);
      c.save();

      if (hush && !moving && y > 620) {
        const kid = actor === goat,
          size = kid ? 160 : 182;
        c.save();
        c.translate(x, y);
        c.fillStyle = "#65302036";
        c.beginPath();
        c.ellipse(0, 0, size * 0.28, 6, 0, 0, T);
        c.fill();
        c.drawImage(
          quiet,
          kid ? 512 : 0,
          0,
          512,
          512,
          -size / 2,
          -size * (kid ? 0.95 : 0.99) + sin(t * 2),
          size,
          size,
        );
        c.restore();
        c.restore();
        continue;
      }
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
      c.restore();
    }
    const offer = friend ?? (t-greeted<3 ? greeting?.id : null);
    if (!preview && !event && (offer===5 || offer===12)) {
      const u = settings.current.still ? 1 : Math.min(1,(t-(friend ? since : greeted))/1.6);
      if(offer===5) draw206(c,"pass",u*3,atlas,sp,glow,ju,goat,lamp,[710,331],settings.current.still);
      else draw206(c,"show",u*3,atlas,sp,glow,ju,goat,lamp,[623-20*climb,527-51*climb],settings.current.still);
    }
    if (!preview && (event || lamp !== null))
      draw206(
        c,
        event?.id,
        event ? t - event.start : 0,
        atlas,
        sp,
        glow,
        ju,
        goat,
        lamp,
        event?.at,
        settings.current.still,
      );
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
    if (!event) resumeAfterIdle(ms, still);
    update(dt, still);
    paint(night);
    if (!preview && onVisit) {
      const pins = settings.current.pins;
      c.save();
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      for (const r of rooms) {
        const x = (r.x - left) * s;
        let y = (r.y - top) * s;
        // Keep door targets away from the moving workers.
        for (const pos of positions.values()) {
          if (
            Math.abs(x - (pos.x - left) * s) < pos.height * s * 0.39 + 19 &&
            Math.abs(y - (pos.y - top - pos.height * 0.5) * s) <
              pos.height * s * 0.43 + 19
          ) {
            y = (pos.y - top - pos.height) * s - 22;
          }
        }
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
    if (!preview && friend) {
      const el = host?.querySelector(".life205 span"),
        pos = positions.get(friend);
      if (el && pos && h <= 510) {
        el.style.setProperty(
          "--name-x",
          clamp((pos.x - left) * s, 94, w - 94) + "px",
        );
        el.style.setProperty(
          "--name-y",
          clamp((pos.y - pos.height - top) * s - 48, 60, h - 116) + "px",
        );
      }
    }
    if (settings.current.playing && !preview && !event) {
      c.save();
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      const draw = (x, y, icon) => {
        x = (x - left) * s;
        y = (y - top) * s;
        if (x < 0 || x > w || y < 0 || y > h) return;
        bubble(
          c,
          clamp(x + 15, 36, w - 36),
          clamp(y - 36 + 2 * sin(t * 3), 89, h - 103),
          icon,
          t,
          night,
        );
      };
      const chosen =
        friend ?? (t - greeted < 2 ? greeting?.id : null) ?? (night ? 6 : 10);
      const pos = positions.get(chosen);
      if (!selected && effect) draw(...effect);
      else if (
        !selected &&
        pos &&
        (friend || night || t - greeted < 2 || (automatic && t % 10 < 4))
      ) {
        const row = cast.find((item) => item[0] === chosen);
        draw(pos.x, pos.y - pos.height * 0.94, row[night ? 5 : 4]);
      }
      if (
        !selected &&
        !friend &&
        !effect &&
        t - greeted < 1.6 &&
        greeting?.near
      )
        draw(ju.at[0], ju.at[1] - 168, "♡");
      c.restore();
    }
    if (!still) frame = requestAnimationFrame(loop);
  }
  function visibility() {
    stopEvent();
    clearTimeout(hold);
    interacted();
    last = 0;
    contacts.clear();
    wake();
  }
  function pt(e) {
    const rect = canvas.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top];
  }
  function down(e) {
    interacted();
    if (e.button !== 0 || contacts.size >= 2) return;
    const p = pt(e);
    clearTimeout(hold);
    const q = {
      p,
      start: p,
      drag: false,
      actor: actorAt(p),
      stroke: false,
    };
    contacts.set(e.pointerId, q);
    if (q.actor && contacts.size === 1 && settings.current.playing)
      hold = setTimeout(() => {
        if (!q.drag && contacts.has(e.pointerId)) {
          q.done = true;
          touchActor(q.actor, q.actor === "ju" ? "hold" : "pet");
        }
      }, 540);
    canvas.setPointerCapture(e.pointerId);
    if (contacts.size === 2) {
      // Both fingers remain camera-only until lifted, including after a hold.
      for (const finger of contacts.values()) {
        if (finger.done) {
          stopEvent();
          wake();
        }
        finger.drag = true;
        finger.done = false;
        finger.stroke = false;
      }
    }
  }
  function transform(a, b, f) {
    stopEvent();
    clearTimeout(hold);
    interacted();
    const x = left + a[0] / s,
      y = top + a[1] / s;
    if (tracking) {
      tracking = false;
      notify();
    }
    returning = false;
    zoom = clamp(zoom * f, Math.min(zoom, 1), 2.5);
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
    const distance = dist(q.start, p);
    if (!q.drag && distance < 7) return;
    // Wait for release before committing a short stroke. Keep the original
    // anchor so a longer drag catches up, even if the hold already fired.
    if (!q.drag && q.actor === "goat" && settings.current.playing &&
        contacts.size === 1 && distance < 36) {
      clearTimeout(hold);
      q.stroke = true;
      q.p = p;
      return;
    }
    if (q.stroke) q.p = q.start;
    q.stroke = false;
    q.done = false;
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
    if (!q) return;
    clearTimeout(hold);
    const released = e.type === "pointerup";
    const distance = released ? dist(pt(e), q.start) : 0;
    if (released && !q.drag && distance >= 7) pan(e);
    contacts.delete(e.pointerId);
    if (!released || q.drag || q.done) return;
    if (q.stroke && settings.current.playing) {
      touchActor("goat", "pet");
      return;
    }
    if (distance > 8) return;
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
    if (settings.current.playing && onFriend) {
      if (q.actor && !selected && !tracking) {
        touchActor(q.actor);
        return;
      }
      stopEvent();
      const [px, py] = q.start;
      // The shelf and the chef overlap at the hat. Split their shared
      // hit area at the midpoint between the two targets in scene space.
      const shelf = furniture.find(([x, y]) => x === 1304 && y === 448);
      const wx = left + px / s,
        wy = top + py / s;
      let best = Infinity,
        id = null;
      for (const [key, pos] of positions) {
        const dx = px - (pos.x - left) * s,
          dy = py - (pos.y - top - pos.height * 0.48) * s;
        if (key === 13 && shelf) {
          const ds = hypot(wx - shelf[0], wy - shelf[1]);
          if (ds < Math.max(22 / s, shelf[2]) && ds < hypot(dx, dy) / s)
            continue;
        }
        const d = hypot(
          dx / Math.max(24, pos.height * 0.46 * s),
          dy / Math.max(24, pos.height * 0.54 * s),
        );
        if (d < 1.05 && d < best) {
          id = key;
          best = d;
        }
      }
      if (id != null) {
        react(id, tracking && friend === id);
        return;
      }
      clearFriend();
      wake();
      for (const [x, y, r, icon] of [
        ...furniture,
        [591, 396, 39, "book"],
        [1230, 487, 42, "cake"],
        [995, 627, 36, "bow"],
      ]) {
        if (
          hypot(px - (x - left) * s, py - (y - top) * s) < Math.max(22, r * s)
        ) {
          dismiss();
          if (objects[x]) {
            playScene(objects[x], true, [x, y]);
          }
          effect = [x, y, icon];
          timeout = setTimeout(() => {
            effect = null;
            wake();
          }, 2400);
          return;
        }
      }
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
  for (const event of inputEvents)
    host?.addEventListener(event, interacted, true);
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
    playScene,
    recenter,
    visitRoom,
    dismiss,
    react,
    toggleFollow,
    clearFriend,
    dispose() {
      clearTimeout(hold);
      clearTimeout(finish);
      clearTimeout(timeout);
      for (const event of inputEvents)
        host?.removeEventListener(event, interacted, true);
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
