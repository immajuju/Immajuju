import type {StickerPartConfig as Part} from '../data/stickerPartsCatalog'
import type {SpecialPartResult} from './stickerSpecialParts'
export const groups110=['👕 เสื้อผ้า','🪞 ร่างกายและท่าทาง','🎒 ของติดตัว','🗝 พื้นที่ส่วนตัว']
export const modes110=['คงเดิมจนมีเหตุ','อัปเดตตามฉาก','เมื่อเปลี่ยนสถานที่','เมื่อข้ามวัน','กำหนดเอง']
export type Info110={kind:number,place:string,count:string,note:string,event:string,mode:number,instruction:string,secret:boolean,view:'row'|'card'|'fold'}
export type Entry110={id:string,shortKey:string,label:string,emoji:string,sampleValue:string,info110:Info110,section?:string,expanded106?:boolean}
const rows=[
 ['👔 เสื้อท่อนบน','เชิ้ตสีขาว','สวมอยู่','พับแขนสองทบ'],
 ['🧥 เสื้อคลุม','แจ็กเก็ตหนัง','พาดไหล่','ยังไม่ได้รูดซิป'],
 ['👖 ท่อนล่าง','สแล็กสีดำ','สวมอยู่','ปลายขาเปียกฝน'],
 ['👞 รองเท้า','รองเท้าหนัง','สวมอยู่','มีหยดน้ำเกาะ'],
 ['💍 เครื่องประดับ','แหวนเงิน','นิ้วชี้ขวา','หมุนแหวนเวลาใช้ความคิด'],
 ['⌚ นาฬิกา','สายหนังสีเข้ม','ข้อมือซ้าย','มีรอยขีดเล็ก ๆ'],
 ['🎀 รายละเอียดชุด','เนกไทสีเทา','รอบคอ','คลายปมออกเล็กน้อย'],
 ['🪑 ท่าทาง','ยืนพิงโต๊ะ','ข้างหน้าต่าง','ทิ้งน้ำหนักลงขาข้างหนึ่ง'],
 ['👁 สายตา','มองออกไปนอกร้าน','ปลายสายตา','เหลือบมาที่ประตูเป็นพัก ๆ'],
 ['🙂 สีหน้า','แสร้งทำหน้านิ่ง','ใบหน้า','มุมปากยกนิดเดียว'],
 ['✋ มือ','กำหูถุงกระดาษ','มือขวา','ปลายนิ้วเย็น'],
 ['🫧 ลมหายใจ','หายใจช้าลง','อก','เริ่มผ่อนคลาย'],
 ['🌿 กลิ่นติดตัว','กลิ่นไม้จาง ๆ','ปกเสื้อ','ปนกลิ่นฝน'],
 ['💧 ร่องรอย','หยดฝน','ปลายผม','ยังไม่แห้งสนิท'],
 ['↔ ระยะห่าง','ห่างสองก้าว','หน้าโต๊ะ','เว้นทางให้เดินผ่าน'],
 ['🔑 กุญแจ','กุญแจห้อง','กระเป๋ากางเกงขวา','มีพวงกุญแจแมว'],
 ['📱 โทรศัพท์','มือถือสีดำ','กระเป๋าเสื้อ','เปิดโหมดเงียบ'],
 ['🪪 กระเป๋าสตางค์','กระเป๋าหนัง','กระเป๋าด้านใน','มีรูปเก่าเก็บอยู่'],
 ['🍬 ของในกระเป๋า','ลูกอมมิ้นต์','ช่องซิปเล็ก','ห่อสีฟ้า','3'],
 ['☕ ของในมือ','กาแฟเย็น','ถุงในมือขวา','แก้วหนึ่งไม่ใส่น้ำตาล','2'],
 ['🎁 ของขวัญ','กล่องผูกโบ','กระเป๋าสะพาย','ยังไม่ได้ให้'],
 ['💌 ของที่ยืมมา','ร่มสีครีม','ข้างประตู','ตั้งใจคืนหลังฝนหยุด'],
 ['🧸 ของหวง','ตุ๊กตาตัวเล็ก','ช่องลับในกระเป๋า','เพื่อนเก่าให้ไว้'],
 ['🗄 ลิ้นชัก','จดหมายที่ไม่ได้ส่ง','ลิ้นชักโต๊ะทำงาน','ซ่อนไว้ใต้สมุด'],
 ['🚪 ตู้เสื้อผ้า','เสื้อฮู้ดตัวโปรด','ชั้นบนสุด','พับเก็บอย่างดี'],
 ['🛏 ข้างเตียง','หนังสือเล่มเก่า','โต๊ะหัวเตียง','คั่นไว้ที่หน้าสุดท้าย'],
 ['🪴 โต๊ะทำงาน','ต้นไม้กระถางจิ๋ว','ริมโต๊ะ','เพิ่งรดน้ำ'],
 ['🚗 ในรถ','ผ้าห่ม','เบาะหลัง','เตรียมไว้สำหรับเดินทาง'],
 ['🔐 กล่องความลับ','ตั๋วหนังเก่า','กล่องใต้เตียง','เก็บไว้ตั้งแต่วันแรกที่เจอ','2'],
 ['🏠 มุมส่วนตัว','แผ่นเสียง','ชั้นวางในห้องนั่งเล่น','เรียงตามปีที่ซื้อ','6']
]
export const inventory110:Entry110[]=rows.map(([head,sampleValue,place,note,count],i)=>{
 const [emoji,label]=head.split(' '),kind=i<7?0:i<15?1:i<23?2:3,id='peek'+(i+1)
 return {id,shortKey:id,label,emoji,sampleValue,section:groups110[kind],info110:{kind,place,note,count:count||'1',event:'เริ่มฉาก',mode:kind===1?1:0,instruction:'',secret:[20,22,23,28].includes(i),view:'card'}}
})
export const bundles110=[
 {name:'🔎 ค้นตัว',ids:[0,2,7,8,10,15,16,18]},
 {name:'🌧 หลังฝนตก',ids:[1,3,13,14,19,21]},
 {name:'🗝 ห้องส่วนตัว',ids:[23,24,25,26,28,29]},
 {name:'💌 ของที่แอบเก็บ',ids:[17,20,22,23,28]}
]
export function entry110(s:Part):Entry110{
 return {id:s.id,shortKey:s.shortKey,label:s.label,emoji:s.emoji,sampleValue:s.sampleValue,section:s.section,expanded106:s.expanded106,info110:s.info110!}
}
const valid=(v:string)=>typeof v==='string'&&v.length<=300&&!/[<>"'&$|\[\]\r\n]/.test(v)&&!/script|position\s*:\s*absolute|display\s*:\s*grid|clip-path|drop-shadow|\b(?:dotted|dashed)\b/i.test(v)
export const counted110=(r:Entry110)=>r.info110.kind>=2
export function check110(r:Entry110){
 const x=r.info110
 if(!x||!Number.isInteger(x.kind)||!groups110[x.kind]||!Number.isInteger(x.mode)||!modes110[x.mode]||!['row','card','fold'].includes(x.view)||typeof x.secret!=='boolean'||!/^peek\d+(?:c\d+)?$/.test(r.shortKey))throw Error('ตรวจรูปแบบรายการค้นตัว')
 if(![r.label,r.sampleValue,x.place,x.note,x.event].every(v=>valid(v)&&v.trim())||![r.emoji,x.instruction,r.section??''].every(valid))throw Error('ใส่ข้อมูลค้นตัวให้ครบ ใช้ — เมื่อไม่ทราบ และเลี่ยงเครื่องหมายพิเศษ')
 if(x.mode===4&&!x.instruction.trim())throw Error(r.label+' · ใส่กฎที่กำหนดเอง')
 if(typeof x.count!=='string'||! /^(0|[1-9][0-9]{0,3})$/.test(x.count))throw Error(r.label+' · ใส่จำนวนเต็ม 0–9999')
}
export function fields110(r:Entry110){
 const x=r.info110
 return [r.sampleValue,...(counted110(r)?[x.count]:[]),x.place,x.note,x.event]
}
export function build110(r:Entry110,p:string,color:string):SpecialPartResult{
 check110(r)
 const x=r.info110,n=counted110(r),key=p+'_'+r.shortKey,cls=p+'-peek110'
 const sampleLine='['+key+':'+fields110(r).join('|')+']'
 const cell='([^|\\[\\]<>$&\\r\\n]+)'
 const expression='/\\['+key+':'+[cell,...(n?['(0|[1-9][0-9]{0,3})']:[]),cell,cell,cell].join('\\|')+'\\]/g'
 const title=(x.secret?'🔒 ':'')+r.emoji+' '+r.label
 const heading='<span class="'+p+'-lbl">'+title+'</span>'
 const body='<span class="'+cls+'-main">$1'+(n?'　× $2':'')+'</span><span class="'+cls+'-sub">⌖ '+(n?'$3':'$2')+' · '+(n?'$4':'$3')+'</span><span class="'+cls+'-why">↳ '+(n?'$5':'$4')+'</span>'
 const replacement=x.view==='fold'?'<details class="'+cls+'"><summary>'+heading+' ▾</summary>'+body+'</details>':'<div class="'+cls+(x.view==='row'?' '+cls+'-flat':'')+'">'+heading+body+'</div>'
 const cssLines=['.'+cls+'{box-sizing:border-box !important;width:100% !important;min-width:0 !important;overflow-wrap:anywhere !important;margin:4px 0 !important;padding:9px !important;border-radius:12px !important;background:'+color+'10 !important;border:1px solid '+color+'30 !important;}.'+cls+'-flat{background:transparent !important;border:none !important;padding:3px !important;}.'+cls+' summary{cursor:pointer !important;}.'+cls+' .'+p+'-lbl{font-size:12px !important;color:'+color+' !important;font-weight:700 !important;}.'+cls+'-main{display:block !important;font-size:14px !important;font-weight:600 !important;}.'+cls+'-sub,.'+cls+'-why{display:block !important;font-size:12px !important;}.'+cls+'-why{opacity:0.82 !important;}']
 const purpose=[r.label,'['+key+':รายละเอียด'+(n?'|จำนวน':'')+'|ตำแหน่ง|สภาพ|เหตุล่าสุด]',modes110[x.mode],x.instruction,x.kind===0?'เปลี่ยนเมื่อสวม ถอด หรือเปลี่ยนชุดจริงเท่านั้น':x.kind===1?'บรรยายเฉพาะตัวละคร ไม่กำหนดท่าทีผู้เล่น':n?'จำนวน 0–9999 ห้ามติดลบ ย้ายที่ให้แก้ตำแหน่งเดิม ห้ามเพิ่มของซ้ำ ของหมดส่ง 0 คงชื่อไว้':'',x.kind===3?'ของในห้องหรือรถไม่ติดตัวจนกว่าจะหยิบจริง':'',x.secret?'ความลับสำหรับผู้อ่าน ห้ามผู้อื่นรับรู้จนพบหลักฐาน':''].filter(Boolean).join(' · ')
 return {sampleLine,previewHtml:sampleLine.replace(new RegExp(expression.slice(1,-2)),replacement),cssLines,regexRule:{id:r.id,name:p+'-'+r.shortKey,purpose,expression,replacement}}
}
export const continuity110='ค้นตัว · ใช้ตัวอย่างเป็นค่าแรก จากนั้นอ่านค่าล่าสุดของรหัสเดิม ส่งทุกรหัสครั้งเดียวแม้หมวดพับอยู่ ไม่แต่งเหตุเอง ไม่เปลี่ยนชุดหรือย้ายของเอง หากไม่เปลี่ยนให้คงข้อมูลและใส่ คงเดิม ในเหตุล่าสุด ถ้าเปลี่ยนให้บอกเหตุจริงสั้น ๆ ห้ามมี | หรือวงเล็บเหลี่ยมในค่า'
export function move110(r:Entry110,change:number,place:string,event:string):Entry110{
 const x=r.info110,next=Number(x.count)+change
 if(!Number.isInteger(change)||(!counted110(r)&&change)||next<0||next>9999)throw Error('จำนวนหลังปรับต้องอยู่ในช่วง 0–9999')
 if(!event.trim()||!place.trim())throw Error('ระบุตำแหน่งและเหตุการณ์')
 const out={...r,info110:{...x,count:String(next),place,event}}
 check110(out);return out
}
