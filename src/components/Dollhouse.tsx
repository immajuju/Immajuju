import React,{useState,useEffect,useRef} from 'react'
import '../styles/dollhouse.css'
import '../styles/atelier139.css'
import '../styles/album140.css'
import '../styles/album151.css'
import '../styles/moon144.css'
const menu139='/juju-v138/01-menu/'
const roomIcons=['stickers','sewing','character','vault','library','garden','mail','juju']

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
export function Dollhouse({go,news,hub,personal}:Props & {personal?:boolean}){
 const [team,setTeam]=useState<{name:string;role:string;image:string}[]>([])
 const [met,setMet]=useState<number[]>([])
 const [member,select]=useState(0)
 const [album,show]=useState(false)
 const book=personal&&album
 const pending=useRef('')
 function enter(command:string){
  pending.current=command
  change('game')
 }
 const frame=useRef<HTMLIFrameElement>(null)
 const [mode,change]=useState<'peek'|'game'|'map'>('peek')
 const [playing,play]=useState(true)
 const [ready,loaded]=useState(false)
 const [late,slow]=useState(false)
 const visible=useRef(true)
 const map=mode==='map',game=mode==='game'
 function send(extra:Record<string,unknown>={}){
  frame.current?.contentWindow?.postMessage({kind:'moon134',mode,visible:visible.current&&(!book||game),...extra},location.origin)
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
    case 'atelier14.ready': loaded(true);data();send(personal?{command:'album144'}:{});break
    case 'team144.data':setTeam(e.data.action);setMet(e.data.slug);break
    case 'team144.met':setMet(e.data.action);break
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
 },[mode,hub,news,go,book])
 useEffect(()=>{
  if(game&&pending.current){
   frame.current?.focus()
   send({command:pending.current,member,visible:true})
   pending.current=''
  }
  const observer=new IntersectionObserver(([e])=>{visible.current=e.isIntersecting;send()})
  observer.observe(frame.current!)
  if(game)document.body.classList.add('inside134')
  function esc(e:KeyboardEvent){if(e.key==='Escape'){change('peek');show(false)}}
  window.addEventListener('keydown',esc)
  return ()=>{observer.disconnect();document.body.classList.remove('inside134');window.removeEventListener('keydown',esc)}
 },[mode,book])
 if(personal)return <section className="moon134 atelier139 ju144" data-paused={!playing} data-mode={mode}>
 <nav className="tabs144" aria-label="ห้องของจู">
 <button aria-pressed={!book} onClick={()=>show(false)}>ห้องของจู</button>
 <button aria-pressed={book} disabled={!team.length} onClick={()=>show(true)}>ทีมจิ๋ว</button>
 <a href="#/guide" onClick={e=>go('#/guide',e)}>คู่มือ</a></nav>
 <header className="head144"><h1>{book?'ทีมจิ๋วประจำบ้าน':'Moonlit Room'}</h1>
 {book?<span role="status">ทักทายแล้ว {met.length} / {team.length}</span>:<>
 <button disabled={!ready} aria-label="เปิดแผนที่" onClick={()=>enter('map')}>แผนที่</button>
 <a href="#/ju/profile" onClick={e=>go('#/ju/profile',e)}>ตามจู</a></>}</header>
 <div className="moon-window" hidden={!!book&&!game}>
 <iframe ref={frame} title="ห้อง Moonlit ของจู น้องแพะ และพนักงาน" src="/moon134/index.html?v=144"/>
 {!ready&&<div role="status" className="moon-loading">{late?'โหลดห้องช้า ลองรีเฟรชอีกครั้งนะ':'กำลังเปิดม่านห้องของจู…'}</div>}
 </div>
 {book&&<div className="book144">
 <img className="bow144" alt="" src="/juju-v138/02-brand/bow.webp"/>
 {team.map((n,i)=><button key={n.name} aria-pressed={member===i} onClick={()=>select(i)}>
 <img src={n.image} alt=""/>{n.name}{met.includes(i)&&<small aria-label="ทักทายแล้ว">♥</small>}</button>)}
 <div className="seal144" aria-hidden="true">☾<img src="/juju-v138/02-brand/bow.webp" alt=""/></div>
 </div>}
 <div className="bar144">
 {book?<><span aria-live="polite"><img alt="" src={team[member].image}/>{team[member].name} · {team[member].role}</span>
 <button onClick={()=>enter('talk144')}>คุยอีกนิด</button>
 <button onClick={()=>enter('visit144')}>ไปหาในห้อง →</button></>:<>
 <span><img src={menu139+'assistant.webp'} alt=""/>เข้าไปทักทายทีมจิ๋ว</span>
 <button disabled={!team.length} onClick={()=>show(true)}>ทีมจิ๋ว {team.length||''} ตัว</button>
 <button disabled={!ready} aria-label={playing?'พักการเคลื่อนไหว':'เล่นต่อ'} onClick={()=>send({play:!playing})}><i className={playing?'stop144':'play144'} aria-hidden="true"/></button>
 <button disabled={!ready} onClick={()=>enter('walk')}>เข้าไปเดินเล่น →</button></>}
 </div>
 </section>
 return <section className="moon134 atelier139" data-paused={!playing} data-mode={mode}>
 <div className="moon-intro"><h1>Juju’s Dollhouse</h1>
 <span className="thread139" aria-hidden="true"><img src="/juju-v138/02-brand/bow.webp" alt=""/></span>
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
 <div className="hint139"><img src={menu139+'assistant.webp'} alt=""/>{map?'แตะชื่อห้องเพื่อเข้าใช้งาน':'แตะโต๊ะเพื่อเปิดเครื่องมือ'}</div>
 {map?<button className="walk134" onClick={()=>change('peek')}>กลับห้องทำงาน</button>:<>
 <button className="crew139" disabled={!ready} onClick={()=>{change('game');send({mode:'game',command:'crew'})}}>ทีมจิ๋ว</button>
 <button className="pause139" disabled={!ready} aria-label={playing?'พักการเคลื่อนไหว':'เล่นต่อ'} onClick={()=>send({play:!playing})}><span aria-hidden="true"/></button>
 <button className="walk134" disabled={!ready} onClick={()=>change('game')}>เข้าไปเดินเล่น　↗</button>
 </>}
 </div>
 <nav className="moon-rooms" aria-label="ทางลัดทั้งแปดห้อง">{rooms.map(([name,url,desc],i)=><a key={url} href={'#/'+url} onClick={e=>go('#/'+url,e)}><img loading="lazy" src={menu139+roomIcons[i]+'.webp'} alt=""/><span>{name}<small>{desc}</small></span></a>)}</nav>
 <div className="dh-bottom dh-links134">{[['guide','คู่มือมือใหม่'],['doctor','ตรวจโค้ด'],['contact','ติดต่อจู']].map(([url,label])=><a key={url} href={'#/'+url} onClick={e=>go('#/'+url,e)}>{label}</a>)}</div>
 </section>
}
const tools=[
 ['header','กล่องสถานะ','status'],
 ['dialog','บทพูด','dialogue'],
 ['sound','เสียง','sound'],
 ['events','เหตุการณ์','event'],
 ['design','กล่องท้ายฉาก','footer'],
 ['memory','บันทึก','memory']
] as const
const scenes140=[
 {title:'ฝนในห้องสมุด',time:'18:45',place:'ห้องสมุดชั้น 3',line:'ฝนยังตกอยู่เลย',sound:'ซ่า…',event:'มีจดหมายซ่อนอยู่ในหนังสือ',heart:76,memo:'ฝนตกในวันที่เจอกัน'},
 {title:'รถไฟเที่ยวสุดท้าย',time:'21:30',place:'สถานีรถไฟ',line:'ถ้าเราตกรถไฟ จะโทษเธอได้ไหม',sound:'กริ๊ง…',event:'ตั๋วใบสุดท้ายอยู่ในมือเขา',heart:58,memo:'รถไฟขบวนสุดท้าย'}
]
const art140='/juju-v138/02-brand/'
function read140(k:string){
 try{return sessionStorage.getItem('book140-'+k)==='1'?1:0}catch{return 0}
}
function remember140(k:string,v:number){
 try{sessionStorage.setItem('book140-'+k,String(v))}catch{}
}
export function StickerBook({go}:{go:Go}){
 const [scene,setScene]=useState(()=>read140('scene'))
 const [page,setPage]=useState(()=>{try{return sessionStorage.getItem('book151-page')==='0'?0:1}catch{return 1}})
 const album=useRef<HTMLElement>(null)
 const motion=useRef<Animation|null>(null)
 const [stuck,setStuck]=useState(-1)
 useEffect(()=>()=>{motion.current?.cancel()},[])
 const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('calm')
 function flip(i:number){
  if(motion.current||i===page)return
  setPage(i)
  try{sessionStorage.setItem('book151-page',String(i))}catch{}
 }
 async function peel(i:number,button:HTMLButtonElement){
  if(motion.current)return
  const root=album.current!
  const url='#/sticker-box/'+tools[i][0]
  if(calm()||!button.animate){go(url);return}
  const icon=button.querySelector('img')!
  const from=icon.getBoundingClientRect()
  const fly=icon.cloneNode() as HTMLImageElement
  Object.assign(fly.style,{top:from.top+'px',left:from.left+'px',width:from.width+'px',height:from.height+'px'})
  fly.className='flight151'
  document.body.append(fly)
  icon.style.opacity='.18'
  const mobile=matchMedia('(max-width:760px)').matches
  const play=async(node:Element,frames:Keyframe[],ms:number)=>{
   const a=node.animate(frames,{duration:ms,easing:'ease-in-out',fill:'forwards'})
   motion.current=a
   await a.finished
   if(!root.isConnected)throw Error('left album')
  }
  try{
   const lift='translateY(-18px) rotate(-12deg) scale(1.1)'
   await play(fly,[{transform:'none',clipPath:'polygon(0 0,100% 0,100% 100%,74% 100%,0 100%)'},{transform:'perspective(250px) rotateX(28deg) rotate(-8deg)',clipPath:'polygon(0 0,100% 0,100% 70%,74% 100%,0 100%)'},{transform:lift,clipPath:'polygon(0 0,100% 0,100% 100%,74% 100%,0 100%)'}],180)
   if(mobile){
    setPage(0)
    await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
    if(!root.isConnected)return
   }
   const target=root.querySelectorAll<HTMLElement>('.line140')[i]
   // Use the final position on the paper even while the mobile leaf is turning.
   const cover=root.querySelector<HTMLElement>('.cover140')!
   const to=cover.getBoundingClientRect()
   to.width=target.offsetWidth
   to.height=target.offsetHeight
   for(let el:HTMLElement|null=target;el&&el!==cover;el=el.offsetParent as HTMLElement|null){
    to.x+=el.offsetLeft+(el.offsetParent?.clientLeft||0)
    to.y+=el.offsetTop+(el.offsetParent?.clientTop||0)
   }
   const dx=to.left+to.width*.14-from.left-from.width/2,dy=to.top+to.height/2-from.top-from.height/2
   const dest='translate('+dx+'px,'+dy+'px)'
   await play(fly,[{transform:lift},{transform:'translate('+dx*.5+'px,'+(dy*.5-35)+'px) rotate(10deg) scale(.78)'},{transform:dest+' scale(.34)'}],330)
   setStuck(i)
   await play(fly,[{transform:dest+' scale(.34)'},{transform:dest+' scale(.44)'},{transform:dest+' scale(.32)',opacity:.2}],285)
   go(url)
  }catch{if(root.isConnected)go(url)}
  finally{
   fly.remove()
   icon.style.opacity=''
   motion.current=null
   if(root.isConnected){setStuck(-1);setPage(page)}
  }
 }
 const s=scenes140[scene]
 const train='/juju-v1511/train.webp'
 const artAlt=scene?'จูกับน้องแพะรอรถไฟเที่ยวสุดท้ายที่สถานี':'จูกับน้องแพะอ่านหนังสือด้วยกันในห้องสมุด'
 const fx=<svg aria-hidden="true" width="50" height="30" viewBox="0 0 50 30" fill="currentColor">{scene?<><path d="M14 21V6L35 2V18H32V7L17 10V21Z"/><ellipse cx="11" cy="22" rx="6" ry="4"/><ellipse cx="29" cy="19" rx="6" ry="4"/></>:<g stroke="currentColor" fill="none" strokeLinecap="round"><path d="M12 4L8 13M24 2L19 15M36 9L33 16M46 2L43 9"/><ellipse cx="19" cy="23" rx="15" ry="3"/><ellipse cx="19" cy="23" rx="6" ry="1"/></g>}</svg>
 const preview=[
  <><img src="/juju-v138/03-studio/status.webp" alt=""/>{s.time}　•　{s.place}</>,
  <><img src={menu139+'juju.webp'} alt=""/><span><span>{s.line}</span></span></>,
  <>{fx}{s.sound}{fx}</>,
  <><img src={menu139+'mail.webp'} alt=""/>{s.event}</>,
  <><span aria-hidden="true">♥</span><span><span style={{width:s.heart+'%'}}/></span>{s.heart}%</>,
  <><img src="/juju-v138/03-studio/memory.webp" alt=""/>รอบที่ 4 · {s.memo}</>
 ]
 return <section ref={album} className="atelier139 album140 book151" data-page={page}>
 <div className="title140"><h1>สมุดสะสมสติ๊กเกอร์ DIY</h1><img alt="" src={art140+'bow.webp'}/></div>
 <img className="banner151" alt={artAlt} src={scene?train:'/juju-v151/banner.webp'}/>
 <div className="tabs140">{['ฉากตัวอย่าง','แผ่นสติ๊กเกอร์'].map((label,i)=><button key={label} aria-pressed={page===i} onClick={()=>flip(i)}>{label}</button>)}</div>
 <div className="cover140">
 {['tl','tr','bl','br'].map(pos=><img key={pos} className={'gold140 '+pos} alt="" src={art140+'corner.webp'}/>)}
 <div className="spine140"  aria-hidden="true">{[1,2,3,4,5].map(n=><span key={n}/>)}</div>
 <img className="mark140" src={art140+'bookmark.webp'} alt=""/>
 <div className="leaf140 left140">
 <h2><label htmlFor="scene140">ฉากตัวอย่าง</label></h2>
 <select id="scene140" value={scene} onChange={e=>{setScene(+e.target.value);remember140('scene',+e.target.value)}}>{scenes140.map(({title},i)=><option value={i} key={i}>{title}</option>)}</select>
 <img className="rain151" src={scene?train:'/juju-v151/rain.webp'} alt={artAlt}/>
 <div className="lines140" key={scene}>
 {tools.map(([id,name],i)=><button key={id} className={'line140 l-'+id+(i===stuck?' stuck151':'')} aria-label={'แต่ง'+name} onClick={()=>{if(!motion.current)go('#/sticker-box/'+id)}}>{preview[i]}{i===stuck&&<span className="pearls151" aria-hidden="true">{[0,1,2,3,4,5,6,7].map(n=><i key={n} style={{'--angle':n*45+'deg'} as React.CSSProperties}/>)}</span>}</button>)}
 </div></div>
 <div className="leaf140 right140">
 <h2>แผ่นสติ๊กเกอร์</h2>
 <nav aria-label="แผ่นสติ๊กเกอร์">{tools.map(([id,name],i)=><button key={id} onClick={e=>peel(i,e.currentTarget)}><img alt="" src={'/juju-v1511/'+id+'.webp'}/><span>{name}</span></button>)}</nav>
 </div>
 </div>
 <div className="actions151"><span><img src="/juju-v150/goat.webp" alt=""/>แตะชิ้นที่อยากแต่ง</span>
 <button onClick={()=>go('#/vault')}><img alt="" src={menu139+'vault.webp'}/>เปิดตู้ของฉัน</button><button onClick={()=>go('#/vault/workspace')}><img alt="" src="/juju-v150/key.webp"/>จัดชุดประจำบอท</button></div>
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
