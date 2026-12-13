import React, { useMemo, useRef, useState } from 'react';
import { type CodeVariable } from '../data/seedData';
import {
  buildHueShiftColorPatch,
  shiftHexHsl,
  type SmartOverrides,
  type SmartScanResult,
} from '../utils/smartCustomizer';
import {
  buildExternalAiPrompt,
  type CardPrepSummary,
  CHARACTER_THEME_PRESETS,
  parseAndMatchRawInfo,
  requestInAppAiCardFill,
  type TargetSlot,
} from '../utils/rawInfoParser';

export interface CardWizardModalProps {
  codeTitle: string;
  prepSummary: CardPrepSummary;
  isBlueprint: boolean;
  blueprintVars: CodeVariable[];
  blueprintValues: Record<string, string>;
  smartScan: SmartScanResult;
  smartOverrides: SmartOverrides;
  hueShift: number;
  satShift: number;
  onClose: () => void;
  onSetBlueprintVal: (key: string, val: string) => void;
  onApplyBlueprintPatch: (patch: Record<string, string>) => void;
  onUpdateSmartOverride: (category: 'colors' | 'images' | 'texts', key: string, val: string) => void;
  onApplySmartColorBatch: (patches: Record<string, string>) => void;
  onApplyRawParsed: (textMatches: Record<string, string>, imageUrls: string[]) => number | void;
  onSetHueSat: (hue: number, sat: number) => void;
  onCopyPromptAndClose: (promptText: string) => void;
  onFinishAndCopyCode: () => void;
}

