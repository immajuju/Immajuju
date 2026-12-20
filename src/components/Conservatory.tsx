import {GardenIcon} from './Garden121';
import React,{useEffect,useState} from 'react';
export const sections=[
 ['studio','หน้าบ้าน','#/','home'],
 ['stickers','ตู้สติ๊กเกอร์','#/sticker-box','sticker-box'],['vault','ตู้ของฉัน','#/vault','vault'],
 ['library','ห้องสมุด','#/library/codes','lib'],['requests','จดหมาย','#/requests','req']
] as const;
export function PearlIcon({name}:{name:typeof sections[number][0]}){
 return <img className={'pc-icon pc-'+name} src={'/pearl/'+name+'.webp'} alt=""/>;
}
export type Reaction='like'|'upload'|'save'|'request'|'delete'|'welcome'|'sticker-save';
export function Mascot({pose,text,close}:{pose:Reaction;text:string;close:()=>void}){
 return <div className="pc-mascot" data-pose={pose}>
   <img src={'/pearl/'+pose+'.webp'} alt=""/><span>{text}</span>
   <button aria-label="ปิดข้อความจิบิ" onClick={close}>×</button>
 </div>;
}
export function Conservatory({calm,go}:{calm:boolean;go:(s:string,e:React.MouseEvent<HTMLAnchorElement>)=>void}){
 const [still,setStill]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [failed,fail]=useState(false);
 useEffect(()=>{
   const query=matchMedia('(prefers-reduced-motion: reduce)');
   const sync=()=>setStill(query.matches);
   query.addEventListener('change',sync);
   return ()=>query.removeEventListener('change',sync);
 },[]);
 return <>
  <section className="pc-banner" aria-label="immajuju Code Hub">
    {still||calm||failed?<img src="/pearl/poster.webp" alt="immajuju Code Hub"/>:
      <video src="/pearl/banner.mp4" autoPlay muted playsInline loop poster="/pearl/poster.webp" onError={()=>fail(true)}/>}
    <span className="pc-trim pc-upper" aria-hidden="true"/><span className="pc-trim pc-lower" aria-hidden="true"/>
  </section>
  <section className="pc-hero">
    <div><small>IMMAJUJU　✧　RUBII AI</small>
      <h1>เสกโค้ดบอทในแบบคุณ</h1>
      <p>เลือกโค้ดที่ชอบ ปรับสี แล้วเก็บเป็นชุดประจำบอท</p>
      <a className="jelly sm" href="#/sticker-box" onClick={e=>go('#/sticker-box',e)}>เริ่มแต่งสติ๊กเกอร์</a>
      <a className="btn-glass sm" href="#/community" onClick={e=>go('#/community',e)}><GardenIcon/>สวนผลงาน</a>
    </div>
    <img src="/pearl/wing.webp" alt=""/>
  </section>
  <nav className="pc-links" aria-label="ทางลัด">
   {sections.map(([name,label,url])=><a key={name} href={url} onClick={e=>{
     if(name==='library'){e.preventDefault();document.querySelector('#library-tabs121')?.scrollIntoView({block:'start'})}
     else go(url,e);
   }}><PearlIcon name={name}/>{label}</a>)}
  </nav>
 </>;
}
