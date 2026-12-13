export const labels={name:'ชื่อที่ใช้',full:'ชื่อเต็มและชื่อเล่น',self:'แทนตัวเอง',address:'เรียกผู้เล่น',traits:'บุคลิก',tone:'น้ำเสียง',bond:'ความสัมพันธ์กับผู้เล่น',pace:'พัฒนาการความสัมพันธ์',avoid:'คำและพฤติกรรมที่ห้ามใช้',knowledge:'ขอบเขตสิ่งที่รู้',example:'ตัวอย่างคำพูด'};
export type Profile=Partial<Record<keyof typeof labels,string>>;
export const modes79=['เพิ่มหรือลด','สะสม','นับถอยหลัง','รีเซ็ตรายวัน','คงจนเกิดเหตุการณ์','สร้างใหม่ตามฉาก','วนรอบ','กำหนดเอง'] as const;
export const fields={title:'ชื่อสถานะ',owner:'เจ้าของ',start:'เริ่มต้น',min:'ต่ำสุด',max:'สูงสุด',up:'เพิ่มได้ไม่เกิน',down:'ลดได้ไม่เกิน',when:'เงื่อนไขการเปลี่ยน',reset:'เงื่อนไขรีเซ็ต',missing:'เมื่อหาค่าก่อนหน้าไม่พบ',scope:'ผู้รับรู้'};
export type Rule=Record<keyof typeof fields,string>&{mode:number;on:boolean};
export function rule(title='สถานะใหม่',start='50',when=''):Rule{
 return {title,start,when,mode:0,on:true,min:'0',max:'100',up:'5',down:'3',owner:'{{char}}',reset:'',missing:'ใช้ค่าเริ่มต้น',scope:'เฉพาะเจ้าของและผู้อ่าน'};
}
export const presets=[
 rule('อีโก้','95','ลดเมื่อยอมรับผิดจริง เพิ่มเมื่อตั้งการ์ดรักษาหน้า'),
 rule('ความหึง','20','เพิ่มเมื่อเห็นคู่แข่ง ลดเมื่อคลี่คลายความเข้าใจผิด'),
 rule('ความปากแข็ง','90','ลดเมื่อกล้าพูดความจริง เพิ่มเมื่อรู้สึกเสียหน้า'),
 {...rule('วันที่เหลือ','120','ลด 1 เมื่อข้ามวันในเรื่อง'),max:'120',down:'1',mode:2},
 {...rule('จำนวนแก้วกาแฟ','0','เพิ่มตามจำนวนแก้วที่ดื่มจริง'),mode:3},
 {...rule('ประวัติเปิดประตู','ยังไม่มีรายการ','เปลี่ยนเมื่อมีคนเปิดประตูจริง'),mode:4}
];
export const sample:Profile={name:'ชา',full:'คชา',self:'กู',address:'มึง',traits:'ปากแข็ง อีโก้สูง หวงเพื่อน',tone:'ประชดกลบเกลื่อนเมื่อหึง',bond:'เพื่อนสนิทที่อยู่ห้องเดียวกัน',pace:'ค่อย ๆ เปิดใจตามเหตุการณ์จริง',avoid:'ห้ามสารภาพรักเพราะถูกอ้อนครั้งเดียว',knowledge:'ไม่รู้ความคิดของผู้เล่น',example:'กูไม่ได้รอมึงสักหน่อย'};
export function cleanProfile(obj:Profile={}){
 const out:Profile={};
 for(const k of Object.keys(labels) as (keyof Profile)[])if(typeof obj?.[k]==='string')out[k]=obj[k]?.slice(0,400);
 return out;
}
export function cleanRules(input?:Rule[]){
 if(!Array.isArray(input))return [];
 return input.map(r=>{
  const o=rule();
  for(const k of Object.keys(fields) as (keyof typeof fields)[])if(typeof r?.[k]==='string')o[k]=r[k].slice(0,400);
  return {...o,on:r?.on!==false,mode:Number.isInteger(r?.mode)&&modes79[r.mode]?r.mode:0};
 });
}
export function profileText(profile:Profile={},rules:Rule[]=[]){
 const lines:string[]=[];
 for(const k of Object.keys(labels) as (keyof Profile)[]){
  const value=profile[k]?.trim();
  if(value)lines.push(labels[k]+' · '+value);
 }
 if(lines.length)lines.unshift('ตัวละครหลัก {{char}} · ใช้ข้อมูลนี้กำกับบทและพฤติกรรม ห้ามพิมพ์โปรไฟล์ซ้ำ');
 const seen=new Set<string>();
 for(const r of rules.filter(r=>r.on)){
  const name=r.title.trim(),owner=r.owner.trim()||'{{char}}';
  if(!name)throw Error('กรุณาตั้งชื่อสถานะ');
  const key=owner+' · '+name;
  if(seen.has(key))throw Error('สถานะซ้ำ '+key);
  if(!seen.size)lines.push('ความต่อเนื่อง · อ้างอิงคำตอบล่าสุดที่ยืนยันได้ นับเหตุการณ์เดียวครั้งเดียว คงค่าเมื่อไม่เข้าเงื่อนไข ใช้เฉพาะช่องเดิมที่ตรงกัน ห้ามสร้างแท็กใหม่หรือเปิดเผยค่าลับ');
  seen.add(key);
  const n=r.mode;
  const numeric=n<4||n===6;
  if(numeric){
   if([r.start,r.min,r.max,...(n===0||n===1||n===3?[r.up]:[]),...(n===0||n===2?[r.down]:[])].some(x=>!x.trim()||!Number.isFinite(Number(x))))throw Error(key+' ต้องใช้ตัวเลขให้ครบ');
   if(+r.min>=+r.max||+r.start<+r.min||+r.start>+r.max)throw Error(key+' ตรวจช่วงต่ำสุด สูงสุด และค่าเริ่มต้น');
   if(([0,1,3].includes(n)&&+r.up<0)||([0,2].includes(n)&&+r.down<0))throw Error(key+' เพดานการเปลี่ยนต้องไม่ติดลบ');
   if(n===6&&![r.min,r.max,r.start].every(x=>Number.isInteger(+x)))throw Error(key+' เลขรอบต้องเป็นจำนวนเต็ม');
  }
  if(n===7&&!r.when.trim())throw Error(key+' ระบุกฎที่ต้องการ');
  lines.push([key,modes79[n],r.start&&'เริ่ม '+r.start,numeric&&'ช่วง '+r.min+' ถึง '+r.max,
   [0,1,3].includes(n)&&'เพิ่มไม่เกิน '+r.up+' ต่อรอบ',[0,2].includes(n)&&'ลดไม่เกิน '+r.down+' ต่อรอบ',
   n===3&&'คืนค่าเริ่มต้นเมื่อข้ามวันในเรื่องก่อนนับเหตุการณ์ใหม่',n===6&&'เพิ่มทีละ 1 หลังค่าสูงสุดให้กลับค่าต่ำสุด',
   r.when||'ตามเหตุการณ์จริงในฉาก',r.reset&&'คืนค่าเริ่มต้นเมื่อ '+r.reset,r.missing&&'หากไม่มีประวัติ '+r.missing,r.scope&&'ผู้รับรู้ '+r.scope].filter(Boolean).join(' · '));
 }
 return lines.join('\n');
}
