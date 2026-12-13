import React, { useMemo, useState } from 'react';
import type { Vault } from '../lib/vault';
import {
  slots,
  order,
  limit,
  combine,
  readPack,
  checkRubii,
  outfitPieceIds,
  renderPackPreviewDoc,
  type Slot,
  type Outfit,
  type Piece,
} from '../utils/vaultPack';
import {
  downloadRubiiStylePackJson as download,
  type RubiiStylePackV1,
} from '../utils/rubiiStylePack';

const blank = (): Outfit => ({ name: '', items: {}, pieceIds: [], rounds: 4 });

function PackPreviewFrame({
  pack,
  backdrop = 'dark',
  height = 170,
  title,
}: {
  pack: RubiiStylePackV1;
  backdrop?: 'dark' | 'light';
  height?: number;
  title?: string;
}) {
  const srcDoc = useMemo(() => renderPackPreviewDoc(pack, backdrop), [pack, backdrop]);
  return (
    <div className="jv-pv-wrap">
      <iframe
        srcDoc={srcDoc}
        sandbox=""
        loading="lazy"
        title={title || `พรีวิว ${pack.name}`}
        className="jv-pv-frame"
        style={{ height: `${height}px` }}
      />
    </div>
  );
}

export function MyVault({ vault, go }: { vault: Vault; go: (s: string) => void }) {
  const { pieces, outfits, status, save, tick } = vault;
  const [wardrobe, switchTab] = useState(false);
  const [slot, setSlot] = useState<Slot>('status');
  const [search, searchFor] = useState('');
  const [vaultFilter, setVaultFilter] = useState<'all' | Slot>('all');
  const [previewBackdrop, setPreviewBackdrop] = useState<'dark' | 'light'>('dark');

  // Vault tab multi-select batch export state
  const [selectedVaultIds, setSelectedVaultIds] = useState<string[]>([]);
  const [batchExportName, setBatchExportName] = useState('ชุดโค้ดจากตู้ของฉัน');

  // Bot Outfit (Wardrobe) free multi-pick state
  const [draft, set] = useState<Outfit>(blank);
  const [id, select] = useState('');
  const [pickFilter, setPickFilter] = useState<'all' | Slot>('all');
  const [pickSearch, setPickSearch] = useState('');
  const [showCombinedPreview, setShowCombinedPreview] = useState(true);

  const [notice, say] = useState('');
  const [loading, busy] = useState(false);

  const list = Object.entries(pieces);
  const draftIds = useMemo(() => outfitPieceIds(draft).filter((k) => Boolean(pieces[k])), [draft, pieces]);
  const hasSummaryInDraft = useMemo(
    () => draftIds.some((k) => pieces[k]?.slot === 'summary'),
    [draftIds, pieces]
  );

  // Clean selectedVaultIds against existing pieces
  const activeVaultSelected = useMemo(
    () => selectedVaultIds.filter((k) => Boolean(pieces[k])),
    [selectedVaultIds, pieces]
  );

  function load(key: string) {
    select(key);
    if (!key || !outfits[key]) {
      set(blank());
    } else {
      const o = outfits[key];
      set({ ...o, pieceIds: outfitPieceIds(o) });
    }
    say('');
  }

  function run(action: () => void) {
    try {
      action();
    } catch (e) {
      say(e instanceof Error ? e.message : 'กรุณาลองใหม่');
    }
  }

  function updateDraftIds(nextIds: string[]) {
    const nextItems: Partial<Record<Slot, string>> = {};
    for (const k of nextIds) {
      const p = pieces[k];
      if (p && !nextItems[p.slot]) nextItems[p.slot] = k;
    }
    set({ ...draft, pieceIds: nextIds, items: nextItems });
    say('');
  }

  function toggleDraftPiece(key: string) {
    if (draftIds.includes(key)) {
      updateDraftIds(draftIds.filter((k) => k !== key));
    } else {
      updateDraftIds([...draftIds, key]);
    }
  }

  function moveDraftPiece(key: string, dir: -1 | 1) {
    const idx = draftIds.indexOf(key);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= draftIds.length) return;
    const copy = [...draftIds];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    updateDraftIds(copy);
  }

  function toggleVaultSelect(key: string) {
    setSelectedVaultIds((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  // Combined preview & validation for Vault tab batch export
  const vaultBatchResult = useMemo(() => {
    if (!activeVaultSelected.length) return null;
    try {
      const selection: Piece[] = activeVaultSelected.map((k) => pieces[k]).filter(Boolean);
      return combine(batchExportName.trim() || 'ชุดโค้ดจากตู้ของฉัน', selection, 4);
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [activeVaultSelected, pieces, batchExportName]);

  // Combined preview & validation for Bot Outfit tab
  const result = useMemo(() => {
    try {
      const selection: Piece[] = draftIds.map((k) => pieces[k]).filter(Boolean);
      return combine(draft.name, selection, draft.rounds);
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [draft, draftIds, pieces]);

  const filteredVaultList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list.filter(([, p]) => {
      if (vaultFilter !== 'all' && p.slot !== vaultFilter) return false;
      if (!q) return true;
      return `${p.pack.name} ${p.pack.by} ${p.pack.intro}`.toLowerCase().includes(q);
    });
  }, [list, vaultFilter, search]);

  const filteredPickList = useMemo(() => {
    const q = pickSearch.trim().toLowerCase();
    return list.filter(([, p]) => {
      if (pickFilter !== 'all' && p.slot !== pickFilter) return false;
      if (!q) return true;
      return `${p.pack.name} ${p.pack.by} ${p.pack.intro}`.toLowerCase().includes(q);
    });
  }, [list, pickFilter, pickSearch]);

  async function upload(file: File) {
    busy(true);
    try {
      if (!/\.json$/i.test(file.name) || file.size > limit) {
        throw Error('เลือก .json ขนาดไม่เกิน 1 MB');
      }
      const pack = readPack(JSON.parse((await file.text()).replace(/^\uFEFF/, '')));
      checkRubii(pack);
      save({ slot, pack });
      searchFor('');
      say('เก็บ ' + pack.name + ' ใน ' + slots[slot] + ' แล้ว');
    } catch (e) {
      say(e instanceof SyntaxError ? 'อ่าน JSON ไม่ได้ ลองตรวจไฟล์อีกครั้ง' : (e as Error).message);
    } finally {
      busy(false);
    }
  }

  return (
    <section className="jv" aria-label="ตู้ของฉัน">
      <header className="jv-head glass pearl">
        <div>
          <small>MY VAULT　✦　IMMAJUJU</small>
          <h1 className="cute">ตู้ของฉัน</h1>
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="btn-glass sm"
            onClick={() => setPreviewBackdrop((b) => (b === 'dark' ? 'light' : 'dark'))}
            title="สลับพื้นหลังพรีวิว มืด/สว่าง"
          >
            {previewBackdrop === 'dark' ? '🌙 พรีวิวมืด' : '☀️ พรีวิวสว่าง'}
          </button>
          <button type="button" className="btn-glass sm" onClick={() => go('#/sticker-box')}>
            🎀 แต่งกล่อง
          </button>
        </div>
        <div className="jv-sync">
          <span>{status}</span>
          {status.includes('ล็อกอิน') ? (
            <button type="button" onClick={() => go('#/login')}>
              เข้าสู่ระบบ
            </button>
          ) : (
            <button type="button" onClick={tick}>
              ซิงก์อีกครั้ง
            </button>
          )}
        </div>
      </header>

      <div className="jv-tabs">
        {['ชิ้นงาน · ' + list.length, 'ชุดประจำบอท · ' + Object.keys(outfits).length].map((t, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={wardrobe === !!i}
            onClick={() => {
              switchTab(!!i);
              say('');
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {notice && (
        <div className="jv-msg" role="status">
          {notice}
          <button type="button" aria-label="ปิดข้อความ" onClick={() => say('')}>
            ×
          </button>
        </div>
      )}

      {!wardrobe ? (
        <section className="jv-shelf">
          <div className="jv-panel glass">
            <h2>นำชิ้นงานเข้าตู้</h2>
            <label>
              เลือกหมวดสำหรับไฟล์นี้
              <select
                className="field"
                value={slot}
                onChange={(e) => setSlot(e.target.value as Slot)}
              >
                {order.map((k) => (
                  <option key={k} value={k}>
                    {slots[k]}
                  </option>
                ))}
              </select>
            </label>
            <label className="jv-file jelly">
              {loading ? 'กำลังอ่าน…' : '＋ เลือกไฟล์ .json'}
              <input
                aria-label="นำเข้า JSON"
                type="file"
                accept=".json,application/json"
                disabled={loading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) void upload(file);
                }}
              />
            </label>
            <small>rubii-style-pack v1 · ไม่เกิน 1 MB ต่อไฟล์</small>
          </div>

          <div className="jv-panel glass">
            <div className="jv-actions">
              <h2>ชิ้นงานของฉัน</h2>
              {list.length > 0 && (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={() =>
                      setSelectedVaultIds(
                        activeVaultSelected.length === filteredVaultList.length
                          ? []
                          : filteredVaultList.map(([k]) => k)
                      )
                    }
                  >
                    {activeVaultSelected.length === filteredVaultList.length && filteredVaultList.length > 0
                      ? 'ล้างที่เลือก'
                      : 'เลือกทั้งหมด'}
                  </button>
                </div>
              )}
            </div>

            {/* Batch Multi-Select Export Bar directly inside My Vault */}
            {activeVaultSelected.length > 0 && (
              <div className="jv-batch-bar">
                <div className="jv-actions">
                  <b>📦 นำออกเป็นชุด .json ({activeVaultSelected.length} ชิ้น)</b>
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={() => setSelectedVaultIds([])}
                  >
                    ล้างที่เลือก
                  </button>
                </div>
                <input
                  className="field sm"
                  maxLength={80}
                  value={batchExportName}
                  onChange={(e) => setBatchExportName(e.target.value)}
                  placeholder="ตั้งชื่อชุดไฟล์ .json ที่จะส่งออก"
                />
                {vaultBatchResult && 'error' in vaultBatchResult ? (
                  <small style={{ color: '#be123c' }}>{vaultBatchResult.error}</small>
                ) : (
                  vaultBatchResult && (
                    <small>
                      {vaultBatchResult.changes.length
                        ? 'ปรับ Prefix กันชนให้อัตโนมัติ · ' + vaultBatchResult.changes.join(' / ')
                        : `พร้อมส่งออก · ${vaultBatchResult.pack.tags.length} แท็ก · ${vaultBatchResult.pack.regex_rules.length} Regex`}
                    </small>
                  )
                )}
                <div className="jv-actions">
                  <button
                    type="button"
                    className="jelly sm"
                    disabled={!vaultBatchResult || !('pack' in vaultBatchResult)}
                    onClick={() =>
                      run(() => {
                        if (vaultBatchResult && 'pack' in vaultBatchResult) {
                          download(
                            vaultBatchResult.pack,
                            batchExportName.trim() || 'ชุดโค้ดจากตู้ของฉัน'
                          );
                          say(`ส่งออกชุด .json (${activeVaultSelected.length} ชิ้น) แล้ว!`);
                        }
                      })
                    }
                  >
                    📦 โหลด .json รวม ({activeVaultSelected.length} ชิ้น)
                  </button>
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={() => {
                      updateDraftIds(activeVaultSelected);
                      if (!draft.name.trim()) {
                        set((prev) => ({
                          ...prev,
                          name: batchExportName.trim() || 'ชุดประจำบอทใหม่',
                          pieceIds: activeVaultSelected,
                        }));
                      }
                      switchTab(true);
                      window.scrollTo(0, 0);
                    }}
                  >
                    👗 ส่งไปจัดต่อในชุดประจำบอท →
                  </button>
                </div>
              </div>
            )}

            {list.length > 0 && (
              <>
                <div className="jv-filter-pills">
                  <button
                    type="button"
                    className={`ju-font-pill ${vaultFilter === 'all' ? 'is-active' : ''}`}
                    onClick={() => setVaultFilter('all')}
                  >
                    ✨ ทั้งหมด ({list.length})
                  </button>
                  {order.map((k) => {
                    const cnt = list.filter(([, p]) => p.slot === k).length;
                    return (
                      <button
                        type="button"
                        key={k}
                        className={`ju-font-pill ${vaultFilter === k ? 'is-active' : ''}`}
                        onClick={() => setVaultFilter(k)}
                      >
                        {slots[k]} ({cnt})
                      </button>
                    );
                  })}
                </div>
                <input
                  className="field"
                  type="search"
                  aria-label="ค้นหาชิ้นงาน"
                  placeholder="ค้นหาชื่อหรือผู้สร้าง"
                  value={search}
                  onChange={(e) => searchFor(e.target.value)}
                />
              </>
            )}

            {!list.length && (
              <p>เริ่มจากตู้สติ๊กเกอร์ เปิดแท็บ “รับโค้ด” แล้วกดเก็บเข้าตู้ หรือเลือกไฟล์ที่มีอยู่ได้เลย</p>
            )}
            {list.length > 0 && !filteredVaultList.length && <p>ยังไม่เจอชิ้นงานในหมวดนี้</p>}

            {filteredVaultList.map(([key, p]) => {
              const isChecked = activeVaultSelected.includes(key);
              return (
                <article key={key} className={`jv-item ${isChecked ? 'is-selected' : ''}`}>
                  <div className="jv-item-top">
                    <label className="jv-item-check">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleVaultSelect(key)}
                      />
                      <span>
                        <small>
                          {slots[p.slot]} · {p.pack.by} · {key.slice(-4)}
                        </small>
                        <h3>{p.pack.name}</h3>
                      </span>
                    </label>
                    <span className="jv-pill-stat">
                      {p.pack.tags.length} แท็ก · {p.pack.regex_rules.length} Regex
                    </span>
                  </div>

                  {/* Live Visual Code Preview */}
                  <PackPreviewFrame pack={p.pack} backdrop={previewBackdrop} height={175} />

                  <details>
                    <summary>ดูรายละเอียด / โค้ดตัวอย่าง</summary>
                    <p>{p.pack.intro}</p>
                    <p>{p.pack.sample}</p>
                  </details>

                  <div className="jv-actions">
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() =>
                        run(() => {
                          const name = window.prompt('ชื่อชิ้นงาน', p.pack.name)?.trim();
                          if (name) {
                            const pack = { ...p.pack, name };
                            checkRubii(pack);
                            save({ ...p, pack }, key);
                          }
                        })
                      }
                    >
                      เปลี่ยนชื่อ
                    </button>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() =>
                        run(() => {
                          download(combine(p.pack.name, [p]).pack, p.pack.name);
                        })
                      }
                    >
                      โหลดเดี่ยว .json
                    </button>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() =>
                        run(() => {
                          if (Object.values(outfits).some((o) => outfitPieceIds(o).includes(key))) {
                            throw Error('ชิ้นนี้อยู่ในชุดประจำบอท ถอดออกจากชุดก่อนลบ');
                          }
                          if (confirm('ลบ ' + p.pack.name + ' จากตู้ของฉัน?')) {
                            setSelectedVaultIds((prev) => prev.filter((x) => x !== key));
                            save(null, key);
                            say('ลบชิ้นงานแล้ว');
                          }
                        })
                      }
                    >
                      ลบ
                    </button>
                  </div>
                </article>
              );
            })}

            {list.length > 0 && (
              <button
                type="button"
                className="jelly"
                onClick={() => {
                  switchTab(true);
                  say('');
                  window.scrollTo(0, 0);
                }}
              >
                ไปหน้าจัดชุดประจำบอท →
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="jv-panel glass">
          <div className="jv-actions">
            <h2>ชุดประจำบอท (เลือกอิสระไม่จำกัดจำนวน)</h2>
            <button type="button" className="btn-glass sm" onClick={() => load('')}>
              ＋ ชุดใหม่
            </button>
          </div>

          {!!Object.keys(outfits).length && (
            <label>
              เปิดชุดที่บันทึกไว้
              <select className="field" value={id} onChange={(e) => load(e.target.value)}>
                <option value="">ชุดใหม่</option>
                {Object.entries(outfits).map(([k, o]) => (
                  <option value={k} key={k}>
                    {o.name} ({outfitPieceIds(o).length} ชิ้น)
                  </option>
                ))}
              </select>
            </label>
          )}

          <label>
            ชื่อชุดประจำบอท
            <input
              className="field"
              maxLength={80}
              value={draft.name}
              placeholder="เช่น ชา · เช้าวันฝนตก"
              onChange={(e) => {
                set({ ...draft, name: e.target.value });
                say('');
              }}
            />
          </label>

          {/* Selected Pieces Queue (Free Multi-Pick + Reorder) */}
          <div className="jv-pocket">
            <div className="jv-actions">
              <b>ชิ้นงานในชุดนี้ ({draftIds.length} ชิ้น · ผสมกี่ชิ้น/กี่หมวดก็ได้อิสระ)</b>
              {draftIds.length > 0 && (
                <button
                  type="button"
                  className="btn-glass sm"
                  onClick={() => updateDraftIds([])}
                >
                  ล้างชุดนี้
                </button>
              )}
            </div>
            {!draftIds.length ? (
              <small>แตะการ์ดพรีวิวด้านล่างเพื่อหยิบโค้ดเข้าชุดได้เลย (เลือกซ้ำหมวดได้อิสระ)</small>
            ) : (
              <div className="jv-selected-list">
                {draftIds.map((k, idx) => {
                  const p = pieces[k];
                  if (!p) return null;
                  return (
                    <div key={k} className="jv-selected-row">
                      <span className="jv-selected-info">
                        <b>#{idx + 1}</b> {slots[p.slot]} · {p.pack.name}
                      </span>
                      <span className="jv-selected-btns">
                        <button
                          type="button"
                          className="btn-glass sm"
                          disabled={idx === 0}
                          onClick={() => moveDraftPiece(k, -1)}
                          title="เลื่อนขึ้น"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="btn-glass sm"
                          disabled={idx === draftIds.length - 1}
                          onClick={() => moveDraftPiece(k, 1)}
                          title="เลื่อนลง"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="btn-glass sm"
                          onClick={() => toggleDraftPiece(k)}
                          title="ถอดออกจากชุด"
                        >
                          ✕
                        </button>
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {hasSummaryInDraft && (
              <label style={{ marginTop: '6px' }}>
                รอบสรุปเนื้อเรื่อง
                <select
                  className="field"
                  value={draft.rounds}
                  onChange={(e) => {
                    set({ ...draft, rounds: +e.target.value });
                    say('');
                  }}
                >
                  {[4, 5, 6, 7, 8].map((x) => (
                    <option value={x} key={x}>
                      สรุปทุก {x} รอบ
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {/* Combined Validation + Live Combined Preview + Save/Export Actions */}
          {'error' in result ? (
            <small style={{ color: '#be123c' }}>{result.error}</small>
          ) : (
            <div className="jv-combined-box">
              <div className="jv-actions">
                <small>
                  {result.changes.length
                    ? '✓ ปรับ Prefix กันชนให้แล้ว · ' + result.changes.join(' / ')
                    : `✓ ตรวจแล้ว ไม่มี Prefix ซ้ำ · ${result.pack.tags.length} แท็ก · ${result.pack.regex_rules.length} Regex`}
                </small>
                <button
                  type="button"
                  className="btn-glass sm"
                  onClick={() => setShowCombinedPreview((v) => !v)}
                >
                  {showCombinedPreview ? 'ซ่อนพรีวิวรวม ▴' : '👀 ดูพรีวิวรวม ▾'}
                </button>
              </div>
              {showCombinedPreview && (
                <PackPreviewFrame
                  pack={result.pack}
                  backdrop={previewBackdrop}
                  height={230}
                  title="พรีวิวรวมชุดประจำบอท"
                />
              )}
              <details>
                <summary>
                  ดู Prompt รวม · {result.pack.tags.length} แท็ก · {result.pack.regex_rules.length}{' '}
                  Regex
                </summary>
                <p>{result.pack.prompt || 'ไม่มี Prompt'}</p>
              </details>
            </div>
          )}

          <div className="jv-actions">
            <button
              type="button"
              className="btn-glass"
              disabled={!draftIds.length || !draft.name.trim()}
              onClick={() =>
                run(() => {
                  if (
                    Object.entries(outfits).some(
                      ([k, o]) => k !== id && o.name === draft.name.trim()
                    )
                  ) {
                    throw Error('มีชื่อนี้แล้ว ลองตั้งชื่ออื่น');
                  }
                  const nextId = save(
                    { ...draft, pieceIds: draftIds, name: draft.name.trim() },
                    id || undefined
                  );
                  select(nextId);
                  say('บันทึกชุด ' + draft.name + ' แล้ว');
                })
              }
            >
              💾 บันทึกชุด
            </button>
            <button
              type="button"
              className="jelly"
              disabled={!('pack' in result)}
              onClick={() =>
                run(() => {
                  if ('pack' in result) {
                    download(result.pack, draft.name);
                    say(`ส่งออกชุด "${draft.name}" (.json) แล้ว!`);
                  }
                })
              }
            >
              📦 ส่งออก .json ({draftIds.length} ชิ้น)
            </button>
            {id && (
              <button
                type="button"
                onClick={() =>
                  run(() => {
                    if (confirm('ลบชุดนี้โดยเก็บชิ้นงานไว้?')) {
                      save(null, id);
                      load('');
                    }
                  })
                }
              >
                ลบชุด
              </button>
            )}
          </div>

          {/* Visual Code Picker Grid WITH Live Previews */}
          <div className="jv-picker-section">
            <div className="jv-actions">
              <h3>🎨 เลือกชิ้นงานเข้าชุด (เห็นหน้าตาโค้ดทันที)</h3>
              {!list.length && (
                <button
                  type="button"
                  className="btn-glass sm"
                  onClick={() => {
                    switchTab(false);
                    say('นำเข้าไฟล์ .json หรือบันทึกจากตู้สติ๊กเกอร์ก่อนนะครับ');
                  }}
                >
                  ＋ ไปนำเข้าชิ้นงาน
                </button>
              )}
            </div>

            {list.length > 0 && (
              <>
                <div className="jv-filter-pills">
                  <button
                    type="button"
                    className={`ju-font-pill ${pickFilter === 'all' ? 'is-active' : ''}`}
                    onClick={() => setPickFilter('all')}
                  >
                    ✨ ทั้งหมด ({list.length})
                  </button>
                  {order.map((k) => {
                    const cnt = list.filter(([, p]) => p.slot === k).length;
                    return (
                      <button
                        type="button"
                        key={k}
                        className={`ju-font-pill ${pickFilter === k ? 'is-active' : ''}`}
                        onClick={() => setPickFilter(k)}
                      >
                        {slots[k]} ({cnt})
                      </button>
                    );
                  })}
                </div>

                <input
                  className="field"
                  type="search"
                  placeholder="ค้นหาโค้ดในตู้เพื่อหยิบเข้าชุด..."
                  value={pickSearch}
                  onChange={(e) => setPickSearch(e.target.value)}
                />

                <div className="jv-pick-grid">
                  {filteredPickList.map(([key, p]) => {
                    const selIdx = draftIds.indexOf(key);
                    const isPicked = selIdx >= 0;
                    return (
                      <article
                        key={key}
                        className={`jv-pick-card ${isPicked ? 'is-picked' : ''}`}
                      >
                        <div className="jv-pick-head">
                          <div style={{ minWidth: 0 }}>
                            <small>{slots[p.slot]}</small>
                            <b className="jv-pick-title">{p.pack.name}</b>
                          </div>
                          <button
                            type="button"
                            className={isPicked ? 'jelly sm' : 'btn-glass sm'}
                            onClick={() => toggleDraftPiece(key)}
                          >
                            {isPicked ? `✓ เลือกแล้ว #${selIdx + 1}` : '+ ใส่ชุด'}
                          </button>
                        </div>

                        <PackPreviewFrame
                          pack={p.pack}
                          backdrop={previewBackdrop}
                          height={155}
                          title={`ตัวอย่าง ${p.pack.name}`}
                        />

                        <div className="jv-pick-foot">
                          <small>
                            {p.pack.tags.length} แท็ก · {p.pack.regex_rules.length} Regex · โดย{' '}
                            {p.pack.by}
                          </small>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </section>
      )}
    </section>
  );
}
