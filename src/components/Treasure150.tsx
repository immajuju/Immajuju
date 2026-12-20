import React,{useState,useRef,useEffect,useMemo} from 'react'
import type {CodeEntry,CreatorUser} from '../data/seedData'
import type {Vault} from '../lib/vault'
import {origin100} from '../utils/community100'
import {copy120} from '../utils/release120'
import {slots,combine,type Piece,type Outfit} from '../utils/vaultPack'
import {settings} from '../utils/masterPrompt'
import {style95,next95} from '../utils/workspace95'
import {downloadRubiiStylePackJson as download} from '../utils/rubiiStylePack'
import {VaultPreview} from './VaultPreview'
import {Burst149} from './Garden149'
import '../styles/treasure150.css'

type Props={vault:Vault,uid:string|null,users:Record<string,CreatorUser>,codes:CodeEntry[],saved:Set<string>,manager:(piece:string,outfit:string)=>React.ReactNode}
type Item={id:string,key:string,name:string,by:string,art:string,at:number,piece?:Piece,outfit?:Outfit,code?:CodeEntry,origin?:string}
const img=(name:string)=>'/juju-v150/'+name+'.webp'
const labels=['เปิดตู้กระจก','สติ๊กเกอร์','ผลงานจากสวน','โค้ดที่บันทึก','ตัวละคร','งานที่ทำค้าง','เครดิต Remix']
const groups=['ทั้งหมด','โค้ดที่บันทึก','สติ๊กเกอร์','ผลงานของฉัน','ผลงานจากสวน','ตัวละคร','เครดิต Remix']
const icons={status:'clock',dialog:'moon',footer:'letter',event:'tea',summary:'diary'}
const desk='#/vault/workspace'
type Mode='rename'|'folder'|'credit'|'apply'|''
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('calm')
function preview(item:Item|undefined,vault:Vault){
 if(!item)return {}
 if(item.piece)return {pack:item.piece.pack}
 const o=item.outfit
 if(!o)return {}
 try{
  const parts=o.items.map(id=>{
   if(!vault.pieces[id])throw Error('หาชิ้นงานไม่ครบ ลองซิงก์ตู้ก่อน')
   return style95(vault.pieces[id],id,o.look)
  })
  return {pack:combine(o.name,parts,o.rounds,settings(o.master)).pack}
 }catch(e){return {error:(e as Error).message}}
}

