import React,{useState} from 'react'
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
export function Dollhouse({go}:{go:Go}){
 const [list,switchList]=useState(false)
 return <section className="dh-house">
 <div className="dh-letter">
 <div className="dh-imprint">IMMAJUJU　 /　 RUBII ATELIER</div>
 <h1 lang="en">Juju’s<br/><i>Dollhouse</i></h1>
 <h2>บ้านตุ๊กตาของครีเอเตอร์</h2>
 <p>แต่งแชทให้เข้ากับตัวละครของคุณ<br/>ตั้งแต่คำทักทายแรกไปจนถึงบันทึกท้ายฉาก</p>
 <div className="dh-call"><a href="#/sticker-box" onClick={e=>go('#/sticker-box',e)}>เปิดตู้สติ๊กเกอร์　↗</a><a href="#/vault/workspace" onClick={e=>go('#/vault/workspace',e)}>จัดชุดประจำบอท</a></div>
 <div className="dh-bottom"><a href="#/guide" onClick={e=>go('#/guide',e)}>คู่มือมือใหม่</a><a href="#/doctor" onClick={e=>go('#/doctor',e)}>ตรวจโค้ด</a><a href="#/contact" onClick={e=>go('#/contact',e)}>ติดต่อจู</a></div>
 </div>
 <div className="dh-directory">
 <div className="dh-map" data-list={list}>
 {!list&&<img src="/dollhouse.webp" width="1122" height="1402" alt="บ้านตุ๊กตาสี่ชั้นผูกโบ เลือกห้องเพื่อเข้าใช้งาน" fetchPriority="high"/>}
 <nav aria-label="ห้องทั้งแปด">{rooms.map(([name,url,desc],i)=><a key={url} href={'#/'+url} onClick={e=>go('#/'+url,e)} title={desc}><span>{name}</span>{list&&<small>{desc}　↗</small>}</a>)}</nav>
 </div>
 <button type="button" aria-pressed={list} onClick={()=>switchList(!list)}>{list?'กลับไปดูบ้านตุ๊กตา':'ดูรายชื่อห้องและคำอธิบาย'}　⇄</button>
 <div className="dh-bottom dh-mobile"><a href="#/guide" onClick={e=>go('#/guide',e)}>คู่มือมือใหม่</a><a href="#/doctor" onClick={e=>go('#/doctor',e)}>ตรวจโค้ด</a><a href="#/contact" onClick={e=>go('#/contact',e)}>ติดต่อจู</a></div>
 </div>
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
