// src/data/bgPatternThemes.ts
// 50 Rubii-safe CSS Background Pattern Themes (pure linear/radial/repeating-linear gradients + px background-size)
// Zero var(--...), zero calc(), zero SVG data URIs — 100% compatible with Rubii AI!

export type BgPatternCategory =
  | 'coquette'
  | 'paper'
  | 'gothic'
  | 'cyber'
  | 'aurora'
  | 'geometric';

export interface BgPatternTheme {
  id: string;
  name: string;
  category: BgPatternCategory;
  tone: 'light' | 'dark';
  /** Pure Rubii-safe background value (no trailing semicolon) */
  background: string;
  /** Optional explicit background-size in px (no trailing semicolon) */
  backgroundSize?: string;
}

export const BG_PATTERN_CATEGORIES: Array<{
  id: 'all' | BgPatternCategory;
  icon: string;
  label: string;
}> = [
  { id: 'all', icon: '✨', label: 'ทั้งหมด' },
  { id: 'coquette', icon: '🎀', label: 'Coquette' },
  { id: 'paper', icon: '📓', label: 'กระดาษ/โน้ต' },
  { id: 'gothic', icon: '🌙', label: 'ดาร์ก/โกธิก' },
  { id: 'cyber', icon: '⚡', label: 'ไซเบอร์/Y2K' },
  { id: 'aurora', icon: '☁️', label: 'ฟุ้ง/แสงดาว' },
  { id: 'geometric', icon: '🏁', label: 'สก๊อต/ลาย' },
];

