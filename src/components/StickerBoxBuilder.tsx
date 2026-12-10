import React, { useMemo, useState } from 'react';
import { FONT_PAIR_PRESETS, getFontPairPreset } from '../utils/fontPairings';
import {
  buildRubiiStylePackV1,
  downloadRubiiStylePackJson,
  sanitizeJsonFilename,
} from '../utils/rubiiStylePack';
import {
  VERIFIED_BOX_SHELLS,
  getVerifiedBoxShell,
  type VerifiedBoxShellId,
} from '../data/stickerBoxShells';
import {
  INITIAL_VERIFIED_STICKERS,
  STICKER_CATEGORIES,
  type StickerPartCategory,
  type StickerPartConfig,
} from '../data/stickerPartsCatalog';
import {
  generateVerifiedShellBundle,
  type BorderKind,
  type MotionKind,
  type SurfaceThemeConfig,
} from '../utils/stickerShellGenerator';

type InstallMethod = 'manual' | 'json';

const SURFACE_THEMES: SurfaceThemeConfig[] = [
  {
    id: 'dark-glass',
    code: 'dg',
    label: '🌙 ดาร์กกลาส',
    bg: 'linear-gradient(155deg, rgba(24,16,36,0.96), rgba(38,22,56,0.95))',
    cardBg: 'rgba(255,255,255,0.06)',
    ink: '#f9f2ff',
    muted: 'rgba(235,216,255,0.75)',
  },
  {
    id: 'pastel-cream',
    code: 'pc',
    label: '☁️ พาสเทลใส',
    bg: 'linear-gradient(155deg, #fff7fb, #f4ebff)',
    cardBg: 'rgba(255,255,255,0.82)',
    ink: '#351b49',
    muted: '#73508e',
  },
  {
    id: 'cyber-neon',
    code: 'cn',
    label: '🖤 นีออนไซเบอร์',
    bg: 'linear-gradient(155deg, #090b16, #141028)',
    cardBg: 'rgba(255,255,255,0.05)',
    ink: '#eef6ff',
    muted: '#9db4d8',
  },
  {
    id: 'vintage-paper',
    code: 'vp',
    label: '📜 กระดาษครีม',
    bg: 'linear-gradient(155deg, #fdf8ee, #f5ead6)',
    cardBg: 'rgba(255,252,245,0.86)',
    ink: '#3a2a1d',
    muted: '#7a604b',
  },
];

const BORDER_OPTIONS: Array<{ id: BorderKind; code: string; label: string }> = [
  { id: 'solid', code: 's', label: 'เส้นทึบเรียบ' },
  { id: 'dotted', code: 't', label: 'เส้นไข่ปลา/จุดปรุ' },
  { id: 'double', code: 'b', label: 'กรอบคู่หรู' },
  { id: 'glow', code: 'g', label: 'เรืองแสงนีออน' },
];

const MOTION_OPTIONS: Array<{ id: MotionKind; label: string }> = [
  { id: 'none', label: '🚫 ปิดแอนิเมชัน (นิ่งสนิท)' },
  { id: 'float', label: '🫧 ลอยเบาๆ' },
  { id: 'jelly', label: '🍡 เด้งดึ๋งนุ่มๆ' },
  { id: 'pulse', label: '💓 เรืองแสงชีพจร' },
  { id: 'flicker', label: '⚡ กระพริบเบาๆ' },
];

const CORNER_DECO_OPTIONS = ['🎀', '✿', '✦', '🫧', '🦋', '🍒', '⚡', 'NO. 0214', ''];
const EMOJI_QUICK_PICKS = ['🎀', '✨', '💭', '💗', '🌙', '📍', '📅', '🕒', '🦋', '🍒', '⚡', '🗝️', '🧸', '🖤', '🫧'];

export interface StickerBoxBuilderProps {
  onBackHome: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'info' | 'warn') => void;
}

