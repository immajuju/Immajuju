import {makeRubiiPackId,type RubiiStylePackRegexRule} from './rubiiStylePack';

export const lifeSections=[
 {id:'radar',title:'เรดาร์ตัวละคร',icon:'◎',fields:['ชื่อ','สถานที่','กิจกรรม'],rule:'ใช้สถานที่และกิจกรรมที่เรื่องยืนยันล่าสุด ถ้าไม่ทราบให้ใส่ — ห้ามแต่งการกระทำของผู้เล่น ห้ามให้เจ้าของรู้พิกัดโดยไม่มีเหตุในเรื่อง',
 rows:[['สไมล์','หอพัก','อ่านหนังสือ'],['ไผ่','มหาวิทยาลัย','เตรียมงานกลุ่ม'],['{{user}}','—','—']]},
 {id:'lock',title:'Smart Lock',icon:'⌂',fields:['ชื่อ','วันและเวลาล่าสุด','เหตุการณ์'],rule:'เก็บเหตุการณ์ประตูล่าสุดแยกคน อัปเดตเฉพาะเมื่อใช้ประตูจริงในฉาก ถ้าไม่มีให้คงวัน เวลา และสถานะเดิม ไม่ใส่รหัสผ่าน',
 rows:[['{{char}}','วันนี้ 00:10','เข้าห้อง'],['สไมล์','—','ยังไม่มีรายการ'],['{{user}}','—','ยังไม่มีรายการ']]},
 {id:'closet',title:'ตู้ของที่แอบเก็บ',icon:'♧',fields:['สิ่งของ','เหตุผลที่เก็บ'],rule:'เฉพาะเสื้อผ้าหรือของของ {{user}} ที่ตัวละครเก็บไว้จริง เมื่อนำไปคืนให้ล้างช่องนั้นด้วย — ทั้งสองค่า ห้ามสร้างของเพิ่มโดยไม่มีเหตุ',
 rows:[['คาร์ดิแกนสีครีม','ยังมีกลิ่นที่คุ้นเคย'],['ต่างหูข้างเดียว','รอให้เจ้าตัวมาถามหา'],['—','—']]},
 {id:'bag',title:'ของติดตัว',icon:'✧',fields:['สิ่งของ','อยู่ที่ไหน'],rule:'เฉพาะสิ่งที่เจ้าของพกอยู่ เปลี่ยนเมื่อหยิบ เก็บ ใช้หมด หรือวางลงเท่านั้น ล้างช่องว่างด้วย — ทั้งสองค่า ห้ามนับของในตู้ซ้ำ',
 rows:[['กุญแจรถ','กระเป๋ากางเกง'],['โทรศัพท์','ในมือ'],['แหวนเงิน','นิ้วชี้']]},
 {id:'daily',title:'ตัวนับรายวัน',icon:'↻',fields:['สิ่งที่นับ','ค่าเริ่มต้น','หน่วย'],rule:'เพิ่มตามจำนวนที่เกิดขึ้นจริงครั้งเดียวต่อเหตุการณ์ ไม่เพิ่มจากแผนหรือการเล่าย้อน เมื่อข้ามเที่ยงคืนตามวันในเรื่อง รีเซ็ตเป็น 0 ก่อนนับเหตุการณ์ของวันใหม่',
 rows:[['กาแฟ','2','แก้ว']]},
 {id:'days',title:'นับถอยหลัง',icon:'◷',fields:['เหตุการณ์','จำนวนวันทั้งหมด','วันคงเหลือ'],rule:'ลดตามจำนวนวันปฏิทินที่ข้ามจริงในเรื่อง ไม่ลดตามเทิร์นหรือเวลาเครื่อง หยุดที่ 0 ไม่รีเซ็ตเอง แถบเป็นเปอร์เซ็นต์จำนวนเต็มปัดใกล้สุดจากวันเหลือคูณ 100 หารด้วยวันทั้งหมด',
 rows:[['แยกห้อง','120','120']]},
 {id:'hidden',title:'พฤติกรรมลับ',icon:'♡',fields:['สิ่งที่แอบทำ','เหตุผลที่ไม่บอก'],rule:'บันทึกพฤติกรรมลับของตัวละครที่สอดคล้องกับฉากและเหตุผลสั้น ๆ คงเดิมถ้าไม่มีเหตุใหม่ คนอื่นไม่รับรู้จนมีการเปิดเผยในเรื่อง',
 rows:[['อุ่นกาแฟอีกแก้วไว้','ไม่อยากให้รู้ว่านั่งรอ']]}
];
export type Life87={search110?:import("./search110").Entry110[];enabled:boolean[];data:string[][][]};
export const off87:Life87={enabled:lifeSections.map(()=>false),data:lifeSections.map(x=>x.rows)};
export const full87:Life87={...off87,enabled:lifeSections.map(()=>true)};
export function advance87(count:number,left:number,days:number,events:number){
 return {count:(days?0:count)+events,left:Math.max(0,left-days)};
}
export function life87(p:string,s:Life87,accent:string){
 const rules:RubiiStylePackRegexRule[]=[];
 if(!s.enabled.some(Boolean))return {rules,css:'',sample:'',prompt:''};
 const lines=['ชีวิตลับของตัวละคร · ข้อมูลสมมติสำหรับผู้อ่านเท่านั้น เฉพาะรหัสชีวิตลับ ใช้ค่าจากตัวอย่างท้ายกล่องเป็นค่าเริ่มต้นเมื่อไม่มีประวัติ จากนั้นอ้างอิงคำตอบล่าสุด ห้ามนับเหตุการณ์เดิมซ้ำ',
 'ส่งครบทุกรหัสตามลำดับในบรรทัดเดียวแม้ค่าเดิม ห้ามเติมแท็กปิดให้วงเล็บเหลี่ยม ห้ามมี | [ ] < > & หรือขึ้นบรรทัดใหม่ในค่า ใช้ — เมื่อไม่ทราบค่าข้อความ ใช้เลขจำนวนเต็มไม่ใส่หน่วยในช่องตัวเลข'];
 const samples:string[]=[];
 const span=(id:string,v:string,style='')=>'<span class="'+p+'-life'+id+'"'+(style?' style="'+style+'"':'')+'>'+v+'</span>';
 for(const [i,section] of lifeSections.entries()){
  if(!s.enabled[i])continue;
  const {id,title,fields,rule,icon}=section,rows=s.data[i],key=p+'_lf'+id;
  const fail=(msg:string)=>{throw Error(title+' · '+msg)};
  if(!rows.length||rows.length>section.rows.length)fail('ตรวจจำนวนรายการ');
  for(const row of rows)if(row.length!==fields.length||row.some(x=>!x.trim()||/[<>$|&"\[\]\r\n]|script/i.test(x)))fail('กรอกทุกช่องด้วยข้อความธรรมดา หรือใส่ —');
  if(i<2&&new Set(rows.map(r=>r[0].trim().toLowerCase())).size!==rows.length)fail('ชื่อตัวละครซ้ำ');
  let values:string[]=[],labels:string[]=[],body='',pattern='';
  const first=rows[0];
  if(id==='daily'||id==='days'){
   const daily=id==='daily';
   if(!/^(0|[1-9]\d{0,5})$/.test(first[1]))fail('ใช้จำนวนเต็ม 0–999999');
   if(!daily&&(!+first[1]||! /^(0|[1-9]\d{0,5})$/.test(first[2])||+first[2]>+first[1]))fail('วันทั้งหมดต้องมากกว่า 0 และวันคงเหลือต้องอยู่ในช่วง');
   labels=daily?['จำนวนวันนี้']:['วันคงเหลือ','เปอร์เซ็นต์'];
   values=daily?[first[1]]:[first[2],String(Math.round(+first[2]*100/+first[1]))];
   pattern=daily?'([0-9]+)':'([0-9]+)\\|(100|[1-9]?[0-9])';
   body=span('line',span('name',first[0])+span('big',daily?'$1 '+first[2]:'$1 / '+first[1]+' วัน'))+
    (daily?'':span('track',span('fill','','width:$2% !important;')));
   lines.push(first[0]+' · '+(daily?'หน่วย '+first[2]:'ทั้งหมด '+first[1]+' วัน'));
  }else{
   rows.forEach((row,n)=>{
    const fixed=i<2,entries=fixed?row.slice(1):row;
    const who=fixed?row[0]:'ช่อง '+(n+1);
    const start=values.length+1;
    values.push(...entries);
    labels.push(...fields.slice(fixed?1:0).map(label=>who+' '+label));
    body+=span('line',span('name',fixed?who:'$'+start)+span('text',fixed?'$'+start+' · $'+(start+1):'$'+(start+1)));
   });
   pattern=values.map(()=>'([^|\\[\\]<>\\r\\n]+)').join('\\|');
  }
  const sample='['+key+':'+values.join('|')+']';
  samples.push(sample);
  lines.push(key+' · '+labels.join(' | ')+' · '+values.length+' ช่อง ('+(values.length-1)+' ขีด) · '+rule);
  rules.push({id:makeRubiiPackId(),name:p+'-lf'+id,enabled:true,scope:'display',target:'character',
   expression:'/\\['+key+':'+pattern+'\\]/g',
   replacement:'<div class="'+p+'-row"><details><summary class="'+p+'-sum">'+span('title',icon+'　'+title+'　▾')+'</summary>'+body+'</details></div>'});
 }
 const css=[
 ['title','display:block;padding:5px 0;color:'+accent+';font-weight:700'],
 ['line','display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0;padding:9px;border-radius:12px;background:'+accent+'12;overflow-wrap:anywhere'],
 ['name','font-weight:700;color:'+accent+';font-size:13px;max-width:100%'],
 ['text','flex:1 1 110px;min-width:0;font-size:13px'],
 ['big','font-weight:700;font-size:16px;margin-left:auto'],
 ['track','display:block;height:7px;border-radius:12px;background:'+accent+'24'],
 ['fill','display:block;height:7px;border-radius:12px;background:linear-gradient(90deg,'+accent+'99,'+accent+')']
 ].map(([k,v])=>'.'+p+'-life'+k+'{'+v.split(';').join(' !important;')+' !important;}').join('');
 return {rules,css,prompt:lines.join('\n'),sample:samples.join('')};
}