export const BG_PATTERN_THEMES: BgPatternTheme[] = [
  // ================= 🎀 COQUETTE & PASTEL (9) =================
  {
    id: 'coq-gingham-pink',
    name: 'Gingham ชมพูหวาน',
    category: 'coquette',
    tone: 'light',
    background: 'linear-gradient(90deg,rgba(244,114,182,0.16) 50%,transparent 50%),linear-gradient(rgba(244,114,182,0.16) 50%,transparent 50%),#fff5f9',
    backgroundSize: '22px 22px',
  },
  {
    id: 'coq-gingham-lav',
    name: 'Gingham ลาเวนเดอร์',
    category: 'coquette',
    tone: 'light',
    background: 'linear-gradient(90deg,rgba(192,132,252,0.18) 50%,transparent 50%),linear-gradient(rgba(192,132,252,0.18) 50%,transparent 50%),#f9f5ff',
    backgroundSize: '22px 22px',
  },
  {
    id: 'coq-gingham-sky',
    name: 'Gingham ฟ้าเบบี้',
    category: 'coquette',
    tone: 'light',
    background: 'linear-gradient(90deg,rgba(96,165,250,0.16) 50%,transparent 50%),linear-gradient(rgba(96,165,250,0.16) 50%,transparent 50%),#f2f9ff',
    backgroundSize: '22px 22px',
  },
  {
    id: 'coq-polka-rose',
    name: 'โพลก้าดอทกุหลาบ',
    category: 'coquette',
    tone: 'light',
    background: 'radial-gradient(rgba(236,72,153,0.22) 2.5px,transparent 2.5px),#fff4f8',
    backgroundSize: '18px 18px',
  },
  {
    id: 'coq-candy-stripe',
    name: 'ทางลูกกวาดพาสเทล',
    category: 'coquette',
    tone: 'light',
    background: 'repeating-linear-gradient(135deg,#fff3f8 0px,#fff3f8 12px,#fde4f0 12px,#fde4f0 24px)',
  },
  {
    id: 'coq-strawberry-milk',
    name: 'นมสตรอว์เบอร์รี',
    category: 'coquette',
    tone: 'light',
    background: 'repeating-linear-gradient(90deg,rgba(251,113,133,0.12) 0px,rgba(251,113,133,0.12) 8px,transparent 8px,transparent 18px),linear-gradient(180deg,#fff7fa 0%,#ffeaf2 100%)',
  },
  {
    id: 'coq-peach-lace',
    name: 'พีชครีมจุดลูกไม้',
    category: 'coquette',
    tone: 'light',
    background: 'radial-gradient(rgba(251,146,60,0.22) 2px,transparent 2px),radial-gradient(rgba(244,114,182,0.16) 2px,transparent 2px),#fff7f0',
    backgroundSize: '20px 20px',
  },
  {
    id: 'coq-mint-macaron',
    name: 'มินต์มาการอง',
    category: 'coquette',
    tone: 'light',
    background: 'linear-gradient(90deg,rgba(52,211,153,0.14) 1px,transparent 1px),linear-gradient(rgba(52,211,153,0.14) 1px,transparent 1px),#f2fdf8',
    backgroundSize: '16px 16px',
  },
  {
    id: 'coq-butter-check',
    name: 'ครีมเนยตารางนุ่ม',
    category: 'coquette',
    tone: 'light',
    background: 'linear-gradient(90deg,rgba(250,204,21,0.16) 50%,transparent 50%),linear-gradient(rgba(250,204,21,0.16) 50%,transparent 50%),#fffdf2',
    backgroundSize: '24px 24px',
  },

  // ================= 📓 กระดาษ & ไดอารี่ (9) =================
  {
    id: 'pap-notebook-cream',
    name: 'สมุดโน้ตเส้นครีม',
    category: 'paper',
    tone: 'light',
    background: 'repeating-linear-gradient(180deg,transparent 0px,transparent 23px,rgba(180,145,110,0.26) 23px,rgba(180,145,110,0.26) 24px),#fdf8ee',
  },
  {
    id: 'pap-notebook-pink',
    name: 'ไดอารี่เส้นชมพู',
    category: 'paper',
    tone: 'light',
    background: 'repeating-linear-gradient(180deg,transparent 0px,transparent 23px,rgba(236,72,153,0.2) 23px,rgba(236,72,153,0.2) 24px),#fff8fb',
  },
  {
    id: 'pap-graph-sage',
    name: 'กราฟเขียวมัทฉะ',
    category: 'paper',
    tone: 'light',
    background: 'linear-gradient(90deg,rgba(101,163,115,0.18) 1px,transparent 1px),linear-gradient(rgba(101,163,115,0.18) 1px,transparent 1px),#f6faf4',
    backgroundSize: '18px 18px',
  },
  {
    id: 'pap-graph-blue',
    name: 'กราฟฟ้าญี่ปุ่น',
    category: 'paper',
    tone: 'light',
    background: 'linear-gradient(90deg,rgba(59,130,246,0.16) 1px,transparent 1px),linear-gradient(rgba(59,130,246,0.16) 1px,transparent 1px),#f7fbff',
    backgroundSize: '18px 18px',
  },
  {
    id: 'pap-dot-grid-ivory',
    name: 'สมุดจุดไข่ปลา',
    category: 'paper',
    tone: 'light',
    background: 'radial-gradient(rgba(120,98,78,0.34) 1.2px,transparent 1.2px),#fcfaf5',
    backgroundSize: '16px 16px',
  },
  {
    id: 'pap-vintage-parchment',
    name: 'กระดาษโบราณอุ่น',
    category: 'paper',
    tone: 'light',
    background: 'radial-gradient(circle at 50% 45%,#fdf6e7 0%,#f3e3c6 75%,#e5cca3 100%)',
  },
  {
    id: 'pap-kraft-paper',
    name: 'กระดาษคราฟท์',
    category: 'paper',
    tone: 'light',
    background: 'repeating-linear-gradient(45deg,rgba(120,82,48,0.06) 0px,rgba(120,82,48,0.06) 2px,transparent 2px,transparent 7px),linear-gradient(180deg,#ead4b3 0%,#dfc298 100%)',
  },
  {
    id: 'pap-receipt-stripe',
    name: 'กระดาษบิลลายบาง',
    category: 'paper',
    tone: 'light',
    background: 'repeating-linear-gradient(180deg,#ffffff 0px,#ffffff 14px,#f4f4f8 14px,#f4f4f8 28px)',
  },
  {
    id: 'pap-music-sheet',
    name: 'กระดาษโน้ตเพลง',
    category: 'paper',
    tone: 'light',
    background: 'repeating-linear-gradient(180deg,rgba(100,74,56,0.22) 0px,rgba(100,74,56,0.22) 1px,transparent 1px,transparent 6px,transparent 6px,transparent 12px),#fbf7ee',
  },

  // ================= 🌙 ดาร์ก & โกธิก (9) =================
  {
    id: 'goth-velvet-wine',
    name: 'กำมะหยี่ไวน์แดง',
    category: 'gothic',
    tone: 'dark',
    background: 'repeating-linear-gradient(90deg,rgba(159,18,57,0.22) 0px,rgba(159,18,57,0.22) 14px,rgba(24,10,18,0.92) 14px,rgba(24,10,18,0.92) 28px),#301422',
  },
  {
    id: 'goth-obsidian-grid',
    name: 'ตารางดำออบซิเดียน',
    category: 'gothic',
    tone: 'dark',
    background: 'linear-gradient(90deg,rgba(226,232,240,0.09) 1px,transparent 1px),linear-gradient(rgba(226,232,240,0.09) 1px,transparent 1px),#0b0d14',
    backgroundSize: '20px 20px',
  },
  {
    id: 'goth-moonlit-lace',
    name: 'รัตติกาลแสงจันทร์',
    category: 'gothic',
    tone: 'dark',
    background: 'radial-gradient(rgba(224,231,255,0.22) 1.5px,transparent 1.5px),linear-gradient(160deg,#121024 0%,#1f1638 100%)',
    backgroundSize: '20px 20px',
  },
  {
    id: 'goth-crimson-plaid',
    name: 'สก๊อตแดงเลือดหมู',
    category: 'gothic',
    tone: 'dark',
    background: 'repeating-linear-gradient(90deg,rgba(185,28,28,0.22) 0px,rgba(185,28,28,0.22) 12px,transparent 12px,transparent 28px),repeating-linear-gradient(180deg,rgba(185,28,28,0.22) 0px,rgba(185,28,28,0.22) 12px,transparent 12px,transparent 28px),#140a0e',
  },
  {
    id: 'goth-violet-manor',
    name: 'คฤหาสน์ม่วงเข้ม',
    category: 'gothic',
    tone: 'dark',
    background: 'repeating-linear-gradient(90deg,rgba(139,92,246,0.14) 0px,rgba(139,92,246,0.14) 16px,transparent 16px,transparent 32px),linear-gradient(180deg,#150f24 0%,#0c0816 100%)',
  },
  {
    id: 'goth-midnight-diamond',
    name: 'ลายเพชรรัตติกาล',
    category: 'gothic',
    tone: 'dark',
    background: 'repeating-linear-gradient(45deg,rgba(255,255,255,0.06) 0px,rgba(255,255,255,0.06) 1px,transparent 1px,transparent 16px),repeating-linear-gradient(-45deg,rgba(255,255,255,0.06) 0px,rgba(255,255,255,0.06) 1px,transparent 1px,transparent 16px),#10101a',
  },
  {
    id: 'goth-shadow-marble',
    name: 'หมอกดาร์กโกธิก',
    category: 'gothic',
    tone: 'dark',
    background: 'radial-gradient(circle at 20% 20%,rgba(148,163,184,0.22) 0%,transparent 52%),radial-gradient(circle at 80% 80%,rgba(168,85,247,0.2) 0%,transparent 55%),#0e0f17',
  },
  {
    id: 'goth-rose-noir',
    name: 'กุหลาบดำไล่แดง',
    category: 'gothic',
    tone: 'dark',
    background: 'radial-gradient(circle at 85% 15%,rgba(225,29,72,0.32) 0%,transparent 55%),linear-gradient(155deg,#190b14 0%,#0b0910 100%)',
  },
  {
    id: 'goth-cathedral-gold',
    name: 'โบสถ์โกธิกเส้นทอง',
    category: 'gothic',
    tone: 'dark',
    background: 'linear-gradient(90deg,rgba(245,158,11,0.14) 1px,transparent 1px),linear-gradient(rgba(245,158,11,0.14) 1px,transparent 1px),#121016',
    backgroundSize: '26px 26px',
  },

  // ================= ⚡ ไซเบอร์ & Y2K (8) =================
  {
    id: 'cyb-matrix-grid',
    name: 'กริดไซเบอร์นีออน',
    category: 'cyber',
    tone: 'dark',
    background: 'linear-gradient(90deg,rgba(34,211,238,0.22) 1px,transparent 1px),linear-gradient(rgba(34,211,238,0.22) 1px,transparent 1px),#07101f',
    backgroundSize: '20px 20px',
  },
  {
    id: 'cyb-vapor-grid',
    name: 'กริด Vaporwave',
    category: 'cyber',
    tone: 'dark',
    background: 'linear-gradient(90deg,rgba(244,114,182,0.24) 1px,transparent 1px),linear-gradient(rgba(168,85,247,0.24) 1px,transparent 1px),linear-gradient(160deg,#1a0b2e 0%,#0d122b 100%)',
    backgroundSize: '22px 22px',
  },
  {
    id: 'cyb-crt-scanline',
    name: 'จอ CRT เส้นสแกน',
    category: 'cyber',
    tone: 'dark',
    background: 'repeating-linear-gradient(180deg,rgba(255,255,255,0.06) 0px,rgba(255,255,255,0.06) 1px,transparent 1px,transparent 4px),#0b111c',
  },
  {
    id: 'cyb-y2k-checker',
    name: 'หมากรุก Y2K ชมพูดำ',
    category: 'cyber',
    tone: 'dark',
    background: 'linear-gradient(90deg,rgba(236,72,153,0.24) 50%,transparent 50%),linear-gradient(rgba(236,72,153,0.24) 50%,transparent 50%),#120a18',
    backgroundSize: '24px 24px',
  },
  {
    id: 'cyb-holo-chrome',
    name: 'โฮโลแกรมโครเมียม',
    category: 'cyber',
    tone: 'light',
    background: 'linear-gradient(135deg,#e0f2fe 0%,#f5d0fe 32%,#fef9c3 64%,#cffafe 100%)',
  },
  {
    id: 'cyb-acid-lime',
    name: 'ตารางแฮกเกอร์เขียว',
    category: 'cyber',
    tone: 'dark',
    background: 'linear-gradient(90deg,rgba(74,222,128,0.2) 1px,transparent 1px),linear-gradient(rgba(74,222,128,0.2) 1px,transparent 1px),#06130c',
    backgroundSize: '18px 18px',
  },
  {
    id: 'cyb-pixel-dots',
    name: 'ดอทพิกเซลอาร์เคด',
    category: 'cyber',
    tone: 'dark',
    background: 'radial-gradient(rgba(129,140,248,0.34) 2px,transparent 2px),#0d1026',
    backgroundSize: '14px 14px',
  },
  {
    id: 'cyb-synth-sunset',
    name: 'Synthwave เส้นไฟ',
    category: 'cyber',
    tone: 'dark',
    background: 'repeating-linear-gradient(180deg,transparent 0px,transparent 10px,rgba(236,72,153,0.16) 10px,rgba(236,72,153,0.16) 12px),linear-gradient(180deg,#240b36 0%,#140c24 100%)',
  },

  // ================= ☁️ ไล่สีฟุ้ง & แสงดาว (8) =================
  {
    id: 'aur-dreamy-cotton',
    name: 'สายไหมชมพูฟ้าม่วง',
    category: 'aurora',
    tone: 'light',
    background: 'radial-gradient(circle at 15% 20%,rgba(244,114,182,0.32) 0%,transparent 52%),radial-gradient(circle at 85% 25%,rgba(147,197,253,0.35) 0%,transparent 50%),radial-gradient(circle at 50% 90%,rgba(216,180,254,0.35) 0%,transparent 55%),#fff8fc',
  },
  {
    id: 'aur-aurora-night',
    name: 'แสงเหนือออโรร่า',
    category: 'aurora',
    tone: 'dark',
    background: 'radial-gradient(circle at 20% 25%,rgba(52,211,153,0.28) 0%,transparent 50%),radial-gradient(circle at 80% 35%,rgba(139,92,246,0.32) 0%,transparent 52%),#09101d',
  },
  {
    id: 'aur-starry-nebula',
    name: 'เนบิวลาหมู่ดาว',
    category: 'aurora',
    tone: 'dark',
    background: 'radial-gradient(rgba(255,255,255,0.45) 1px,transparent 1px),radial-gradient(circle at 75% 20%,rgba(192,132,252,0.32) 0%,transparent 55%),#0c0d1f',
    backgroundSize: '26px 26px',
  },
  {
    id: 'aur-sunset-peach',
    name: 'พระอาทิตย์ตกพีชทอง',
    category: 'aurora',
    tone: 'light',
    background: 'linear-gradient(145deg,#fff1e6 0%,#ffd6e0 52%,#fde68a 100%)',
  },
  {
    id: 'aur-sakura-mist',
    name: 'หมอกซากุระโปรย',
    category: 'aurora',
    tone: 'light',
    background: 'radial-gradient(rgba(244,114,182,0.24) 2px,transparent 2px),linear-gradient(160deg,#fff5f9 0%,#fce7f3 60%,#f3e8ff 100%)',
    backgroundSize: '24px 24px',
  },
  {
    id: 'aur-ocean-pearl',
    name: 'ไข่มุกทะเลใส',
    category: 'aurora',
    tone: 'light',
    background: 'radial-gradient(circle at 20% 20%,rgba(125,211,252,0.34) 0%,transparent 55%),radial-gradient(circle at 85% 80%,rgba(167,243,208,0.34) 0%,transparent 55%),#f4fbff',
  },
  {
    id: 'aur-lavender-haze',
    name: 'หมอกลาเวนเดอร์',
    category: 'aurora',
    tone: 'light',
    background: 'radial-gradient(circle at 80% 15%,rgba(232,121,249,0.24) 0%,transparent 50%),linear-gradient(160deg,#f5f0ff 0%,#ede9fe 55%,#fdf2f8 100%)',
  },
  {
    id: 'aur-rose-gold-glow',
    name: 'โรสโกลด์เรืองแสง',
    category: 'aurora',
    tone: 'dark',
    background: 'radial-gradient(circle at 20% 20%,rgba(251,191,36,0.22) 0%,transparent 50%),radial-gradient(circle at 85% 80%,rgba(244,114,182,0.26) 0%,transparent 55%),#1a1219',
  },

  // ================= 🏁 ลายเรขาคณิต & สก๊อต (7) =================
  {
    id: 'geo-burberry-plaid',
    name: 'สก๊อตเบจคลาสสิก',
    category: 'geometric',
    tone: 'light',
    background: 'repeating-linear-gradient(90deg,rgba(120,76,42,0.12) 0px,rgba(120,76,42,0.12) 10px,transparent 10px,transparent 30px),repeating-linear-gradient(180deg,rgba(185,28,28,0.1) 0px,rgba(185,28,28,0.1) 6px,transparent 6px,transparent 30px),#f5ebd9',
  },
  {
    id: 'geo-navy-plaid',
    name: 'สก๊อตนักเรียนกรมท่า',
    category: 'geometric',
    tone: 'dark',
    background: 'repeating-linear-gradient(90deg,rgba(148,163,184,0.16) 0px,rgba(148,163,184,0.16) 8px,transparent 8px,transparent 26px),repeating-linear-gradient(180deg,rgba(56,189,248,0.14) 0px,rgba(56,189,248,0.14) 8px,transparent 8px,transparent 26px),#0f1b33',
  },
  {
    id: 'geo-argyle-pink',
    name: 'ข้าวหลามตัดพาสเทล',
    category: 'geometric',
    tone: 'light',
    background: 'repeating-linear-gradient(45deg,rgba(236,72,153,0.1) 0px,rgba(236,72,153,0.1) 14px,transparent 14px,transparent 28px),repeating-linear-gradient(-45deg,rgba(168,85,247,0.1) 0px,rgba(168,85,247,0.1) 14px,transparent 14px,transparent 28px),#fff8fc',
  },
  {
    id: 'geo-diag-weave',
    name: 'ลายสานทแยงมินิมอล',
    category: 'geometric',
    tone: 'light',
    background: 'repeating-linear-gradient(45deg,rgba(100,116,139,0.1) 0px,rgba(100,116,139,0.1) 2px,transparent 2px,transparent 10px),repeating-linear-gradient(-45deg,rgba(100,116,139,0.1) 0px,rgba(100,116,139,0.1) 2px,transparent 2px,transparent 10px),#f8fafc',
  },
  {
    id: 'geo-terrazzo-dots',
    name: 'จุดหินขัดมินิมอล',
    category: 'geometric',
    tone: 'light',
    background: 'radial-gradient(rgba(244,114,182,0.34) 2.5px,transparent 2.5px),radial-gradient(rgba(251,191,36,0.34) 2px,transparent 2px),#faf7f2',
    backgroundSize: '26px 26px',
  },
  {
    id: 'geo-blueprint',
    name: 'พิมพ์เขียวสถาปนิก',
    category: 'geometric',
    tone: 'dark',
    background: 'linear-gradient(90deg,rgba(191,219,254,0.22) 1px,transparent 1px),linear-gradient(rgba(191,219,254,0.22) 1px,transparent 1px),#123163',
    backgroundSize: '20px 20px',
  },
  {
    id: 'geo-cafe-tile',
    name: 'กระเบื้องคาเฟ่ครีม',
    category: 'geometric',
    tone: 'light',
    background: 'linear-gradient(90deg,rgba(180,130,90,0.15) 50%,transparent 50%),linear-gradient(rgba(180,130,90,0.15) 50%,transparent 50%),#faf3ea',
    backgroundSize: '26px 26px',
  },
];