export const CardWizardModal: React.FC<CardWizardModalProps> = ({
  codeTitle,
  prepSummary,
  isBlueprint,
  blueprintVars,
  blueprintValues,
  smartScan,
  smartOverrides,
  hueShift,
  satShift,
  onClose,
  onSetBlueprintVal,
  onApplyBlueprintPatch,
  onUpdateSmartOverride,
  onApplySmartColorBatch,
  onApplyRawParsed,
  onSetHueSat,
  onCopyPromptAndClose,
  onFinishAndCopyCode,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [rawDraft, setRawDraft] = useState<string>('');
  const [selectedThemeId, setSelectedThemeId] = useState<string>('dark-romance');
  const [isAiWorking, setIsAiWorking] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const loreFileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadLoreFile = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      if (!text.trim()) return;
      setRawDraft(text);
      setUploadedFileName(file.name);
      const localParsed = parseAndMatchRawInfo(text, textSlots);
      const matchedCount = Object.keys(localParsed.textMatches).length;
      if (matchedCount > 0 || localParsed.imageUrls.length > 0) {
        onApplyRawParsed(localParsed.textMatches, localParsed.imageUrls);
        setStatusBanner(
          `⚡ แกะไฟล์ "${file.name}" แบบ Zero-AI สำเร็จ ${matchedCount}/${textSlots.length} ช่อง (ไม่พึ่ง AI · ไม่ติดเซนเซอร์) — ตรวจเกลาต่อในขั้นที่ 2 ได้เลย!`
        );
        setStep(2);
      } else {
        setStatusBanner(`📄 โหลดไฟล์ "${file.name}" เรียบร้อยแล้ว กดปุ่มแยกข้อมูลดิบด้านล่างได้เลย`);
      }
    };
    reader.readAsText(file, 'utf-8');
    ev.target.value = '';
  };

  const textSlots: TargetSlot[] = useMemo(() => {
    if (isBlueprint) {
      return blueprintVars
        .filter((v) => v.type !== 'color' && v.type !== 'image' && v.type !== 'gif')
        .map((v) => ({
          key: v.key,
          label: v.label,
          original: v.value,
        }));
    }
    return smartScan.texts.map((t) => ({
      key: t.original,
      label: t.label,
      original: t.original,
    }));
  }, [isBlueprint, blueprintVars, smartScan.texts]);

  const imageSlots = useMemo(() => {
    if (isBlueprint) {
      return blueprintVars
        .filter((v) => v.type === 'image' || v.type === 'gif')
        .map((v) => ({
          key: v.key,
          label: v.label,
          originalUrl: v.value,
          currentVal: blueprintValues[v.key] ?? '',
        }));
    }
    return smartScan.images.map((im) => ({
      key: im.url,
      label: im.label,
      originalUrl: im.url,
      currentVal: smartOverrides.images[im.url] ?? '',
    }));
  }, [isBlueprint, blueprintVars, blueprintValues, smartScan.images, smartOverrides.images]);

  const handleInAppGenerate = async (themeOverride?: string) => {
    const themeToUse = themeOverride || selectedThemeId;
    setIsAiWorking(true);
    setStatusBanner('✨ กำลังแต่งข้อมูลตัวละครและจัดลงช่อง [...] ให้ครบทุกช่องในเว็บ...');
    try {
      const result = await requestInAppAiCardFill({
        codeTitle,
        mode: 'generate',
        rawText: rawDraft.trim(),
        themeId: themeToUse,
        slots: textSlots,
        imageCount: imageSlots.length,
      });
      if (result.rawSheet) {
        setRawDraft(result.rawSheet);
      }
      onApplyRawParsed(result.textMatches, result.imageUrls);
      const filledCount = Object.keys(result.textMatches).length;
      setStatusBanner(
        `✓ เสกข้อมูลใส่ครบ ${filledCount} ช่องเรียบร้อย (${
          result.source === 'gemini-api' ? 'Gemini AI Server Route' : 'Smart In-App Generator'
        }) — ตรวจแก้ต่อในขั้นที่ 2 ได้เลย!`
      );
      setStep(2);
    } finally {
      setIsAiWorking(false);
    }
  };

  const handleInAppOrganizeRaw = async () => {
    if (!rawDraft.trim()) {
      await handleInAppGenerate(selectedThemeId);
      return;
    }
    setIsAiWorking(true);
    setStatusBanner('🪄 กำลังแยกแยะข้อมูลดิบและจับคู่ลงช่อง [...] อัตโนมัติ...');
    try {
      // First run fast local parser, then enrich via server AI route if needed
      const localParsed = parseAndMatchRawInfo(rawDraft, textSlots);
      const localCount = Object.keys(localParsed.textMatches).length;
      if (localCount >= Math.max(1, Math.floor(textSlots.length * 0.45)) || (rawDraft.trim().length >= 120 && localCount >= 2)) {
        onApplyRawParsed(localParsed.textMatches, localParsed.imageUrls);
        setStatusBanner(`⚡ แยกข้อมูลดิบแบบ Zero-AI ลงช่องสำเร็จ ${localCount}/${textSlots.length} ช่อง (เร็วทันที · ไม่พึ่ง AI)!`);
        setStep(2);
        return;
      }
      const aiResult = await requestInAppAiCardFill({
        codeTitle,
        mode: 'organize',
        rawText: rawDraft,
        themeId: selectedThemeId,
        slots: textSlots,
        imageCount: imageSlots.length,
      });
      const mergedText = { ...aiResult.textMatches, ...localParsed.textMatches };
      const mergedImgs = localParsed.imageUrls.length > 0 ? localParsed.imageUrls : aiResult.imageUrls;
      onApplyRawParsed(mergedText, mergedImgs);
      setStatusBanner(`✓ จัดระเบียบและเติมข้อมูลลงช่องครบ ${Object.keys(mergedText).length} ช่องแล้ว!`);
      setStep(2);
    } finally {
      setIsAiWorking(false);
    }
  };

  return (
    <div className="ju-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="ju-modal-card paper lace" onClick={(e) => e.stopPropagation()}>
        <div className="ju-modal-head">
          <div>
            <h3 className="cute" style={{ margin: 0, fontSize: '18px', color: '#3b1954' }}>
              🪄 ผู้ช่วยกรอกข้อมูลทีละขั้น · {codeTitle}
            </h3>
            <p className="muted small" style={{ margin: '2px 0 0' }}>
              ต้องใช้รูป {prepSummary.imageCount} ใบ · ข้อมูลตัวละคร {prepSummary.textCount} ช่อง (สร้างและแยกข้อมูลจบในเว็บได้เลย)
            </p>
          </div>
          <button type="button" className="btn-glass sm" onClick={onClose} aria-label="ปิดหน้าต่าง">
            ✕ ปิด
          </button>
        </div>

        {/* Step Indicator Pills */}
        <div className="ju-wizard-steps" role="tablist">
          <button
            type="button"
            className={`ju-step-tab ${step === 1 ? 'active' : ''}`}
            onClick={() => setStep(1)}
          >
            1. เสกข้อมูล / วางข้อมูลดิบ
          </button>
          <button
            type="button"
            className={`ju-step-tab ${step === 2 ? 'active' : ''}`}
            onClick={() => setStep(2)}
          >
            2. ตรวจช่องข้อมูล ({textSlots.length})
          </button>
          <button
            type="button"
            className={`ju-step-tab ${step === 3 ? 'active' : ''}`}
            onClick={() => setStep(3)}
          >
            3. รูปภาพ ({imageSlots.length}) & โทนสี
          </button>
        </div>

        {statusBanner && (
          <div
            style={{
              margin: '0 0 10px',
              padding: '8px 12px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(244, 184, 212, 0.35), rgba(216, 180, 254, 0.35))',
              border: '1px solid rgba(192, 132, 252, 0.45)',
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#4a2160',
            }}
          >
            {statusBanner}
          </div>
        )}

        <div className="ju-modal-body">
          {step === 1 && (
            <div style={{ display: 'grid', gap: '12px' }}>
              {/* In-App Character Generator Box (Zero external AI required) */}
              <div
                className="ju-prep-guide-box"
                style={{
                  background: 'linear-gradient(145deg, rgba(255,245,251,0.92), rgba(243,232,255,0.92))',
                  border: '1.5px solid rgba(192, 132, 252, 0.45)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                  <b style={{ color: '#4a2160', fontSize: '13.5px' }}>
                    ✨ ไม่มีข้อมูลมาก่อน? เลือกแนวตัวละครแล้วเสกข้อมูลลงช่อง [...] ในเว็บได้เลย!
                  </b>
                  <span className="badge" style={{ background: '#ede9fe', color: '#5b21b6', fontSize: '11px' }}>
                    ไม่ต้องออกไปก๊อป AI ข้างนอก
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                  {CHARACTER_THEME_PRESETS.map((preset) => {
                    const active = selectedThemeId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        className={active ? 'jelly sm' : 'btn-glass sm'}
                        style={{ fontSize: '12px', padding: '5px 10px' }}
                        disabled={isAiWorking}
                        onClick={() => {
                          setSelectedThemeId(preset.id);
                          void handleInAppGenerate(preset.id);
                        }}
                      >
                        {preset.icon} {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#3b1954' }}>
                  📝 อัปโหลดไฟล์หลังบ้าน (.txt / .md) หรือวางข้อมูลดิบ (ระบบ Zero-AI แยกเข้าช่อง <code>[...]</code> ให้อัตโนมัติ):
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <input
                    ref={loreFileInputRef}
                    type="file"
                    accept=".txt,.md,text/plain,text/markdown"
                    style={{ display: 'none' }}
                    onChange={handleUploadLoreFile}
                  />
                  <button
                    type="button"
                    className="btn-glass sm"
                    style={{ fontSize: '12px', padding: '5px 11px' }}
                    onClick={() => loreFileInputRef.current?.click()}
                  >
                    📄 อัปโหลดไฟล์ตัวละคร (.txt / .md)
                  </button>
                  {uploadedFileName && (
                    <span className="badge" style={{ fontSize: '11px', background: '#fce7f3', color: '#9d174d' }}>
                      ✓ {uploadedFileName}
                    </span>
                  )}
                </div>
              </div>
              <label style={{ display: 'grid', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#3b1954' }}>
                <textarea
                  className="field"
                  rows={6}
                  value={rawDraft}
                  onChange={(e) => setRawDraft(e.target.value)}
                  placeholder={
                    'พิมพ์แค่ไอเดียสั้นๆ เช่น "แวมไพร์บรรณารักษ์ปากแข็งแต่คลั่งรัก"\nหรือวางประวัติตัวละครยาวๆ / รูปแบบ หัวข้อ: ข้อมูล ที่นี่ได้เลย:\nชื่อตัวละคร: คาเอล น็อกทิส\nอายุ: 24 ปี\nส่วนสูง: 188 cm\nMBTI: INTJ\nนิสัย: สุขุม เย็นชา แต่อ่อนโยนกับเธอคนเดียว\nรูปที่ 1: https://...'
                  }
                  style={{ fontSize: '12.5px', lineHeight: 1.55 }}
                />
              </label>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="jelly sm"
                    disabled={isAiWorking}
                    onClick={() => void handleInAppOrganizeRaw()}
                  >
                    {isAiWorking
                      ? '⏳ กำลังจัดข้อมูลลงช่อง...'
                      : rawDraft.trim()
                      ? '🪄 แยกข้อมูลดิบ / แต่งเพิ่มลงช่องอัตโนมัติ'
                      : '✨ เสกข้อมูลตัวละครลงทุกช่องทันที'}
                  </button>
                  <button
                    type="button"
                    className="btn-glass sm"
                    disabled={isAiWorking}
                    onClick={() => {
                      const promptText = buildExternalAiPrompt(codeTitle, textSlots, imageSlots.length);
                      onCopyPromptAndClose(promptText);
                    }}
                  >
                    📋 ก๊อปโพย Prompt (เผื่อใช้ข้างนอก)
                  </button>
                </div>
                <button
                  type="button"
                  className="btn-glass sm"
                  onClick={() => setStep(2)}
                >
                  ข้ามไปพิมพ์เองทีละช่อง →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'grid', gap: '10px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  flexWrap: 'wrap',
                  marginBottom: '2px',
                }}
              >
                <span style={{ fontSize: '12px', color: '#5e3a73' }}>
                  💡 ตรวจสอบหรือแก้ไขข้อความแต่ละช่องของการ์ด พรีวิวด้านหลังจะเปลี่ยนตามทันที
                </span>
                <button
                  type="button"
                  className="btn-glass sm"
                  style={{ fontSize: '11.5px', padding: '4px 10px' }}
                  disabled={isAiWorking}
                  onClick={() => void handleInAppGenerate(selectedThemeId)}
                >
                  ✨ เติมช่องที่ยังว่างให้อัตโนมัติ
                </button>
              </div>
              <div className="ju-wizard-grid">
                {textSlots.map((slot, idx) => {
                  const cleanLabel = slot.label
                    .replace(/^📝\s*ช่องกรอก\s*/, '')
                    .replace(/^ข้อความ\s*#\d+:\s*/, '')
                    .trim();
                  const currentVal = isBlueprint
                    ? blueprintValues[slot.key] ?? ''
                    : smartOverrides.texts[slot.key] ?? '';
                  const isLong = slot.original.length > 55 || currentVal.length > 55;
                  return (
                    <label
                      key={`${slot.key}-${idx}`}
                      className="ju-wiz-field"
                      style={isLong ? { gridColumn: '1 / -1' } : undefined}
                    >
                      <span className="ju-wiz-label">
                        {idx + 1}. {cleanLabel}
                      </span>
                      {isLong ? (
                        <textarea
                          className="field sm"
                          rows={2}
                          value={currentVal}
                          placeholder={slot.original}
                          onChange={(e) => {
                            if (isBlueprint) onSetBlueprintVal(slot.key, e.target.value);
                            else onUpdateSmartOverride('texts', slot.key, e.target.value);
                          }}
                        />
                      ) : (
                        <input
                          className="field sm"
                          value={currentVal}
                          placeholder={slot.original}
                          onChange={(e) => {
                            if (isBlueprint) onSetBlueprintVal(slot.key, e.target.value);
                            else onUpdateSmartOverride('texts', slot.key, e.target.value);
                          }}
                        />
                      )}
                    </label>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                <button type="button" className="btn-glass sm" onClick={() => setStep(1)}>
                  ← กลับไปหน้าเสก/วางข้อมูลดิบ
                </button>
                <button type="button" className="jelly sm" onClick={() => setStep(3)}>
                  ถัดไป: รูปภาพ & สี →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'grid', gap: '14px' }}>
              {imageSlots.length > 0 && (
                <div style={{ display: 'grid', gap: '8px' }}>
                  <b style={{ fontSize: '13px', color: '#3b1954' }}>
                    🖼 ลิงก์รูปภาพ ({imageSlots.length} รูป)
                  </b>
                  <div className="ju-wizard-grid">
                    {imageSlots.map((im, idx) => (
                      <label key={`${im.key}-${idx}`} className="ju-wiz-field">
                        <span className="ju-wiz-label">
                          รูปที่ {idx + 1}: {im.label}
                        </span>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          <img
                            src={im.currentVal || im.originalUrl}
                            alt=""
                            loading="lazy"
                            style={{
                              width: '34px',
                              height: '34px',
                              borderRadius: '8px',
                              objectFit: 'cover',
                              border: '1px solid rgba(160,120,190,0.35)',
                              flexShrink: 0,
                            }}
                          />
                          <input
                            className="field sm"
                            value={im.currentVal}
                            placeholder="วางลิงก์รูป https://..."
                            onChange={(e) => {
                              if (isBlueprint) onSetBlueprintVal(im.key, e.target.value);
                              else onUpdateSmartOverride('images', im.key, e.target.value);
                            }}
                          />
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Wheel / Hue Shift Slider */}
              <div className="ju-prep-guide-box">
                <b style={{ fontSize: '13px', color: '#3b1954' }}>
                  🎨 หมุนวงล้อเปลี่ยนโทนสีทั้งการ์ด (Hue & Saturation)
                </b>
                <div style={{ display: 'grid', gap: '8px', marginTop: '8px' }}>
                  <label className="ju-slider-row">
                    <span>โทนสี (Hue: {hueShift > 0 ? `+${hueShift}` : hueShift}°)</span>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={hueShift}
                      className="ju-hue-range"
                      onChange={(e) => {
                        const nextHue = Number(e.target.value);
                        onSetHueSat(nextHue, satShift);
                        if (isBlueprint) {
                          const patch: Record<string, string> = {};
                          blueprintVars
                            .filter((v) => v.type === 'color')
                            .forEach((cv) => {
                              patch[cv.key] = shiftHexHsl(cv.value, nextHue, satShift);
                            });
                          onApplyBlueprintPatch(patch);
                        } else {
                          const patches = buildHueShiftColorPatch(smartScan.colors, nextHue, satShift);
                          onApplySmartColorBatch(patches);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                <button type="button" className="btn-glass sm" onClick={() => setStep(2)}>
                  ← ย้อนกลับ
                </button>
                <button type="button" className="jelly sm" onClick={onFinishAndCopyCode}>
                  ✓ เสร็จสิ้น & คัดลอกโค้ดไปวางใน Rubii
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
