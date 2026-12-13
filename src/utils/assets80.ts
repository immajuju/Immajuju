export const groups=['จิบิ','ตัวละคร','NPC','สถานที่','สิ่งของ','โซเชียล','GIF'] as const;
export type Asset={code:string;label:string;url:string;group:typeof groups[number];on:boolean};
export const emotions=['neutral ปกติ','happy ดีใจ','sulking งอน','sad เศร้า','angry โกรธ','desire ปรารถนา','shocked ตกใจ','annoyed หงุดหงิด','confused งง','jealous หึง'];
export function cleanAssets(input:unknown):Asset[]{
 if(!Array.isArray(input))return [];
 return input.slice(0,60).map(row=>{
  const str=(k:string)=>typeof row?.[k]==='string'?row[k]:'';
  return {code:str('code'),label:str('label'),url:str('url'),group:groups.includes(row?.group)?row.group:groups[0],on:row?.on===true};
 });
}
export function validImage(s:string){
 if(!/^https:\/\/[^\s"'<>|&$\[\]\\`]+$/i.test(s)||/script/i.test(s)||s.length>2048)return false;
 try{const u=new URL(s);return !u.username&&!u.password&&!!u.hostname}catch{return false}
}
export function activeAssets(input:unknown){
 const rows=cleanAssets(input).filter(x=>x.on),seen=new Set<string>();
 for(const [i,r] of rows.entries()){
  const fail=(msg:string)=>{throw Error('ภาพ '+(r.code||i+1)+' · '+msg)};
  if(!/^[a-z][a-z0-9_-]{0,31}$/.test(r.code)||/script/i.test(r.code))fail('ใช้ a–z ตามด้วย a–z 0–9 _ หรือ -');
  if(seen.has(r.code))fail('รหัสซ้ำ');
  seen.add(r.code);
  if(!r.label.trim()||r.label.length>80||/[\r\n<>|&\[\]]|script/i.test(r.label))fail('ระบุคำอธิบายสั้น ๆ ที่ไม่มีตัวคั่น');
  if(!validImage(r.url))fail('ใช้ลิงก์ภาพ HTTPS ดิบ ไม่มี & หรืออักขระพิเศษ');
 }
 return rows;
}
export function assetText(input:unknown,short:boolean,prefix:string){
 const rows=activeAssets(input);
 if(!rows.length)return '';
 return ['คลังภาพประจำบอท',short?
 'เมื่อภาพตรงกับฉาก ให้เลือกได้ไม่เกินหนึ่งรหัสต่อคำตอบ วางรหัสตามตารางทั้งวงเล็บแยกบรรทัดในบทบรรยาย ห้ามใส่ในบทพูดหรือช่องข้อมูล ถ้าไม่มีภาพตรงให้ข้าม':
 'เฉพาะช่อง URL ภาพที่กำหนดให้ใช้คลังนี้ ให้เลือก URL ดิบตามบริบท ห้ามสร้างลิงก์หรือครอบ Markdown หากไม่มีภาพตรงให้ใช้ภาพแรก ห้ามเพิ่มช่องเอง',
 ...rows.map(r=>r.group+' · '+r.label+' → '+(short?'['+prefix+'_pic:'+r.code+']':r.url))].join('\n');
}
