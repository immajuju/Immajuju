export const SITE = {
  name: 'immajuju',
  repo: 'rubii-code',
  description: 'คลังโค้ดตกแต่ง Rubii AI พร้อมพรีวิว ตัวช่วยปรับแต่ง และวิธีติดตั้งทีละขั้น',
};

export const CATEGORIES = [
  { id: 'status', label: 'Header / Status', icon: '⌘', desc: 'หัวฉาก แถบสถานะ HUD ความสัมพันธ์' },
  { id: 'card',   label: 'การ์ดตัวละคร',    icon: '✦', desc: 'การ์ดแนะนำตัวละคร โปรไฟล์ HTML/CSS' },
  { id: 'tag',    label: 'Tag ตกแต่ง',      icon: '◇', desc: 'บับเบิลบทพูด กรอบข้อความ แท็กสั้นๆ' },
  { id: 'regex',  label: 'Regex ลูกเล่น',   icon: '⟡', desc: 'กฎ Regex แปลงข้อความ กันแท็กหลุด' },
  { id: 'prompt', label: 'คำสั่งหลังบ้าน',   icon: '›_', desc: 'System prompt กฎการตอบ คำสั่งควบคุม' },
];

/* ⚠ ชื่อตัวเลือกต้องตรงกับในแอป Rubii — แก้ตรงนี้ที่เดียว */
export const APPLY_TO = ['Character messages', 'User messages', 'All messages'];
export const MATCHES_IN = ['Raw content (with HTML tags)', 'Display text'];
/* ตัวแทนเนื้อหาในเทมเพลตแท็กตกแต่ง (ระบบพรีวิวจะใช้ตัวแรกที่เจอ) */
export const TAG_SLOTS = ['{{content}}', '$1'];

export const RUBII_STEPS = {
  tag: {
    title: 'ตั้งค่าแท็กตกแต่ง', path: ['สไตล์และ Regex', 'แท็กตกแต่ง', 'เพิ่มแท็ก'],
    desc: 'เพิ่มทีละแท็ก กดคัดลอก “ชื่อแท็ก” และ “เทมเพลต HTML” ไปวางให้ตรงช่อง',
    help: ['เปิดโมเมนต์ที่จะใช้ → แตะ ⚙︎', 'เลือก สไตล์และ Regex → แท็กตกแต่ง', 'กด เพิ่มแท็ก แล้ววางชื่อแท็ก / เลือก “ใช้กับ” / วางเทมเพลต', 'บันทึก แล้วทำซ้ำจนครบทุกแท็ก'],
  },
  css: {
    title: 'วาง CSS ส่วนกลาง', path: ['สไตล์และ Regex', 'CSS ส่วนกลาง'],
    desc: 'ลิงก์ GIF / สี / ข้อความ ที่ปรับด้านบน ใส่ลงในโค้ดนี้ให้แล้ว',
    help: ['แตะ ⚙︎ → สไตล์และ Regex → CSS ส่วนกลาง', 'ถ้ามี CSS เดิมของโค้ดอื่น ให้วางต่อท้าย ไม่ต้องลบ', 'บันทึก แล้วรีโหลดห้องแชท'],
  },
  regex: {
    title: 'เพิ่มกฎ Regex', path: ['สไตล์และ Regex', 'Regex', 'เพิ่มกฎ'],
    desc: 'เพิ่มทีละกฎ กดปุ่มคัดลอกข้างแต่ละช่องแล้วไปวางให้ตรงช่อง',
    help: ['แตะ ⚙︎ → สไตล์และ Regex → Regex', 'กด เพิ่มกฎ — 1 กล่องด้านล่าง = 1 กฎ', 'กรอก Name → Apply to → Matches in → Expression → Replacement', 'เรียงให้กฎ “ล้างแท็กค้าง” อยู่ท้ายสุดเสมอ'],
  },
  prompt: {
    title: 'ตั้งค่าบอกให้ใช้แท็ก', path: ['แก้ไขโมเมนต์', 'การตั้งค่าโมเมนต์'],
    desc: 'วางต่อท้ายข้อความเดิมในช่องการตั้งค่าโมเมนต์ เพื่อบอกบอทว่าต้องพิมพ์แท็กแบบไหน เมื่อไหร่',
    help: ['เปิดโมเมนต์ → แก้ไขโมเมนต์', 'เลื่อนไปที่ การตั้งค่าโมเมนต์', 'วางต่อท้ายของเดิม แล้วบันทึก', 'ลองส่งข้อความใหม่ 1 ครั้ง'],
  },
};

