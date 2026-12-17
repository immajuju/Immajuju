import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {supabaseBrowser} from '../lib/supabase-browser';
import {checkRubii,readPack,type Piece} from '../utils/vaultPack';
import type {Release} from '../utils/community100';
import {VaultPreview} from './VaultPreview';

export function GardenIcon(){
 return <img className="garden-icon121" alt="" width="34" height="34" src="https://ik.imagekit.io/j9dsvnt8i/4FC7537D-86ED-4486-99D9-AF2B40ECE034.png" onError={e=>{e.currentTarget.hidden=true}}/>;
}

export function GardenPreview({entry,pack,category}:{entry:Release;category?:string;pack?:Piece['pack']}){
 const [opened,set]=useState(false);
 const initial=pack;
 const frame=useRef<HTMLElement>(null);
 const [ready,load]=useState(false);
 const [preview,setPack]=useState(initial),[error,setError]=useState(''),[retry,again]=useState(0);
 useEffect(()=>{
  if(initial||ready||!frame.current)return;
  if(!window.IntersectionObserver){load(true);return}
  const observer=new IntersectionObserver(items=>{
   if(items.some(item=>item.isIntersecting)){load(true);observer.disconnect()}
  },{rootMargin:'200px'});
  observer.observe(frame.current);
  return ()=>observer.disconnect();
 },[initial,ready]);
 useEffect(()=>{
  if(initial||!ready)return;
  const abort=new AbortController();
  async function fetchPack(){
   setError('');
   const db=supabaseBrowser();
   if(!db)throw Error();
   const {data,error}=await db.from('juju_releases').select('pack').eq('id',entry.id).abortSignal(abort.signal).maybeSingle();
   if(abort.signal.aborted)return;
   if(error)throw error;
   if(!data){setError('ไม่พบผลงานนี้ หรือเจ้าของซ่อนไว้แล้ว');return}
   const next=readPack(data.pack);checkRubii(next);setPack(next);
  }
  fetchPack().catch(()=>{if(!abort.signal.aborted)setError('เปิดพรีวิวไม่ได้ กรุณาลองอีกครั้ง')});
  return ()=>abort.abort();
 },[initial,entry.id,retry,ready]);
 const status=<section role="status">{error||'กำลังโหลดพรีวิว…'} {error&&<button type="button" onClick={()=>again(n=>n+1)}>ลองอีกครั้ง</button>}</section>;
 return <>
 {!initial?<section ref={frame} className="cover garden-cover123" onClick={e=>{if((e.target as HTMLElement).closest(".jv-preview")&&preview)set(true)}}>
  {preview?<VaultPreview pack={preview} thumbnail/>:status}
  <span className="type-pill">✧ {category}</span>
  {Date.now()-Date.parse(entry.created_at)<7*86400000&&<span className="new-pill">✦ NEW</span>}
  <button type="button" className="qv" aria-haspopup="dialog" aria-label={'ดูพรีวิวเต็มจอ '+entry.title} onClick={()=>{load(true);set(true)}}>🔍</button>
 </section>:<button className="garden-open121" type="button" onClick={()=>set(true)} aria-haspopup="dialog">⛶ พรีวิวเต็มจอ</button>}
 {opened&&createPortal(<FullView entry={entry} pack={initial||preview} status={status} details={!initial} close={()=>set(false)}/>,document.body)}</>
}

function FullView({entry,pack,status,details,close}:{entry:Release;pack?:Piece['pack'];status:React.ReactNode;details:boolean;close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 const [expand,toggle]=useState(true);
 useEffect(()=>{
  const modal=ref.current!;
  const old=document.body.style.overflow;
  modal.showModal();document.body.style.overflow='hidden';
  return ()=>{modal.close();document.body.style.overflow=old};
 },[]);
 return <dialog className="garden-full121" ref={ref} aria-labelledby="garden-title121" onCancel={e=>{e.preventDefault();close()}}>
  <header><div><strong id="garden-title121">{entry.title}</strong><small>{entry.author_name} · v{entry.rev}</small></div>
  <button type="button" onClick={close}>✕ ปิด</button></header>
  {pack?<VaultPreview pack={pack} expand={expand}/>:status}
  <footer>{pack&&<button type="button" onClick={()=>toggle(!expand)}>{expand?'ดูตามต้นฉบับ':'เปิดทุกหมวด'}</button>}
  {details&&<a href={'#/community/post/'+entry.id} onClick={close}>ดูรายละเอียด ↗</a>}</footer>
 </dialog>
}
