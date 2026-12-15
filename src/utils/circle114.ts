import type {App111} from './device111'
export const person114=(name:string)=>({name,role:'เพื่อนสนิท',voice:'พูดตรง ชอบแซว',knows:'รู้เฉพาะสิ่งที่เห็นหรือได้ยิน',near:true,member:true,place:'โต๊ะข้างกัน',mood:'สงสัย',thought:'ทำไมวันนี้ดูเงียบไปนะ'})
export const start114=()=>({
 enabled:true,ai:true,group:true,radar:true,motion:true,theme:0,
 room:'แก๊งนอนดึก',assistant:'ลูน่า',tone:'รับฟังและแนะนำอย่างอ่อนโยน',
 people:[person114('นนท์'),{...person114('ต้า'),role:'เพื่อนร่วมงาน',voice:'ช่างสังเกต',place:'ริมหน้าต่าง',mood:'เอ็นดู',thought:'ถือร่มสองคันมารอใครกัน'}],
 chats:[{topic:'ขอคำปรึกษา',ask:'ชวนเขากลับด้วยกันดีไหม',reply:'ลองถามว่าอยากเดินไปด้วยกันไหม ให้เขาเลือกเองนะ',time:'21:40'}],
 messages:[{sender:0,text:'ฝนตกหนักเลยนะ',time:'21:41',status:'อ่านแล้ว'},{sender:1,text:'มีคนเตรียมร่มไว้แล้วนี่',time:'21:42',status:'อ่านแล้ว'},{sender:-1,text:'ก็เผื่อไว้เฉย ๆ',time:'21:43',status:'ส่งแล้ว'}]
})
export type Circle114=ReturnType<typeof start114>
export function validate114(a:App111,safe:(s:string)=>boolean){
 const d=a.circle114
 if(d===undefined)return
 const fail=()=>{throw Error('ตรวจ V114 ให้ครบทุกช่อง ชื่อ NPC ต้องไม่ซ้ำ และผู้ส่งต้องเป็นสมาชิกกลุ่ม')}
 if(!d||a.id!=='ai'||![d.enabled,d.ai,d.group,d.radar,d.motion].every(x=>typeof x==='boolean')||![0,1,2].includes(d.theme)||![d.people,d.chats,d.messages].every(x=>Array.isArray(x)&&x.length>=1&&x.length<=20))fail()
 const fields=(active:boolean,...xs:string[])=>xs.forEach(x=>{if(!safe(x)||d.enabled&&active&&!x.trim())fail()})
 fields(d.group,d.room)
 fields(d.ai,d.assistant,d.tone)
 if(d.enabled&&(!d.ai&&!d.group&&!d.radar||new Set(d.people.map(p=>p.name.trim())).size!==d.people.length))fail()
 for(const p of d.people){
  fields(true,p.name,p.role,p.voice,p.knows)
  fields(d.radar&&p.near,p.place,p.mood,p.thought)
  if(typeof p.near!=='boolean'||typeof p.member!=='boolean')fail()
 }
 for(const t of d.chats)fields(d.ai,t.topic,t.ask,t.reply,t.time)
 for(const t of d.messages){
  fields(d.group,t.text,t.time,t.status)
  if(!Number.isInteger(t.sender)||t.sender!==-1&&!d.people[t.sender]?.member)fail()
 }
}
export function circlePanels114(a:App111,c:string){
 const d=a.circle114!,s=c+'-circle'
 const [bg,ink,bubble,accent]=[['#ecf7f5','#133835','#fff','#17645e'],['#141829','#f4f0ff','#282d47','#534294'],['#fff0f5','#542039','#fff','#98315a']][d.theme]
 const rule=(k:string,v:string)=>'.'+s+'-'+k+'{'+v.split(';').map(x=>x+' !important;').join('')+'}'
 const paint=(x:string)=>'color:'+x+';-webkit-text-fill-color:'+x
 const css=rule('sheet','display:block;padding:9px;border-radius:14px;overflow-wrap:anywhere;background:'+bg+';'+paint(ink))+
 rule('left','display:block;max-width:88%;background:'+bubble+';padding:'+(a.compact?'5px':'9px')+';margin:6px auto 6px 0;border-radius:12px 12px 12px 2px;font-size:13px;'+paint(ink))+
 rule('right','display:block;max-width:88%;margin:6px 0 6px auto;background:'+accent+';padding:8px;border-radius:12px 12px 2px 12px;font-size:13px;'+paint('#fff'))+
 rule('meta','display:block;font-size:11px;opacity:0.86;line-height:1.6')+
 rule('ping','display:block;width:70px;height:70px;margin:6px auto;border-radius:50%;background:radial-gradient(circle at 27% 38%,#dbfff2 0 3%,transparent 4%),radial-gradient(circle at 68% 72%,#85ffcc 0 3%,transparent 4%),repeating-radial-gradient(circle,#144942 0 10px,#5dc6a8 11px 12px);'+(d.motion?'animation:'+s+'pulse 1.4s ease-in-out infinite alternate':'opacity:1'))+
 (d.motion?'@keyframes '+s+'pulse{from{opacity:.65}to{opacity:1}}':'')
 const panels:{key:string,title:string,icon:string,rows:{values:string[],html:string,hint:string}[]}[]=[]
 const panel=(key:string,title:string,icon:string)=>{
  const rows:typeof panels[number]['rows']=[]
  panels.push({key,title,icon,rows})
  return rows
 }
 const span=(k:string,text:string)=>'<span class="'+s+'-'+k+'">'+text+'</span>'
 const meta=(v:string)=>span('meta',v)
 const hints=['ความคิดบนเรดาร์ให้ผู้อ่านเห็นเท่านั้น ห้าม NPC อ่านใจหรือรู้แชตส่วนตัวโดยไม่มีหลักฐาน ห้ามเขียนแทนผู้เล่น']
 d.people.forEach(p=>{if(d.group&&p.member||d.radar&&p.near)hints.push(p.name+' · '+p.role+' · น้ำเสียง '+p.voice+' · ขอบเขตที่รู้ '+p.knows+(p.member?' · สมาชิกกลุ่ม':' · ไม่อยู่ในกลุ่ม'))})
 if(d.ai){
  const rows=panel('advisor',a.title,a.icon)
  hints.push(d.assistant+' เป็น AI สมมติ '+d.tone+' รู้เท่าที่เจ้าของเครื่องถาม คงบทสนทนาเดิมจนมีการถามใหม่')
  d.chats.forEach(t=>rows.push({values:[t.topic,t.ask,t.reply,t.time],html:meta('✦ $1 · $4')+span('right','$2')+span('left',meta(d.assistant)+'$3'),hint:'หัวข้อ | คำถามเจ้าของเครื่อง | คำตอบ AI | เวลา'}))
 }
 if(d.group){
  const rows=panel('friends',d.room,'💬')
  hints.push('อัปเดตเมื่อมีข้อความใหม่ในกรุ๊ปเท่านั้น รักษาผู้ส่งตามช่อง ห้ามเผยสิ่งที่สมาชิกไม่รู้')
  d.messages.forEach(t=>{
   const name=t.sender===-1?'เจ้าของเครื่อง':d.people[t.sender].name
   rows.push({values:[t.text,t.time,t.status],html:span(t.sender===-1?'right':'left',meta(name)+'$1'+meta('$2 · $3')),hint:name+' · ข้อความ | เวลา | สถานะอ่าน'})
  })
 }
 if(d.radar){
  const rows=panel('radar','เรดาร์ความคิด','◎')
  hints.push('อัปเดตตามฉาก ถ้าไม่อยู่ใกล้ให้ใส่ นอกฉาก|—|— ห้ามเดาความคิดผู้ที่ไม่อยู่')
  d.people.filter(p=>p.near).forEach(p=>rows.push({values:[p.place,p.mood,p.thought],html:'<details class="'+s+'-left"><summary>'+p.name+' · $2 ▾</summary>'+meta(p.role+' · $1')+'$3</details>',hint:p.name+' · ตำแหน่ง | อารมณ์ | ความคิดส่วนตัว'}))
  if(!rows.length)rows.push({values:['ไม่มีคนใกล้ตัว'],html:meta('$1'),hint:'คงข้อความไม่มีคนใกล้ตัว'})
 }
 return {css,panels,hints,s,accent}
}
