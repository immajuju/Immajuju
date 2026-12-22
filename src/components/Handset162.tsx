import React,{useEffect,useMemo,useState} from 'react'
import {apps83,type Phone83} from '../utils/phone83'
import {validImage} from '../utils/assets80'
import {Preview161,usePreview161} from './Preview161'
import '../styles/music155.css'
import '../styles/locket161.css'
import '../styles/phone162.css'

type Props={
 phone:Phone83;change:(v:Phone83)=>void;tab:number;open:(n:number)=>void
 doc:string;feedback:string;go:(url:string)=>void;tabs:readonly string[];children:React.ReactNode
 undo:()=>void;redo:()=>void;canUndo:boolean;canRedo:boolean
 night:()=>void;dark:boolean;store:()=>void;download:()=>void
}
const art=(id:string)=>'/juju-v162/'+id+'.webp'
const sections=['แอป','หน้าจอ','ดีไซน์','ทดลอง','ส่งออก']

// Open the chosen disclosure in the output of mind(), leaving the pack intact.
// The launcher's icon index is stable even when earlier apps are disabled.
function openApp(html:string,id:string){
 if(!id||!html||typeof document==='undefined')return html
 const index=apps83.findIndex(a=>a.id===id)
 const template=document.createElement('template')
 template.innerHTML=html
 const icon=template.content.querySelector('[class*="-icon'+index+' "]')
 const app=icon?.closest('details')
 if(!app)return html
 for(let el:Element|null=app;el;el=el.parentElement){
  if(el.tagName==='DETAILS')el.setAttribute('open','')
 }
 return template.innerHTML
}

