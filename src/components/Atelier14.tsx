import React,{useEffect,useRef,useState} from 'react';

export type Index14={slug:string;title:string;author:string;category:string;desc:string};
type Hub={items:Index14[];loading:boolean;seed:boolean;pieces:number;outfits:number;user:string;news:string};
type Props={hub:Hub;go:(hash:string)=>void;news:()=>void};
const destinations:Record<string,string>={
 home:'#/',library:'#/library/codes',studio:'#/sticker-box',header:'#/sticker-box/header',
 dialog:'#/sticker-box/dialog',design:'#/sticker-box/design',memory:'#/sticker-box/memory',
 garden:'#/library/garden',vault:'#/vault',workspace:'#/vault/workspace',guide:'#/guide',me:'#/me',login:'#/login'
};
export function destination14(d:unknown,items:Index14[]){
 if(!d||typeof d!=='object')return null;
 const {action,slug}=d as {action?:unknown;slug?:unknown};
 if(typeof action!=='string')return null;
 if(Object.prototype.hasOwnProperty.call(destinations,action))return destinations[action];
 if(!['code','dna','edit'].includes(action)||typeof slug!=='string'||!slug||/[\s/?#\\]/.test(slug)||!items.some(c=>c.slug===slug))return null;
 return '#/code/'+slug+(action==='code'?'':'/'+action);
}
export function Atelier14({hub,go,news}:Props){
 const frame=useRef<HTMLIFrameElement>(null);
 const [waiting,setWaiting]=useState(true);
 const [late,setLate]=useState(false);
 useEffect(()=>{
  const id=setTimeout(()=>setLate(true),12000);
  return ()=>clearTimeout(id);
 },[]);
 useEffect(()=>{
  const origin=window.location.origin;
  function send(){frame.current?.contentWindow?.postMessage({kind:'atelier14.data',hub},origin)}
  function receive(e:MessageEvent){
   if(e.origin!==origin||!frame.current||e.source!==frame.current.contentWindow)return;
   if(e.data?.kind==='atelier14.ready'){setWaiting(false);send();return}
   if(e.data?.kind!=='atelier14.open')return;
   if(e.data.action==='news'){news();return}
   const hash=destination14(e.data,hub.items);
   if(hash)go(hash);else send();
  }
  window.addEventListener('message',receive);send();
  return ()=>window.removeEventListener('message',receive);
 },[hub,go,news]);
 return <div style={{position:'fixed',inset:0,zIndex:1500,background:'#362947'}}>
   <iframe title="บ้านตุ๊กตา CodeHub" ref={frame} src="/atelier14/index.html" style={{width:'100%',height:'100%',display:'block',border:0}}/>
   {waiting&&<div role="status" style={{position:'absolute',inset:0,display:'grid',placeContent:'center',background:'#362947',color:'white',textAlign:'center'}}>
    <p>{late?'เปิดห้องช้ากว่าปกติ ลองกลับมาอีกครั้งได้ค่ะ':'กำลังเปิดบ้านของจู…'}</p>
    <button className="jelly" onClick={()=>go('#/')}>กลับเว็บปกติ</button>
   </div>}
 </div>
}
