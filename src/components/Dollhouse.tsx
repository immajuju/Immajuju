import React,{useState,useEffect,useRef} from 'react'
import '../styles/dollhouse.css'
const rooms=[
 ['ตู้สติ๊กเกอร์','sticker-box','แต่งกล่องสถานะ บทพูด และท้ายฉาก'],
 ['ห้องตัดเย็บ','submit','เขียนโค้ดหรือนำเข้าชิ้นงาน'],
 ['ห้องตัวละคร','vault/workspace','จัดชุดประจำบอทและทดลองหลายรอบ'],
 ['ตู้ของฉัน','vault','เปิดงานที่เก็บไว้และส่งออกไฟล์'],
 ['ห้องสมุด','library/codes','เลือกโค้ดพร้อมใช้'],
 ['สวนผลงาน','library/garden','ชมผลงานเพื่อนครีเอเตอร์'],
 ['ตู้จดหมาย','requests','ฝากคำขอให้จู'],
 ['ห้องของจู','ju','รู้จักจูและน้องแพะ']
]
type Go=(url:string,e?:React.MouseEvent)=>void
export type Index14={slug:string;title:string;author:string;category:string;desc:string};
type Hub={items:Index14[];loading:boolean;seed:boolean;pieces:number;outfits:number;user:string;news:string};
type Props={hub:Hub;go:Go;news:()=>void};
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
export function Dollhouse({go,news,hub}:Props){
 const frame=useRef<HTMLIFrameElement>(null)
 const [mode,change]=useState<'peek'|'game'|'map'>('peek')
 const [playing,play]=useState(true)
 const [ready,loaded]=useState(false)
 const [late,slow]=useState(false)
 const visible=useRef(true)
 const map=mode==='map',game=mode==='game'
 function send(extra:Record<string,unknown>={}){
  frame.current?.contentWindow?.postMessage({kind:'moon134',mode,visible:visible.current,...extra},location.origin)
 }
 useEffect(()=>{
  const t=setTimeout(()=>slow(true),12000)
  return ()=>clearTimeout(t)
 },[])
 useEffect(()=>{
  const node=frame.current!
  function data(){node.contentWindow?.postMessage({kind:'atelier14.data',hub},location.origin)}
  function receive(e:MessageEvent){
   if(e.source!==node.contentWindow||e.origin!==location.origin)return
   switch(e.data?.kind){
    case 'atelier14.ready': loaded(true);data();send();break
    case 'moon134.enter':change('game');break
    case 'moon134.run':play(!!e.data.action);break
    case 'atelier14.open':{
     if(e.data.action==='home'){change('peek');return}
     if(e.data.action==='news'){change('peek');news();return}
     const hash=destination14(e.data,hub.items)
     if(hash)go(hash)
    }
   }
  }
  window.addEventListener('message',receive);data();send()
  return ()=>window.removeEventListener('message',receive)
 },[mode,hub,news,go])
 useEffect(()=>{
  const observer=new IntersectionObserver(([e])=>{visible.current=e.isIntersecting;send()})
  observer.observe(frame.current!)
  if(game)document.body.classList.add('inside134')
  function esc(e:KeyboardEvent){if(e.key==='Escape')change('peek')}
  window.addEventListener('keydown',esc)
  return ()=>{observer.disconnect();document.body.classList.remove('inside134');window.removeEventListener('keydown',esc)}
 },[mode])
 return <section className="moon134" data-mode={mode}>
 <div className="moon-intro"><div><small>IMMAJUJU　✦　MOONLIT ATELIER</small>
 <h1>Juju’s <i>Dollhouse</i></h1></div>
 <div className="moon-tabs">
 <button aria-pressed={!map} onClick={()=>change('peek')}>ห้องทำงาน</button>
 <button aria-pressed={map} onClick={()=>change('map')}>บ้าน 8 ห้อง</button>
 </div></div>
 <div className="moon-window">
 {map&&<img src="/dollhouse.webp" width="1122" height="1402" alt="บ้านตุ๊กตาของจู"/>}
 <iframe ref={frame} tabIndex={map?-1:0} aria-hidden={map} title="ห้องทำงานของจู น้องแพะ และทีมพนักงาน" src="/moon134/index.html"/>
 {map&&<div className="dh-map" data-list="false"><nav aria-label="ห้องทั้งแปด">{rooms.map(([name,url,desc])=><a key={url} href={'#/'+url} onClick={e=>go('#/'+url,e)} title={desc}><span>{name}</span></a>)}</nav></div>}
 {!ready&&!map&&<div role="status" className="moon-loading">{late?'ห้องกำลังโหลดช้า เลือกห้องจากเมนูด้านล่างได้เลย':'กำลังเปิดม่านห้องทำงาน…'}</div>}
 </div>
 <div className="moon-controls">
 <button disabled={!ready} onClick={()=>send({play:!playing})}>{playing?'Ⅱ　พัก':'▷　เล่นต่อ'}</button>
 <button className="walk134" disabled={!ready} onClick={()=>change('game')}>เข้าไปเดินเล่น　↗</button>
 <button disabled={!ready} onClick={()=>{change('game');send({mode:'game',command:'crew'})}}>ทีมจิ๋ว</button>
 </div>
 <p>{map?'แตะชื่อห้องเพื่อเข้าใช้งาน':'แตะฉากเพื่อเข้าไปเดินเล่น แล้วแตะพื้นเพื่อเรียกจู หรือแตะโต๊ะเพื่อเปิดเครื่องมือ'}</p>
 <nav className="moon-rooms" aria-label="ทางลัดทั้งแปดห้อง">{rooms.map(([name,url,desc])=><a key={url} href={'#/'+url} onClick={e=>go('#/'+url,e)}><b>{name} ↗</b><small>{desc}</small></a>)}</nav>
 <div className="dh-bottom dh-links134">{[['guide','คู่มือมือใหม่'],['doctor','ตรวจโค้ด'],['contact','ติดต่อจู']].map(([url,label])=><a key={url} href={'#/'+url} onClick={e=>go('#/'+url,e)}>{label}</a>)}</div>
 </section>
}
const tools=[
 ['header','กล่องสถานะ','ศุกร์  ·  18.45　｜　ห้องสมุดชั้น ๓'],
 ['dialog','บทพูดอัตโนมัติ','“อย่าเพิ่งกลับนะ อยู่ฟังฝนด้วยกันก่อน”'],
 ['sound','เสียงระหว่างบรรทัด','ครืน…　เสียงฟ้าร้องไกล ๆ'],
 ['events','เหตุการณ์พิเศษ','มีจดหมายสอดอยู่ในหนังสือ'],
 ['design','กล่องท้ายฉาก','ใจเต้นแรง　♡　76%'],
 ['memory','บันทึกท้ายฉาก','รอบที่ 4　·　ฝนตกในวันที่เจอกัน']
]
export function StickerBook({go}:{go:Go}){
 const [scene,setScene]=useState(0)
 const samples=['ศุกร์  ·  21.30　｜　สถานีรถไฟ','“ถ้าเราตกรถไฟ จะโทษเธอได้ไหม”','กริ๊ง…　เสียงระฆังชานชาลา','ตั๋วใบสุดท้ายอยู่ในมือเขา','ความผูกพัน　♡　58%','รอบที่ 4　·　รถไฟขบวนสุดท้าย']
 return <section className="dh-studio">
 <div className="dh-caption"><a href="#/" onClick={e=>go('#/',e)}>‹ กลับบ้าน</a><span>THE STICKER BOOK</span></div>
 <h1>ตู้สติ๊กเกอร์</h1><p>แตะส่วนที่อยากแต่งในฉาก หรือเลือกจากแผ่นสติ๊กเกอร์</p>
 <div className="dh-book">
 <div className="dh-story"><label>ฉากตัวอย่าง <select value={scene} onChange={e=>setScene(+e.target.value)}><option value={0}>ฝนในห้องสมุด</option><option value={1}>รถไฟเที่ยวสุดท้าย</option></select></label>
 {tools.map(([id,name,line],i)=><button key={id} className={'dh-line dh-'+id} aria-label={'แต่ง'+name} onClick={()=>go('#/sticker-box/'+id)}>{scene?samples[i]:line}</button>)}
 </div>
 <nav aria-label="แผ่นสติ๊กเกอร์">{tools.map(([id,name])=><button key={id} onClick={()=>go('#/sticker-box/'+id)}><img alt="" src={'/pearl/studio104/'+id+'.webp'}/>{name}</button>)}</nav>
 </div>
 <div className="dh-call"><button onClick={()=>go('#/vault/workspace')}>จัดชุดประจำบอท　↗</button><button onClick={()=>go('#/vault')}>เปิดตู้ของฉัน</button></div>
 <details className="dh-more"><summary>เครื่องมือท้ายฉากเพิ่มเติม</summary><nav>{Object.entries({aurora:'Aurora',footer:'ห้องลับในใจ',phone:'โทรศัพท์',social:'โซเชียล',money:'การเงิน',secret:'ความลับ',life:'ชีวิตประจำวัน'}).map(([id,label])=><a key={id} href={'#/sticker-box/'+id} onClick={e=>go('#/sticker-box/'+id,e)}>{label}</a>)}</nav></details>
 </section>
}
export function RoomPath({path,go}:{path:string[],go:Go}){
 const [room,tool]=path
 const studio=room==='sticker-box'
 if(!room||room==='library'||(studio&&!tool)||(room==='vault'&&tool==='workspace'))return null
 const title=studio?tools.find(([key])=>key===tool)?.[1]||'ท้ายฉาก':rooms.find(([,key])=>key===room)?.[0]
 if(!title)return null
 return <nav className="dh-path" aria-label="ตำแหน่งในบ้าน"><a href="#/" onClick={e=>go('#/',e)}>บ้านตุ๊กตา</a>{studio&&<a href="#/sticker-box" onClick={e=>go('#/sticker-box',e)}>ตู้สติ๊กเกอร์</a>}<span aria-current="page">{title}</span></nav>
}