export default function Handset162(p:Props){
 const {phone}=p
 const [settings,configure]=useState(false)
 const [mode,setMode]=useState<'rest'|'read'|'edit'|'full'|'closing'>('rest')
 const [chosen,select]=useState('')
 const [group,setGroup]=useState(0)
 const reading=mode==='read'||mode==='full'
 const live=reading||mode==='edit'
 const tab=p.tab===4?(settings?1:0):[4,4,9,11,10].indexOf(p.tab)
 const apps=apps83.filter(a=>phone.ids.includes(a.id))
 const device=phone.show111?phone.device:undefined
 const wallpaper=device?.wall&&validImage(device.wall)?device.wall:''
 const content=useMemo(()=>openApp(p.doc,chosen),[p.doc,chosen])
 const preview=usePreview161(content)
 const open=(id='')=>{if(id&&p.tab!==4)chooseTab(0);select(id);setMode('read')}
 const close=()=>setMode('closing')
 useEffect(()=>{
  if(mode!=='closing')return
  const t=setTimeout(()=>{setMode('rest');select('')},390)
  return ()=>clearTimeout(t)
 },[mode])
 function chooseTab(i:number){
  configure(i===1);select('');p.open([4,4,9,11,10][i])
  if(i===3)setMode('edit')
 }
 function toggle(id:string){
  const ids=phone.ids.includes(id)?phone.ids.filter(k=>k!==id):[...phone.ids,id]
  if(chosen===id)select('')
  p.change({...phone,ids})
 }
 const empty=!apps.length&&!device&&p.tab===4
 const canRead=!!p.doc&&!empty
 function launch(){
  if(empty){p.change({...phone,ids:apps83.map(a=>a.id)});setGroup(0);chooseTab(0);return}
  if(canRead)open()
 }
 return <div className="music155 locket161 phone162" data-mode={mode} onKeyDown={e=>{if(e.key==='Escape'&&live)close()}}>
  <div className="cab155">
   <header><button onClick={()=>p.go('#/sticker-box/tools')}>‹ กลับ</button><h1>โทรศัพท์ของตัวละคร</h1><button className="ruby" onClick={()=>p.go('#/vault')}>ตู้ของฉัน</button></header>
   <div className="stage155">
    <div className="theatre161">
     <div className="girl162"><img src={art('ju')} alt="จู"/><img src={art('ju')} alt=""/></div>
     <img className="pet162" src={art('goat')} alt="น้องแพะคาบริบบิ้น"/>
     <img className="pad162" src={art('pillow')} alt=""/>
     {!live&&<div className="shell162">
      <button className="glass162" aria-label="เปิดโทรศัพท์" disabled={!canRead} onClick={()=>open()}>
       {wallpaper&&<img src={wallpaper} alt="" onError={e=>e.currentTarget.hidden=true} key={wallpaper}/>}
       <span>{device?.time||'21:30'}</span>
      </button>
      <img className="bow162" src={art('bow')} alt=""/>
      <img className="chain162" src={art('charm')} alt=""/>
      <div className="dock162">{apps.map(a=><button key={a.id} aria-label={'เปิด'+a.name} disabled={!p.doc} onClick={()=>open(a.id)}><img alt="" src={art(a.id)}/></button>)}</div>
     </div>}
     {live&&<div className="reader162">
      {canRead?<Preview161 {...preview} title="Live Preview โทรศัพท์ของตัวละคร"/>:<p role="status">{p.doc?'เลือกแอปเพื่อดูพรีวิว':p.feedback}</p>}
     </div>}
     {mode==='closing'&&<div className="twinkle162" aria-hidden="true">✧　♡　✧</div>}
    </div>
    <div className="actions161">{live?<><button onClick={()=>setMode(reading?'edit':'read')}>{reading?'ปรับแต่ง':'ดูพรีวิว'}</button>
     <button onClick={()=>setMode(mode==='full'?'read':'full')}>{mode==='full'?'ย่อหน้าจอ':'อ่านเต็มจอ'}</button>
     <button className="ruby" onClick={close}>ปิดมือถือ</button></>:
     <button className="ruby" disabled={!canRead&&!empty} onClick={launch}>{empty?'เพิ่ม 4 แอปส่วนตัว':'แตะดูพรีวิว'}</button>}</div>
   </div>
   {!reading&&<>
    <nav>{sections.map((label,i)=><button key={i} aria-pressed={tab===i} onClick={()=>chooseTab(i)}>{label}</button>)}</nav>
    <div className="drawer155" key={tab+':'+p.tab}>
     {tab===0?<><div className="choose155">
      <button aria-label="หมวดก่อนหน้า" className="ruby" onClick={()=>setGroup(1-group)}>‹</button>
      <h2>{group?'ตั้งค่าแอป':'เลือกแอปส่วนตัว'}</h2>
      <button aria-label="หมวดถัดไป" className="ruby" onClick={()=>setGroup(1-group)}>›</button>
      <span aria-live="polite">{apps.length} / 4</span>
     </div>
     {group?<div className="options162">
      <button onClick={()=>p.change({...phone,ids:apps.length===4?[]:apps83.map(a=>a.id)})}>{apps.length===4?'ปิดทุกแอป':'เลือกครบ 4 แอป'}</button>
      <label>ข้อมูลในมือถือ<select value={phone.live?'wish':'history'} onChange={e=>p.change({...phone,live:e.target.value==='wish'})}>
      <option value="history">ประวัติจริงในเรื่อง</option><option value="wish">จินตนาการตามฉาก</option></select></label>
      <button onClick={p.night}>พรีวิว{p.dark?'กลางคืน':'กลางวัน'}</button>
      <small>ข้อมูลเป็นส่วนหนึ่งของเรื่อง ทุกคนที่อ่านแชตสามารถเปิดดูได้</small>
     </div>:<div className="gems161">{apps83.map(a=>
      <button key={a.id} aria-pressed={phone.ids.includes(a.id)} onClick={()=>toggle(a.id)}>
       <img src={art(a.id)} alt=""/><span>{a.name}</span>
      </button>)}</div>}</>:<div className="pane155 m81-edit">
      <select aria-label="เครื่องมือท้ายฉาก" value={p.tab} onChange={e=>{configure(true);p.open(+e.target.value)}}>
       {p.tabs.map((label,i)=><option value={i} key={i}>{label}</option>)}
      </select>
      {p.children}
     </div>}
    </div>
    <footer><button aria-label="ย้อนกลับ" disabled={!p.canUndo} onClick={p.undo}>↶</button>
     <button disabled={!p.doc} onClick={p.store}>เก็บเข้าตู้</button><button className="ruby" disabled={!p.doc} onClick={p.download}>ส่งออก JSON</button>
     <button aria-label="ทำซ้ำ" disabled={!p.canRedo} onClick={p.redo}>↷</button></footer>
    <div className="note161" role="status">{p.feedback}</div>
   </>}
  </div>
 </div>
}
