// Rows follow the existing crew atlas (two rows of twelve frames per friend).
export const cast = [
  [4, "พ่อบ้านบีเกิล", "ยกถ้วยชาทักทาย", "ชงชาก่อนนอน", "☕", "☾"],
  [5, "กระต่ายช่างวัด", "กางสายวัด", "ม้วนสายวัดเก็บ", "↔", "✿"],
  [6, "เพนกวินนักอ่าน", "เปิดหน้าถัดไป", "หลับคาหนังสือ", "♫", "zZ"],
  [8, "หนูช่างตัดผ้า", "ตัดผ้าฉับ ๆ", "ตัดริบบิ้นเส้นสุดท้าย", "✂", "✂"],
  [9, "แกะน้อย", "เช็ดกระจกจนใส", "ขัดกระจกรับแสงจันทร์", "✧", "☾"],
  [10, "เม่นนักปัก", "ริบบิ้นหายไปไหนนะ", "เก็บงานปักก่อนนอน", "thread", "♡"],
  [11, "นกส่งกุญแจ", "บินวนอวดกุญแจ", "พากุญแจกลับรัง", "key", "✦"],
  [12, "กระรอกบรรณารักษ์", "ปีนขึ้นไปหาหนังสือ", "เก็บหนังสือเข้าชั้น", "↑", "↓"],
  [13, "เชฟชิปมังก์", "ตีแป้งทำขนม", "อบขนมรอบดึก", "♪", "♡"],
  [14, "ลูกแมวชาวสวน", "รดน้ำดอกไม้", "พรมน้ำใต้แสงดาว", "✿", "✧"],
  [15, "หนูไปรษณีย์", "รีบไปส่งจดหมาย", "นำจดหมายมาส่งก่อนนอน", "mail", "mail"],
];
export const furniture = [
  [539, 307, 43, "thread"],
  [614, 310, 34, "thread"],
  [1025, 282, 38, "✧"],
  [1252, 312, 54, "zZ"],
  [537, 536, 45, "♡"],
  [489, 490, 28, "✧"],
  [1121, 519, 38, "✿"],
  [1304, 448, 30, "♪"],
  [1506, 534, 40, "✿"],
  [1882, 589, 35, "mail"],
  [102, 356, 64, "☕"],
];
export function portrait(id) {
  const row = cast.findIndex((item) => item[0] === id) * 2;
  return { backgroundPosition: "0 " + (row * 100) / 21 + "%" };
}
export function bubble(c, x, y, icon, time, night) {
  c.save();
  c.translate(x, y);
  c.shadowColor = "#64351840";
  c.shadowBlur = 6;
  c.fillStyle = "#fff7e4";
  c.beginPath();
  c.roundRect(-33, -21, 66, 42, 20);
  c.fill();
  c.shadowBlur = 0;
  for (const [u, v, r] of [
    [-10, 24, 4],
    [-16, 31, 2.6],
  ]) {
    c.beginPath();
    c.arc(u, v, r, 0, 7);
    c.fill();
  }
  c.fillStyle = "#9e4b41";
  c.strokeStyle = "#ad5849";
  c.lineWidth = 2;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "bold 22px sans-serif";
  if (icon === "thread") {
    c.fillStyle = "#ee97a3";
    c.fillRect(-17, -10, 17, 20);
    for (let i = -7; i < 10; i += 4) {
      c.fillStyle = "#ffddd1";
      c.fillRect(-17, i, 17, 1.5);
    }
    c.fillStyle = "#b77245";
    for (const a of [-13, 10]) c.fillRect(-20, a, 23, 4);
    c.fillStyle = "#cf5e4d";
    c.fillText("!", 13, 2);
  } else if (icon === "zZ") {
    c.fillStyle = "#ecaf47";
    c.beginPath();
    c.arc(-13, 0, 11, 0, 7);
    c.fill();
    c.fillStyle = "#fff7e4";
    c.beginPath();
    c.arc(-8, -4, 10, 0, 7);
    c.fill();
    c.fillStyle = "#764235";
    c.font = "bold 15px sans-serif";
    c.fillText("z", 5, 3);
    c.fillText("Z", 15, -4);
  } else if (icon === "mail") {
    c.strokeRect(-14, -9, 28, 18);
    c.beginPath();
    c.moveTo(-14, -9);
    c.lineTo(0, 2);
    c.lineTo(14, -9);
    c.stroke();
  } else if (icon === "key") {
    c.strokeStyle = "#cf8c34";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(-8, 0, 7, 0, 7);
    c.moveTo(-1, 0);
    c.lineTo(15, 0);
    c.lineTo(15, 6);
    c.stroke();
  } else c.fillText(icon, 0, 2);
  c.restore();
}
