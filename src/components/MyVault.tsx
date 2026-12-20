import {isFooter119} from '../utils/link119'
import {copy120} from '../utils/release120'
import {origin100} from '../utils/community100';
import {style95,next95} from '../utils/workspace95';
import {Scene93} from './Scene93';
import {MasterPrompt} from './MasterPrompt';
import {settings} from '../utils/masterPrompt';
import {PearlIcon} from './Conservatory';
import {VaultShare,type SharePiece} from './VaultShare';
import {VaultPreview} from './VaultPreview';
import React,{useMemo,useState} from 'react';
import type {Vault} from '../lib/vault';
import {slots,order,limit,combine,readPack,checkRubii,type Slot,type Outfit} from '../utils/vaultPack';
import {downloadRubiiStylePackJson as download} from '../utils/rubiiStylePack';

const blank=():Outfit=>({name:'',items:[],rounds:4});
export function MyVault({vault,go,share,react,initialPiece='',initialOutfit=''}:{initialPiece?:string;initialOutfit?:string;react:(msg:string,pose:'save'|'delete')=>void;vault:Vault;share?:SharePiece;go:(s:string)=>void}){
  const {pieces,outfits,status,save,tick}=vault;
  const [wardrobe,switchTab]=useState(!!initialOutfit);
  const [slot,setSlot]=useState<Slot>('status');
  const [search,searchFor]=useState(pieces[initialPiece]?.pack.name||'');
  const [draft,set]=useState(()=>outfits[initialOutfit]||blank());
  const [id,select]=useState(initialOutfit);
  const [notice,say]=useState('');
  const [loading,busy]=useState(false);
  const list=Object.entries(pieces);
  const count=draft.items.length;
  const [filter,filterBy]=useState<Slot|''>('');
  const options=list.filter(([,p])=>(!filter||p.slot===filter)&&(p.pack.name+' '+p.pack.by).toLowerCase().includes(search.trim().toLowerCase()));
  function toggle(key:string){
    set(d=>{
      const item=pieces[key];
      const n=item?.slot==='summary'&&item.pack.intro.match(/^Memory Studio · ([1-8])$/);
      const first=!id&&n&&!d.items.some(k=>pieces[k]?.slot==='summary');
      return {...d,rounds:first&&n?Number(n[1]):d.rounds,items:d.items.includes(key)?d.items.filter(k=>k!==key):[...d.items,key]};
    });
    say('');
  }
  function openPicker(){switchTab(true);searchFor('');filterBy('');say('');window.scrollTo(0,0)}
  function load(key:string){select(key);set(outfits[key]||blank());say('')}
  function run(action:()=>void){try{action()}catch(e){say(e instanceof Error?e.message:'กรุณาลองใหม่')}}
  const result=useMemo(()=>{
    try{
      const selection=draft.items.map(key=>{
        if(!pieces[key])throw Error('มีชิ้นงานที่หาไม่พบ กรุณาถอดออกก่อน');
        return style95(pieces[key],key,draft.look);
      });
      return combine(draft.name,selection,draft.rounds,settings(draft.master));
    }catch(e){return {error:(e as Error).message}}
  },[draft,pieces]);
  async function upload(file:File){
    busy(true);
    try{
      if(!/\.json$/i.test(file.name)||file.size>limit)throw Error('เลือก .json ขนาดไม่เกิน 1 MB');
      const pack=readPack(JSON.parse((await file.text()).replace(/^\uFEFF/,'')));
      checkRubii(pack);
      const target=pack.prompt.startsWith('EVENT · ')&&pack.tags.some(t=>t.name.endsWith('_event'))?'event':pack.prompt.startsWith('MEMORY · ทุก ')&&pack.tags.some(t=>t.name.endsWith('_book'))?'summary':isFooter119(pack)?'footer':slot;
      save({slot:target,pack});react('เก็บเข้าตู้แล้ว ♡','save');searchFor('');say('เก็บ '+pack.name+' ใน '+slots[target]+' แล้ว');
    }catch(e){say(e instanceof SyntaxError?'อ่าน JSON ไม่ได้ ลองตรวจไฟล์อีกครั้ง':(e as Error).message)}
    finally{busy(false)}
  }
  return <section className="jv" aria-label="ตู้ของฉัน">
    <header className="jv-head glass pearl">
      <div><small>MY VAULT　✦　IMMAJUJU</small><h1 className="cute"><PearlIcon name="vault"/> ตู้ของฉัน</h1></div>
      <button className="btn-glass sm" onClick={()=>go('#/sticker-box')}>🎀 เลือกตู้</button>
      <button className="jelly sm" onClick={()=>go('#/vault/workspace')}>🎀 โต๊ะประจำบอท</button>
      <button className="btn-glass sm" onClick={()=>go('#/community')}>🌸 สวนผลงาน</button><div className="jv-sync"><span>{status}</span>{status.includes('ล็อกอิน')?<button onClick={()=>go('#/login')}>เข้าสู่ระบบ</button>:<button onClick={tick}>ซิงก์อีกครั้ง</button>}</div>
    </header>
    <div className="jv-tabs">
      {['ชิ้นงาน · '+list.length,'ชุดประจำบอท · '+Object.keys(outfits).length].map((t,i)=>
        <button key={i} aria-pressed={wardrobe===!!i} onClick={()=>{switchTab(!!i);searchFor('');filterBy('');say('')}}>{t}</button>)}
    </div>
    {notice&&<div className="jv-msg" role="status">{notice}<button aria-label="ปิดข้อความ" onClick={()=>say('')}>×</button></div>}
    {!wardrobe?<section className="jv-shelf">
      <div className="jv-panel glass">
        <h2>นำชิ้นงานเข้าตู้</h2>
        <label>เลือกหมวดสำหรับไฟล์นี้
          <select className="field" value={slot} onChange={e=>setSlot(e.target.value as Slot)}>{order.map(k=><option key={k} value={k}>{slots[k]}</option>)}</select>
        </label>
        <label className="jv-file jelly">{loading?'กำลังอ่าน…':'＋ เลือกไฟล์ .json'}
          <input aria-label="นำเข้า JSON" type="file" accept=".json,application/json" disabled={loading} onChange={e=>{
            const file=e.target.files?.[0];e.target.value='';if(file)void upload(file);
          }}/>
        </label>
        <small>rubii-style-pack v1 · ไม่เกิน 1 MB ต่อไฟล์</small>
      </div>
      <div className="jv-panel glass">
        <div className="jv-actions"><h2>ชิ้นงานของฉัน</h2>
          <button className="jelly sm" onClick={openPicker}>เลือกโค้ดส่งออก .json ({count})</button></div>
        {list.length>0&&<input className="field" type="search" aria-label="ค้นหาชิ้นงาน" placeholder="ค้นหาชื่อหรือผู้สร้าง" value={search} onChange={e=>searchFor(e.target.value)}/>}
        {!list.length&&<p>เลือกกล่องสถานะหรือบทพูด แล้วเปิดแท็บ “รับโค้ด” แล้วกดเก็บเข้าตู้ หรือเลือกไฟล์ที่มีอยู่ได้เลย</p>}
        {list.length>0&&!list.some(([,p])=>(p.pack.name+' '+p.pack.by).toLowerCase().includes(search.toLowerCase()))&&<p>ยังไม่เจอชื่อนี้</p>}
        {list.filter(([,p])=>(p.pack.name+' '+p.pack.by).toLowerCase().includes(search.toLowerCase())).map(([key,p])=>
          <article key={key} className="jv-item">
            <small>{slots[p.slot]} · {p.pack.by} · {key.slice(-4)}</small><h3>{p.pack.name}</h3>
            <VaultPreview pack={p.pack}/>
            <details><summary>{p.pack.tags.length} แท็ก · {p.pack.regex_rules.length} Regex</summary><p>{p.pack.intro}</p><p>{p.pack.sample}</p></details>
            <div className="jv-actions">
              <button className="btn-glass sm" aria-pressed={draft.items.includes(key)} onClick={()=>toggle(key)}>{draft.items.includes(key)?'✓ เลือกแล้ว':'+ เลือกเข้าชุด'}</button>
              {!origin100(p)&&<button className="btn-glass sm" onClick={()=>run(()=>{save(copy120(p,'สำเนา · '+p.pack.name));react('สร้างสำเนาแล้ว','save')})}>ทำสำเนาในตู้</button>}
              <button className="btn-glass sm" onClick={()=>run(()=>{const name=window.prompt('ชื่อชิ้นงาน',p.pack.name)?.trim();if(name){const pack={...p.pack,name};checkRubii(pack);save({...p,pack},key)}})}>เปลี่ยนชื่อ</button>
              <button className="btn-glass sm" onClick={()=>run(()=>{download(p.pack,p.pack.name);react('เก็บไฟล์แล้ว','save')})}>เก็บไฟล์</button>
              <button className="btn-glass sm" onClick={()=>run(()=>{
                if(Object.values(outfits).some(o=>o.items.includes(key)||o.history?.some(h=>h.recipe.items.includes(key))))throw Error('ชิ้นนี้อยู่ในชุดหรือประวัติรุ่น ล้างประวัติและถอดออกก่อนลบ');
                if(confirm('ลบ '+p.pack.name+' จากตู้ของฉัน?')){save(null,key);if(draft.items.includes(key))toggle(key);react('ลบชิ้นงานแล้ว','delete')}
              })}>ลบ</button>
            </div>
            {origin100(p)?<button className="btn-glass sm" onClick={()=>go('#/community/post/'+origin100(p)+'/'+key)}>ดูเครดิตและสิทธิ์ต้นทาง</button>:<>
            <button className="jelly sm" onClick={()=>go('#/community/publish/'+key)}>เผยแพร่ใน Creator Hub</button>
            <details><summary>แชร์ในคลังเดิม</summary><VaultShare piece={p} share={share} login={()=>go('#/login')}/></details></>}
          </article>)}
        {list.length>0&&<button className="jelly" onClick={openPicker}>เลือกชิ้นให้บอท →</button>}
      </div>
    </section>:<section className="jv-panel glass">
      <div className="jv-actions"><h2>ชุดประจำบอท</h2><button className="btn-glass sm" onClick={()=>load('')}>＋ ชุดใหม่</button></div>
      {!!Object.keys(outfits).length&&<label>เปิดชุดที่บันทึก
        <select className="field" value={id} onChange={e=>load(e.target.value)}><option value="">ชุดใหม่</option>
          {Object.entries(outfits).map(([k,o])=><option value={k} key={k}>{o.name}</option>)}</select></label>}
      <label>ชื่อชุด<input className="field" maxLength={80} value={draft.name} placeholder="เช่น ชา · เช้าวันฝนตก" onChange={e=>{set({...draft,name:e.target.value});say('')}}/></label>
      <small>เลือกได้หลายชิ้นในหมวดเดียวกัน · ส่งออกตามลำดับที่เลือกได้เลยโดยไม่ต้องบันทึกชุด</small>
      <div className="jv-actions"><b>เลือกแล้ว {count} ชิ้น</b>
        {count>0&&<button className="btn-glass sm" onClick={()=>set({...draft,items:[]})}>ล้างที่เลือก</button>}</div>
      <div className="jv-chips">{draft.items.map((k,i)=><button key={k} onClick={()=>toggle(k)}>{i+1}. {pieces[k]?.pack.name||'ไม่พบชิ้นงาน'} ×</button>)}</div>
      {draft.items.some(k=>pieces[k]?.slot==='summary')&&<label>สรุปทุก<select className="field" value={draft.rounds} onChange={e=>set({...draft,rounds:+e.target.value})}>{[1,2,3,4,5,6,7,8].map(x=><option value={x} key={x}>{x} รอบ</option>)}</select></label>}
      {"pack" in result&&result.pack&&<Scene93 blocks={result.blocks} pack={result.pack} total={draft.rounds}/>}
      {count>0&&<MasterPrompt outfits={outfits} key={id} value={draft.master} change={master=>set({...draft,master})} report={'report' in result?result.report:undefined}/>}
      {'error' in result?<small>{result.error}</small>:<>
        <small>{result.changes.length?'ปรับในชุดแล้ว · '+result.changes.join(' / '):'ตรวจแล้ว ไม่มี Prefix ซ้ำ'}</small>

      </>}
      <div className="jv-actions">
        <button className="btn-glass" disabled={!count||!draft.name.trim()} onClick={()=>run(()=>{
          if(Object.entries(outfits).some(([k,o])=>k!==id&&o.name===draft.name.trim()))throw Error('มีชื่อนี้แล้ว ลองตั้งชื่ออื่น');
          select(save(next95(draft,outfits[id]),id||undefined));react('บันทึกชุดแล้ว ♡','save');
        })}>💾 บันทึกชุด</button>
        <button className="jelly" disabled={!('pack' in result)} onClick={()=>run(()=>{if('pack' in result){download(result.pack,draft.name);react('เก็บไฟล์ชุดแล้ว','save')}})}>ส่งออก .json</button>
        {id&&<button onClick={()=>run(()=>{if(confirm('ลบชุดนี้โดยเก็บชิ้นงานไว้?')){save(null,id);load('');react('ลบชุดแล้ว','delete')}})}>ลบชุด</button>}
      </div>
      <div className="jv-actions">
        <input className="field" type="search" aria-label="ค้นหาโค้ด" placeholder="ค้นหาชื่อหรือผู้สร้าง" value={search} onChange={e=>searchFor(e.target.value)}/>
        <select className="field" aria-label="กรองหมวด" value={filter} onChange={e=>filterBy(e.target.value as Slot|'')}>
          <option value="">ทุกหมวด</option>{order.map(k=><option key={k} value={k}>{slots[k]}</option>)}
        </select>
      </div>
      {!options.length&&<p>{list.length?'ไม่พบชิ้นงานที่ตรงกัน':'นำไฟล์เข้าที่แท็บชิ้นงานก่อนนะ'}</p>}
      <div className="jv-slots">{options.map(([key,p])=>{
        const n=draft.items.indexOf(key);
        return <article className="jv-pocket" key={key} data-selected={n>=0}>
          <small>{slots[p.slot]} · {p.pack.by} · {key.slice(-4)}</small>
          <h3>{p.pack.name}</h3>
          <VaultPreview pack={p.pack}/>
          <button className="btn-glass sm" aria-pressed={n>=0} onClick={()=>toggle(key)}>{n>=0?'✓ ลำดับ '+(n+1)+' · เอาออก':'＋ เลือกชิ้นนี้'}</button>
        </article>
      })}</div>
      {!!count&&<div className="jv-actions"><button className="btn-glass" onClick={()=>window.scrollTo(0,0)}>กลับไปดูชุด ({count}) ↑</button>
        <button className="jelly" disabled={!('pack' in result)} onClick={()=>run(()=>{if('pack' in result){download(result.pack,draft.name);react('เก็บไฟล์ชุดแล้ว','save')}})}>ส่งออก .json</button></div>}
    </section>}
  </section>
}
