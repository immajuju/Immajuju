import {cleanAssets,assetText,type Asset} from './assets80';
import {cleanProfile,cleanRules,profileText,type Profile,type Rule} from './profile79';
import type {Slot} from './vaultPack';
export const fx94=['เมื่อจำเป็นเท่านั้น','1–2 จุดต่อเทิร์น','ไม่เกิน 3 จุดต่อเทิร์น'];
export const levels=['Lite','Balanced','Detailed','Strict'] as const;
export type Settings={fx?:string;compact?:boolean;assets?:Asset[];imageCodes?:boolean;level:typeof levels[number];budget:number;notes:string;profile?:Profile;rules?:Rule[]};
export const standard:Settings={level:'Balanced',budget:0,notes:''};
export type Block={slot:Slot;name:string;sample:string;prompt:string};
export function settings(value?:Partial<Settings>):Settings{
 const n=Number(value?.budget);
 return {fx:fx94.includes(value?.fx||"")?value?.fx:"",compact:value?.compact===true,assets:cleanAssets(value?.assets),imageCodes:value?.imageCodes===true,profile:cleanProfile(value?.profile),rules:cleanRules(value?.rules),level:value?.level&&levels.includes(value.level)?value.level:'Balanced',
 budget:Number.isInteger(n)&&n>=0&&n<=20000?n:0,notes:typeof value?.notes==='string'?value.notes.slice(0,1500):''};
}
const labels={status:'กล่องสถานะ',dialog:'บทบรรยายและบทพูด',event:'เหตุการณ์เฉพาะเมื่อผ่าน',footer:'ท้ายฉาก',summary:'สรุป'};
export function master(blocks:Block[],rounds:number,options:Settings,imagePrefix='jupic'){
 const {level,budget,notes,profile,rules,fx,compact}=settings(options);
 const rank=levels.indexOf(level);
 const warnings=new Set<string>(),fields=new Map<string,number>(),counts=new Map<string,number>();
 const has=(slot:Slot)=>blocks.some(b=>b.slot===slot);
 const flow=[has('status')?'กล่องสถานะ':'','บทบรรยายและบทพูด',has('event')?'การ์ดเมื่อผ่านเท่านั้น':'',has('footer')?'ท้ายฉาก':''].filter(Boolean).join(' → ');
 const lines=['MASTER UI · '+level,'ลำดับทุกครั้ง  '+flow];
 if(has('summary'))lines.push('เมื่อครบ '+rounds+' รอบ  '+flow+' → สรุป',
 'นับคำตอบตัวละครจากรอบล่าสุดหลังสรุป เริ่ม 01 ถ้าไม่มีประวัติ นับรวมคำตอบนี้ เมื่อครบให้สรุปเฉพาะ '+rounds+' รอบล่าสุดแล้วเริ่ม 01 ในครั้งถัดไป ห้ามสร้างแท็กเลขรอบเพิ่ม');
 if(blocks.some(b=>b.slot==='summary'&&b.prompt.startsWith('MEMORY · ')))lines.push('ส่งตัวนับที่กำหนดหลังท้ายฉากทุกครั้ง แม้ไม่มีการ์ดท้ายฉาก เมื่อครบให้ต่อด้วยสมุดที่เลือกตามลำดับ คำสั่งตำแหน่งรวมนี้มีผลเหนือคำสั่งท้ายสุดของชิ้นเดี่ยว');
 lines.push('เว้นบรรทัดว่างหนึ่งบรรทัดระหว่างบล็อก ใช้เฉพาะรูปแบบที่กำหนด ไม่เขียนโค้ดหรือกรอบ Markdown เอง ไม่พูดหรือกระทำแทนผู้เล่น');
 if(budget)lines.push('จำกัดเนื้อเรื่องรวมบทพูดไม่เกิน '+budget+' อักขระ เผื่อพื้นที่ให้ส่วนที่ตามมา');
 if(rank>0)lines.push('รักษาบุคลิกและขอบเขตความรู้ของแต่ละคน ใช้ตัวอย่างเพื่อดูรูปแบบเท่านั้น ปรับเนื้อหาตามฉาก');
 if(has('status')||has('footer')||has('summary')){
 lines.push('ส่งแท็กบังคับครบตามลำดับแม้ข้อมูลไม่เปลี่ยน ใช้ค่าล่าสุดที่ยืนยันได้หรือค่าเริ่มต้นที่กำหนด ห้ามเขียนว่าเหมือนเดิมแทนค่า ส่งส่วนมีเงื่อนไขเฉพาะเมื่อเข้าเงื่อนไข');
 if(rank>0)lines.push('ปิดเฉพาะแท็กคู่ รหัสในวงเล็บเหลี่ยมไม่มีแท็กปิด ห้ามเติมตัวคั่น | หรือขึ้นบรรทัดใหม่ภายในค่า ใช้ URL ดิบที่กำหนด ห้ามแต่งลิงก์เอง');
 if(rank>=2)lines.push('อัปเดตเวลาและค่าต่อเนื่องจากเหตุการณ์จริง อย่าหักยอดหรือเปลี่ยนสถานะซ้ำ ถ้าเนื้อที่จำกัดให้ย่อคำบรรยายก่อน ห้ามย่อโครงสร้างข้อมูล');
 }
 const library=assetText(options.assets,options.imageCodes===true,imagePrefix);
 if(library)lines.push(library);
 const bio=profileText(profile,rules);
 const gaugeLines=new Map<string,string>();
 for(const source of [bio,...blocks.filter(b=>b.slot==='footer'&&b.prompt.includes('เกจท้ายฉาก')).map(b=>b.prompt)]){
  for(const line of source.split('\n')){
   const marker=' · เพิ่มหรือลด · ';
   const split=line.indexOf(marker);
   if(split<0)continue;
   const key=line.slice(0,split),prior=gaugeLines.get(key);
   if(prior&&prior!==line)warnings.add(key+' · กฎสถานะต่างกัน ตรวจค่าเริ่มต้นและเงื่อนไขก่อนส่งออก');
   gaugeLines.set(key,line);
  }
 }
 if(bio)lines.push(bio);
 if(notes.trim())lines.push('กฎของผู้สร้าง\n'+notes.trim());
 const fxStart='เสียงและน้ำหนักคำในบทบรรยายของ {{char}} · ';
 const sounds=blocks.filter(b=>b.slot==='dialog'&&b.prompt.startsWith(fxStart));
 const rates=sounds.map(b=>b.prompt.split('\n')[0].slice(fxStart.length));
 if(!fx&&new Set(rates).size>1)warnings.add('ความถี่เสียงต่างกัน เลือกกฎกลาง · '+sounds.map((b,i)=>b.name+' '+rates[i]).join(' / '));
 if(fx&&sounds.length)lines.push('ใช้ความถี่รวมทุกชุดเสียง '+fx+' ห้ามนับแยกชุด');
 const seen=new Set<string>();
 let saved=0;
 const ordered=['status','dialog','event','footer','summary'].flatMap(slot=>blocks.filter(b=>b.slot===slot));
 let sampleSize=0;
 for(const b of ordered){
 if(b.slot==='event'){
  const gate=b.prompt.match(/เลขรอบของชุดเท่ากับ (\d+)/);
  if(gate&&(!has('summary')||Number(gate[1])>rounds))warnings.add(b.name+' · ตรวจตัวนับรอบและจำนวนรอบของชุด');
  lines.push('\n◆ '+labels.event+' · '+b.name+'\n'+b.prompt.trim());
  continue;
 }
 const src=(b.slot==='footer'?b.sample.match(/<([a-z]\w*_box)>[\s\S]*?<\/\1>/i)?.[0]:undefined)??b.sample.split('\n\n')[0];
 const text=b.prompt+'\n'+b.sample;
 const warn=(s:string)=>warnings.add(b.name+' · '+s);
 if(!b.prompt.trim())warn('ยังไม่มีคำสั่งต้นฉบับ ตรวจรูปแบบกับผู้สร้าง');
 if(/\[[^\]\n]*\]\(https?:\/\//i.test(text))warn('พบลิงก์ Markdown ควรเปลี่ยนเป็น URL ดิบ');
 if((b.slot==='status'&&/ท้ายสุด/.test(b.prompt))||(b.slot==='footer'&&/บนสุด/.test(b.prompt))||(b.slot==='footer'&&has('summary')&&/ท้ายสุด/.test(b.prompt)))warn('ตำแหน่งที่สั่งอาจขัดกับลำดับรวม');
 if(b.slot!=='dialog'){
 sampleSize+=src.length;
 const stack:string[]=[];
 for(const m of src.matchAll(/<(\/?)([a-z][\w-]*_[\w-]+)>/gi)){
 if(m[1]){if(stack.pop()!==m[2])warn('ตรวจแท็กปิด '+m[2])}
 else {stack.push(m[2]);counts.set(m[2],(counts.get(m[2])||0)+1)}
 }
 if(stack.length)warn('แท็กยังไม่ปิด '+stack.join(', '));
 for(const m of src.matchAll(/\[([a-z][\w-]*_[\w-]+):([^\]\n]*)\]/gi)){
 const cells=m[2].split('|'),key=m[1];
 if(cells.some(x=>!x.trim()))warn(key+' มีช่องว่าง');
 if(fields.has(key)&&fields.get(key)!==cells.length)warn(key+' มีจำนวนช่องไม่ตรงกัน');
 fields.set(key,cells.length);
 }
 for(const m of b.prompt.matchAll(/\[([a-z][\w-]*_[\w-]+):([^\]\n]*)\]/gi))
 if(fields.has(m[1])&&fields.get(m[1])!==m[2].split('|').length)warn(m[1]+' จำนวนช่องในคำสั่งต่างจากตัวอย่าง');
 }
 let content=b.prompt.trim();
 if(fx&&sounds.includes(b))content=content.split('\n').slice(1).join('\n');
 if(compact&&sounds.includes(b))content=content.split('\n').filter(line=>{
   if(!line||line.includes('→')||line.startsWith(fxStart))return true;
   if(seen.has(line)){saved+=line.length+1;return false}
   seen.add(line);return true;
 }).join('\n');
 if(content)lines.push('\n◆ '+labels[b.slot]+' · '+b.name+'\n'+content);
 if(b.slot==='summary'&&!b.prompt.startsWith('MEMORY · ')&&/รอบ 0[1-8]/.test(b.prompt)&&!b.prompt.includes('รอบ 0'+rounds))warn('ตรวจเลขรอบในคำสั่งภายนอกกับรอบของชุด');
 if(budget&&Array.from(b.prompt.matchAll(/ไม่เกิน (\d[\d,]*) อักขระ/g)).some(m=>Number(m[1].replaceAll(',',''))!==budget))warn('เพดานความยาวต่างจากชุด');
 }
 if(rank>=2&&fields.size)lines.push('\nตรวจรหัสตามตัวอย่าง\n'+[...fields].map(([k,n])=>k+'  '+n+' ช่อง ('+(n-1)+' ขีด |)').join('\n'));
 if(rank===3&&counts.size)lines.push('เทียบจำนวนแท็กคู่ในตัวอย่าง เฉพาะส่วนที่เข้าเงื่อนไข\n'+[...counts].map(([k,n])=>k+' × '+n).join(' · '));
 if(rank===3)lines.push('ก่อนส่งตรวจในใจว่าลำดับถูกต้อง ชื่อผู้พูดและเครื่องหมายตรงกัน ไม่มีแท็กบังคับตกหล่น จำนวนช่องครบและปิดทุกบล็อก ไม่แสดงรายการตรวจ');
 const prompt=lines.join('\n');
 if(prompt.length>10000||sampleSize+budget>6000)warnings.add('ข้อความยาว ลองลดจำนวนชิ้นหรือย่อบทบรรยายเพื่อกันตัดจบ');
 if(/\[[^\]\n]*\]\(https?:\/\//i.test(notes))warnings.add('ตรวจลิงก์ Markdown ในกฎของผู้สร้าง');
 return {prompt,saved,sounds:sounds.length,warnings:[...warnings],flow,sampleSize};
}