export const StickerBoxBuilder: React.FC<StickerBoxBuilderProps> = ({
  onBackHome,
  onNotify,
}) => {
  const [shellId, setShellId] = useState<VerifiedBoxShellId>('diary');
  const [installMethod, setInstallMethod] = useState<InstallMethod>('manual');
  const [boxTitle, setBoxTitle] = useState<string>('🎀 DIARY NOTE · บันทึกความรู้สึก');
  const [cornerEmoji, setCornerEmoji] = useState<string>('✿');
  const [stickers, setStickers] = useState<StickerPartConfig[]>(INITIAL_VERIFIED_STICKERS);
  const [stickerCategory, setStickerCategory] = useState<'all' | StickerPartCategory>('all');
  const [onlyShowActive, setOnlyShowActive] = useState<boolean>(false);
  const [surfaceId, setSurfaceId] = useState<SurfaceThemeConfig['id']>('vintage-paper');
  const [accentColor, setAccentColor] = useState<string>('#e67aa5');
  const [secondaryColor, setSecondaryColor] = useState<string>('#c084fc');
  const [borderKind, setBorderKind] = useState<BorderKind>('solid');
  const [borderRadius, setBorderRadius] = useState<number>(16);
  const [motionKind, setMotionKind] = useState<MotionKind>('none');
  const [motionSpeed, setMotionSpeed] = useState<number>(2.4);
  const [fontPairId, setFontPairId] = useState<string>('sweet-coquette');
  const [enableFooterGuardRegex, setEnableFooterGuardRegex] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [packNameCustom, setPackNameCustom] = useState<string>('');
  const [packIntroCustom, setPackIntroCustom] = useState<string>('');
  const [packAuthor, setPackAuthor] = useState<string>('immajuju');

  const activeStickers = useMemo(() => stickers.filter((s) => s.enabled), [stickers]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, { total: number; active: number }> = {
      all: { total: stickers.length, active: activeStickers.length },
    };
    for (const s of stickers) {
      if (!counts[s.category]) counts[s.category] = { total: 0, active: 0 };
      counts[s.category].total += 1;
      if (s.enabled) counts[s.category].active += 1;
    }
    return counts;
  }, [stickers, activeStickers.length]);

  const visibleStickers = useMemo(() => {
    return stickers.filter((s) => {
      if (onlyShowActive && !s.enabled) return false;
      if (stickerCategory !== 'all' && s.category !== stickerCategory) return false;
      return true;
    });
  }, [stickers, stickerCategory, onlyShowActive]);

  const shell = useMemo(() => getVerifiedBoxShell(shellId), [shellId]);
  const surface = useMemo(
    () => SURFACE_THEMES.find((t) => t.id === surfaceId) || SURFACE_THEMES[0],
    [surfaceId]
  );
  const borderObj = useMemo(
    () => BORDER_OPTIONS.find((b) => b.id === borderKind) || BORDER_OPTIONS[0],
    [borderKind]
  );
  const fontPair = useMemo(() => getFontPairPreset(fontPairId), [fontPairId]);

  // Unique short-code prefix tied to the verified box shell + border/surface variant
  const stylePrefix =
    shell.id === 'card'
      ? `${surface.code}${borderObj.code}`
      : `${shell.code}${borderObj.code}`;

  const selectBoxShell = (nextId: VerifiedBoxShellId) => {
    const meta = getVerifiedBoxShell(nextId);
    setShellId(nextId);
    setBoxTitle(meta.defaultTitle);
    setCornerEmoji(meta.defaultCorner);
    setAccentColor(meta.defaultAccent);
    setSecondaryColor(meta.defaultSecondary);
    setFontPairId(meta.defaultFontPairId);
    setSurfaceId(meta.defaultSurfaceId);
    setPackNameCustom('');
    setPackIntroCustom('');
    onNotify(`${meta.icon} เปลี่ยนเป็นทรง "${meta.name}" (${meta.verifiedLabel}) แล้ว!`, 'ok');
  };

  const toggleSticker = (id: StickerPartConfig['id']) => {
    setStickers((prev) => {
      const enabledCount = prev.filter((s) => s.enabled).length;
      return prev.map((s) => {
        if (s.id !== id) return s;
        if (s.enabled && enabledCount <= 1) {
          onNotify('ต้องเปิดไว้อย่างน้อย 1 สติ๊กเกอร์นะครับ 🎀', 'warn');
          return s;
        }
        return { ...s, enabled: !s.enabled };
      });
    });
  };

  const resetDefaultStickers = () => {
    setStickers(INITIAL_VERIFIED_STICKERS);
    setStickerCategory('all');
    setOnlyShowActive(false);
    onNotify('🔄 รีเซ็ตกลับไปเปิด 5 สติ๊กเกอร์พื้นฐานเรียบร้อยแล้ว', 'info');
  };

  const updateStickerField = (
    id: StickerPartConfig['id'],
    field: 'label' | 'emoji' | 'sampleValue',
    val: string
  ) => {
    setStickers((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: val } : s)));
  };

  const moveSticker = (id: StickerPartConfig['id'], dir: -1 | 1) => {
    setStickers((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const generated = useMemo(() => {
    const bundle = generateVerifiedShellBundle({
      shell,
      prefix: stylePrefix,
      boxTitle,
      cornerEmoji,
      activeStickers,
      surface,
      accentColor,
      secondaryColor,
      borderKind,
      borderRadius,
      motionKind,
      motionSpeed,
      fontPair,
      enableFooterGuardRegex,
    });

    const resolvedPackName =
      packNameCustom.trim() || `${shell.name} · ${stylePrefix.toUpperCase()}`;
    const resolvedPackIntro =
      packIntroCustom.trim() ||
      `${shell.vibe} (${bundle.tagDecorators.length} แท็ก${
        bundle.regexRules.length > 0 ? ` · ${bundle.regexRules.length} Regex` : ''
      })`;

    const rubiiPack = buildRubiiStylePackV1({
      name: resolvedPackName,
      intro: resolvedPackIntro,
      by: packAuthor.trim() || 'immajuju',
      sample: bundle.testText,
      prompt: bundle.systemPrompt,
      css: bundle.globalCss,
      tags: bundle.tagDecorators.map((d) => ({
        name: d.tagName,
        html: d.replacement,
        target: 'character',
      })),
      regexRules: bundle.regexRules.map((r) => ({
        name: r.name.replace(/\s*\(วางล่างสุด\)\s*$/, ''),
        expression: r.expression,
        replacement: r.replacement,
        enabled: true,
        scope: 'source',
        target: 'character',
      })),
    });

    const rubiiPackJsonText = JSON.stringify(rubiiPack, null, 2);
    const rubiiPackFilename = sanitizeJsonFilename(`${shell.id}-${stylePrefix}`);

    return {
      ...bundle,
      rubiiPack,
      rubiiPackJsonText,
      rubiiPackFilename,
      resolvedPackName,
      resolvedPackIntro,
    };
  }, [
    shell,
    stylePrefix,
    boxTitle,
    cornerEmoji,
    activeStickers,
    surface,
    accentColor,
    secondaryColor,
    borderKind,
    borderRadius,
    motionKind,
    motionSpeed,
    fontPair,
    enableFooterGuardRegex,
    packNameCustom,
    packIntroCustom,
    packAuthor,
  ]);

  const copyText = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify(`✓ คัดลอก ${label} เรียบร้อยแล้ว!`, 'ok');
      setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
    } catch {
      onNotify('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณากดค้างเพื่อคัดลอก', 'warn');
    }
  };

  return (
    <div className="ju-sb-page">
      <div className="ju-sb-hero glass pearl lace">
        <div>
          <span className="badge admin">🎀 VERIFIED BY IMMAJUJU · STICKER BOX PRO</span>
          <h1 className="cute" style={{ margin: '6px 0 4px', fontSize: '26px' }}>
            🎀 ตู้สติ๊กเกอร์ — คลังพาร์ทที่จูเทสจริงใน Rubii แล้ว
          </h1>
          <p className="muted" style={{ margin: 0, fontSize: '13.5px' }}>
            รวม <b>{VERIFIED_BOX_SHELLS.length} ทรงกล่อง</b> + <b>{stickers.length} สติ๊กเกอร์</b> ที่เทสแสดงผลจริงในแอป Rubii แล้วทุกชิ้น ปรับสี ฟอนต์ และลำดับได้สดๆ แล้วกดก๊อปวางหรือโหลดไฟล์ <code>.json</code> อัปโหลดเข้า Rubii ทีเดียวได้เลย
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="btn-glass sm" onClick={onBackHome}>
            ← กลับคลังโค้ด
          </button>
        </div>
      </div>

      <div className="ju-sb-grid">
        {/* LEFT: VERIFIED BOX SHELLS + STICKER PARTS + STYLE CONTROLS */}
        <div className="ju-sb-controls">
          {/* STEP 1: VERIFIED BOX SHELLS CATALOG */}
          <section className="glass ju-sb-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <h2 className="cute ju-sb-sec-title" style={{ margin: 0 }}>
                1. เลือกทรงกล่องที่จูเทสแล้วใน Rubii ({VERIFIED_BOX_SHELLS.length} ทรง)
              </h2>
              <span className="badge" style={{ fontSize: '10.5px' }}>
                ✅ เทสแสดงผลจริงทุกทรง
              </span>
            </div>
            <p className="muted small" style={{ margin: '0 0 10px' }}>
              แตะเปลี่ยนทรงกล่องได้ทันที (ทุกทรงรองรับสติ๊กเกอร์ทั้ง {stickers.length} ชิ้นครบหมด!)
            </p>

            <div className="ju-sb-shell-grid">
              {VERIFIED_BOX_SHELLS.map((sh) => {
                const isActive = sh.id === shellId;
                return (
                  <button
                    key={sh.id}
                    type="button"
                    className={`ju-sb-shell-card ${isActive ? 'is-active' : ''}`}
                    onClick={() => selectBoxShell(sh.id)}
                  >
                    <div className="ju-sb-shell-top">
                      <span className="ju-sb-shell-ic">{sh.icon}</span>
                      <span className="ju-sb-shell-badge">{sh.verifiedLabel}</span>
                    </div>
                    <b className="ju-sb-shell-name">{sh.name}</b>
                    <small className="ju-sb-shell-vibe">{sh.vibe}</small>
                  </button>
                );
              })}
            </div>
          </section>

          {/* STEP 2: STICKER PARTS (30 VERIFIED PARTS WITH CATEGORY TABS) */}
          <section className="glass ju-sb-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <h2 className="cute ju-sb-sec-title" style={{ margin: 0 }}>
                2. เลือกสติ๊กเกอร์ที่จะแปะลงกล่อง ({activeStickers.length}/{stickers.length} ชิ้น)
              </h2>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={onlyShowActive ? 'jelly sm' : 'btn-glass sm'}
                  style={{ fontSize: '11px', padding: '4px 10px' }}
                  onClick={() => setOnlyShowActive((v) => !v)}
                >
                  {onlyShowActive ? `✓ กำลังดูที่เปิดอยู่ (${activeStickers.length})` : `👁️ ดูเฉพาะที่เปิดอยู่ (${activeStickers.length})`}
                </button>
                <button
                  type="button"
                  className="btn-glass sm"
                  style={{ fontSize: '11px', padding: '4px 10px' }}
                  onClick={resetDefaultStickers}
                  title="รีเซ็ตกลับเป็น 5 สติ๊กเกอร์พื้นฐาน"
                >
                  🔄 รีเซ็ต
                </button>
              </div>
            </div>

            <p className="muted small" style={{ margin: '0 0 10px' }}>
              ติ๊กเปิดเฉพาะช่องที่อยากใช้ เปลี่ยนอิโมจิและหัวข้อได้อิสระ ชื่อแท็กจะปรับตามทรงกล่อง (<code>{stylePrefix}_*</code>)
            </p>

            {/* Category filter pills */}
            <div className="ju-font-pills" style={{ marginBottom: '10px' }}>
              {STICKER_CATEGORIES.map((cat) => {
                const stat = categoryCounts[cat.id] || { total: 0, active: 0 };
                const isSelected = stickerCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`ju-font-pill ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setStickerCategory(cat.id)}
                  >
                    {cat.icon} {cat.label} ({stat.total})
                    {stat.active > 0 && cat.id !== 'all' ? ` · ✓${stat.active}` : ''}
                  </button>
                );
              })}
            </div>

            <div className="ju-sb-sticker-list ju-sb-sticker-scroll">
              {visibleStickers.length === 0 ? (
                <div className="muted small" style={{ padding: '14px', textAlign: 'center' }}>
                  ยังไม่มีสติ๊กเกอร์ที่เปิดใช้งานในหมวดนี้ — กดปิดตัวกรอง "ดูเฉพาะที่เปิดอยู่" เพื่อเลือกเพิ่มได้เลย 🎀
                </div>
              ) : (
                visibleStickers.map((st) => {
                  const fullIdx = stickers.findIndex((item) => item.id === st.id);
                  const isRegexKind = st.kind === 'bar' || st.kind === 'special_regex';
                  return (
                    <div key={st.id} className={`ju-sb-sticker-item ${st.enabled ? 'is-on' : ''}`}>
                      <div className="ju-sb-sticker-top">
                        <label className="ju-sb-check">
                          <input
                            type="checkbox"
                            checked={st.enabled}
                            onChange={() => toggleSticker(st.id)}
                          />
                          <span className="ju-sb-sticker-em">{st.emoji}</span>
                          <b>{st.label}</b>
                          <code className="ju-sb-tag-chip">
                            {isRegexKind
                              ? `[${stylePrefix}_${st.shortKey}:${st.regexHint || 'ค่า'}]`
                              : `${stylePrefix}_${st.shortKey}`}
                          </code>
                          {isRegexKind && <span className="ju-sb-kind-pill">Regex</span>}
                          <span className="ju-sb-batch-pill">✅ {st.verifiedBatch}</span>
                        </label>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button
                            type="button"
                            className="btn-glass sm"
                            style={{ padding: '2px 7px', fontSize: '11px' }}
                            disabled={fullIdx <= 0}
                            onClick={() => moveSticker(st.id, -1)}
                            title="เลื่อนขึ้น"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="btn-glass sm"
                            style={{ padding: '2px 7px', fontSize: '11px' }}
                            disabled={fullIdx === -1 || fullIdx >= stickers.length - 1}
                            onClick={() => moveSticker(st.id, 1)}
                            title="เลื่อนลง"
                          >
                            ↓
                          </button>
                        </div>
                      </div>

                      {st.enabled && (
                        <div className="ju-sb-sticker-edit">
                          <input
                            className="field sm"
                            style={{ width: '58px', textAlign: 'center' }}
                            value={st.emoji}
                            onChange={(e) => updateStickerField(st.id, 'emoji', e.target.value)}
                            aria-label={`อิโมจิตกแต่งของ ${st.defaultLabel}`}
                            title="อิโมจิตกแต่ง"
                          />
                          <input
                            className="field sm"
                            style={{ flex: '1 1 120px' }}
                            value={st.label}
                            onChange={(e) => updateStickerField(st.id, 'label', e.target.value)}
                            placeholder="ชื่อป้ายหัวข้อ"
                          />
                          <input
                            className="field sm"
                            style={{ flex: '2 1 160px' }}
                            value={st.sampleValue}
                            onChange={(e) => updateStickerField(st.id, 'sampleValue', e.target.value)}
                            placeholder="ตัวอย่างข้อความพรีวิว"
                          />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* STEP 3: COLORS, FONTS, MOTION */}
          <section className="glass ju-sb-panel">
            <h2 className="cute ju-sb-sec-title">3. แต่งสี · ฟอนต์ · มุมกล่อง · แอนิเมชัน</h2>

            <div className="ju-sb-form-grid">
              <label className="ju-sb-field">
                <span>ชื่อหัวกล่องสถานะ</span>
                <input
                  className="field sm"
                  value={boxTitle}
                  onChange={(e) => setBoxTitle(e.target.value)}
                />
              </label>

              <div className="ju-sb-field">
                <span>สติ๊กเกอร์/รหัสประดับมุมขวา</span>
                <div className="ju-font-pills">
                  {CORNER_DECO_OPTIONS.map((em) => (
                    <button
                      key={em || 'none'}
                      type="button"
                      className={`ju-font-pill ${cornerEmoji === em ? 'is-active' : ''}`}
                      onClick={() => setCornerEmoji(em)}
                    >
                      {em || 'ไม่ใส่'}
                    </button>
                  ))}
                </div>
              </div>

              {shell.id === 'card' && (
                <>
                  <div className="ju-sb-field">
                    <span>พื้นหลังกล่อง (เฉพาะทรงการ์ดมาตรฐาน)</span>
                    <div className="ju-font-pills">
                      {SURFACE_THEMES.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          className={`ju-font-pill ${surfaceId === t.id ? 'is-active' : ''}`}
                          onClick={() => setSurfaceId(t.id)}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="ju-sb-field">
                    <span>เส้นกรอบ (Border)</span>
                    <div className="ju-font-pills">
                      {BORDER_OPTIONS.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          className={`ju-font-pill ${borderKind === b.id ? 'is-active' : ''}`}
                          onClick={() => setBorderKind(b.id)}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="ju-sb-color-row">
                <label className="ju-sb-color-pick">
                  <span>🎨 สีหลัก</span>
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                  />
                  <code>{accentColor}</code>
                </label>
                <label className="ju-sb-color-pick">
                  <span>✨ สีรอง</span>
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                  />
                  <code>{secondaryColor}</code>
                </label>
              </div>

              <label className="ju-sb-field">
                <span>ความโค้งมุมกล่อง ({borderRadius}px)</span>
                <input
                  type="range"
                  min={4}
                  max={28}
                  value={borderRadius}
                  onChange={(e) => setBorderRadius(Number(e.target.value))}
                />
              </label>

              <div className="ju-sb-field">
                <span>แอนิเมชันดุ๊กดิ๊ก (ปลอดภัยบน Rubii)</span>
                <div className="ju-font-pills">
                  {MOTION_OPTIONS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={`ju-font-pill ${motionKind === m.id ? 'is-active' : ''}`}
                      onClick={() => setMotionKind(m.id)}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {motionKind !== 'none' && (
                <label className="ju-sb-field">
                  <span>ความเร็วแอนิเมชัน ({motionSpeed.toFixed(1)} วินาที)</span>
                  <input
                    type="range"
                    min={0.8}
                    max={5.0}
                    step={0.2}
                    value={motionSpeed}
                    onChange={(e) => setMotionSpeed(Number(e.target.value))}
                  />
                </label>
              )}

              <div className="ju-sb-field">
                <span>🔤 คู่ฟอนต์ไทย–อังกฤษ</span>
                <div className="ju-font-pills">
                  {FONT_PAIR_PRESETS.map((fp) => (
                    <button
                      key={fp.id}
                      type="button"
                      className={`ju-font-pill ${fontPairId === fp.id ? 'is-active' : ''}`}
                      onClick={() => setFontPairId(fp.id)}
                    >
                      {fp.icon} {fp.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="ju-sb-check" style={{ paddingTop: '4px' }}>
                <input
                  type="checkbox"
                  checked={enableFooterGuardRegex}
                  onChange={(e) => setEnableFooterGuardRegex(e.target.checked)}
                />
                <span>🛡️ เพิ่มกฎ Regex กันแท็กหลุด ({stylePrefix}-cleanup · สำหรับ Footer ยาวมากๆ)</span>
              </label>

              <div className="ju-sb-field">
                <span>คลังอิโมจิแตะก๊อปเร็ว</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                  {EMOJI_QUICK_PICKS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      className="btn-glass sm"
                      style={{ padding: '3px 8px', fontSize: '14px' }}
                      onClick={() => void copyText(`em-${em}`, em, `อิโมจิ ${em}`)}
                      title="แตะเพื่อคัดลอกอิโมจิ"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT: LIVE PREVIEW + 2 INSTALL METHODS */}
        <div className="ju-sb-preview-col">
          <section className="glass ju-sb-panel ju-sb-sticky">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
              <h2 className="cute ju-sb-sec-title" style={{ margin: 0 }}>
                👀 พรีวิวสด ({shell.icon} {shell.name})
              </h2>
              <span className="badge" style={{ fontSize: '11px' }}>
                {shell.verifiedLabel} · รหัส {stylePrefix.toUpperCase()}
              </span>
            </div>

            <div className="ju-sb-iframe-wrap">
              <iframe
                srcDoc={generated.previewSrcDoc}
                sandbox="allow-scripts"
                title="พรีวิวตู้สติ๊กเกอร์ Rubii"
                style={{ width: '100%', height: '380px', border: 0, borderRadius: '14px' }}
              />
            </div>

            {/* 2 INSTALL METHODS CHOOSER */}
            <div className="ju-sb-method-tabs" role="tablist" aria-label="เลือกวิธีนำโค้ดไปติดตั้ง">
              <button
                type="button"
                role="tab"
                aria-selected={installMethod === 'manual'}
                className={installMethod === 'manual' ? 'jelly sm' : 'btn-glass sm'}
                onClick={() => setInstallMethod('manual')}
              >
                1. 📋 ก็อปวางเองทีละช่อง
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={installMethod === 'json'}
                className={installMethod === 'json' ? 'jelly sm' : 'btn-glass sm'}
                onClick={() => setInstallMethod('json')}
              >
                2. 📦 นำออกเป็นไฟล์ .json (อัปโหลดทีเดียว)
              </button>
            </div>

            {installMethod === 'json' ? (
              <div className="ju-sb-json-soon">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>📦</span>
                    <b>นำออกเป็นไฟล์ `.json` (rubii-style-pack v1)</b>
                  </div>
                  <span className="badge" style={{ fontSize: '11px' }}>
                    {generated.tagDecorators.length} แท็ก · CSS · {generated.regexRules.length} Regex · พรอมต์
                  </span>
                </div>

                <p className="muted small" style={{ margin: '0 0 10px', lineHeight: 1.55 }}>
                  แพ็คครบทั้ง <b>แท็กตกแต่ง + CSS ส่วนกลาง + Regex + พรอมต์ + ข้อความเทสต์</b> ในรูปแบบ <code>rubii-style-pack</code> v1 พร้อมกดนำเข้าทีเดียวใน Rubii AI
                </p>

                <div className="ju-sb-form-grid" style={{ marginBottom: '12px' }}>
                  <label className="ju-sb-field">
                    <span>ชื่อแพ็กในไฟล์ .json (name)</span>
                    <input
                      className="field sm"
                      value={packNameCustom}
                      onChange={(e) => setPackNameCustom(e.target.value)}
                      placeholder={generated.resolvedPackName}
                    />
                  </label>
                  <label className="ju-sb-field">
                    <span>แนะนำในบรรทัดเดียว (intro)</span>
                    <input
                      className="field sm"
                      value={packIntroCustom}
                      onChange={(e) => setPackIntroCustom(e.target.value)}
                      placeholder={generated.resolvedPackIntro}
                    />
                  </label>
                  <label className="ju-sb-field">
                    <span>เครดิตผู้สร้าง (by)</span>
                    <input
                      className="field sm"
                      value={packAuthor}
                      onChange={(e) => setPackAuthor(e.target.value)}
                      placeholder="immajuju"
                    />
                  </label>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <button
                    type="button"
                    className="jelly sm"
                    onClick={() => {
                      const fname = downloadRubiiStylePackJson(
                        generated.rubiiPack,
                        generated.rubiiPackFilename
                      );
                      onNotify(`📦 ดาวน์โหลดไฟล์ ${fname} เรียบร้อยแล้ว!`, 'ok');
                    }}
                  >
                    📦 ดาวน์โหลดไฟล์ .json ({generated.rubiiPackFilename})
                  </button>
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={() =>
                      void copyText('json-pack', generated.rubiiPackJsonText, 'โค้ด .json (rubii-style-pack)')
                    }
                  >
                    {copiedKey === 'json-pack' ? '✓ คัดลอก .json แล้ว' : '📋 คัดลอกโค้ด .json'}
                  </button>
                </div>

                <details style={{ marginTop: '6px' }}>
                  <summary style={{ cursor: 'pointer', fontSize: '12px', fontWeight: 700 }}>
                    👀 ดูตัวอย่างโครงสร้างไฟล์ .json ก่อนดาวน์โหลด
                  </summary>
                  <pre className="ju-sb-pre" style={{ marginTop: '8px', maxHeight: '260px' }}>
                    {generated.rubiiPackJsonText}
                  </pre>
                </details>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '12px', marginTop: '10px' }}>
                {/* 1. แท็กตกแต่ง */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>1. แท็กตกแต่ง ({generated.tagDecorators.length} แท็ก — โครงสร้างหลัก)</b>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() =>
                        void copyText('all-dec', generated.allDecoratorsCopyText, 'โพยแท็กตกแต่งทั้งหมด')
                      }
                    >
                      {copiedKey === 'all-dec' ? '✓ คัดลอกแล้ว' : '📋 ก็อปโพยแท็กทั้งหมด'}
                    </button>
                  </div>
                  <div className="ju-sb-sub-note">(ใช้กับ: ข้อความตัวละคร ทุกแท็ก)</div>

                  <div className="ju-sb-tag-grid">
                    {generated.tagDecorators.map((dec) => (
                      <div key={dec.id} className="ju-sb-dec-card">
                        <div className="ju-sb-dec-head">
                          <div className="ju-sb-dec-name">
                            <code>{dec.tagName}</code>
                            <small className="muted">{dec.title}</small>
                          </div>
                          <div style={{ display: 'flex', gap: '5px' }}>
                            <button
                              type="button"
                              className="btn-glass sm"
                              style={{ padding: '3px 8px', fontSize: '11px' }}
                              onClick={() =>
                                void copyText(`tname-${dec.id}`, dec.tagName, `ชื่อแท็ก ${dec.tagName}`)
                              }
                            >
                              {copiedKey === `tname-${dec.id}` ? '✓ ชื่อแท็ก' : 'ก็อปชื่อแท็ก'}
                            </button>
                            <button
                              type="button"
                              className="btn-glass sm"
                              style={{ padding: '3px 8px', fontSize: '11px' }}
                              onClick={() =>
                                void copyText(`trep-${dec.id}`, dec.replacement, `โค้ดแทนที่ ${dec.tagName}`)
                              }
                            >
                              {copiedKey === `trep-${dec.id}` ? '✓ โค้ดแทนที่' : 'ก็อปโค้ดแทนที่'}
                            </button>
                          </div>
                        </div>
                        <pre className="ju-sb-dec-html">{dec.replacement}</pre>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. CSS ส่วนกลาง */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>2. CSS ส่วนกลาง (Global CSS)</b>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => void copyText('css', generated.globalCss, 'CSS ส่วนกลาง')}
                    >
                      {copiedKey === 'css' ? '✓ คัดลอก CSS แล้ว' : '📋 คัดลอก CSS'}
                    </button>
                  </div>
                  <pre className="ju-sb-pre">{generated.globalCss}</pre>
                </div>

                {/* 3. Regex เสริม */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>3. Regex เสริม (เรียงตามลำดับ)</b>
                  </div>
                  <div className="ju-sb-sub-note">
                    (ใช้กับ: ข้อความตัวละคร · ค้นหาใน: เนื้อหาต้นฉบับรวมแท็กHTML ทุกกฎ)
                  </div>

                  {generated.regexRules.length === 0 ? (
                    <div className="ju-sb-no-regex-pill">
                      ✨ ชุดนี้ <b>ไม่ต้องตั้งกฎ Regex เลย!</b> เพราะใช้แท็กตกแต่ง + CSS ส่วนกลางล้วน แค่วางข้อ 1 และ 2 ก็ใช้งานได้ทันที
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gap: '8px' }}>
                      {generated.regexRules.map((rule) => (
                        <div key={rule.id} className="ju-sb-regex-card">
                          <div className="ju-sb-code-head">
                            <span style={{ fontSize: '11.5px', fontWeight: 700 }}>
                              ⚙️ ชื่อกฎ: <code>{rule.name}</code>
                            </span>
                            <div style={{ display: 'flex', gap: '5px' }}>
                              <button
                                type="button"
                                className="btn-glass sm"
                                style={{ padding: '3px 8px', fontSize: '11px' }}
                                onClick={() =>
                                  void copyText(`re-exp-${rule.id}`, rule.expression, `นิพจน์ (${rule.name})`)
                                }
                              >
                                {copiedKey === `re-exp-${rule.id}` ? '✓ นิพจน์' : 'ก็อปนิพจน์'}
                              </button>
                              <button
                                type="button"
                                className="btn-glass sm"
                                style={{ padding: '3px 8px', fontSize: '11px' }}
                                onClick={() =>
                                  void copyText(`re-rep-${rule.id}`, rule.replacement, `ข้อความแทนที่ (${rule.name})`)
                                }
                              >
                                {copiedKey === `re-rep-${rule.id}` ? '✓ แทนที่' : 'ก็อปแทนที่'}
                              </button>
                            </div>
                          </div>
                          <small className="muted" style={{ fontSize: '11px' }}>
                            {rule.purpose}
                          </small>
                          <pre className="ju-sb-pre">{`นิพจน์:\n${rule.expression}\n\nข้อความแทนที่:\n${rule.replacement || '(ปล่อยว่างไว้)'}`}</pre>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 4. พรอมต์ที่ใช้คู่กัน */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>4. พรอมต์ที่ใช้คู่กัน (System Prompt)</b>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => void copyText('prompt', generated.systemPrompt, 'พรอมต์ที่ใช้คู่กัน')}
                    >
                      {copiedKey === 'prompt' ? '✓ คัดลอกพรอมต์แล้ว' : '📋 คัดลอกพรอมต์'}
                    </button>
                  </div>
                  <pre className="ju-sb-pre">{generated.systemPrompt}</pre>
                </div>

                {/* 5. ข้อความเทสต์ */}
                <div className="ju-sb-code-block">
                  <div className="ju-sb-code-head">
                    <b>5. ข้อความเทสต์ (Test Text)</b>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => void copyText('test', generated.testText, 'ข้อความเทสต์')}
                    >
                      {copiedKey === 'test' ? '✓ คัดลอกเทสต์แล้ว' : '📋 คัดลอกข้อความเทสต์'}
                    </button>
                  </div>
                  <pre className="ju-sb-pre">{generated.testText}</pre>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