export const UPDATES = [
  { date: '2026-12-01', text: 'เปิดให้ครีเอเตอร์ล็อกอินด้วย Google และลงโค้ดเองได้แล้ว' },
  { date: '2026-12-01', text: 'เพิ่มแท็ก / Regex ได้ไม่จำกัดต่อโค้ด' },
  { date: '2026-11-30', text: 'ชุด Ponyo ทะเลฟ้า' },
];

export const CONTACT = {
  facebook: { label: 'Immajuju JU', url: 'https://www.facebook.com/profile.php?id=61595230921945' },
  discord: 'junjiisn',
  discordServer: { label: 'เข้าร่วมเซิร์ฟเวอร์ Discord', url: 'https://discord.gg/nJhprJAG' },
  rubiiHome: {
    title: 'แท็กบ้าน #immajuju',
    subtitle: `นางฟ้า(?)รับเสกผู้ชายมีปัญหา
รีเควสได้คับ ถ้าเข้ามือ เดี๋ยวทำให้
FB : Immajuju JU

✦ 𝑹𝒖𝒃𝒊𝒊 𝑨𝑰 𓂃 𝑲𝒉𝒖𝒊 𝑨𝑰
Soft wings. Sharp teeth. ♱
your local bratty fairy 🕷️`,
    url: 'https://s.rubii.ai/uzrM9wUj',
    avatar: '',
    characters: [],
  },
  terms: {
    title: '♡ TERMS OF USE — กติกาการใช้งานโค้ด',
    eyebrow: 'FREE CODE BY IMMAJUJU',
    intro: 'โค้ดทั้งหมดที่จูนำมาแจก จูตั้งใจทำขึ้นเพื่อแบ่งปันให้เพื่อน ๆ ครีเอเตอร์ได้นำไปใช้งาน ลดความยุ่งยากในการสร้างบอท และสนุกกับการตกแต่งผลงานของตัวเองมากขึ้น ก่อนนำไปใช้งาน ขอความร่วมมืออ่านกติกาเล็ก ๆ น้อย ๆ ด้วยนะคะ ♡',
    allowed: [
      'นำโค้ดไปใช้ตกแต่งบอทหรือตัวละครของตัวเองได้ฟรี',
      'ใช้ได้ทั้งบอทสาธารณะและบอทส่วนตัว',
      'ปรับแต่งสี ฟอนต์ รูปภาพ ข้อความ และองค์ประกอบต่าง ๆ ให้เข้ากับตัวละครของตัวเองได้',
      'ดัดแปลงหรือพัฒนาต่อยอดเพื่อใช้งานกับผลงานของตัวเองได้',
      'นำโค้ดไปศึกษาเป็นแนวทางในการเรียนรู้ HTML, CSS, Tag & Regex ได้',
      'แชร์ลิงก์เว็บไซต์ต้นทางให้เพื่อน ๆ เข้ามาเลือกใช้โค้ดได้ตามสะดวก',
    ],
    forbidden: [
      'ห้ามนำโค้ดไปใช้เป็นส่วนหนึ่งของงานรับจ้างเขียนโค้ดหรือรับจ้างตกแต่งบอทโดยไม่ได้รับอนุญาต',
      'ห้ามคัดลอกโค้ดไปแจกซ้ำผ่านเว็บไซต์ Discord กลุ่ม หรือช่องทางอื่น ๆ กรุณาแชร์ลิงก์ต้นทางแทน',
      'ห้ามลบเครดิต ลายน้ำ หรือข้อความแสดงความเป็นเจ้าของที่จูระบุไว้',
      'ห้ามแอบอ้างว่าเป็นผู้เขียนหรือผู้ออกแบบโค้ดด้วยตัวเอง แม้จะผ่านการดัดแปลงแล้วก็ตาม',
      'ห้ามนำโค้ดไปให้ AI ดัดแปลงเพื่อหลีกเลี่ยงการให้เครดิต แล้วนำกลับมาแจกหรือจำหน่ายในนามของตัวเอง',
    ],
    creditIntro: 'ขอความกรุณาให้เครดิตเจ้าของโค้ดในบริเวณที่สามารถมองเห็นได้ เช่น คอมเม้นท์ของบอท สามารถใช้ข้อความสั้น ๆ ได้ตามนี้',
    creditBasic: 'Code by @immajuju',
    creditModified: 'Original code by @immajuju · Modified by [ชื่อของคุณ]',
    creditOutro: 'ไม่จำเป็นต้องให้เครดิตจูทุกข้อความที่บอทตอบกลับ เพียงมีเครดิตในหน้าผลงานอย่างชัดเจนก็เพียงพอแล้วค่ะ',
    notes: [
      'โค้ดแต่ละชุดอาจมีวิธีการตั้งค่าและข้อจำกัดแตกต่างกัน กรุณาอ่านคู่มือของแต่ละชุดให้ครบถ้วน',
      'การแสดงผลอาจแตกต่างกันตามอุปกรณ์ ระบบปฏิบัติการ โมเดล AI และการอัปเดตของแพลตฟอร์ม',
      'หากนำโค้ดไปดัดแปลงเอง จูอาจไม่สามารถช่วยแก้ไขปัญหาได้ทุกกรณี',
      'สามารถแจ้งบัคหรือเสนอความคิดเห็นได้ แต่ขอสงวนสิทธิ์ในการแก้ไขตามเวลาที่สะดวก',
      'โค้ดแจกฟรีไม่รวมบริการปรับแต่งเฉพาะบุคคลหรือบริการติดตั้งให้เป็นรายกรณี',
    ],
    rights: [
      'การแจกโค้ดฟรีเป็นการอนุญาตให้นำไปใช้งานภายใต้กติกาที่กำหนด ไม่ใช่การโอนสิทธิ์ความเป็นเจ้าของผลงาน',
      'หากต้องการนำไปใช้นอกเหนือจากขอบเขตที่ระบุไว้ กรุณาติดต่อขออนุญาตจากจูก่อนนะคะ',
    ],
    letterTitle: 'A LITTLE NOTE FROM JU ♡',
    letterBody: [
      'เบื้องหลังโค้ดแต่ละชุดมีทั้งเวลาที่ใช้คิด ออกแบบ ทดลองเขียน รื้อใหม่ แก้บัค และทดสอบการแสดงผลซ้ำ ๆ จนกว่าจะออกมาเป็นงานที่จูรู้สึกว่าอยากนำมาแบ่งปันให้ทุกคนได้ใช้',
      'จูไม่ได้คาดหวังค่าตอบแทนจากโค้ดที่ตั้งใจแจกฟรี สิ่งเดียวที่อยากขอคือการให้เกียรติเจ้าของผลงานและเคารพกติกาเล็ก ๆ น้อย ๆ เหล่านี้',
      'อยากให้พื้นที่นี้เป็นเหมือนกล่องเครื่องมือของเพื่อน ๆ ครีเอเตอร์ เป็นพื้นที่ที่ทุกคนสามารถเข้ามาหยิบไอเดีย เรียนรู้ ทดลอง และสร้างสรรค์ผลงานในแบบของตัวเองได้อย่างสนุกสนาน',
      'ถ้าชอบโค้ดของจู การให้เครดิต การแชร์ลิงก์ต้นทาง หรือแม้แต่การแวะมาบอกว่าเอาไปใช้แล้วชอบ ก็เป็นกำลังใจที่ดีมาก ๆ แล้วค่ะ',
      'ขอบคุณที่ให้คุณค่ากับผลงานและเวลาของจูนะคะ',
    ],
    signOff: 'With love,\nIMMAJUJU ♡',
    footerEn: 'Free to use, not free to claim.',
    footerTh: 'แจกให้ใช้ฟรี ไม่ได้แจกสิทธิ์ความเป็นเจ้าของ',
  },
};

