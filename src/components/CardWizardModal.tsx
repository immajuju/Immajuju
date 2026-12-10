import React, { useState } from 'react';
import type { SmartOverrides, SmartScanResult } from '../utils/smartCustomizer';
import { buildHueShiftColorPatch, shiftHexHsl } from '../utils/smartCustomizer';
import { toFastWebp } from '../utils/rubiiHelpers';
import {
  buildAiPromptForCard,
  parseRawCharacterInfo,
  type CardPrepSummary,
} from '../utils/rawInfoParser';

interface BlueprintVar {
  key: string;
  label: string;
  type: string;
  value: string;
  group?: string;
  placeholder?: string;
}

export interface CardWizardModalProps {
  codeTitle: string;
  prepSummary: CardPrepSummary;
  isBlueprint: boolean;
  blueprintVars: BlueprintVar[];
  blueprintValues: Record<string, string>;
  smartScan: SmartScanResult;
  smartOverrides: SmartOverrides;
  hueShift: number;
  satShift: number;
  onClose: () => void;
  onSetBlueprintVal: (key: string, val: string) => void;
  onApplyBlueprintPatch: (patch: Record<string, string>) => void;
  onUpdateSmartOverride: (kind: 'colors' | 'images' | 'texts', key: string, val: string) => void;
  onApplySmartColorBatch: (patch: Record<string, string>) => void;
  onApplyRawParsed: (textMatches: Record<string, string>, imageUrls: string[]) => number;
  onHueSatChange: (hue: number, sat: number) => void;
  onCopyText: (text: string, msg: string) => void;
  onCopyAll: () => void;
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
  onHueSatChange,
  onCopyText,
  onCopyAll,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [rawDraft, setRawDraft] = useState<string>('');
  const [lastMatched, setLastMatched] = useState<number | null>(null);

  const bpTextVars = blueprintVars.filter((v) => v.type !== 'color' && v.type !== 'image');
  const bpImgVars = blueprintVars.filter((v) => v.type === 'image');
  const bpColorVars = blueprintVars.filter((v) => v.type === 'color');

  const applyWheelToCard = (nextHue: number, nextSat: number) => {
    onHueSatChange(nextHue, nextSat);
    if (isBlueprint) {
      const patch: Record<string, string> = {};
      bpColorVars.forEach((cv) => {
        patch[cv.key] = shiftHexHsl(cv.value, nextHue, nextSat);
      });
      onApplyBlueprintPatch(patch);
    } else {
      onApplySmartColorBatch(buildHueShiftColorPatch(smartScan.colors, nextHue, nextSat));
    }
  };

  const handleParseRaw = () => {
    if (!rawDraft.trim()) return;
    const res = parseRawCharacterInfo(rawDraft, prepSummary.slots);
    const applied = onApplyRawParsed(res.textMatches, res.imageUrls);
    setLastMatched(applied);
    if (applied > 0) {
      setStep(2);
    }
  };

