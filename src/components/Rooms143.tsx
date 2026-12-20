import React,{useState,useEffect} from 'react'
import {mediaBucket,preparePhoto} from '../lib/creatorMedia'
import {supabaseBrowser} from '../lib/supabase-browser'
import {createRequestDb} from '../lib/hub-db'
import {CODE_TYPES,type CodeCategoryType,type RequestBoardItem,type CodeEntry} from '../data/seedData'
import type {Vault} from '../lib/vault'
import {VaultPreview} from './VaultPreview'
import '../styles/rooms143.css'

const art=(name:string)=>'/juju-v143/'+name+'.webp'
function Icon({name}:{name:string}){return <img className="mini143" alt="" src={art(name)}/>}
function Goat(){return <img alt="" src="/juju-v142/goat.webp"/>}
function Intro({mail=false,children}:{mail?:boolean,children:React.ReactNode}){
 return <>
  <div className="bar142">
   <a href="#/" aria-label="กลับหน้าบ้าน"><img src={'/juju-v138/01-menu/'+(mail?'mail':'vault')+'.webp'} alt=""/><span>หน้าบ้าน</span></a>
   <h1>{mail?'ห้องจดหมาย':'ห้องเก็บสมบัติ'}</h1>{children}
  </div>
  <img className="scene142" src={art(mail?'mail':'vault')} width={1408} height={mail?408:375} alt={mail?'จูเขียนจดหมายกับน้องแพะและเซอร์บัตตัน':'จูเปิดหีบสมบัติกับน้องแพะคาบกุญแจ'}/>
 </>
}

// A request banner is a public creator image. Only resolve our own bucket and the author's folder.
export function LetterText({item}:{item:RequestBoardItem}){
 const match=item.detail.match(/\n?\[ภาพแนบ (banner-[a-f0-9-]{36}\.(?:webp|png))\]$/)
 const url=match&&/^[a-f0-9-]{36}$/.test(item.by)?supabaseBrowser()?.storage.from(mediaBucket).getPublicUrl(item.by+'/'+match[1]).data.publicUrl:null
 return <><span style={{whiteSpace:'pre-wrap'}}>{match?item.detail.slice(0,match.index):item.detail}</span>
 {url&&<a href={url} target="_blank" rel="noopener noreferrer"><img loading="lazy" alt="เปิดภาพแนบ" src={url} style={{display:'block',maxHeight:180,maxWidth:'100%',borderRadius:12}}/></a>}</>
}

type LetterProps={uid:string|null,tracking:boolean,track:(v:boolean)=>void,board:React.ReactNode,
 title:string,setTitle:(v:string)=>void,detail:string,setDetail:(v:string)=>void,
 category:CodeCategoryType,setCategory:(v:CodeCategoryType)=>void,sent:(r:RequestBoardItem)=>void,
 issue:boolean,setIssue:(v:boolean)=>void,busy:boolean,setBusy:(v:boolean)=>void}