/* ---------- เทมเพลตเริ่มต้นในหน้าลงโค้ด ---------- */
const UD_CSS = `@keyframes udFlow{0%{background-position:0px 0px}100%{background-position:320px 0px}}
@keyframes udBl{0%,100%{opacity:1}50%{opacity:.28}}
@keyframes udWave1{0%,100%{transform:scaleY(0.55)}50%{transform:scaleY(1.15)}}
@keyframes udWave2{0%,100%{transform:scaleY(1.1)}50%{transform:scaleY(0.5)}}
@keyframes udBn{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
.ud,.ud *{box-sizing:border-box}
.ud-bl{display:inline-block;animation:udBl 1.6s ease-in-out infinite}
.ud-bn{display:inline-block;animation:udBn 2s ease-in-out infinite}
.ud-w1{display:inline-block;animation:udWave1 1.1s ease-in-out infinite;color:#0ea5e9!important}
.ud-w2{display:inline-block;animation:udWave2 0.95s ease-in-out infinite;color:#f43f5e!important}
.ud-w3{display:inline-block;animation:udWave1 0.85s ease-in-out infinite;color:#0284c7!important}
.ud{background:transparent!important;font-family:-apple-system,'Segoe UI','Noto Sans Thai',sans-serif;width:100%!important;max-width:420px;margin:10px auto;color:#1e3a5f!important}
.ud-card{width:100%!important;padding:0!important;border-radius:20px 20px 6px 20px;overflow:hidden;background:#bae6fd url(https://i.giphy.com/media/ihTJrdqwg3RFM9DN75/giphy.gif) center/cover no-repeat!important;border:1px solid rgba(255,255,255,0.95);box-shadow:inset 0 1px 0 rgba(255,255,255,0.98),0 10px 26px rgba(14,116,144,0.26)}
.ud-in{width:100%!important;padding:12px 14px 10px;border-radius:20px 20px 6px 20px;background:rgba(224,244,255,0.34)!important}
.ud-top{width:100%!important;display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;justify-content:space-between!important;align-items:center!important;gap:8px;margin-bottom:9px}
.ud-user{display:inline-block;padding:3px 10px;border-radius:999px;background:linear-gradient(135deg,rgba(255,255,255,0.92),rgba(254,249,195,0.9),rgba(254,205,211,0.9));border:1px solid rgba(255,255,255,0.98);box-shadow:0 2px 8px rgba(14,116,144,0.16);font-size:11px;font-weight:800;letter-spacing:0.6px;color:#0c4a6e!important;-webkit-text-fill-color:#0c4a6e!important;white-space:nowrap}
.ud-star{color:#f43f5e!important;-webkit-text-fill-color:#f43f5e!important}
.ud-live{display:inline-block;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,0.84)!important;border:1px solid rgba(255,255,255,0.96);font-size:10px;font-weight:700;letter-spacing:1.2px;color:#0369a1!important;-webkit-text-fill-color:#0369a1!important;white-space:nowrap;flex-shrink:0}
.ud-dot{color:#f43f5e!important;-webkit-text-fill-color:#f43f5e!important}
.ud-body{width:100%!important;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,0.84)!important;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.98);box-shadow:inset 3px 0 0 #fb7185,0 4px 14px rgba(14,116,144,0.16);line-height:1.65;word-break:normal!important}
.ud-q{font-size:14px;color:#fb7185!important;-webkit-text-fill-color:#fb7185!important;margin:0 2px}
.ud-text{display:inline;font-size:14px;font-weight:700;background-image:linear-gradient(90deg,#0284c7,#e11d48,#0d9488,#0284c7);background-size:320px 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-fill-color:transparent!important;animation:udFlow 3.8s linear infinite}
.ud-foot{width:100%!important;display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;justify-content:space-between!important;align-items:center!important;gap:8px;margin-top:8px}
.ud-eq{display:flex!important;flex-direction:row!important;align-items:center!important;gap:2px;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,0.84)!important;border:1px solid rgba(255,255,255,0.96);font-size:10px;line-height:1}
.ud-sent{display:inline-block;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,0.84)!important;border:1px solid rgba(255,255,255,0.96);font-size:10px;font-weight:700;letter-spacing:1px;color:#0369a1!important;-webkit-text-fill-color:#0369a1!important;white-space:nowrap}
.ud-tick{color:#f43f5e!important;-webkit-text-fill-color:#f43f5e!important}`;

