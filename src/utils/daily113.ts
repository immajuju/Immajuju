import type {App111} from './device111'
export const kinds113:Record<string,string[]>={
 search:['query','history'],notes:['memo','todo','diary'],bank:['credit','debit'],
 music:['playing','favorite'],calendar:['event','date'],shop:['cart','order'],notice:['alert','reply']
}
// Label, fields, initial values, display template. Fixed layouts keep each rule independent.
export const specs113:Record<string,string[]>={
 query:['⌕ คำค้นปัจจุบัน','คำค้น|ผลลัพธ์จำลอง|เวลา','ร้านดอกไม้เปิดดึก|ร้านปลายฝน · 800 ม.|21:40','⌕　$1|$2|$3'],
 history:['↶ ประวัติ','คำค้นเก่า|เวลา','ความหมายของลิลลี่|20:15','↶ $1|$2'],
 memo:['✎ โน้ต','หัวข้อ|เนื้อหา|แก้ไขเมื่อ','ของฝาก|อย่าลืมซื้อกาแฟ|วันนี้ 18:20','$1|$2|$3'],
 todo:['☐ สิ่งที่ต้องทำ','งาน|สถานะ|กำหนด','คืนร่ม|ยังไม่เสร็จ|พรุ่งนี้','☐ $1|$2 · $3'],
 diary:['♡ ไดอารี่','วันที่|ข้อความ','15 ธ.ค.|วันนี้เขายิ้มให้ด้วย','♡ $1|$2'],
 credit:['＋ รายรับ','รายการ|จำนวนเงิน|วันเวลา','ค่าจ้าง|1500|วันนี้ 12:30','＋ ฿$2|$1|$3'],
 debit:['− รายจ่าย','รายการ|จำนวนเงิน|วันเวลา','กาแฟเย็น|85.50|วันนี้ 17:30','− ฿$2|$1|$3'],
 playing:['♫ กำลังฟัง','เพลง|ศิลปิน|สถานะ|ตำแหน่งเพลง','Late Rain|Night Station|เล่นอยู่|1:23 / 3:42','♫ $1|$2|▂▅▃▇▂　$4|$3'],
 favorite:['♥ เพลงโปรด','เพลง|ศิลปิน','After Midnight|Sea Glass','♥ $1|$2'],
 event:['▦ นัดหมาย','วันเวลา|นัด|สถานที่|เตือนก่อน','พรุ่งนี้ 10:00|ประชุมงาน|สตูดิโอ|15 นาที','▦ $1|$2|⌖ $3|เตือนก่อน $4'],
 date:['✦ วันสำคัญ','วัน|เหตุการณ์','24 ธ.ค.|วันครบรอบ','✦ $1|$2'],
 cart:['🛒 ตะกร้า','สินค้า|จำนวน|ราคาต่อชิ้น','แก้วลายแมว|2|240','$1|$2 ชิ้น × ฿$3'],
 order:['▣ ประวัติคำสั่งซื้อ','สินค้า|ยอดชำระ|สถานะ|วันที่','ร่มใส|199|จัดส่งแล้ว|14 ธ.ค.','▣ $1|฿$2 · $3|$4'],
 alert:['● แจ้งเตือน','แอป|ข้อความ|เวลา|สถานะ','Calendar|พรุ่งนี้มีประชุม|21:30|ยังไม่อ่าน','● $1 · $3|$2|$4'],
 reply:['↳ ปฏิกิริยา','แหล่งแจ้งเตือน|ข้อความ|ปฏิกิริยาตัวละคร|เวลา','LINE|ถึงบ้านหรือยัง|ยิ้มแล้วเก็บมือถือ|21:42','$1 · $4|$2|↳ $3']
}
export type Row113={kind:string,values:string[],fold:boolean}
export type Daily113={enabled:boolean,theme:number,items:Row113[],account:string,opening:string}
export const row113=(kind:string):Row113=>({kind,values:specs113[kind][2].split('|'),fold:kind==='diary'})
export const start113=(id:string):Daily113=>({enabled:true,theme:0,items:kinds113[id].map(row113),account:'บัญชีส่วนตัว',opening:'24000'})
const money='((?:0|[1-9][0-9]{0,11})(?:\\.[0-9]{1,2})?)'
export function pattern113(k:string,j:number){
 if(k==='cart'&&j===1)return '([1-9][0-9]{0,3})'
 return (k==='cart'&&j===2||['credit','debit','order'].includes(k)&&j===1)?money:'([^|\\[\\]<>$&\\r\\n]+)'
}
export function totals113(d:Daily113){
 let plus=0,minus=0
 for(const t of d.items){
  if(t.kind==='credit')plus+=Math.round(Number(t.values[1])*100)
  if(t.kind==='debit')minus+=Math.round(Number(t.values[1])*100)
 }
 const closing=Math.round(Number(d.opening)*100)+plus-minus
 return [closing,plus,minus].map(n=>(n/100).toFixed(2))
}
export function validate113(a:App111,safe:(s:string)=>boolean){
 const d=a.daily113
 if(d===undefined)return
 if(!d||!kinds113[a.id]||typeof d.enabled!=='boolean'||![0,1,2].includes(d.theme)||!Array.isArray(d.items)||!d.items.length||d.items.length>30||!safe(d.account)||!safe(d.opening))throw Error('ตรวจรูปแบบแอป V113')
 for(const t of d.items){
  if(!t||!kinds113[a.id].includes(t.kind)||typeof t.fold!=='boolean'||!Array.isArray(t.values)||t.values.length!==specs113[t.kind][1].split('|').length)throw Error('ตรวจรายการ '+a.title)
  t.values.forEach((v,j)=>{
   if(!safe(v)||d.enabled&&(!v.trim()||!new RegExp('^'+pattern113(t.kind,j)+'$').test(v)))throw Error(a.title+' · ตรวจช่อง '+specs113[t.kind][1].split('|')[j]+' ใช้ตัวเลขไม่ใส่จุลภาคสำหรับเงินและจำนวน')
  })
 }
 if(d.enabled&&a.id==='bank'){
  const re=new RegExp('^'+money+'$')
  if(!d.account.trim()||![d.opening,...totals113(d)].every(v=>re.test(v)))throw Error('ตรวจชื่อบัญชีและยอดเงิน ต้องไม่ติดลบ สูงสุด 12 หลัก ทศนิยมไม่เกิน 2 ตำแหน่ง')
 }
}
export function dailyPanel113(a:App111,c:string,color:string,cell:string){
 const d=a.daily113!, dark=d.theme===1,accent=dark?'#b6e6ff':d.theme===2?'#91355e':color
 const style=(k:string,v:string)=>'.'+c+'-'+k+'{'+v.split(';').map(x=>x+' !important;').join('')+'}'
 const ink=dark?'#f2f4fc':'#25283b'
 const css=style('sheet','display:block;padding:7px;border-radius:14px;background:'+(dark?'#161a2a':d.theme===2?'#ffe9f2':'#eff3f7'))+
 style('row','display:block;overflow-wrap:anywhere;margin:4px 0;padding:'+(a.compact?'5px':'10px')+';border-radius:'+(a.id==='search'?'20px':'10px')+';background:'+(dark?'#242d43':a.id==='notes'?'#fffbe7':'#ffffff'))+
 style('line','display:block;font-size:12px;line-height:1.55;color:'+ink+';-webkit-text-fill-color:'+ink)+
 style('head','display:block;cursor:pointer;font-size:13px;font-weight:700;color:'+accent+';-webkit-text-fill-color:'+accent)+
 style('balance','display:block;padding:12px;border-radius:12px;font-size:14px;line-height:1.8;background:linear-gradient(125deg,#115545,#17405c);color:#fff;-webkit-text-fill-color:#fff')
 const rules:{pattern:string,values:string[],html:string,hint:string}[]=[]
 if(a.id==='bank')rules.push({pattern:[cell,money,money,money,money].join('\\|'),values:[d.account,d.opening,...totals113(d)],html:'<div class="'+c+'-balance">$1 · จำลอง<br>คงเหลือ ฿$3<br>ยกมา $2<br>รับ $4　จ่าย $5</div>',hint:'บัญชีสมมติ | ยกมา | คงเหลือ | รวมรับ | รวมจ่าย · รวมเฉพาะรายการที่แสดง คงเหลือ = ยกมา + รับ − จ่าย ห้ามซ้ำรายการเดิม เมื่อเลื่อนรายการเก่าออกให้รวมยอดนั้นในยอดยกมา ห้ามติดลบ'})
 for(const t of d.items){
  const [label,fields,,layout]=specs113[t.kind]
  const [first,...rest]=layout.split('|'),tag=t.fold?'details':'div',h=t.fold?'summary':'span'
  const html='<'+tag+' class="'+c+'-row"><'+h+' class="'+c+'-head">'+first+(t.fold?' ▾':'')+'</'+h+'>'+rest.map(v=>'<span class="'+c+'-line">'+v+'</span>').join('')+'</'+tag+'>'
  rules.push({pattern:t.values.map((_,j)=>pattern113(t.kind,j)).join('\\|'),values:t.values,html,hint:label+' · '+fields})
 }
 return {css,rules}
}
