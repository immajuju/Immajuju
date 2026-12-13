import React,{useState} from 'react';
import {groups,emotions,cleanAssets,activeAssets,validImage,type Asset} from '../utils/assets80';
import type {Settings} from '../utils/masterPrompt';
import type {Outfit} from '../utils/vaultPack';

export function Assets80({s,patch,outfits}:{s:Settings;patch:(v:Partial<Settings>)=>void;outfits:Record<string,Outfit>}){
 const rows=s.assets||[],[index,pick]=useState(0),[msg,tell]=useState(''),[broken,fail]=useState('');
 const i=Math.min(index,Math.max(0,rows.length-1)),row=rows[i];
 const set=(assets:Asset[])=>{tell('');patch({assets})};
 const edit=(v:Partial<Asset>)=>set(rows.map((a,j)=>i===j?{...a,...v}:a));
 function append(items:Asset[]){
  if(!items.length||items.length+rows.length>60)return tell('เพิ่มได้รวม 60 ภาพ ตรวจจำนวนและรหัสซ้ำ');
  const codes=new Set(rows.map(x=>x.code));
  const next=items.map(x=>{
   let code=x.code,n=2;
   while(codes.has(code))code=x.code.slice(0,26)+'_'+n++;
   codes.add(code);return {...x,code};
  });
  pick(rows.length);set([...rows,...next]);tell('เพิ่ม '+next.length+' ภาพแล้ว · รหัสซ้ำจะต่อท้ายด้วยเลข');
 }
 let error='';
 try{activeAssets(rows)}catch(e){error=(e as Error).message}
 const saved=Object.entries(outfits).filter(([,o])=>o.master?.assets?.length);
 return <details className="ja80"><summary>🖼️ คลังภาพประจำบอท · ใช้ {rows.filter(x=>x.on).length}/{rows.length}</summary>
 <div className="ja80-body">
 <small>ใช้ลิงก์ภาพสาธารณะเท่านั้น ภาพที่เปิดจะมี URL ในไฟล์ Rubii แม้ใช้รหัสสั้น บันทึกชุดเพื่อเก็บคลังทั้งหมด</small>
 <select className="field" aria-label="วิธีแสดงภาพ" value={s.imageCodes?'code':'url'} onChange={e=>patch({imageCodes:e.target.value==='code'})}>
 <option value="url">URL ดิบ · สำหรับช่องภาพเดิม</option><option value="code">รหัสสั้น · ภาพแทรกในเรื่อง</option></select>
 <small>{s.imageCodes?'เพิ่ม Display Regex ฝั่งตัวละครหนึ่งกฎต่อภาพ ทดลองใช้ใน Rubii ก่อนเผยแพร่':'เพิ่มตารางลิงก์ในพรอมต์ ต้องมีช่องภาพที่อ้างถึงคลังนี้อยู่แล้ว ภาพแรกที่เปิดใช้เป็นภาพสำรอง'}</small>
 <div className="jv-actions">
 <button className="btn-glass" onClick={()=>append([{group:'ตัวละคร',code:'pic',label:'',url:'',on:false}])}>＋ เพิ่มภาพ</button>
 <button className="btn-glass" onClick={()=>append(emotions.map(x=>x.split(' ')).filter(([code])=>!rows.some(r=>r.code===code)).map(([code,label])=>({code,label,group:'จิบิ',url:'',on:false})))}>＋ จิบิ 10 อารมณ์</button>
 </div>
 {!!saved.length&&<select className="field" aria-label="คัดลอกภาพ" value="" onChange={e=>append(cleanAssets(outfits[e.target.value]?.master?.assets))}><option value="" disabled>เพิ่มภาพจากชุดที่บันทึก…</option>{saved.map(([k,o])=><option key={k} value={k}>{o.name}</option>)}</select>}
 {row&&<>
 <div className="ja80-strip">{rows.map((a,j)=><button key={j} aria-pressed={j===i} onClick={()=>pick(j)}>{a.on?'✓ ':''}{a.label||a.code||j+1}</button>)}</div>
 <div className="ja80-view">
 {validImage(row.url)&&broken!==row.url?<img key={row.url} src={row.url} alt={row.label} referrerPolicy="no-referrer" onError={()=>fail(row.url)} onLoad={()=>fail('')}/>:<small>{row.url?'โหลดไม่ได้ ลองตรวจลิงก์ภาพ':'วาง URL เพื่อดูภาพ'}</small>}
 <button className="btn-glass" aria-pressed={row.on} onClick={()=>edit({on:!row.on})}>{row.on?'✓ เปิดใช้อยู่':'เปิดใช้ภาพนี้'}</button></div>
 <select className="field" aria-label="หมวดภาพ" value={row.group} onChange={e=>edit({group:e.target.value as Asset['group']})}>{groups.map(g=><option key={g}>{g}</option>)}</select>
 <input className="field" aria-label="รหัสภาพ" placeholder="รหัส เช่น jealous" maxLength={32} value={row.code} onChange={e=>edit({code:e.target.value.toLowerCase()})}/>
 <input className="field" aria-label="คำอธิบายภาพ" maxLength={80} placeholder="ใช้เมื่อ… เช่น หึงแต่แกล้งนิ่ง" value={row.label} onChange={e=>edit({label:e.target.value})}/>
 <input className="field" aria-label="URL ภาพ" type="url" placeholder="https://…" value={row.url} maxLength={2048} onChange={e=>edit({url:e.target.value.trim()})}/>
 <button className="btn-glass" onClick={()=>{if(confirm('ลบภาพนี้จากชุดที่กำลังแก้ไข?'))set(rows.filter((_,j)=>j!==i))}}>ลบภาพนี้</button>
 </>}
 <small role="status">{error||msg}</small>
 <div className="jv-actions"><label>นำเข้าคลัง .json<input type="file" accept=".json" onChange={async e=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return;
 try{if(f.size>500000)throw Error();const data=JSON.parse(await f.text());
 if(data.format!=='juju-images-v1'||!Array.isArray(data.images)||data.images.length>60||data.images.some((x:any)=>!x||typeof x.url!=='string'||typeof x.code!=='string'||typeof x.label!=='string'||typeof x.on!=='boolean'||!groups.includes(x.group)))throw Error();
 append(cleanAssets(data.images))}catch{tell('ใช้ไฟล์คลังภาพ juju-images-v1 สูงสุด 500 KB')}
 }}/></label>
 <button className="btn-glass" disabled={!rows.length} onClick={()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'juju-images-v1',images:rows})],{type:'application/json'}));a.download='juju-images.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }}>สำรองทุกภาพรวมที่ปิดไว้</button></div>
 </div></details>
}