const UD_HTML = `<div class="ud"><div class="ud-card"><div class="ud-in"><div class="ud-top"><span class="ud-user"><span class="ud-bn ud-star">🐠</span> {{user}}</span><span class="ud-live">BUBBLE <span class="ud-bl ud-dot">●</span></span></div><div class="ud-body"><span class="ud-q">❝</span><span class="ud-text">{{content}}</span><span class="ud-q">❞</span></div><div class="ud-foot"><span class="ud-eq"><span class="ud-w1">▎</span><span class="ud-w2">▌</span><span class="ud-w3">▊</span><span class="ud-w2">▌</span><span class="ud-w1">▎</span></span><span class="ud-sent"><span class="ud-bn">🫧</span> SENT <span class="ud-tick">✓✓</span></span></div></div></div></div>`;

const SAY_CSS = `@keyframes hsFlow{0%{background-position:0px 0px}100%{background-position:320px 0px}}
.hs-say{display:inline;font-weight:600;background-image:linear-gradient(90deg,#ffffff,#7dd3fc,#fda4af,#fef08a,#ffffff);background-size:320px 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-fill-color:transparent!important;animation:hsFlow 3.6s linear infinite}`;

export const STARTERS = [
  { label: 'บับเบิลผู้เล่น Ponyo (แท็กตกแต่ง)', data: {
      title: 'Ponyo · บับเบิลข้อความผู้เล่น', category: 'tag', description: 'ครอบข้อความผู้เล่นเป็นบับเบิลทะเล มีชื่อ {{user}} และสถานะ SENT',
      global_css: UD_CSS, tags: [{ name: 'ud', apply_to: 'User messages', template: UD_HTML }], regex_rules: [],
      prompt: '', sample_input: '<ud>วันนี้ทะเลสวยมากเลยนะ</ud>', texts: 'BUBBLE, SENT' } },
  { label: 'บทพูดไล่สี (Regex + คำสั่งหลังบ้าน)', data: {
      title: 'Ponyo · บทพูดไล่สี', category: 'regex', description: 'บทพูดตัวละครไล่สีขาว-ฟ้า-ชมพู-เหลือง',
      global_css: SAY_CSS, tags: [],
      regex_rules: [
        { name: 'บทพูดไล่สี', apply_to: 'Character messages', matches_in: MATCHES_IN[0], expression: '/<say>([\\s\\S]*?)<.say>/g', replacement: '<span class="hs-say">“$1”</span>' },
        { name: 'ล้างแท็กค้าง (กันหลุด)', apply_to: 'All messages', matches_in: MATCHES_IN[0], expression: '/<.?say>/gi', replacement: '' },
      ],
      prompt: '- ครอบบทพูดของ {{char}} ทุกครั้งด้วย <say>ข้อความ</say> เปิด-ปิดให้ครบ ห้ามซ้อนแท็ก ห้ามครอบด้วย ```',
      sample_input: '{{char}} หันมายิ้ม <say>มาเล่นน้ำกันเถอะ!</say>', texts: '' } },
  { label: 'ชุดกันหลุด (Regex)', data: {
      title: 'ชุด Regex กันโค้ดหลุด', category: 'regex', description: 'ลบ ``` ที่ AI ชอบครอบ HTML',
      global_css: '', tags: [],
      regex_rules: [{ name: 'ลบ ``` ที่ครอบโค้ด', apply_to: 'Character messages', matches_in: MATCHES_IN[0], expression: '/```(?:html|HTML)?/g', replacement: '' }],
      prompt: '', sample_input: '', texts: '' } },
  { label: 'ชุดครบเซ็ต (ว่าง)', data: {
      title: '', category: 'status', description: '', global_css: '',
      tags: [{ name: '', apply_to: APPLY_TO[0], template: '' }],
      regex_rules: [{ name: '', apply_to: APPLY_TO[0], matches_in: MATCHES_IN[0], expression: '', replacement: '' }],
      prompt: 'Begin EVERY reply with this status, before any narration.\nRules:\n- ', sample_input: '', texts: '' } },
];
