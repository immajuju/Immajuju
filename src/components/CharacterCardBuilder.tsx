import React, { useMemo, useState } from 'react';
import {
  type CharacterImageItem,
  type ContactLinkItem,
  diagnoseAndFixRubiiCode,
  MAGIC_PALETTE_PRESETS,
  type MagicPalettePreset,
  type ParsedMasterProfile,
  parseMasterProfileText,
  generateTwoChannelCardCode,
  toFastWebp,
} from '../utils/rubiiHelpers';
import { ASSETS, DEFAULT_MASTER_PROFILE_RAW } from '../data/seedData';

interface CharacterCardBuilderProps {
  htmlJs: string;
  globalCss: string;
  onUpdateTwoChannels: (
    htmlJs: string,
    globalCss: string,
    meta: {
      images: CharacterImageItem[];
      profile: ParsedMasterProfile;
      creatorNote: string;
      contacts: ContactLinkItem[];
    }
  ) => void;
  onToast: (msg: string, kind?: 'ok' | 'err' | 'info') => void;
}

export const CharacterCardBuilder: React.FC<CharacterCardBuilderProps> = ({
  htmlJs,
  globalCss,
  onUpdateTwoChannels,
  onToast,
}) => {
  const [builderMode, setBuilderMode] = useState<'wizard' | 'raw'>('wizard');
  const [rawMasterInput, setRawMasterInput] = useState<string>('');
  const [profile, setProfile] = useState<ParsedMasterProfile>(() => ({
    name: '',
    subtitle: '',
    age: '',
    speciesOrRole: '',
    heightOrBirthday: '',
    heightWeight: '',
    gender: '',
    species: '',
    mbti: '',
    occupation: '',
    personality: '',
    likes: '',
    dislikes: '',
    secret: '',
    backstory: '',
    extraTags: [],
  }));
  const [images, setImages] = useState<CharacterImageItem[]>([
    { id: 'img-1', url: '', caption: '' },
  ]);
  const [creatorNote, setCreatorNote] = useState<string>('');
  const [contacts, setContacts] = useState<ContactLinkItem[]>([
    { id: 'ct-1', label: '', url: '' },
  ]);
  const [cardTheme, setCardTheme] = useState<'dark-coquette' | 'ivory-lace'>('dark-coquette');
  const [accentColor, setAccentColor] = useState<string>('#f4b8d4');
  const [accentGlow, setAccentGlow] = useState<string>('#b9a5dc');
  const [prefix, setPrefix] = useState<string>('ju-card');

  const syncGenerated = (
    nextProfile = profile,
    nextImages = images,
    nextNote = creatorNote,
    nextContacts = contacts,
    nextTheme = cardTheme,
    nextAccent = accentColor,
    nextGlow = accentGlow,
    nextPrefix = prefix
  ) => {
    const out = generateTwoChannelCardCode({
      prefix: nextPrefix,
      accentColor: nextAccent,
      accentGlow: nextGlow,
      cardTheme: nextTheme,
      images: nextImages,
      profile: nextProfile,
      creatorNote: nextNote,
      contacts: nextContacts,
    });
    onUpdateTwoChannels(out.htmlJs, out.globalCss, {
      images: nextImages,
      profile: nextProfile,
      creatorNote: nextNote,
      contacts: nextContacts,
    });
  };

  const handleAutoParseMaster = () => {
    if (!rawMasterInput.trim()) {
      onToast('วางข้อมูลพื้นฐานของตัวละครก่อนกดจำแนกนะ', 'err');
      return;
    }
    const parsed = parseMasterProfileText(rawMasterInput);
    setProfile(parsed);
    syncGenerated(parsed);
    onToast('✨ จำแนกข้อมูล Master Profile ลงแต่ละช่องและสร้างโค้ด 2 ช่องให้ทันทีแล้ว!', 'ok');
  };

  const updateProfileField = (field: keyof ParsedMasterProfile, val: string) => {
    const next = {
      ...profile,
      [field]:
        field === 'extraTags'
          ? val
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : val,
    };
    setProfile(next);
    syncGenerated(next);
  };

  const addImageSlot = () => {
    const next = [
      ...images,
      {
        id: 'img-' + Date.now(),
        url: '',
        caption: '',
      },
    ];
    setImages(next);
    syncGenerated(profile, next);
    onToast('＋ เพิ่มช่องใส่ลิงก์ภาพตัวละครแล้ว', 'ok');
  };

  const updateImageSlot = (idx: number, key: 'url' | 'caption', val: string) => {
    const next = images.map((item, i) =>
      i === idx ? { ...item, [key]: key === 'url' ? toFastWebp(val) : val } : item
    );
    setImages(next);
    syncGenerated(profile, next);
  };

  const removeImageSlot = (idx: number) => {
    if (images.length <= 1) {
      onToast('ต้องมีภาพตัวละครอย่างน้อย 1 ภาพนะ', 'err');
      return;
    }
    const next = images.filter((_, i) => i !== idx);
    setImages(next);
    syncGenerated(profile, next);
  };

  const addContactSlot = () => {
    const next = [
      ...contacts,
      { id: 'ct-' + Date.now(), label: 'ช่องทางติดต่อใหม่', url: 'https://s.rubii.ai/uzrM9wUj' },
    ];
    setContacts(next);
    syncGenerated(profile, images, creatorNote, next);
  };

  const updateContactSlot = (idx: number, key: 'label' | 'url', val: string) => {
    const next = contacts.map((item, i) => (i === idx ? { ...item, [key]: val } : item));
    setContacts(next);
    syncGenerated(profile, images, creatorNote, next);
  };

  const removeContactSlot = (idx: number) => {
    const next = contacts.filter((_, i) => i !== idx);
    setContacts(next);
    syncGenerated(profile, images, creatorNote, next);
  };

  const handleStripStyleTag = () => {
    let extractedCss = globalCss;
    let cleanedHtml = htmlJs;

    const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
    let found = false;

    if (styleRegex.test(cleanedHtml)) {
      found = true;
      cleanedHtml = cleanedHtml
        .replace(styleRegex, (_, inner) => {
          extractedCss = (extractedCss + '\n' + inner.trim()).trim();
          return '';
        })
        .trim();
    }
    if (/<\/?style[^>]*>/i.test(extractedCss)) {
      found = true;
      extractedCss = extractedCss.replace(/<\/?style[^>]*>/gi, '').trim();
    }

    if (!found) {
      onToast('โค้ดแยก 2 ช่องสะอาดอยู่แล้ว (ไม่มี &lt;style&gt; ปน)', 'info');
      return;
    }

    onUpdateTwoChannels(cleanedHtml, extractedCss, {
      images,
      profile,
      creatorNote,
      contacts,
    });
    onToast('✂ แยก <style> ออกจากคำโปรยไปไว้ใน CSS ส่วนกลางให้เรียบร้อย!', 'ok');
  };

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      {/* Top Mode Switcher */}
      <div className="paper lace">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h3 className="cute" style={{ margin: 0, fontSize: '18px' }}>
              ✦ ตัวช่วยสร้างการ์ดแนะนำตัวละคร (แยก 2 ช่องอัตโนมัติ)
            </h3>
            <p className="muted small" style={{ margin: '2px 0 0' }}>
              สร้างโค้ดแค่ 2 ช่อง: <b>1. HTML+JS สำหรับวางในช่องคำโปรย</b> และ{' '}
              <b>2. CSS (ไม่มี &lt;style&gt;) สำหรับวางใน CSS ส่วนกลาง</b>
            </p>
          </div>
          <div className="seg" role="group" aria-label="โหมดสร้างการ์ดตัวละคร">
            <button
              type="button"
              aria-pressed={builderMode === 'wizard'}
              onClick={() => setBuilderMode('wizard')}
            >
              🪄 กรอกข้อมูลสร้างการ์ดเลย
            </button>
            <button
              type="button"
              aria-pressed={builderMode === 'raw'}
              onClick={() => setBuilderMode('raw')}
            >
              &lt;/&gt; แก้โค้ด 2 ช่องโดยตรง
            </button>
          </div>
        </div>
      </div>

      {builderMode === 'wizard' && (
        <div style={{ display: 'grid', gap: '16px' }}>
          {/* Step A: Character Images (WebP multi-image gallery) */}
          <div className="paper">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                flexWrap: 'wrap',
                marginBottom: '10px',
              }}
            >
              <div>
                <h3 className="cute" style={{ margin: 0, fontSize: '17px' }}>
                  🖼 ลิงก์ภาพตัวละคร ({images.length} ภาพ · เพิ่มจำนวนภาพได้)
                </h3>
                <p className="muted small" style={{ margin: 0 }}>
                  ระบบแปลงลิงก์ ImageKit เป็น WebP ทันที โหลดไวไม่ต้องรอ และสร้างปุ่มเลื่อนรูปในการ์ดให้อัตโนมัติ
                </p>
              </div>

            </div>

            <div style={{ display: 'grid', gap: '10px' }}>
              {images.map((img, idx) => (
                <div
                  key={img.id}
                  className="ccb-img-row"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '56px minmax(0, 1fr) auto',
                    gap: '10px',
                    alignItems: 'center',
                    padding: '10px',
                    borderRadius: '18px',
                    border: '1.5px solid var(--paper-line)',
                    background: '#fffdfb',
                    minWidth: 0,
                  }}
                >
                  {img.url.trim() ? (
                    <img
                      src={toFastWebp(img.url)}
                      alt={img.caption || `รูปที่ ${idx + 1}`}
                      loading="eager"
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '14px',
                        objectFit: 'cover',
                        objectPosition: 'center top',
                        border: '2px solid #ead7e6',
                      }}
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '14px',
                        display: 'grid',
                        placeItems: 'center',
                        background: '#f7eef5',
                        border: '1.5px dashed #d7bfd3',
                        color: '#9a7b97',
                        fontSize: '20px',
                      }}
                    >
                      🖼
                    </div>
                  )}
                  <div style={{ display: 'grid', gap: '6px', minWidth: 0 }}>
                    <input
                      className="field sm"
                      value={img.url}
                      onChange={(e) => updateImageSlot(idx, 'url', e.target.value)}
                      placeholder="วางลิงก์รูปภาพตัวละคร (.webp / .gif / .png)"
                      aria-label={`ลิงก์ภาพตัวละครที่ ${idx + 1}`}
                    />
                    <input
                      className="field sm"
                      value={img.caption || ''}
                      onChange={(e) => updateImageSlot(idx, 'caption', e.target.value)}
                      placeholder="คำบรรยายใต้ภาพ เช่น ร่างปกติ / ร่างรัตติกาล"
                      aria-label={`คำบรรยายภาพที่ ${idx + 1}`}
                    />
                  </div>
                  <button
                    type="button"
                    className="icon-btn sm"
                    onClick={() => removeImageSlot(idx)}
                    aria-label={`ลบภาพที่ ${idx + 1}`}
                    title="ลบภาพนี้"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '10px' }}>
              <button
                type="button"
                className="jelly sm"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={addImageSlot}
              >
                ＋ เพิ่มรูปตัวละคร
              </button>
            </div>
          </div>

          {/* Step B: 1. Master Profile Auto-Classifier */}
          <div className="paper lace">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <h3 className="cute" style={{ margin: 0, fontSize: '17px' }}>
                  1. วางข้อมูลพื้นฐาน Master Profile (ระบบกดจำแนกเองทันที)
                </h3>
                <p className="muted small" style={{ margin: 0 }}>
                  วางข้อมูลตัวละครที่พิมพ์ไว้ (เช่น ชื่อ: ... อายุ: ... นิสัย: ... ความลับ: ...) แล้วกดปุ่มจำแนกข้อมูลได้เลย
                </p>
              </div>
              <button type="button" className="jelly sm" onClick={handleAutoParseMaster}>
                ⚡ กดจำแนกข้อมูลอัตโนมัติ
              </button>
            </div>

            <label className="lbl" htmlFor="masterRawBox">
              กล่องวางข้อมูล Master Profile รวม
            </label>
            <textarea
              id="masterRawBox"
              className="field"
              rows={5}
              value={rawMasterInput}
              onChange={(e) => setRawMasterInput(e.target.value)}
              placeholder="วางข้อมูลพื้นฐานตัวละครตรงนี้ แล้วกดปุ่ม ⚡ กดจำแนกข้อมูลอัตโนมัติ..."
            />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))',
                gap: '10px',
                marginTop: '12px',
              }}
            >
              <label>
                <span className="lbl" style={{ marginTop: 0 }}>
                  ชื่อตัวละคร
                </span>
                <input
                  className="field sm"
                  value={profile.name}
                  onChange={(e) => updateProfileField('name', e.target.value)}
                />
              </label>
              <label>
                <span className="lbl" style={{ marginTop: 0 }}>
                  ฉายา / คำโปรยสั้น
                </span>
                <input
                  className="field sm"
                  value={profile.subtitle}
                  onChange={(e) => updateProfileField('subtitle', e.target.value)}
                />
              </label>
              <label>
                <span className="lbl" style={{ marginTop: 0 }}>
                  อายุ
                </span>
                <input
                  className="field sm"
                  value={profile.age}
                  onChange={(e) => updateProfileField('age', e.target.value)}
                />
              </label>
              <label>
                <span className="lbl" style={{ marginTop: 0 }}>
                  เผ่าพันธุ์ / บทบาท
                </span>
                <input
                  className="field sm"
                  value={profile.speciesOrRole}
                  onChange={(e) => updateProfileField('speciesOrRole', e.target.value)}
                />
              </label>
              <label>
                <span className="lbl" style={{ marginTop: 0 }}>
                  MBTI
                </span>
                <input
                  className="field sm"
                  value={profile.mbti}
                  onChange={(e) => updateProfileField('mbti', e.target.value)}
                />
              </label>
              <label>
                <span className="lbl" style={{ marginTop: 0 }}>
                  ส่วนสูง / วันเกิด
                </span>
                <input
                  className="field sm"
                  value={profile.heightOrBirthday}
                  onChange={(e) => updateProfileField('heightOrBirthday', e.target.value)}
                />
              </label>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
                gap: '10px',
                marginTop: '10px',
              }}
            >
              <label>
                <span className="lbl" style={{ marginTop: 0 }}>
                  ♡ สิ่งที่ชอบ
                </span>
                <input
                  className="field sm"
                  value={profile.likes}
                  onChange={(e) => updateProfileField('likes', e.target.value)}
                />
              </label>
              <label>
                <span className="lbl" style={{ marginTop: 0 }}>
                  ✕ สิ่งที่ไม่ชอบ
                </span>
                <input
                  className="field sm"
                  value={profile.dislikes}
                  onChange={(e) => updateProfileField('dislikes', e.target.value)}
                />
              </label>
            </div>

            <label className="lbl">นิสัย / ข้อมูลพื้นฐาน</label>
            <textarea
              className="field sm"
              rows={2}
              value={profile.personality}
              onChange={(e) => updateProfileField('personality', e.target.value)}
            />

            <label className="lbl">🗝️ ความลับของตัวละคร (ปุ่มกดเปิดดูในการ์ด)</label>
            <input
              className="field sm"
              value={profile.secret}
              onChange={(e) => updateProfileField('secret', e.target.value)}
            />

            <label className="lbl">ป้ายแท็กเพิ่มเติม (คั่นด้วยจุลภาค ,)</label>
            <input
              className="field sm"
              value={profile.extraTags.join(', ')}
              onChange={(e) => updateProfileField('extraTags', e.target.value)}
            />
          </div>

          {/* Step C: 2. Creator Note & 3. Contact Links */}
          <div className="paper">
            <h3 className="cute" style={{ margin: '0 0 8px', fontSize: '17px' }}>
              2. โน้ตจากครีเอเตอร์ (คุยกับผู้เล่นท้ายการ์ด) & 3. ช่องทางติดต่อครีเอเตอร์
            </h3>
            <label className="lbl" htmlFor="creatorNoteInput">
              💌 โน้ตจากครีเอเตอร์ถึงผู้เล่น
            </label>
            <textarea
              id="creatorNoteInput"
              className="field sm"
              rows={3}
              value={creatorNote}
              onChange={(e) => {
                setCreatorNote(e.target.value);
                syncGenerated(profile, images, e.target.value);
              }}
              placeholder="เขียนข้อความคุยกับผู้เล่นท้ายการ์ด..."
            />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '14px',
                marginBottom: '8px',
              }}
            >
              <span className="lbl" style={{ margin: 0 }}>
                🔗 3. ช่องทางการติดต่อครีเอเตอร์ (แปะลิงก์เพื่อให้ผู้เล่นกดไปได้ทันที)
              </span>

            </div>

            <div style={{ display: 'grid', gap: '8px' }}>
              {contacts.map((ct, idx) => (
                <div
                  key={ct.id}
                  className="ccb-contact-row"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.4fr) auto',
                    gap: '8px',
                    alignItems: 'center',
                    minWidth: 0,
                  }}
                >
                  <input
                    className="field sm"
                    value={ct.label}
                    onChange={(e) => updateContactSlot(idx, 'label', e.target.value)}
                    placeholder="ชื่อปุ่ม เช่น FB : Immajuju JU"
                    aria-label={`ชื่อปุ่มติดต่อ ${idx + 1}`}
                  />
                  <input
                    className="field sm"
                    value={ct.url}
                    onChange={(e) => updateContactSlot(idx, 'url', e.target.value)}
                    placeholder="https://..."
                    aria-label={`ลิงก์ติดต่อ ${idx + 1}`}
                  />
                  <button
                    type="button"
                    className="icon-btn sm"
                    onClick={() => removeContactSlot(idx)}
                    aria-label={`ลบลิงก์ติดต่อ ${idx + 1}`}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '10px' }}>
              <button
                type="button"
                className="btn-glass sm"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={addContactSlot}
              >
                ＋ เพิ่มลิงก์ติดต่อ
              </button>
            </div>

            {/* 1-Click Magic Palette Presets */}
            <div
              style={{
                marginTop: '14px',
                paddingTop: '12px',
                borderTop: '1px dashed var(--paper-line)',
              }}
            >
              <span className="lbl" style={{ marginTop: 0, marginBottom: '8px' }}>
                🎨 จานสีเวทมนตร์สำเร็จรูป (กด 1 คลิกเปลี่ยนโทนสีการ์ดทั้งใบ)
              </span>
              <div className="swatch-row" role="group" aria-label="จานสีเวทมนตร์สำเร็จรูป">
                {MAGIC_PALETTE_PRESETS.map((preset: MagicPalettePreset) => {
                  const isSelected =
                    accentColor.toLowerCase() === preset.accent.toLowerCase() &&
                    cardTheme === preset.theme;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className="swatch-pill"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setCardTheme(preset.theme);
                        setAccentColor(preset.accent);
                        setAccentGlow(preset.glow);
                        syncGenerated(
                          profile,
                          images,
                          creatorNote,
                          contacts,
                          preset.theme,
                          preset.accent,
                          preset.glow,
                          prefix
                        );
                        onToast(`🎨 เปลี่ยนโทนการ์ดเป็น "${preset.label}" แล้ว!`, 'ok');
                      }}
                    >
                      <span
                        className="swatch-dot"
                        style={{
                          background: `linear-gradient(135deg, ${preset.accent}, ${preset.glow})`,
                        }}
                      />
                      <span>
                        {preset.emoji} {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Theme & Color row */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px',
                alignItems: 'center',
                marginTop: '12px',
                paddingTop: '12px',
                borderTop: '1px dashed var(--paper-line)',
              }}
            >
              <div className="seg" role="group" aria-label="โทนสีการ์ด">
                <button
                  type="button"
                  aria-pressed={cardTheme === 'dark-coquette'}
                  onClick={() => {
                    setCardTheme('dark-coquette');
                    syncGenerated(profile, images, creatorNote, contacts, 'dark-coquette');
                  }}
                >
                  ☾ Dark Coquette
                </button>
                <button
                  type="button"
                  aria-pressed={cardTheme === 'ivory-lace'}
                  onClick={() => {
                    setCardTheme('ivory-lace');
                    syncGenerated(profile, images, creatorNote, contacts, 'ivory-lace');
                  }}
                >
                  ☀ Ivory Lace
                </button>
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 700 }}>
                สีหลัก:
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => {
                    setAccentColor(e.target.value);
                    syncGenerated(profile, images, creatorNote, contacts, cardTheme, e.target.value);
                  }}
                />
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 700 }}>
                สีแสงเรือง:
                <input
                  type="color"
                  value={accentGlow}
                  onChange={(e) => {
                    setAccentGlow(e.target.value);
                    syncGenerated(
                      profile,
                      images,
                      creatorNote,
                      contacts,
                      cardTheme,
                      accentColor,
                      e.target.value
                    );
                  }}
                />
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 700 }}>
                ชื่อคลาส CSS:
                <input
                  className="field sm mono"
                  style={{ width: '120px' }}
                  value={prefix}
                  onChange={(e) => {
                    setPrefix(e.target.value);
                    syncGenerated(
                      profile,
                      images,
                      creatorNote,
                      contacts,
                      cardTheme,
                      accentColor,
                      accentGlow,
                      e.target.value
                    );
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Live Rubii Code Doctor Health Check Banner */}
      {(() => {
        const diag = diagnoseAndFixRubiiCode(htmlJs, globalCss);
        return (
          <div className={`doc-box ${diag.isHealthy ? '' : 'warn'}`}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '20px' }}>{diag.isHealthy ? '🩺✨' : '🩺⚠️'}</span>
                <b>
                  {diag.isHealthy
                    ? 'หมอตรวจโค้ด: โค้ดทั้ง 2 ช่องสะอาด 100% พร้อมวางใน Rubii ได้เลย!'
                    : `หมอตรวจโค้ดพบจุดควรซ่อม ${diag.issues.length} จุด`}
                </b>
              </div>
              <button
                type="button"
                className="jelly sm"
                onClick={() => {
                  onUpdateTwoChannels(diag.fixedHtml, diag.fixedCss, {
                    images,
                    profile,
                    creatorNote,
                    contacts,
                  });
                  onToast(
                    diag.isHealthy
                      ? '✨ โค้ดทั้ง 2 ช่องสะอาดและลิงก์รูปเป็น WebP ครบแล้ว!'
                      : '🩺 ซ่อมโค้ด แยก <style> และอัปเกรดลิงก์รูปเป็น WebP ให้อัตโนมัติแล้ว!',
                    'ok'
                  );
                }}
              >
                🪄 ซ่อมและทำความสะอาดโค้ดอัตโนมัติ
              </button>
            </div>
            {!diag.isHealthy && (
              <ul style={{ margin: '4px 0 0', paddingLeft: '20px', fontSize: '13px' }}>
                {diag.issues.map((iss) => (
                  <li key={iss.id}>{iss.title}</li>
                ))}
              </ul>
            )}
          </div>
        );
      })()}

      {/* Always show the 2 strictly separated output/edit channels */}
      <div className="split">
        <div className="paper">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              marginBottom: '6px',
            }}
          >
            <label className="lbl" htmlFor="cardHtmlJsBox" style={{ margin: 0 }}>
              ช่องที่ 1: HTML + JS (สำหรับวางในช่องคำโปรย) *
            </label>
            <span className="badge" style={{ color: '#4a2160' }}>
              ช่องคำโปรย
            </span>
          </div>
          <textarea
            id="cardHtmlJsBox"
            className="field mono"
            rows={12}
            spellCheck={false}
            placeholder={'วางโค้ดช่องที่ 1 (HTML + JS คำโปรย) ที่นี่...\nตัวอย่าง:\n<div class="my-card">\n  <h3>ชื่อตัวละคร</h3>\n  <p>คำโปรยแนะนำตัวละคร...</p>\n</div>'}
            value={htmlJs}
            onChange={(e) =>
              onUpdateTwoChannels(e.target.value, globalCss, {
                images,
                profile,
                creatorNote,
                contacts,
              })
            }
          />
          <p className="hint">
            วางในช่องคำโปรยของตัวละครได้เลย มีเฉพาะ HTML และลูกเล่นปุ่มกด JS (ไม่มี &lt;style&gt;)
          </p>
        </div>

        <div className="paper">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              marginBottom: '6px',
            }}
          >
            <label className="lbl" htmlFor="cardGlobalCssBox" style={{ margin: 0 }}>
              ช่องที่ 2: CSS ส่วนกลาง (ไม่มี &lt;style&gt;&lt;/style&gt;) *
            </label>
            <button type="button" className="btn-glass sm" onClick={handleStripStyleTag}>
              ✂ แยก/ลบ &lt;style&gt;
            </button>
          </div>
          <textarea
            id="cardGlobalCssBox"
            className="field mono"
            rows={12}
            spellCheck={false}
            placeholder={'วางโค้ดช่องที่ 2 (CSS ส่วนกลาง ห้ามใส่ <style>) ที่นี่...\nตัวอย่าง:\n.my-card {\n  border-radius: 18px;\n  padding: 16px;\n  background: rgba(36, 20, 48, 0.9);\n}'}
            value={globalCss}
            onChange={(e) =>
              onUpdateTwoChannels(htmlJs, e.target.value.replace(/<\/?style[^>]*>/gi, ''), {
                images,
                profile,
                creatorNote,
                contacts,
              })
            }
          />
          <p className="hint">
            ไม่มีแท็ก &lt;style&gt;&lt;/style&gt; ครอบ เพื่อให้นำไปวางต่อท้ายในเมนู CSS ส่วนกลางของ Rubii ได้ทันที
          </p>
        </div>
      </div>
    </div>
  );
};