export function Treasure150({vault,uid,users,codes,saved,manager}:Props){
 const [manage,show]=useState<{piece:string,outfit:string}|null>(null)
 const [cabinet,enter]=useState(false),[unlock,keyTurn]=useState(-1)
 const [q,search]=useState(''),[group,pick]=useState(0),[page,turn]=useState(0)
 const [selected,select]=useState(''),[mode,action]=useState<Mode>(''),[msg,tell]=useState('')
 const [petals,scatter]=useState(0),[folder,filter]=useState(''),[input,write]=useState('')
 const detail=useRef<HTMLElement>(null)
 const storage='immajuju.treasure150.'+(uid||'guest')
 const [folders,assign]=useState<Record<string,string>>(()=>{
  try{const data=JSON.parse(localStorage.getItem(storage)||'{}')
   return Object.fromEntries(Object.entries(data).filter((pair):pair is [string,string]=>typeof pair[1]==='string'))
  }catch{return {}}
 })
 function open(piece='',outfit=''){show({piece,outfit});window.scrollTo(0,0)}
 function reset(){select('');turn(0);action('');tell('')}
 function change(n:number){reset();pick(n);filter('')}
 function visit(n:number){
  change(n);enter(true);keyTurn(-1)
  window.scrollTo(0,0)
 }
 function unlockDoor(i:number){
  if(unlock>=0)return
  if(i===5){location.hash=desk+'/draft';return}
  const n=[0,2,4,1,5,0,6][i]
  if(calm()||i>1){visit(n);return}
  keyTurn(i)
 }
 useEffect(()=>{
  if(unlock<0)return
  const timer=setTimeout(()=>visit(unlock===0?0:2),850)
  return ()=>clearTimeout(timer)
 },[unlock])
 const all=useMemo(()=>{
  const a:Item[]=[]
  for(const c of codes)if(saved.has(c.slug)||(uid&&c.author===uid))
   a.push({id:'c'+c.slug,key:c.slug,name:c.title,at:c.updated,code:c,art:'diary',by:users[c.author]?.name||'ห้องสมุด'})
  for(const [key,piece] of Object.entries(vault.pieces))
   a.push({key,id:'p'+key,piece,name:piece.pack.name,by:piece.pack.by,art:icons[piece.slot],at:vault.time143(key),origin:origin100(piece)})
  for(const [key,outfit] of Object.entries(vault.outfits))
   a.push({key,id:'o'+key,outfit,name:outfit.name,by:'ชุดประจำบอท',art:'ocean',at:vault.time143(key)})
  return a.sort((a,b)=>b.at-a.at)
 },[codes,uid,users,saved,vault.pieces,vault.outfits])
 const categories=Array.from(new Set(all.map(i=>folders[i.id]).filter(Boolean)))
 const results=all.filter(i=>{
  if(folder&&folders[i.id]!==folder)return false
  if(!(i.name+' '+i.by).toLowerCase().includes(q.trim().toLowerCase()))return false
  return [true,!!i.code&&saved.has(i.key),!!i.piece,!!i.outfit||!!(uid&&i.code?.author===uid),!!i.origin,!!i.outfit,!!i.origin][group]
 })
 const pages=Math.ceil(results.length/6),current=Math.max(0,Math.min(page,pages-1))
 const visible=results.slice(6*current,6*current+6)
 const item=visible.find(i=>i.id===selected)||visible[0]
 const {pack,error}=useMemo(()=>preview(item,vault),[item?.piece,item?.outfit,vault.pieces])
 const [focusId,focus]=useState('')
 const editing=mode&&focusId===item?.id?mode:''
 function edit(m:Mode){
  if(!item)return
  focus(item.id);action(m===editing?'':m);tell('')
  write(m==='rename'?item.name:m==='folder'?folders[item.id]||'':'')
 }
 function success(s:string){action('');tell(s);scatter(i=>i+1)}
 function run(fn:()=>void){try{fn()}catch(e){tell((e as Error).message||'บันทึกไม่ได้ กรุณาลองอีกครั้ง')}}
 function save(copy:boolean){
  if(!item)return
  const name=(copy?'สำเนา · '+item.name:input.trim()).slice(0,90)
  if(!name)throw Error('ใส่ชื่อก่อนบันทึก')
  const value=item.piece||item.outfit
  if(!value)return
  const data=item.piece?copy120(item.piece,name):next95({...item.outfit!,name},copy?undefined:item.outfit)
  const key=vault.save(data,copy?undefined:item.key,copy?undefined:JSON.stringify(value))
  search('');filter('');turn(0);select((item.piece?'p':'o')+key)
  success(copy?'สร้างสำเนาในตู้แล้ว':'เปลี่ยนชื่อแล้ว')
 }
 function categorize(){
  if(!item)return
  const next={...folders,[item.id]:input.trim()}
  localStorage.setItem(storage,JSON.stringify(next))
  assign(next);filter('');success('บันทึกหมวดบนเครื่องนี้แล้ว')
 }
 function tap(i:Item){
  select(i.id);action(group===6?'credit':'');focus(i.id);tell('')
  if(matchMedia('(max-width:700px)').matches)requestAnimationFrame(()=>detail.current?.scrollIntoView({block:'start',behavior:calm()?'instant':'smooth'}))
 }
 if(manage)return <><div className="s142 rooms143 manage143"><div className="bar142"><button className="rose142" onClick={()=>show(null)}>‹ กลับห้องสมบัติ</button></div></div>{manager(manage.piece,manage.outfit)}</>
 const find=<label className="find150"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg>
  <input type="search" value={q} placeholder="ค้นหาสมบัติ" aria-label="ค้นหาสมบัติ" onChange={e=>{if(!cabinet)visit(0);search(e.target.value);reset()}}/></label>
 return <section className="s142 atelier139 treasure150" aria-label="ห้องเก็บสมบัติ">
  <div className="bar142">
   {cabinet?<button className="back150" onClick={()=>{enter(false);search('');change(0);window.scrollTo(0,0)}}>‹ กลับห้องสมบัติ</button>:<img src={img('key')} alt=""/>}
   <h1>{cabinet?'ตู้กระจกของฉัน':'ห้องเก็บสมบัติ'}</h1>{find}
   {!cabinet&&<button className="rose142" onClick={()=>open()}>จัดการตู้</button>}
  </div>
  {!cabinet?<div className="room150">
   <picture><source media="(max-width:700px)" srcSet={img('phone')}/><img src={img('room')} alt="จูกับน้องแพะเปิดหีบสมบัติใต้แสงจันทร์"/></picture>
   {labels.map((label,i)=><button key={label} className={'hot150 h'+i+(unlock===i?' unlock150':'')} aria-label={label}
     onClick={()=>unlockDoor(i)} onAnimationEnd={e=>{if(e.animationName==='turnKey150'||e.animationName==='untie150')visit(i===0?0:2)}}>
     {unlock===i&&<img alt="" src={img(i?'ribbon':'key')}/>}
   </button>)}
  </div>:<>
   <div className="case150">
    <img className="crown150" alt="" src={img('bow')}/>
    <div className="doors150" aria-hidden="true"><i/><i/></div>
    <div className="tabs142" role="group" aria-label="หมวดสมบัติ">
     {groups.slice(0,4).map((name,i)=><button key={name} aria-pressed={group===i} onClick={()=>change(i)}>{name}</button>)}
    </div>
    {(group>=4||categories.length>0)&&<div className="filter150">
     {group>=4&&<b>{groups[group]}</b>}
     {!!categories.length&&<select aria-label="กรองหมวดส่วนตัว" value={folder} onChange={e=>{filter(e.target.value);reset()}}><option value="">ทุกหมวดส่วนตัว</option>{categories.map(c=><option key={c}>{c}</option>)}</select>}
    </div>}
    {item?<div className="inside150">
     <div className="collection150">
      <div className="grid150" key={group+'-'+folder+'-'+current}>
       {visible.map(i=><button key={i.id} title={i.name} aria-pressed={item.id===i.id} onClick={()=>tap(i)}>
        <img src={img(i.art)} alt="" className={i.art}/><span>{i.name}</span>
       </button>)}
      </div>
      <div className="page150">
       <button aria-label="ก่อนหน้า" disabled={!current} onClick={()=>{turn(current-1);action('');tell('')}}>‹</button>
       <span>{current+1} / {pages}</span>
       <button aria-label="ถัดไป" disabled={current>=pages-1} onClick={()=>{turn(current+1);action('');tell('')}}>›</button>
      </div>
     </div>
     <article className="detail150" ref={detail}>
      <h2>{item.name} {!item.code&&<button aria-label="เปลี่ยนชื่อ" onClick={()=>edit('rename')}>✎</button>}</h2>
      <small>{item.by}{folders[item.id]?' · '+folders[item.id]:''}</small>
      {item.code?<div className="book150"><img src={img('diary')} alt=""/><p>{item.code.desc}</p></div>:
       pack?<VaultPreview ivory key={item.id} pack={pack}/>:<p>{error}</p>}
      <div className="tools150">
       {item.code?<a className="pink150" href={'#/code/'+item.key}>เปิดหนังสือและดูโค้ด</a>:<>
        <a className="pink150" href={desk+(item.piece?'/piece/':'/outfit/')+item.key}>{item.outfit?'เปิดชุดตัวละคร':'แต่งต่อ'}</a>
        {item.piece&&<button onClick={()=>edit('apply')}>ใช้กับตัวละคร</button>}
        {!item.origin&&<button onClick={()=>run(()=>save(true))}>ทำสำเนา</button>}
        {pack&&<button onClick={()=>run(()=>download(pack,item.name))}>ดาวน์โหลด JSON</button>}
       </>}
       <button onClick={()=>edit('credit')}>ดูเครดิต</button>
       <button onClick={()=>edit('folder')}>จัดหมวดหมู่</button>
      </div>
      {(editing==='folder'||editing==='rename')&&<form className="edit150" onSubmit={e=>{e.preventDefault();run(()=>editing==='rename'?save(false):categorize())}}>
       <label>{editing==='rename'?'ชื่อใหม่':'หมวดส่วนตัวบนเครื่องนี้ · เว้นว่างเพื่อนำออก'}
        <input autoFocus list={editing==='folder'?'folders150':undefined} maxLength={editing==='rename'?90:32} value={input} onChange={e=>write(e.target.value)}/></label>
       <datalist id="folders150">{categories.map(c=><option key={c} value={c}/>)}</datalist>
       <button>บันทึก</button>
      </form>}
      {editing==='apply'&&<div className="edit150">
       <a href={desk+'/piece/'+item.key}>＋ สร้างตัวละครใหม่</a>
       {Object.entries(vault.outfits).map(([key,o])=><a key={key} href={desk+'/outfit/'+key+'/'+item.key}>{o.name}{o.items.includes(item.key)?' · มีอยู่แล้ว':''}</a>)}
      </div>}
      {(editing==='credit'||group===6)&&<div className="edit150">
       <b>{item.by}</b>
       {item.piece&&<span>{slots[item.piece.slot]} · {item.piece.pack.intro}</span>}
       {item.origin&&<a href={'#/community/post/'+item.origin+'/'+item.key}>ดูต้นฉบับและสิทธิ์ Remix ↗</a>}
       {item.code&&<a href={'#/u/'+item.code.author}>โปรไฟล์ผู้สร้าง</a>}
       {item.outfit?.items.map(k=><span key={k}>{vault.pieces[k]?.pack.name} · {vault.pieces[k]?.pack.by}</span>)}
      </div>}
      {!item.code&&<button className="manage150" onClick={()=>open(item.piece?item.key:'',item.outfit?item.key:'')}>เปิดในตู้จัดการ ›</button>}
      <span role="status">{msg}</span>
     </article>
    </div>:<div className="empty142">
     <img src="/juju-v138/06-mascots/empty.webp" width="95" alt=""/>
     <span>{q?'ไม่พบสมบัติชื่อนี้':'ยังไม่มีของสะสมในหมวดนี้'}</span>
     {q||folder?<button onClick={()=>{search('');filter('');reset()}}>ล้างตัวกรอง</button>:
      <a className="rose142" href={group===1?'#/library/codes':group===4||group===6?'#/library/garden':group===5?desk:'#/sticker-box'}>{group===1?'เปิดห้องสมุด':group===4||group===6?'ไปสวนผลงาน':group===5?'สร้างตัวละคร':'เปิดตู้สติ๊กเกอร์'}</a>}
     <button onClick={()=>open()}>นำเข้า JSON</button>
    </div>}
    <img className="goat150" alt="น้องแพะคาบกุญแจ" src={img('goat')}/>
   </div>
   <div className="foot150"><span>{vault.status}</span><button onClick={()=>open()}>จัดการตู้</button></div>
   {petals>0&&<Burst149 key={petals} kind="save"/>}
  </>}
 </section>
}
