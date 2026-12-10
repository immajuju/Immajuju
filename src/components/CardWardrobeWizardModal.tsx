import React, { useState } from 'react';
import type { SmartOverrides, SmartScanResult } from '../utils/smartCustomizer';
import { buildHueShiftColorPatch, shiftHexHsl } from '../utils/smartCustomizer';
import { toFastWebp } from '../utils/rubiiHelpers';
import {
  createEmptyCharacterProfile,
  type CharacterProfile,
} from '../utils/characterWardrobe';

interface BlueprintVar {
  key: string;
  label: string;
  type: string;
  value: string;
  group?: string;
  placeholder?: string;
}

export interface CardWardrobeWizardModalProps {
  mode: 'wardrobe' | 'wizard';
  codeTitle: string;
  isBlueprint: boolean;
  blueprintVars: BlueprintVar[];
  blueprintValues: Record<string, string>;
  smartScan: SmartScanResult;
  smartOverrides: SmartOverrides;
  profiles: CharacterProfile[];
  activeProfileId: string | null;
  hueShift: number;
  satShift: number;
  onClose: () => void;
  onSwitchMode: (mode: 'wardrobe' | 'wizard') => void;
  onApplyProfile: (profile: CharacterProfile) => void;
  onSaveProfile: (profile: CharacterProfile) => void;
  onDeleteProfile: (id: string) => void;
  onSetBlueprintVal: (key: string, val: string) => void;
  onApplyBlueprintPatch: (patch: Record<string, string>) => void;
  onUpdateSmartOverride: (kind: 'colors' | 'images' | 'texts', key: string, val: string) => void;
  onApplySmartColorBatch: (patch: Record<string, string>) => void;
  onHueSatChange: (hue: number, sat: number) => void;
  onCopyAll: () => void;
}

