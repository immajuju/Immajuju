import {validImage} from './assets80'
import type {App111} from './device111'
export const kinds112=['line','story','post','dm','fb','photo'] as const
export type Kind112=typeof kinds112[number]
export const labels112:Record<Kind112,string>={line:'ห้องแชต',story:'สตอรี่',post:'โพสต์',dm:'ข้อความ DM',fb:'โพสต์ Facebook',photo:'ภาพในอัลบั้ม'}
export const choices112:Record<string,Kind112[]>={line:['line'],ig:['story','post','dm'],fb:['fb'],gallery:['photo']}
export type Item112={kind:Kind112,values:string[],sides:boolean[],avatar:string,image:string,secret:boolean,fav:boolean,open:boolean}
export type Social112={enabled:boolean,theme:number,items:Item112[]}
export function item112(kind:Kind112):Item112{
 const data={
 line:['ต้า','กลับถึงห้องหรือยัง','21:40','เพิ่งถึง ฝนตกหนักมาก','21:42 · อ่านแล้ว'],
 dm:['@rainroom','โพสต์เมื่อกี้ถ่ายที่ไหน','21:36','ร้านเดิมตรงหัวมุม','21:40 · อ่านแล้ว'],
 story:['@rainroom','คืนฝนพรำ','12 นาทีที่แล้ว'],
 post:['@rainroom','เก็บที่ข้างหน้าต่างไว้ให้แล้ว','21:30','128','@daylight','อย่าลืมสั่งโกโก้ด้วยนะ'],
 fb:['ภูผา','ในที่สุดก็ได้กลับมาร้านนี้','วันนี้ 21:20','32','4','นที','คราวหน้าชวนด้วย'],
 photo:['คืนฝนตก','ร่มสองคันหน้าประตู','วันนี้ 21:15']
 }
 return {kind,values:data[kind],sides:kind==='line'||kind==='dm'?[false,true]:[],avatar:'',image:'',secret:false,fav:false,open:kind==='line'}
}
export function start112(app:App111):Social112{
 const kinds=choices112[app.id]
 const items=app.rows.map(row=>{
  const item=item112(kinds[0]==='story'?'post':kinds[0])
  if(app.id==='line'){item.values=row.slice();item.sides=[false]}
  if(app.id==='gallery')item.values=row.slice()
  if(app.id==='ig'||app.id==='fb'){
   const n=row[2].replace(/,/g,'').match(/\d+/)?.[0]||'0'
   item.values=[row[0],row[1],'วันนี้',n,...(app.id==='fb'?['0']:[])]
  }
  return item
 })
 if(app.id==='ig'){items.unshift(item112('story'));items.push(item112('dm'))}
 return {enabled:true,theme:0,items}
}
export const chat112=(kind:Kind112)=>kind==='line'||kind==='dm'
export const post112=(kind:Kind112)=>kind==='post'||kind==='fb'
export const startComment=(k:Kind112)=>k==='fb'?5:4
export function names112(t:Item112){
 const k=t.kind
 if(chat112(k))return ['ชื่อห้องหรือคู่สนทนา',...t.sides.flatMap((_,i)=>['ข้อความ '+(i+1),'เวลาและสถานะ '+(i+1)])]
 if(post112(k)){
  const names=['บัญชี','ข้อความโพสต์','เวลาที่โพสต์',k==='fb'?'ยอดรีแอ็กชัน':'ยอดไลก์']
  if(k==='fb')names.push('จำนวนแชร์')
  while(names.length<t.values.length)names.push('ผู้คอมเมนต์','ความคิดเห็น')
  return names
 }
 return k==='photo'?['ชื่ออัลบั้ม','คำบรรยายภาพ','วันที่หรือเวลา']:['บัญชี','ข้อความสตอรี่','เวลา']
}
export function validate112(app:App111){
 const d=app.social112
 if(d===undefined)return
 if(!d||!Object.hasOwn(choices112,app.id)||typeof d.enabled!=='boolean'||![0,1,2].includes(d.theme)||!Array.isArray(d.items)||!d.items.length)throw Error('ตรวจรูปแบบแอป V112')
 for(const t of d.items){
  if(!t||!choices112[app.id].includes(t.kind)||!Array.isArray(t.sides)||![t.open,t.secret,t.fav,...t.sides].every(x=>typeof x==='boolean')||!Array.isArray(t.values)||t.values.length>9||t.values.length!==names112(t).length||chat112(t.kind)&&!t.sides.length)throw Error('ตรวจช่องข้อมูล '+app.title)
  for(const url of [t.image,t.avatar])if(typeof url!=='string'||url&&(!validImage(url)||/[{}]/.test(url)))throw Error(app.title+' · ใช้ URL รูป HTTPS โดยตรง')
  if(t.values.some(v=>typeof v!=='string'||d.enabled&&!v.trim()||v.length>240||/[<>"'&$|\[\]\r\n]/.test(v)||/script|position\s*:\s*absolute|display\s*:\s*grid|drop-shadow|clip-path/i.test(v)))throw Error(app.title+' · กรอกให้ครบ ใช้ — เมื่อไม่มีข้อมูล หลีกเลี่ยงเครื่องหมายพิเศษ')
  if(d.enabled&&post112(t.kind)&&t.values.slice(3,startComment(t.kind)).some(v=>! /^(0|[1-9]\d{0,8})$/.test(v)))throw Error(app.title+' · ยอดต้องเป็นเลขเต็ม 0–999999999 ไม่ใส่จุลภาค')
 }
}
export function render112(t:Item112,c:string){
 const k=t.kind
 const s=(key:string,v:string)=>'<span class="'+c+'-'+key+'">'+v+'</span>'
 const avatar=t.avatar?'<img class="'+c+'-avatar" src="'+t.avatar+'" alt="โปรไฟล์">':s('avatar','♡')
 const photo=t.image?'<img class="'+c+'-image" src="'+t.image+'" alt="ภาพประกอบ">':''
 const frame=(body:string)=>'<div class="'+c+'-unit">'+body+'</div>'
 const drawer=(head:string,body:string,kind:string)=>'<details '+(t.open&&!(t.kind==='photo'&&t.secret)?'open ':'')+'class="'+c+'-'+kind+'"><summary class="'+c+'-summary">'+head+'</summary>'+body+'</details>'
 const head=avatar+s('owner','$1')
 if(chat112(k)){
  const messages=t.sides.map((mine,i)=>s(mine?'out':'in',s('bubble','$'+(i*2+2))+s('stamp','$'+(i*2+3)))).join('')
  return drawer(head+s('muted',k==='dm'?'DM ▾':'แชต ▾'),messages,'room')
 }
 if(k==='story')return drawer(s('ring',avatar)+s('owner','$1')+s('muted','สตอรี่ ▾'),photo+s('caption','$2')+s('muted','$3'),'story')
 if(k==='photo'){
  const mark=(t.secret?'🔒 ':'')+(t.fav?'♥ ':'')
  const thumb=t.secret?s('locked','แตะเปิดภาพ'):photo||s('locked','▧')
  return drawer(s('owner',mark+'$1')+thumb+s('muted','เปิดดู ▾'),photo+s('caption','$2')+s('muted','$3'),'tile')
 }
 let comments=''
 for(let i=startComment(k);i<t.values.length;i+=2)comments+=s('comment',s('owner','$'+(i+1))+'　$'+(i+2))
 const body=s('caption','$2')
 const stats=k==='fb'?'👍 ❤️ 😆　$4　·　แชร์ $5 ครั้ง':'♡　$4 ถูกใจ　　✧'
 return frame(s('header',head+s('muted','$3'))+(k==='fb'?body+photo:photo+body)+s('stats',stats)+(comments?drawer(s('owner','ความคิดเห็น ▾'),comments,'comments'):''))
}
export function css112(c:string,app:App111){
 const mode=app.social112!.theme
 const dark=mode===1,soft=mode===2
 const accent=dark?'#c1cdff':soft?'#944f72':app.id==='line'?'#14663c':app.id==='fb'?'#2456a3':'#8f3568'
 const bg=dark?'#181b24':soft?'#fff3f7':app.id==='line'?'#d8e6f6':'#ffffff',ink=dark?'#f8f8ff':'#272538'
 const q=(n:string,body:string)=>'.'+c+'-'+n+'{'+body.split(';').filter(Boolean).map(x=>x+' !important;').join('')+'}'
 const root='display:block;box-sizing:border-box;width:100%;min-width:0;overflow-wrap:anywhere;margin:5px 0;padding:'+(app.compact?5:10)+'px;border-radius:14px;line-height:1.5;font-size:13px;background:'+bg+';color:'+ink+';-webkit-text-fill-color:'+ink
 const row='display:flex;align-items:center;gap:7px;min-width:0'
 let out=q('summary',row+';list-style:none;cursor:pointer')+q('owner','font-size:12px;font-weight:700;color:'+accent+';-webkit-text-fill-color:'+accent+';overflow-wrap:anywhere')+q('muted','display:block;opacity:0.8;font-size:11px;margin-left:auto')+q('caption','display:block;margin:7px 0')+q('image','display:block;width:100%;height:auto;object-fit:contain;margin:7px auto;border-radius:10px')
 if(app.id==='gallery')return out+q('album','display:flex;flex-wrap:wrap;gap:5px')+q('tile',root+';flex:1 1 45%;width:46%;margin:0')+q('tile > summary','flex-direction:column;align-items:stretch')+q('tile[open]','flex:0 0 100%;width:100%')+q('tile[open] > summary > img','display:none')+q('tile[open] > summary > .'+c+'-locked','display:none')+q('locked','display:block;text-align:center;padding:15px 0;background:'+accent+'14;border-radius:9px')
 out+=q('avatar','display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;flex:0 0 32px;object-fit:contain;border-radius:50%;background:'+accent+'18')+q('header',row)
 if(app.id==='ig'||app.id==='line'){
  const bubble=soft?'#f9cbdf':app.id==='line'?'#92ee84':'#dcd8ff'
  out+=q('room',root)+q('in','display:flex;flex-direction:column;align-items:flex-start;margin-top:7px')+q('out','display:flex;flex-direction:column;align-items:flex-end;margin-top:7px')+q('bubble','display:block;max-width:88%;padding:6px 10px;box-sizing:border-box;background:'+(dark?'#383d50':'#f4f4f6')+';border-radius:3px 14px 14px 14px')+q('out > .'+c+'-bubble','background:'+bubble+';color:#232432;-webkit-text-fill-color:#232432;border-radius:14px 3px 14px 14px')+q('stamp','font-size:10px;margin-top:2px;opacity:0.82')
 }
 if(app.id==='ig')out+=q('story',root)+q('ring','display:inline-flex;background:linear-gradient(40deg,#ffb657,#dc4079,#7956e6);padding:3px;border-radius:50%')
 if(app.id!=='line')out+=q('unit',root)+q('stats','display:block;font-size:12px;font-weight:700;padding:6px 0;border-top:1px solid '+accent+'36')+q('comment','display:block;padding:6px 0')+q('comments','display:block;padding:4px 0')
 return out
}