  return (
    <div className="ju-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="ju-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="ju-modal-head">
          <div>
            <h3 className="cute" style={{ margin: 0, fontSize: '18.5px' }}>
              🪄 ผู้ช่วยกรอกการ์ดทีละขั้น
            </h3>
            <p className="muted small" style={{ margin: '2px 0 0' }}>
              {codeTitle}
            </p>
          </div>
          <button type="button" className="btn-glass sm" onClick={onClose} aria-label="ปิดหน้าต่าง">
            ✕
          </button>
        </div>

        <div className="ju-stepper" style={{ marginBottom: '12px' }}>
          {[
            { n: 1 as const, label: '1. เตรียมข้อมูล' },
            { n: 2 as const, label: `2. ข้อความ (${prepSummary.textCount})` },
            { n: 3 as const, label: `3. รูป (${prepSummary.imageCount})` },
            { n: 4 as const, label: '4. สี & จบ' },
          ].map((s) => (
            <button
              key={s.n}
              type="button"
              className={`ju-step-pill ${step === s.n ? 'is-on' : ''}`}
              onClick={() => setStep(s.n)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="ju-modal-body">
          {/* STEP 1: PREP CHECKLIST + RAW DATA SMART PARSER */}
          {step === 1 && (
            <div style={{ display: 'grid', gap: '12px' }}>
              {/* Card Prep Checklist */}
              <div className="ju-prep-box">
                <div className="ju-prep-title">📋 สิ่งที่ควรเตรียมสำหรับการ์ดใบนี้</div>
                <ul className="ju-prep-list">
                  <li>
                    <strong>ลิงก์รูปภาพ:</strong>{' '}
                    {prepSummary.imageCount > 0
                      ? `ต้องใช้ ${prepSummary.imageCount} ใบ (${prepSummary.imageLabels.slice(0, 3).join(', ')}${prepSummary.imageLabels.length > 3 ? ' ...' : ''})`
                      : 'ไม่ต้องใช้รูปภาพ'}
                  </li>
                  <li>
                    <strong>ข้อมูลในการ์ด ({prepSummary.textCount} ช่อง):</strong>{' '}
                    {prepSummary.essentialTopics.length > 0
                      ? `${prepSummary.essentialTopics.join(', ')}${prepSummary.textCount > prepSummary.essentialTopics.length ? ' และรายละเอียดอื่นๆ' : ''}`
                      : 'การ์ดนี้พร้อมใช้งานทันที'}
                  </li>
                </ul>
              </div>

              {/* Raw Data Smart Parser */}
              <div className="ju-raw-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '13.5px', color: '#4a2160' }}>
                    ⚡ มีข้อมูลดิบอยู่แล้ว? วางตรงนี้ให้ระบบแยกเข้าช่องให้อัตโนมัติ
                  </strong>
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={() => {
                      const promptTxt = buildAiPromptForCard(codeTitle, prepSummary);
                      onCopyText(
                        promptTxt,
                        '📋 คัดลอกโพยช่องการ์ดนี้แล้ว! เอาไปวางให้ AI ช่วยคิดข้อมูลตัวละครแล้วก๊อปกลับมาวางช่องนี้ได้เลย'
                      );
                    }}
                  >
                    📋 ก๊อปโพยไปให้ AI ช่วยคิดข้อมูล
                  </button>
                </div>
                <p className="muted small" style={{ margin: 0 }}>
                  ยังไม่มีข้อมูลมาก่อน? กดปุ่มก๊อปโพยด้านบนไปให้ AI ช่วยแต่งให้ หรือพิมพ์ข้อมูลแบบ <code>ชื่อ: ...</code> ทีละบรรทัดแล้วกดแยกช่องได้เลย
                </p>
                <textarea
                  className="field"
                  rows={5}
                  value={rawDraft}
                  onChange={(e) => setRawDraft(e.target.value)}
                  placeholder={'ตัวอย่าง:\nชื่อตัวละคร: คชา\nอายุ: 25\nส่วนสูง: 184 ซม.\nMBTI: ENTP-A\nประโยคเด็ด: อย่าไว้ใจคนยิ้มง่าย\nhttps://ลิงก์รูปของคุณ.jpg'}
                  style={{ fontSize: '13px' }}
                />
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="jelly sm"
                    disabled={!rawDraft.trim()}
                    onClick={handleParseRaw}
                  >
                    ⚡ แยกข้อมูลดิบลงช่องการ์ดอัตโนมัติ
                  </button>
                  <button type="button" className="btn-glass sm" onClick={() => setStep(2)}>
                    ข้ามไปกรอกทีละช่องเอง →
                  </button>
                </div>
                {lastMatched === 0 && (
                  <p className="muted small" style={{ margin: 0, color: '#b91c1c' }}>
                    ยังจับคู่ช่องไม่เจอ ลองใส่เครื่องหมายโคลอน เช่น <code>ชื่อ: ...</code> หรือกดข้ามไปกรอกทีละช่องได้เลยครับ
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: TEXT SLOTS */}
          {step === 2 && (
            <div style={{ display: 'grid', gap: '10px', maxHeight: '48vh', overflowY: 'auto', paddingRight: '2px' }}>
              {isBlueprint ? (
                bpTextVars.length > 0 ? (
                  bpTextVars.map((v) => {
                    const cur = blueprintValues[v.key] ?? '';
                    return (
                      <label key={v.key} className="ju-mini-lbl">
                        <span>{v.label}</span>
                        <input
                          className="field sm"
                          value={cur && cur !== v.value ? cur : ''}
                          onChange={(e) => onSetBlueprintVal(v.key, e.target.value || v.value)}
                          placeholder={v.value}
                        />
                      </label>
                    );
                  })
                ) : (
                  <p className="muted small">การ์ดนี้ไม่มีช่องข้อความให้กรอก กดถัดไปได้เลย</p>
                )
              ) : smartScan.texts.length > 0 ? (
                smartScan.texts.map((t) => (
                  <label key={t.original} className="ju-mini-lbl">
                    <span>{t.label}</span>
                    <input
                      className="field sm"
                      value={smartOverrides.texts[t.original] || ''}
                      onChange={(e) => onUpdateSmartOverride('texts', t.original, e.target.value)}
                      placeholder={t.original}
                    />
                  </label>
                ))
              ) : (
                <p className="muted small">ไม่พบช่องข้อความในโค้ดนี้ กดถัดไปได้เลย</p>
              )}
            </div>
          )}

          {/* STEP 3: IMAGES */}
          {step === 3 && (
            <div style={{ display: 'grid', gap: '10px', maxHeight: '48vh', overflowY: 'auto', paddingRight: '2px' }}>
              {prepSummary.imageCount > 0 && (
                <div className="muted small" style={{ fontWeight: 700 }}>
                  การ์ดนี้ใช้ลิงก์รูปทั้งหมด {prepSummary.imageCount} ใบ
                </div>
              )}
              {isBlueprint ? (
                bpImgVars.length > 0 ? (
                  bpImgVars.map((v, idx) => {
                    const cur = blueprintValues[v.key] ?? v.value;
                    return (
                      <div key={v.key} className="ju-img-row">
                        <img src={toFastWebp(cur)} alt={v.label} className="ju-img-thumb" />
                        <label className="ju-mini-lbl" style={{ flex: 1 }}>
                          <span>ใบที่ {idx + 1}: {v.label}</span>
                          <input
                            className="field sm"
                            value={cur !== v.value ? cur : ''}
                            onChange={(e) => onSetBlueprintVal(v.key, e.target.value || v.value)}
                            placeholder="วางลิงก์รูปใหม่ (https://...)"
                          />
                        </label>
                      </div>
                    );
                  })
                ) : (
                  <p className="muted small">การ์ดนี้ไม่ต้องใช้ลิงก์รูป กดถัดไปเพื่อจูนสีได้เลย</p>
                )
              ) : smartScan.images.length > 0 ? (
                smartScan.images.map((img, idx) => {
                  const cur = smartOverrides.images[img.url] || '';
                  return (
                    <div key={img.url} className="ju-img-row">
                      <img src={toFastWebp(cur.trim() || img.url)} alt={img.label} className="ju-img-thumb" />
                      <label className="ju-mini-lbl" style={{ flex: 1 }}>
                        <span>ใบที่ {idx + 1}: {img.label}</span>
                        <input
                          className="field sm"
                          value={cur}
                          onChange={(e) => onUpdateSmartOverride('images', img.url, e.target.value)}
                          placeholder="วางลิงก์รูปใหม่ (https://...)"
                        />
                      </label>
                    </div>
                  );
                })
              ) : (
                <p className="muted small">โค้ดนี้ไม่ต้องใช้ลิงก์รูป กดถัดไปเพื่อจูนสีได้เลย</p>
              )}
            </div>
          )}

          {/* STEP 4: COLOR WHEEL + FINISH */}
          {step === 4 && (
            <div style={{ display: 'grid', gap: '12px', maxHeight: '48vh', overflowY: 'auto', paddingRight: '2px' }}>
              <div className="ju-wheel-box">
                <div className="ju-wheel-head">
                  <span>วงล้อหมุนเฉดสีทั้งการ์ด</span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => applyWheelToCard(Math.floor(Math.random() * 320) - 160, satShift)}
                    >
                      สุ่มองศาสี
                    </button>
                    {(hueShift !== 0 || satShift !== 0) && (
                      <button
                        type="button"
                        className="btn-glass sm"
                        onClick={() => applyWheelToCard(0, 0)}
                      >
                        รีเซ็ตสี
                      </button>
                    )}
                  </div>
                </div>
                <label className="ju-slider-row">
                  <span>หมุนเฉด ({hueShift > 0 ? `+${hueShift}` : hueShift}°)</span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={hueShift}
                    className="ju-hue-range"
                    onChange={(e) => applyWheelToCard(Number(e.target.value), satShift)}
                  />
                </label>
                <label className="ju-slider-row">
                  <span>ความสด ({satShift > 0 ? `+${satShift}` : satShift}%)</span>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    value={satShift}
                    className="ju-sat-range"
                    onChange={(e) => applyWheelToCard(hueShift, Number(e.target.value))}
                  />
                </label>
              </div>

              {(isBlueprint ? bpColorVars : smartScan.colors).length > 0 && (
                <div style={{ display: 'grid', gap: '6px' }}>
                  <span className="muted small" style={{ fontWeight: 700 }}>แตะแก้รายสีเพิ่มเติม</span>
                  <div className="ju-color-mini-grid">
                    {isBlueprint
                      ? bpColorVars.map((cv) => {
                          const cur = blueprintValues[cv.key] ?? cv.value;
                          return (
                            <label key={cv.key} className="ju-color-mini-item">
                              <input
                                type="color"
                                value={/^#[0-9a-f]{6}$/i.test(cur) ? cur : '#f2b5ce'}
                                onChange={(e) => onSetBlueprintVal(cv.key, e.target.value)}
                              />
                              <span>{cv.label}</span>
                            </label>
                          );
                        })
                      : smartScan.colors.map((c) => {
                          const cur = smartOverrides.colors[c.hex] || c.hex;
                          return (
                            <label key={c.hex} className="ju-color-mini-item">
                              <input
                                type="color"
                                value={/^#[0-9a-f]{6}$/i.test(cur) ? cur : '#f2b5ce'}
                                onChange={(e) => onUpdateSmartOverride('colors', c.hex, e.target.value)}
                              />
                              <span>{c.label}</span>
                            </label>
                          );
                        })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="ju-modal-foot">
            {step > 1 ? (
              <button type="button" className="btn-glass sm" onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}>
                ← ย้อนกลับ
              </button>
            ) : (
              <span />
            )}
            <div style={{ display: 'flex', gap: '8px' }}>
              {step < 4 ? (
                <button type="button" className="jelly sm" onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}>
                  ถัดไป →
                </button>
              ) : (
                <>
                  <button type="button" className="btn-glass sm" onClick={onClose}>
                    ดูพรีวิว
                  </button>
                  <button
                    type="button"
                    className="jelly sm"
                    onClick={() => {
                      onCopyAll();
                      onClose();
                    }}
                  >
                    ⧉ คัดลอกโค้ดเลย
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
