import React,{useMemo,useState} from 'react';
import {VaultPreview} from './VaultPreview';
import type {Block} from '../utils/masterPrompt';
import type {Piece} from '../utils/vaultPack';
import {scene93} from '../utils/scene93';
import {pad92} from '../utils/memory92';
export function Scene93({blocks,pack,total}:{blocks:Block[];pack:Piece['pack'];total:number}){
 const [step,set]=useState(1),[raw,write]=useState(''),[width,size]=useState(390);
 const [events,enable]=useState(false);
 const n=Math.min(step,total);
 const scene=useMemo(()=>scene93(blocks,n,total,events),[blocks,n,total,events]);
 const text=raw.trim()||scene.sample;
 const preview=useMemo(()=>({...pack,regex_rules:/^\{\{user\}\} · /m.test(text)?pack.regex_rules:pack.regex_rules.filter(r=>r.target!=='user'),sample:text.replace(/<(?!\/?[a-z]\w*_\w+>)/gi,'&lt;')}),[pack,text]);
 const issues=scene.inspect(text);
 function locate(issue:string){
  const input=document.querySelector<HTMLTextAreaElement>('.scene93 textarea');
  const token=issue.match(/[a-z][a-z0-9]*_\w+/i)?.[0];
  if(!input||!token)return;
  const start=text.indexOf(token);
  if(start<0)return;
  if(!raw.trim())write(text);
  requestAnimationFrame(()=>{input.focus();input.setSelectionRange(start,start+token.length)});
 }
 return <details className="ju-master scene93">
 <summary>🎬 ห้องซ้อมฉาก · รอบ {pad92(n)} {n===total&&blocks.some(b=>b.slot==='summary')?'· สรุป':''}</summary>
 <div className="jm-content">
 <div className="jv-actions">{Array.from({length:total},(_,i)=><button key={i} className="btn-glass sm" aria-pressed={n===i+1} onClick={()=>set(i+1)}>{pad92(i+1)}</button>)}
 <button className="jelly sm" onClick={()=>set(n%total+1)}>{n===total?'เริ่ม 01 ใหม่':'รอบถัดไป ›'}</button></div>
 {blocks.some(b=>b.slot==='event')&&<label><input type="checkbox" checked={events} onChange={()=>enable(!events)}/> จำลองว่าผ่านทุกเหตุการณ์ที่ตรงรอบ · อาจโหลดภาพ</label>}
 <label>ความกว้างสูงสุด<select className="field" value={width} onChange={e=>size(+e.target.value)}>{[360,390,430].map(w=><option key={w} value={w}>{w} px</option>)}</select></label>
 <div style={{width:'100%',maxWidth:width,margin:'auto'}}>{!text.trim()?<small>ยังไม่มีการ์ดในรอบนี้</small>:<VaultPreview pack={preview} allowEvents={events}/>}</div>
 <small>จำลองจากตัวอย่างตามหมวด หลังเปลี่ยน Prefix แล้ว ข้อความที่วางจะคงไว้เมื่อเปลี่ยนรอบ</small>
 <textarea className="field" rows={4} maxLength={40000} aria-label="คำตอบจริง" placeholder="วางคำตอบดิบจาก Rubii เพื่อตรวจในเครื่อง" value={raw} onChange={e=>write(e.target.value)}/>
 <div className="jv-actions"><button className="btn-glass sm" onClick={()=>write(scene.sample)}>เติมตัวอย่างรอบนี้</button><button className="btn-glass sm" onClick={()=>write('')}>ล้างข้อความ</button></div>
 <small role="status">{issues.length?'ตรวจอีก '+issues.length+' จุด':'ไม่พบจุดผิดจากโครงตัวอย่าง'}</small>
 {issues.slice(0,15).map(v=><small key={v} className="jm-warn">{v} {text.includes(v.match(/[a-z][a-z0-9]*_\w+/i)?.[0]||'<>')&&<button className="btn-glass sm" onClick={()=>locate(v)}>ดูแท็ก</button>}</small>)}
 <small>ตรวจรูปแบบเบื้องต้น แท็กทางเลือกหรือไฟล์ภายนอกอาจต่างจากตัวอย่าง ไม่มีการเรียก AI</small>
 </div></details>
}