export function getBgPatternById(id?: string): BgPatternTheme | undefined {
  if (!id) return undefined;
  return BG_PATTERN_THEMES.find((p) => p.id === id);
}

const palettes101=[
 ['กุหลาบ','#ffeff5','#c05281'],['บลูเบอร์รี','#edf3ff','#507aba'],['ชาเขียว','#effaf3','#3e9479'],['ชานม','#fff2df','#b17c4a'],['ไลแลค','#f4ecff','#8860bc'],['เที่ยงคืน','#181933','#9dbaf9'],['ไวน์','#34172b','#f595bb'],['ทะเลลึก','#0d303c','#85dfdf'],['โกโก้','#2e201e','#f1c6a0'],['ม่วงหมอก','#291b40','#d1a6ff']
]
palettes101.forEach(([tone,bg,ink],i)=>{
 const a=ink+'38',b=ink+'22'
 const line=(deg:number,w=1)=>`linear-gradient(${deg}deg,${a} ${w}px,transparent ${w}px)`
 const dot=(x:number,y:number,r:number)=>`radial-gradient(circle at ${x}px ${y}px,${a} ${r}px,transparent ${r+.6}px)`
 const motifs:[string,BgPatternCategory,number,string][]=[
 ['สร้อยมุก','coquette',20,dot(4,5,2)+','+dot(14,15,1)],
 ['ริบบิ้นไขว้','coquette',32,line(45,3)+','+line(135,3)],
 ['กระดาษโน้ต','paper',22,line(0)+','+dot(3,11,1)],
 ['ตารางสมุด','paper',16,line(0)+','+line(90)],
 ['หน้าต่างโบสถ์','gothic',36,`repeating-linear-gradient(60deg,${a} 0px 1px,transparent 1px 16px),repeating-linear-gradient(120deg,${a} 0px 1px,transparent 1px 16px)`],
 ['วงแหวน','gothic',26,`radial-gradient(circle,transparent 7px,${a} 7px 8px,transparent 9px)`],
 ['คลื่นสัญญาณ','cyber',12,line(0,2)+','+dot(6,7,1)],
 ['แผงไฟ','cyber',24,line(90)+','+dot(1,1,3)+','+dot(12,12,2)],
 ['หมอกฝัน','aurora',110,`radial-gradient(ellipse,${a},transparent 54px)`],
 ['ลำแสง','aurora',84,`linear-gradient(135deg,transparent,${b},transparent,${a},transparent)`],
 ['ข้าวหลามตัด','geometric',24,`linear-gradient(45deg,${b} 6px,transparent 6px),linear-gradient(225deg,${a} 6px,transparent 6px)`],
 ['แถบทะแยง','geometric',28,`repeating-linear-gradient(45deg,${a} 0px 2px,transparent 2px 5px,${b} 5px 7px,transparent 7px 20px)`]]
 motifs.forEach(([name,category,size,paint],j)=>BG_PATTERN_THEMES.push({id:'pearl-'+i+'-'+j,name:name+' · '+tone,category,tone:i<5?'light':'dark',background:paint+','+bg,backgroundSize:size+'px '+size+'px'}))
})
