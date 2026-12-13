import {useEffect,useRef,useState} from 'react';
import {supabaseBrowser} from '../lib/supabase-browser';
import {syncProjects} from '../lib/projectSync';
import {entry,readShelf,type Shelf,type Entry} from '../utils/projectShelf';
import {makeRubiiPackId as id} from '../utils/rubiiStylePack';
import {encode,type Project} from '../utils/dialogProject';
export function useProjects(p:Project|string,uid?:string|null,title?:string){
 const key='immajuju.v76.'+(uid||'guest');
 const [rows,list]=useState<Shelf>({}),[status,say]=useState('กำลังเปิดงาน'),[version,bump]=useState(0);
 const [failed,warn]=useState(false);
 const first=useRef(p),draft=useRef(''),busy=useRef(false),again=useRef(false);
 const retry=()=>bump(n=>n+1);
 function read(){return readShelf(JSON.parse(localStorage.getItem(key)||'{}'))}
 function write(next:Shelf){localStorage.setItem(key,JSON.stringify(next));list(next)}
 function save(x:Entry,k=id()){
  const all=read();
  if(rows[k]&&all[k]?.rev!==rows[k].rev)throw Error('อีกแท็บแก้ข้อมูลแล้ว กรุณาเปิดรายการล่าสุด');
  write({...all,[k]:{...x,rev:id(),at:Date.now()}});
  say(uid?'เซฟในเครื่อง · รอซิงก์':'เซฟในเครื่องแล้ว');retry();
 }
 useEffect(()=>{
  function refresh(){try{list(read());retry()}catch{say('อ่านงานในเครื่องไม่ได้')}}
  const storage=(e:StorageEvent)=>{if(e.key===key)refresh()};
  refresh();window.addEventListener('online',refresh);window.addEventListener('focus',refresh);window.addEventListener('storage',storage);
  return ()=>{window.removeEventListener('online',refresh);window.removeEventListener('focus',refresh);window.removeEventListener('storage',storage)}
 },[key]);
 useEffect(()=>{
  if(p===''||(first.current===p&&!draft.current))return;
  try{
   if(!draft.current||read()[draft.current]?.trash)draft.current=id();
   save(typeof p==='string'?entry('ร่างกล่อง',title||'กล่องสถานะ','',p):entry('ร่าง',p.name,'',encode(p)),draft.current);warn(false);
  }catch{warn(true)}
 },[p]);
 useEffect(()=>{
  if(!uid){say(s=>s==='กำลังเปิดงาน'?'โหมดในเครื่อง':s);return}
  let live=true;
  const timer=setTimeout(async()=>{
   if(busy.current){again.current=true;return}
   busy.current=true;
   try{
    const db=supabaseBrowser();if(!db)throw Error();
    const local=read(),raw=JSON.stringify(local);
    const base=JSON.parse(localStorage.getItem(key+'.base')||'{}');
    const next=await syncProjects(db,uid,base,local);
    // Retain edits made while the request was in flight.
    const latest=read(),changed=JSON.stringify(latest)!==raw;
    for(const [k,x] of Object.entries(latest))if(x.rev===local[k]?.rev)delete latest[k];
    const revisions=Object.fromEntries(Object.entries(next).map(([k,x])=>[k,{rev:x.rev}]));
    const merged={...next,...latest};
    if(JSON.stringify(merged)!==localStorage.getItem(key))write(merged);
    else list(merged);
    localStorage.setItem(key+'.base',JSON.stringify(revisions));
    if(changed)again.current=true;
    else if(live)say('ซิงก์แล้ว')
   }catch{if(live)say('ซิงก์ไม่ได้ · ตรวจเครือข่ายและ SQL V76')}
   finally{busy.current=false;if(again.current){again.current=false;retry()}}
  },750);
  return ()=>{live=false;clearTimeout(timer)}
 },[version,key]);
 return {rows,save,status:failed?"เซฟร่างไม่ได้ · ดาวน์โหลดสำรอง":status,retry,draft:draft.current}
}
