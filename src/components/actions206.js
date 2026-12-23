export const scenes = [
  ["spool", "ไล่หลอดด้าย", 815, 568],
  ["pet", "ลูบหัวน้องแพะ", 860, 580],
  ["quilt", "ห่มผ้าให้เพนกวิน", 773, 516],
  ["lamp", "เปิด–ปิดโคมไฟ", 593, 478],
  ["tea", "พ่อบ้านแจกชา", 315, 340],
  ["books", "กระรอกจัดหนังสือ", 590, 460],
  ["mirror", "เช็ดกระจก", 1050, 282],
  ["bed", "หมอนเด้ง", 1252, 312],
  ["oven", "ขนมอบเสร็จ", 1280, 470],
  ["flowers", "ดอกไม้บาน", 1540, 550],
  ["mail", "เปิดตู้จดหมาย", 1740, 550],
  ["ribbon", "วิ่งไล่ริบบิ้น", 963, 574],
  ["snack", "แอบขโมยขนม", 1180, 530],
  ["help", "ช่วยกระต่ายเก็บริบบิ้น", 690, 312],
  ["drop", "เพนกวินทำหนังสือตก", 710, 510],
  ["hide", "แพะซ่อนแอบ", 600, 526],
];
export const objects = {
  539: "help",
  614: "spool",
  1025: "mirror",
  1252: "bed",
  537: "quilt",
  489: "lamp",
  1121: "flowers",
  1304: "oven",
  1506: "flowers",
  1882: "mail",
  102: "tea",
  591: "books",
  1230: "oven",
  995: "ribbon",
};
export function draw206(c, id, u, atlas, sp, glow, ju, goat, lamp, at, still) {
  c.save();
  const pi = Math.PI,
    f = still ? 0.55 : Math.min(1, u / 3),
    beat = still ? 0 : Math.sin(u * 6),
    pulse = Math.sin(pi * f),
    x = at?.[0],
    y = at?.[1];
  function shape(a, b, w, h, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(a, b, w, h, 0, 0, 7);
    c.fill();
  }
  function box(a, b, w, h, color) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(a, b, w, h, 4);
    c.fill();
  }
  function line(points, color, width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(...points[0]);
    for (let p of points.slice(1)) c.lineTo(...p);
    c.stroke();
  }
  function icon(a, b, s, size = 26) {
    c.font = "bold " + size + "px sans-serif";
    c.textAlign = "center";
    c.fillStyle = "#ff8187";
    c.strokeStyle = "#fff8dc";
    c.lineWidth = 3;
    c.strokeText(s, a, b);
    c.fillText(s, a, b);
  }
  function pose(k, a, b, w) {
    shape(a, b, w * 0.38, 6, "#562d192e");
    let top = k < 2 ? 0 : 610,
      h = k < 2 ? 536 : 644;
    c.drawImage(
      atlas,
      (k % 2) * 627,
      top,
      627,
      h,
      a - w / 2,
      b - (h * w) / 627 + beat * 1.4,
      w,
      (w * h) / 627,
    );
  }
  function cookie(a, b) {
    shape(a, b, 17, 14, "#df994e");
    for (let [i, j] of [
      [-8, 2],
      [2, -6],
      [6, 4],
    ])
      shape(a + i, b + j, 2.6, 3, "#814833");
  }
  function book(a, b, angle) {
    c.save();
    c.translate(a, b);
    c.rotate(angle);
    box(-16, -22, 32, 44, "#973e38");
    box(-13, -19, 26, 38, "#ffdf99");
    box(-13, -16, 26, 35, "#ce7062");
    icon(0, 6, "✦", 15);
    c.restore();
  }
  function bow(a, b) {
    shape(a - 11, b, 12, 10, "#e98290");
    shape(a + 11, b, 12, 10, "#e98290");
    shape(a, b, 6, 7, "#ffd1be");
  }
  function tea(a, b) {
    shape(a, b, 26, 5, "#fff3dc");
    box(a - 16, b - 20, 32, 19, "#fff9e7");
    shape(a, b - 19, 15, 4, "#b76a43");
    for (let j = 0; j < 3; j++)
      line(
        Array.from({ length: 16 }, (_, i) => [
          a + j * 8 - 8 + Math.sin(i * 0.6 + u * 4) * 3,
          b - 26 - 3 * i,
        ]),
        "#fff8e8ba",
        2,
      );
  }
  if (lamp === false) shape(489, 490, 48, 52, "#52384270");
  if (lamp) glow(489, 490, 108, 0.77);
  switch (id) {
    case "lamp":
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        c.arc(489, 490, 40 + j * 12 + beat * 4, 0, 7);
        c.strokeStyle = "#ffeb9fbb";
        c.lineWidth = 2;
        c.stroke();
      }
      break;
    case "pet":
      pose(0, x, y, 228);
      for (let i = 0; i < 3; i++) {
        const rise = still ? 0.42 : (u / 1.65 + i / 3) % 1;
        c.save();
        c.globalAlpha *= still ? 1 : Math.sin(pi * rise);
        icon(x + 10 + i * 19 + beat * 3, y - 166 - rise * 48, "♥", 17 + i * 3);
        c.restore();
      }
      break;
    case "quilt":
      pose(1, 736, 609, 207);
      sp(2, 0, 905, 665, 126, 0, 0, 1, -1);
      icon(656, 420, "zZ", 21);
      break;
    case "wave":
    case "pout":
    case "love":
      pose(id === "pout" ? 3 : 2, ...ju.at, 173);
      icon(
        ju.at[0] + 42,
        ju.at[1] - 169 + beat * 4,
        id === "love" ? "♥ ♥" : id === "wave" ? "♪" : "!",
        24,
      );
      break;
    case "jump":
    case "tongue": {
      let [a, b] = goat.at;
      let hop = id === "jump" ? Math.abs(beat) * 45 : 0;
      sp(2, 0.25, a, b, 166, hop, 0, 1, 1);
      if (id === "tongue") shape(a + 63, b - 84, 6, 7 + beat * 2, "#ff8092");
      icon(a, b - 160 - hop, "♪");
      break;
    }
    case "spool":
    case "ribbon": {
      let a = 808 + 100 * f,
        b = 665;
      sp(1, u * 1.3, a - 144, b, 178, Math.abs(beat) * 8);
      sp(2, u * 1.4, a, b, 143, Math.abs(beat) * 22);
      line(
        Array.from({ length: 48 }, (_, i) => [
          a + 72 - i * 4,
          b - 22 + Math.sin(i * 0.24 + u * 4) * 8,
        ]),
        "#f399aa",
        5,
      );
      if (id === "spool") {
        c.save();
        c.translate(a + 76, b - 26);
        c.rotate(f * 12);
        box(-20, -20, 40, 40, "#f39aa6");
        for (let i = -15; i <= 15; i += 6)
          line(
            [
              [i, -18],
              [i, 18],
            ],
            "#ffe2cc",
            2,
          );
        for (let i of [-26, 18]) box(i, -24, 9, 48, "#a76337");
        c.restore();
        icon(852, 471, "!");
      } else bow(a + 50, b - 68);
      break;
    }
    case "tea":
      tea(102, 365);
      tea(310 + 110 * f, 388 - 24 * f);
      break;
    case "books":
      book(578, 406 + 28 * pulse, 0.25 * pulse);
      icon(627, 405, "!");
      break;
    case "drop":
      book(729 + 29 * f, 530 + 69 * f * f, 1.6 * f);
      break;
    case "mirror":
      for (let i = 0; i < 5; i++)
        icon(1000 + 12 * i, 265 + Math.sin(i + u * 4) * 25, "✦", 19);
      break;
    case "bed":
      shape(1250, 317 - 30 * Math.abs(beat), 39, 18, "#ffebe0");
      bow(1250, 317 - 30 * Math.abs(beat));
      for (let i of [-1, 1]) {
        c.fillStyle = "#ffdfccaf";
        c.beginPath();
        c.moveTo(1252 + 65 * i, 215);
        c.quadraticCurveTo(
          1252 + (27 + beat * 17) * i,
          290,
          1252 + 54 * i,
          348,
        );
        c.lineTo(1252 + 83 * i, 348);
        c.fill();
      }
      break;
    case "oven":
      box(1200, 499 - 18 * pulse, 79, 9, "#905032");
      for (let i = 0; i < 3; i++) cookie(1214 + 24 * i, 485 - 18 * pulse);
      icon(1309, 422, "♫");
      break;
    case "flowers":
      for (let j = 0; j < 4; j++) {
        let a = x - 32 + j * 21,
          b = y - 19 + Math.sin(j) * 9;
        line(
          [
            [a, y + 8],
            [a, b],
          ],
          "#709050",
          3,
        );
        for (let i = 0; i < 6; i++)
          shape(
            a + 8 * f * Math.cos(i * 1.047),
            b + 8 * f * Math.sin(i * 1.047),
            7 * f,
            7 * f,
            j % 2 ? "#cfa3f2" : "#efb2cc",
          );
        shape(a, b, 4, 4, "#ffe799");
      }
      break;
    case "mail":
      for (let i = 0; i < 3; i++) {
        let a = 1874 - 36 * i * f,
          b = 575 - (50 + 28 * i) * pulse;
        box(a - 21, b - 14, 42, 28, "#fff5db");
        line(
          [
            [a - 21, b - 14],
            [a, b + 2],
            [a + 21, b - 14],
          ],
          "#c2785b",
          2,
        );
        icon(a, b + 8, "♥", 12);
      }
      break;
    case "snack":
      sp(2, u, 1188 - 102 * f, 660, 146, Math.abs(beat) * 12, 0, 1, -1);
      cookie(1135 - 102 * f, 588 - Math.abs(beat) * 12);
      break;
    case "show":
      c.save();
      c.translate(x+31,y-36-20*f);
      c.rotate(-.28*f);
      box(-17,-22,34,44,"#664329");
      box(-16,-20,32,40,"#fff2c4");
      box(-17,-18,32,39,"#49715b");
      line([[-12,-18],[-12,20]],"#efbf73",2);
      icon(2,7,"✿",15);
      c.restore();
      break;
    case "pass":
      pose(2,618,379,119);
      bow(694-49*f,304+12*f+beat*3);
      break;
    case "help":
      pose(2, 618, 379, 119);
      bow(651 + 40 * f, 311 + beat * 5);
      break;
    case "hide":
      c.save();
      c.beginPath();
      c.rect(571, 413, 125, 180);
      c.clip();
      sp(2, u, 534 + 45 * Math.sin(u * 3), 588, 150);
      c.restore();
      break;
  }
  c.restore();
}