export const CardWardrobeWizardModal: React.FC<CardWardrobeWizardModalProps> = ({
  mode,
  codeTitle,
  isBlueprint,
  blueprintVars,
  blueprintValues,
  smartScan,
  smartOverrides,
  profiles,
  activeProfileId,
  hueShift,
  satShift,
  onClose,
  onSwitchMode,
  onApplyProfile,
  onSaveProfile,
  onDeleteProfile,
  onSetBlueprintVal,
  onApplyBlueprintPatch,
  onUpdateSmartOverride,
  onApplySmartColorBatch,
  onHueSatChange,
  onCopyAll,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [editingProfile, setEditingProfile] = useState<CharacterProfile | null>(null);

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

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile || !editingProfile.name.trim()) return;
    onSaveProfile({ ...editingProfile, updatedAt: Date.now() });
    setEditingProfile(null);
  };

  return (
    <div className="ju-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="ju-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="ju-modal-head">
          <div>
            <h3 className="cute" style={{ margin: 0, fontSize: '18.5px' }}>
              {mode === 'wardrobe' ? '👗 ตู้ตัวละครของฉัน' : '🪄 ผู้ช่วยกรอกการ์ดทีละขั้น'}
            </h3>
            <p className="muted small" style={{ margin: '2px 0 0' }}>
              {mode === 'wardrobe'
                ? 'เก็บข้อมูลตัวละครไว้ครั้งเดียว สวมลงการ์ดไหนในเว็บจูก็ได้ในคลิกเดียว'
                : `กำลังช่วยเตรียมการ์ด: ${codeTitle}`}
            </p>
          </div>
          <button type="button" className="btn-glass sm" onClick={onClose} aria-label="ปิดหน้าต่าง">
            ✕
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="seg" style={{ width: '100%', marginBottom: '12px' }}>
          <button
            type="button"
            style={{ flex: 1 }}
            aria-pressed={mode === 'wardrobe'}
            onClick={() => {
              setEditingProfile(null);
              onSwitchMode('wardrobe');
            }}
          >
            👗 ตู้ตัวละคร ({profiles.length})
          </button>
          <button
            type="button"
            style={{ flex: 1 }}
            aria-pressed={mode === 'wizard'}
            onClick={() => {
              setEditingProfile(null);
              onSwitchMode('wizard');
            }}
          >
            🪄 กรอกการ์ดทีละขั้น
          </button>
        </div>

        {/* ==================== MODE 1: CHARACTER WARDROBE ==================== */}
        {mode === 'wardrobe' && (
          <div className="ju-modal-body">
            {editingProfile ? (
              <form onSubmit={handleSaveEditor} style={{ display: 'grid', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '14px', color: '#4a2160' }}>
                    {profiles.some((p) => p.id === editingProfile.id) ? 'แก้ไขโปรไฟล์ตัวละคร' : 'สร้างตัวละครใหม่เข้าตู้'}
                  </strong>
                  <button type="button" className="btn-glass sm" onClick={() => setEditingProfile(null)}>
                    ยกเลิก
                  </button>
                </div>
                <div className="ju-form-2col">
                  <label className="ju-mini-lbl">
                    <span>ชื่อตัวละคร *</span>
                    <input
                      className="field sm"
                      required
                      value={editingProfile.name}
                      onChange={(e) => setEditingProfile({ ...editingProfile, name: e.target.value })}
                      placeholder="เช่น Kael Noctis"
                    />
                  </label>
                  <label className="ju-mini-lbl">
                    <span>ชื่อเล่น / โค้ดเนม</span>
                    <input
                      className="field sm"
                      value={editingProfile.nickname}
                      onChange={(e) => setEditingProfile({ ...editingProfile, nickname: e.target.value })}
                      placeholder="เช่น เคล"
                    />
                  </label>
                  <label className="ju-mini-lbl">
                    <span>อายุ</span>
                    <input
                      className="field sm"
                      value={editingProfile.age}
                      onChange={(e) => setEditingProfile({ ...editingProfile, age: e.target.value })}
                      placeholder="เช่น 24"
                    />
                  </label>
                  <label className="ju-mini-lbl">
                    <span>MBTI</span>
                    <input
                      className="field sm"
                      value={editingProfile.mbti}
                      onChange={(e) => setEditingProfile({ ...editingProfile, mbti: e.target.value })}
                      placeholder="เช่น INTJ-A"
                    />
                  </label>
                  <label className="ju-mini-lbl">
                    <span>วันเกิด</span>
                    <input
                      className="field sm"
                      value={editingProfile.birthday}
                      onChange={(e) => setEditingProfile({ ...editingProfile, birthday: e.target.value })}
                      placeholder="เช่น 14 ก.พ."
                    />
                  </label>
                  <label className="ju-mini-lbl">
                    <span>ส่วนสูง</span>
                    <input
                      className="field sm"
                      value={editingProfile.height}
                      onChange={(e) => setEditingProfile({ ...editingProfile, height: e.target.value })}
                      placeholder="เช่น 183 ซม."
                    />
                  </label>
                </div>
                <label className="ju-mini-lbl">
                  <span>อาชีพ / คณะ / บทบาท</span>
                  <input
                    className="field sm"
                    value={editingProfile.role}
                    onChange={(e) => setEditingProfile({ ...editingProfile, role: e.target.value })}
                    placeholder="เช่น วิศวะคอมพิวเตอร์ ปี 3"
                  />
                </label>
                <label className="ju-mini-lbl">
                  <span>ประโยคเด็ด / คำคมประจำตัว</span>
                  <input
                    className="field sm"
                    value={editingProfile.quote}
                    onChange={(e) => setEditingProfile({ ...editingProfile, quote: e.target.value })}
                    placeholder="เช่น อย่าไว้ใจคนยิ้มง่าย"
                  />
                </label>
                <label className="ju-mini-lbl">
                  <span>ลิงก์รูปประจำตัว (Avatar URL)</span>
                  <input
                    className="field sm"
                    value={editingProfile.avatarUrl}
                    onChange={(e) => setEditingProfile({ ...editingProfile, avatarUrl: e.target.value })}
                    placeholder="https://..."
                  />
                </label>
                <div className="ju-wheel-box">
                  <div className="ju-wheel-head">
                    <span>องศาสีประจำตัวละครนี้</span>
                    <span className="muted small">{editingProfile.hueShift}° / {editingProfile.satShift}%</span>
                  </div>
                  <label className="ju-slider-row">
                    <span>หมุนเฉด</span>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={editingProfile.hueShift}
                      className="ju-hue-range"
                      onChange={(e) => setEditingProfile({ ...editingProfile, hueShift: Number(e.target.value) })}
                    />
                  </label>
                  <label className="ju-slider-row">
                    <span>ความสด</span>
                    <input
                      type="range"
                      min={-40}
                      max={40}
                      value={editingProfile.satShift}
                      className="ju-sat-range"
                      onChange={(e) => setEditingProfile({ ...editingProfile, satShift: Number(e.target.value) })}
                    />
                  </label>
                </div>
                <button type="submit" className="jelly sm" style={{ width: '100%' }}>
                  💾 บันทึกตัวละครเข้าตู้
                </button>
              </form>
            ) : (
              <div style={{ display: 'grid', gap: '10px' }}>
                <button
                  type="button"
                  className="jelly sm"
                  onClick={() => setEditingProfile(createEmptyCharacterProfile())}
                >
                  + สร้างโปรไฟล์ตัวละครใหม่
                </button>

                {profiles.length === 0 ? (
                  <div className="ju-empty-wardrobe">
                    <p style={{ margin: '0 0 6px', fontWeight: 700 }}>ยังไม่มีตัวละครในตู้เลย</p>
                    <p className="muted small" style={{ margin: 0 }}>
                      กดสร้างตัวละครไว้ครั้งเดียว พอกลับมาเปิดการ์ดใบอื่นในเว็บจู แค่แตะชื่อตัวละครข้อมูลจะสวมลงการ์ดให้ทันที
                    </p>
                  </div>
                ) : (
                  <div className="ju-wardrobe-list">
                    {profiles.map((p) => {
                      const isActive = activeProfileId === p.id;
                      return (
                        <div key={p.id} className={`ju-char-card ${isActive ? 'is-active' : ''}`}>
                          <div className="ju-char-main">
                            {p.avatarUrl ? (
                              <img src={toFastWebp(p.avatarUrl)} alt={p.name} className="ju-char-ava" />
                            ) : (
                              <div className="ju-char-ava placeholder">
                                {(p.nickname || p.name || '?').slice(0, 1).toUpperCase()}
                              </div>
                            )}
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div className="ju-char-name">
                                {p.name} {p.nickname ? <span className="muted small">({p.nickname})</span> : null}
                              </div>
                              <div className="muted small" style={{ lineHeight: 1.4 }}>
                                {[p.mbti, p.age ? `อายุ ${p.age}` : '', p.role].filter(Boolean).join(' · ') || 'พร้อมสวมลงการ์ด'}
                              </div>
                            </div>
                          </div>
                          <div className="ju-char-actions">
                            <button
                              type="button"
                              className="jelly sm"
                              onClick={() => {
                                onApplyProfile(p);
                                onClose();
                              }}
                            >
                              {isActive ? '✓ สวมอยู่แล้ว' : 'สวมลงการ์ดนี้'}
                            </button>
                            <button
                              type="button"
                              className="btn-glass sm"
                              onClick={() => setEditingProfile(p)}
                            >
                              แก้ไข
                            </button>
                            <button
                              type="button"
                              className="btn-glass sm"
                              onClick={() => onDeleteProfile(p.id)}
                            >
                              ลบ
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ==================== MODE 2: 4-STEP POPUP WIZARD ==================== */}
        {mode === 'wizard' && (
          <div className="ju-modal-body">
            <div className="ju-stepper">
              {[
                { n: 1 as const, label: '1. ตัวละคร' },
                { n: 2 as const, label: '2. ข้อความ' },
                { n: 3 as const, label: '3. รูปภาพ' },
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

            {/* STEP 1: Pick from wardrobe or start fresh */}
            {step === 1 && (
              <div style={{ display: 'grid', gap: '10px' }}>
                <p className="muted small" style={{ margin: 0 }}>
                  เลือกตัวละครจากตู้เพื่อเติมข้อมูลอัตโนมัติ หรือกดถัดไปเพื่อกรอกเฉพาะการ์ดใบนี้ได้เลย
                </p>
                {profiles.length > 0 ? (
                  <div className="ju-wardrobe-list">
                    {profiles.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`ju-char-pick ${activeProfileId === p.id ? 'is-active' : ''}`}
                        onClick={() => {
                          onApplyProfile(p);
                          setStep(2);
                        }}
                      >
                        <strong>{p.name}</strong>
                        <span className="muted small">
                          {[p.nickname, p.mbti, p.role].filter(Boolean).join(' · ') || 'แตะเพื่อสวมข้อมูลแล้วไปขั้นถัดไป'}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="ju-empty-wardrobe">
                    <p className="muted small" style={{ margin: 0 }}>
                      ยังไม่มีตัวละครในตู้ — กด "เริ่มกรอกการ์ดนี้เลย" ด้านล่าง หรือไปสร้างตัวละครเก็บไว้ที่แท็บ ตู้ตัวละคร ได้นะ
                    </p>
                  </div>
                )}
                <button type="button" className="jelly sm" onClick={() => setStep(2)}>
                  เริ่มกรอกการ์ดนี้เลย →
                </button>
              </div>
            )}

            {/* STEP 2: Card Texts */}
            {step === 2 && (
              <div style={{ display: 'grid', gap: '10px', maxHeight: '46vh', overflowY: 'auto', paddingRight: '2px' }}>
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
                    <p className="muted small">การ์ดนี้ไม่มีช่องข้อความให้กรอก กดข้ามไปขั้นรูปภาพได้เลย</p>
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

            {/* STEP 3: Card Images */}
            {step === 3 && (
              <div style={{ display: 'grid', gap: '10px', maxHeight: '46vh', overflowY: 'auto', paddingRight: '2px' }}>
                {isBlueprint ? (
                  bpImgVars.length > 0 ? (
                    bpImgVars.map((v) => {
                      const cur = blueprintValues[v.key] ?? v.value;
                      return (
                        <div key={v.key} className="ju-img-row">
                          <img src={toFastWebp(cur)} alt={v.label} className="ju-img-thumb" />
                          <label className="ju-mini-lbl" style={{ flex: 1 }}>
                            <span>{v.label}</span>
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
                    <p className="muted small">การ์ดนี้ไม่มีช่องลิงก์รูป กดถัดไปเพื่อจูนสีได้เลย</p>
                  )
                ) : smartScan.images.length > 0 ? (
                  smartScan.images.map((img) => {
                    const cur = smartOverrides.images[img.url] || '';
                    return (
                      <div key={img.url} className="ju-img-row">
                        <img src={toFastWebp(cur.trim() || img.url)} alt={img.label} className="ju-img-thumb" />
                        <label className="ju-mini-lbl" style={{ flex: 1 }}>
                          <span>{img.label}</span>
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
                  <p className="muted small">โค้ดนี้ไม่มีลิงก์รูปภาพ กดถัดไปเพื่อจูนสีได้เลย</p>
                )}
              </div>
            )}

            {/* STEP 4: Color Wheel + Finish */}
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

                {/* Fine-tune individual colors */}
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

            {/* Wizard Footer Navigation */}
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
        )}
      </div>
    </div>
  );
};
