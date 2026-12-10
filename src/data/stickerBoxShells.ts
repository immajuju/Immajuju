export type VerifiedBoxShellId = 'card' | 'diary' | 'ios-glass' | 'ticket' | 'matrix';

export interface VerifiedBoxShellMeta {
  id: VerifiedBoxShellId;
  code: string;
  icon: string;
  name: string;
  vibe: string;
  verifiedLabel: string;
  hasCollapsible: boolean;
  defaultTitle: string;
  defaultCorner: string;
  defaultAccent: string;
  defaultSecondary: string;
  defaultFontPairId: string;
  defaultSurfaceId: 'dark-glass' | 'pastel-cream' | 'cyber-neon' | 'vintage-paper';
  previewBg: string;
}

/**
 * คลังทรงกล่องที่จูเทสแสดงผลจริงบนแอป Rubii AI แล้วทุกแบบ (Verified Box Shells)
 * เพิ่มทรงใหม่ในอนาคตได้ง่ายๆ แค่เพิ่มรายการที่นี่และเพิ่มตัวสร้างใน buildVerifiedShellParts
 */
export const VERIFIED_BOX_SHELLS: VerifiedBoxShellMeta[] = [
  {
    id: 'diary',
    code: 'dn',
    icon: '💌',
    name: 'ไดอารี่ / กระดาษโน้ต',
    vibe: 'แถบเทปพาสเทล · พื้นครีมอบอุ่น · เส้นสมุดโน้ต',
    verifiedLabel: '✅ เทส Rubii แล้ว (DN1)',
    hasCollapsible: false,
    defaultTitle: '🎀 DIARY NOTE · บันทึกความรู้สึก',
    defaultCorner: '✿',
    defaultAccent: '#e67aa5',
    defaultSecondary: '#c084fc',
    defaultFontPairId: 'sweet-coquette',
    defaultSurfaceId: 'vintage-paper',
    previewBg: '#faf5ff',
  },
  {
    id: 'ios-glass',
    code: 'ig',
    icon: '🫧',
    name: 'กระจกใส iOS Glass พับได้',
    vibe: 'บาร์จุด 3 สี · แตะพับ/กางความคิดในใจและเกจ',
    verifiedLabel: '✅ เทส Rubii แล้ว (IG2)',
    hasCollapsible: true,
    defaultTitle: 'iOS GLASS · STATUS',
    defaultCorner: '🫧',
    defaultAccent: '#60a5fa',
    defaultSecondary: '#c084fc',
    defaultFontPairId: 'clean-modern',
    defaultSurfaceId: 'dark-glass',
    previewBg: '#0d101d',
  },
  {
    id: 'ticket',
    code: 'tk',
    icon: '🎟️',
    name: 'ตั๋ว / ป้าย Ticket',
    vibe: 'หัวตั๋วแชมเปญ · เส้นปรุแยกหางตั๋ว',
    verifiedLabel: '✅ เทส Rubii แล้ว (TK3)',
    hasCollapsible: false,
    defaultTitle: '🎟️ ADMIT ONE // SCENE PASS',
    defaultCorner: 'NO. 0214',
    defaultAccent: '#e6c280',
    defaultSecondary: '#f472b6',
    defaultFontPairId: 'y2k-pixel',
    defaultSurfaceId: 'cyber-neon',
    previewBg: '#0d0b14',
  },
  {
    id: 'matrix',
    code: 'ym',
    icon: '👾',
    name: 'ตารางเมทริกซ์ Y2K',
    vibe: 'เส้นตารางโครเมียมคมๆ · สไตล์เกม 2000s',
    verifiedLabel: '✅ เทส Rubii แล้ว (Y2K9)',
    hasCollapsible: false,
    defaultTitle: 'Y2K MATRIX // SYSTEM LOG',
    defaultCorner: '🌐',
    defaultAccent: '#ff007f',
    defaultSecondary: '#38bdf8',
    defaultFontPairId: 'y2k-pixel',
    defaultSurfaceId: 'cyber-neon',
    previewBg: '#090d1a',
  },
  {
    id: 'card',
    code: 'sc',
    icon: '🎀',
    name: 'การ์ดสติ๊กเกอร์มาตรฐาน',
    vibe: 'ปรับสีพื้นหลัง · เส้นกรอบ · ความโค้งได้อิสระ',
    verifiedLabel: '✅ เทส Rubii แล้ว (v48)',
    hasCollapsible: false,
    defaultTitle: 'STATUS · บันทึกหัวใจ',
    defaultCorner: '🎀',
    defaultAccent: '#f472b6',
    defaultSecondary: '#a78bfa',
    defaultFontPairId: 'sweet-coquette',
    defaultSurfaceId: 'dark-glass',
    previewBg: '#120d1d',
  },
];

export function getVerifiedBoxShell(id: VerifiedBoxShellId): VerifiedBoxShellMeta {
  return VERIFIED_BOX_SHELLS.find((s) => s.id === id) || VERIFIED_BOX_SHELLS[0];
}
