import {transfer,type Group} from '../utils/dialogProject';
import React,{useState} from 'react';
import {duets,dressPair,swapLooks} from '../data/dialogDuets';
import {frames,portraitUrl,type Pair,type Voice} from '../utils/dialogStudio';

export function DuetShelf({pair,set,locks=[]}:{locks?:Group[];pair:Pair;set:(p:Pair)=>void}){
 const [last,remember]=useState(-1);
 const active=duets.findIndex(({styles})=>(['character','user'] as const).every((k,j)=>Object.entries(styles[j]).every(([key,val])=>JSON.stringify(pair[k][key as keyof Voice])===JSON.stringify(val))));
 const [history,snapshot]=useState<{back:Pair;result:Pair}>();
 const back=history?.result===pair?history.back:undefined;
 function change(p:Pair){snapshot({back:pair,result:p});set(p)}
 function pick(i:number,random=false){
  remember(i);const next=dressPair(pair,i);
  change(random?{character:transfer(next.character,pair.character,locks),user:transfer(next.user,pair.user,locks)}:next)
 }
 return <div className="duet-shelf">
  <div className="jd-pills">
   <button onClick={()=>pick((last+1+Math.floor(Math.random()*(last<0?duets.length:duets.length-1)))%duets.length,true)}>🎲 สุ่มคู่</button>
   <button onClick={()=>change(swapLooks(pair))}>⇄ สลับลุค</button>
   <button disabled={!back} onClick={()=>{if(back){set(back);snapshot(undefined);remember(-1)}}}>ย้อนกลับ</button>
  </div>
  <small>ซ้าย Char · ขวา User　แตะเพื่อแต่งทั้งคู่ ชื่อและรูปคงเดิม</small>
  <div className="duet-list">{duets.map(({title,styles},i)=>
   <button key={title} onClick={()=>pick(i)} aria-pressed={active===i}>
    <span>{styles.map((s,j)=><i key={j} style={{color:s.ink,background:'linear-gradient(130deg,'+s.tint+'88,transparent),#241e30',borderColor:s.tint}}>{s.before}{j?'เธอ':'เรา'}</i>)}</span>
    <b>{active===i?'✓ ':''}{title}</b><small>{frames[styles[0].frame!]}</small>
   </button>)}</div>
 </div>
}

export function Profile({v,edit}:{v:Voice;edit:(p:Partial<Voice>)=>void}){
 const url=portraitUrl(v);
 const [failed,fail]=useState('');
 return <div className="duet-shelf">
  <label className="jd-check"><input type="checkbox" checked={v.photoOn} onChange={e=>edit({photoOn:e.target.checked})}/>ใส่รูปผู้พูด</label>
  {v.photoOn&&<>
   <label>ลิงก์รูป PNG / GIF<input className="field" type="url" value={v.photo} maxLength={2048} placeholder="https://…" onChange={e=>{fail('');edit({photo:e.target.value})}}/></label>
   {!url?<small>ใช้ลิงก์ภาพ HTTPS สาธารณะโดยตรง</small>:<>
    <div className="jd-pills"><img width="38" height="38" alt="" style={{objectFit:'cover',borderRadius:12}} referrerPolicy="no-referrer" src={url} key={url} onError={()=>fail(url)} onLoad={()=>fail('')}/>
     {['วงกลม','มุมมน','กรอบคู่'].map((t,i)=><button key={t} aria-pressed={v.shape===i} onClick={()=>edit({shape:i})}>{t}</button>)}</div>
    {failed===url&&<small role="alert">โหลดภาพไม่ได้ ลองเช็กลิงก์หรือสิทธิ์เปิดรูป</small>}
    <div className="jd-pills">{['รูปซ้าย','รูปขวา'].map((t,i)=><button key={t} aria-pressed={v.photoRight===!!i} onClick={()=>edit({photoRight:!!i})}>{t}</button>)}</div>
    <label>ขนาดรูป · {v.photoSize}px<input type="range" min="22" max="60" value={v.photoSize} onChange={e=>edit({photoSize:+e.target.value})}/></label>
   </>}
  </>}
  {v.showName&&<details><summary>✦ แต่งป้ายชื่อ · สีและคำบรรยาย</summary>
   <div className="duet-shelf">
    <label>ใต้ชื่อ<input className="field" maxLength={64} placeholder="วิศวะ • ปี 4" value={v.subtitle} onChange={e=>edit({subtitle:e.target.value})}/></label>
    <div className="jd-two">{(['before','after'] as const).map(k=><label key={k}>{k==='before'?'หน้าชื่อ':'ท้ายชื่อ'}<input className="field" maxLength={16} value={v[k]} onChange={e=>edit({[k]:e.target.value})}/></label>)}</div>
    <label>ขนาดชื่อ · {v.nameSize}px<input type="range" min="11" max="24" value={v.nameSize} onChange={e=>edit({nameSize:+e.target.value})}/></label>
    <label className="jd-check"><input type="checkbox" checked={v.fadeName} onChange={e=>edit({fadeName:e.target.checked})}/>ไล่สีชื่อ</label>
    <div className="jd-two"><label>สีชื่อ<input type="color" value={v.nameInk||v.ink} onChange={e=>edit({nameInk:e.target.value})}/></label>
     {v.fadeName&&<label>สีปลาย<input type="color" value={v.nameEnd} onChange={e=>edit({nameEnd:e.target.value})}/></label>}</div>
    <button className="btn-glass sm" onClick={()=>edit({nameInk:'',fadeName:false})}>ใช้สีเดียวกับบทพูด</button>
   </div>
  </details>}
 </div>
}