export function Letters143(p:LetterProps){
 const draftKey='juju143.letter'
 function remember(){
  try{sessionStorage.setItem(draftKey,JSON.stringify({title:p.title,detail:p.detail,issue:p.issue,category:p.category}))}catch{}
 }
 useEffect(()=>{
  try{
   const raw=sessionStorage.getItem(draftKey)
   if(!raw)return
   sessionStorage.removeItem(draftKey)
   const d=JSON.parse(raw)
   if(!p.title&&!p.detail&&typeof d.title==='string'&&typeof d.detail==='string'&&Object.hasOwn(CODE_TYPES,d.category)){
    p.setTitle(d.title.slice(0,160));p.setDetail(d.detail.slice(0,1000));p.setIssue(!!d.issue);p.setCategory(d.category)
   }
  }catch{}
 },[])
 const [help,toggleHelp]=useState(false)
 const [photo,setPhoto]=useState<File>()
 const [preview,setPreview]=useState('')
 const [error,report]=useState('')
 useEffect(()=>{
  if(!photo){setPreview('');return}
  const url=URL.createObjectURL(photo);setPreview(url)
  return ()=>URL.revokeObjectURL(url)
 },[photo])
 async function submit(e:React.FormEvent){
  e.preventDefault()
  if(!p.uid||p.busy)return
  const title=(p.issue?'[แจ้งปัญหา] ':'')+p.title.trim()
  let detail=p.detail.trim()
  if(!p.title.trim()||title.length>160)return report('กรุณาระบุหัวข้อให้สั้นลงหรือกรอกหัวข้อที่ยังว่าง')
  if(photo&&detail.length>930)return report('เมื่อแนบภาพ กรุณาย่อรายละเอียดให้ไม่เกิน 930 ตัวอักษร')
  p.setBusy(true);report('')
  let uploaded=''
  const storage=supabaseBrowser()?.storage.from(mediaBucket)
  try{
   if(photo){
    if(!storage)throw Error('ยังไม่ได้เชื่อมต่อพื้นที่เก็บภาพ')
    const blob=await preparePhoto(photo,'banner')
    const filename='banner-'+crypto.randomUUID()+(blob.type==='image/webp'?'.webp':'.png')
    const path=p.uid+'/'+filename
    const {error}=await storage.upload(path,blob,{contentType:blob.type,upsert:false})
    if(error)throw Error('อัปโหลดไม่สำเร็จ ลองใหม่หรือนำภาพออกก่อนส่ง')
    uploaded=path
    detail+='\n[ภาพแนบ '+filename+']'
   }
   const id=await createRequestDb({title,detail,type:p.category,authorId:p.uid})
   if(!id)throw Error('ยังส่งจดหมายไม่ได้ ตรวจการเชื่อมต่อแล้วลองอีกครั้ง')
   uploaded=''
   p.sent({id,title,detail:detail||'—',type:p.category,by:p.uid,votes:1,status:'pending',link:'',created:Date.now()})
   setPhoto(undefined);p.setTitle('');p.setDetail('');p.setIssue(false);p.track(true)
  }catch(err){
   report(err instanceof Error?err.message:'ยังส่งไม่ได้ ลองอีกครั้ง')
   if(uploaded)await storage?.remove([uploaded]).catch(()=>{})
  }finally{p.setBusy(false)}
 }
 return <section className="atelier139 s142 rooms143 post143">
  <Intro mail><button className="soft143" aria-expanded={help} onClick={()=>toggleHelp(!help)}>วิธีส่ง</button>
   <button className="rose142" onClick={()=>p.track(!p.tracking)}>{p.tracking?'เขียนจดหมาย':'ติดตามคำขอ'}</button>
  </Intro>
  {help&&<div className="paper142">เข้าสู่ระบบ เลือกประเภทและหมวด กรอกหัวข้อแล้วส่งจดหมาย เปิด “ติดตามคำขอ” เพื่อดูสถานะและโหวต ภาพ JPG, PNG หรือ WebP ขนาดไม่เกิน 12 MB จะถูกย่อก่อนส่ง ทุกคนเห็นข้อความและภาพได้</div>}
  <div className="tabs142" role="group" aria-label="จดหมาย">
   <button aria-pressed={!p.tracking} onClick={()=>p.track(false)}><Icon name="write"/>เขียนจดหมาย</button>
   <button aria-pressed={p.tracking} onClick={()=>p.track(true)}><Icon name="clock"/>ติดตามคำขอ</button>
  </div>
  {p.tracking?<div className="paper142 board143">{p.board}</div>:
   <form onSubmit={submit}>
    <fieldset className="paper142 letter143" disabled={p.busy}>
     <div className="types143">
      {['รีเควส','แจ้งปัญหา'].map((s,i)=><label key={s}><input type="radio" name="kind" checked={p.issue===!!i} onChange={()=>p.setIssue(!!i)}/><Icon name={i?'bell':'letter'}/>{s}</label>)}
      <select aria-label="หมวดโค้ด" value={p.category} onChange={e=>p.setCategory(e.target.value as CodeCategoryType)}>
       {Object.entries(CODE_TYPES).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
      </select>
     </div>
     <div className="lines143">
      <label>หัวข้อ<input required value={p.title} maxLength={p.issue?147:160} onChange={e=>p.setTitle(e.target.value)}/></label>
      <label>รายละเอียด<textarea rows={3} value={p.detail} maxLength={photo?930:1000} onChange={e=>p.setDetail(e.target.value)}/></label>
      <small>จดหมายและภาพแนบจะแสดงบนกระดานสาธารณะ กรุณาปิดข้อมูลส่วนตัวก่อนส่ง</small>
     </div>
    </fieldset>
    {photo&&<div className="paper142 attach143">{preview&&<img src={preview} alt="ตัวอย่างภาพแนบ"/>}{photo.name}{!p.uid&&<small>หลังเข้าสู่ระบบ กรุณาแนบภาพอีกครั้ง</small>}<button type="button" disabled={p.busy} onClick={()=>{setPhoto(undefined);report('')}}>นำภาพออก</button></div>}
    {error&&<p role="alert" className="paper142">{error}</p>}
    <div className="bar142 bottom142"><Goat/>
     <label className="upload143"><Icon name="clip"/>แนบภาพ<input aria-label="แนบภาพ" type="file" disabled={p.busy} accept="image/png,image/jpeg,image/webp" onChange={e=>{
      const f=e.target.files?.[0];e.target.value=''
      if(!f)return
      if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>12582912)return report('เลือกรูป JPG, PNG หรือ WebP ไม่เกิน 12 MB')
      report('');setPhoto(f)
     }}/></label>
     {p.uid?<button className="rose142" disabled={p.busy}>{p.busy?'กำลังส่ง…':'ส่งจดหมาย'}</button>:
      <a className="rose142" href="#/login" onClick={remember}>เข้าสู่ระบบเพื่อส่ง</a>}
    </div>
   </form>}
 </section>
}

type Treasure={id:string,name:string,group:number,icon:string,at:number,url?:string,by?:string,piece?:string,outfit?:string}
type VaultProps={vault:Vault,uid:string|null,codes:CodeEntry[],saved:Set<string>,manager:(piece:string,outfit:string)=>React.ReactNode}
export function Treasure143({vault,uid,codes,saved,manager}:VaultProps){
 const [q,search]=useState('')
 const [group,pick]=useState(0)
 const [all,expand]=useState(false)
 const [manage,show]=useState<{piece:string,outfit:string}|null>(null)
 const [selected,select]=useState('')
 const panel=React.useRef<HTMLDivElement>(null)
 function open(piece='',outfit=''){show({piece,outfit});window.scrollTo(0,0)}
 if(manage)return <><div className="s142 rooms143 manage143"><div className="bar142"><button className="rose142" onClick={()=>show(null)}>‹ กลับห้องสมบัติ</button></div></div>{manager(manage.piece,manage.outfit)}</>
 const groups=['ทั้งหมด','โค้ดที่บันทึก','สติ๊กเกอร์','ผลงานของฉัน']
 const items:Treasure[]=[]
 for(const c of codes){
  const mine=uid&&c.author===uid
  if(saved.has(c.slug)||mine)items.push({id:'c'+c.slug,name:c.title,group:mine&&(group!==1||!saved.has(c.slug))?3:1,icon:'book',at:c.updated,url:'#/code/'+c.slug})
 }
 for(const [id,p] of Object.entries(vault.pieces))items.push({id:'p'+id,name:p.pack.name,group:2,icon:'bow',at:vault.time143(id),by:p.pack.by,piece:id})
 for(const [id,o] of Object.entries(vault.outfits))items.push({id:'o'+id,name:o.name,group:3,icon:'mirror',at:vault.time143(id),outfit:id})
 const results=items.filter(i=>(!group||group===i.group)&&(i.name+' '+(i.by||'')).toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>b.at-a.at)
 const item=results.find(i=>i.id===selected)
 const change=(n:number)=>{pick(n);select('');expand(false)}
 return <section className="atelier139 s142 rooms143 treasure143">
  <Intro><label><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg><input type="search" aria-label="ค้นหาในตู้" placeholder="ค้นหาในตู้" value={q} onChange={e=>{search(e.target.value);select('')}}/></label><button className="rose142" onClick={()=>open()}>จัดการ</button></Intro>
  <div className="tabs142" role="group" aria-label="หมวดสมบัติ">
   {groups.map((s,i)=><button key={s} aria-pressed={i===group} onClick={()=>change(i)}><Icon name={['flower','saved','sticker','work'][i]}/>{s}</button>)}
  </div>
  <div className="paper142" ref={panel}>
   <div className="head142"><h2>{q?'ผลการค้นหา':group?groups[group]:all?'ของสะสมทั้งหมด':'ของสะสมล่าสุด'}</h2>
   {(item||all)&&<button onClick={()=>item?select(''):expand(false)}>ย้อนกลับ</button>}</div>
   {item?<div className="single143">
    <h3>{item.name}</h3>
    {item.piece&&<><p>{item.by}</p><VaultPreview pack={vault.pieces[item.piece].pack}/></>}
    {item.outfit&&<p>{vault.outfits[item.outfit].items.map(id=>vault.pieces[id]?.pack.name||'ไม่พบชิ้นงาน').join(' · ')}</p>}
    <button className="soft143" onClick={()=>open(item.piece,item.outfit)}>เปิดในตู้จัดการ</button>
   </div>:results.length?<div className="row142">
    {results.slice(0,all?results.length:3).map(i=>{
     const content=<><img alt="" src={art(i.icon)}/><span>{i.name}</span></>
     return <div className="tile142" key={i.id}>{i.url?<a className="open142" href={i.url}>{content}</a>:
      <button className="open142" onClick={()=>{select(i.id);panel.current?.scrollIntoView({block:'start'})}}>{content}</button>}</div>
    })}
   </div>:<div className="empty142">
    <img width="100" src="/juju-v138/06-mascots/empty.webp" alt=""/>
    {q?<><span>ไม่เจอของสะสมชื่อนี้</span><button onClick={()=>{search('');change(0)}}>ล้างการค้นหา</button></>:
    group===1&&!uid?<a className="rose142" href="#/login">เข้าสู่ระบบเพื่อดูโค้ดที่บันทึก</a>:
    <><span>ยังไม่มีของสะสมในหมวดนี้</span><a className="rose142" href={group===1?'#/library/codes':group===3?'#/vault/workspace':'#/sticker-box'}>{group===1?'เลือกโค้ด':group===3?'จัดชุดประจำบอท':'เปิดตู้สติ๊กเกอร์'}</a></>}
   </div>}
  </div>
  <div className="bar142 bottom142"><Goat/><span>{results.length?'แตะเพื่อดูรายละเอียด':vault.status}</span>
   {results.length>0?<button className="rose142" onClick={()=>{select('');expand(!all);panel.current?.scrollIntoView({block:'start'})}}>{all?'ย่อกลับ':'ดูทั้งหมด ›'}</button>:<button className="rose142" onClick={()=>open()}>นำเข้า JSON</button>}
  </div>
 </section>
}
