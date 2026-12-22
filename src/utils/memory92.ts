import {makeRubiiPackId,type RubiiStylePackV1 as Pack} from './rubiiStylePack';
export const pad92=(n:number)=>String(n).padStart(2,'0');
import {paint103,paper103,photo103,memoryLooks} from './paper103';
export const themes92=memoryLooks.map((name,i)=>[name,paper103(i).bg,paper103(i).ink]);
export const notes103=[['promise','คำสัญญา','จะกลับมาฟังเพลงด้วยกัน'],['remember','จุดสำคัญที่ต้องจำ','ตั๋วใบนี้มีวันที่เมื่อวาน'],['other','อื่น ๆ','ยังไม่ทราบ']];
export const default92={name:'สมุดท้ายฉาก',prefix:'rs',rounds:4,theme:0,bond:true,thread:true,open:false,title:'บันทึกท้ายฉาก',icon:'✧',promise:false,remember:false,other:false,custom:'',paper:paper103(0),instructions:'',fold:true,
 rows:['','♡ พัฒนาการความสัมพันธ์','◇ ปมค้างคา','คำสัญญา','จุดสำคัญที่ต้องจำ',''].map(label=>({label,color:'',size:0}))};
export const advice103='สรุปสั้น ๆ ตามเหตุการณ์จริง รักษาลำดับเวลาและมุมมองของตัวละคร แยกข้อเท็จจริงออกจากการคาดเดา ถ้าไม่มีหลักฐานให้เขียน ไม่มี';
const story=['เจอตั๋วรถไฟในกระเป๋า','คชาเดินกลับมาที่ชานชาลา','ทั้งคู่หลบฝนใต้หลังคา','คชาขอโทษเรื่องเมื่อวาน','ประกาศเลื่อนเวลาเดินรถ','คชาแบ่งหูฟังให้หนึ่งข้าง','เพลงเก่าดังขึ้นอีกครั้ง','รถไฟจอดที่ชานชาลา'];
export function template92(p:string,n:number,bond:boolean,thread:boolean,clock=true,extras:string[]=[],instructions=''){
 const tick=clock?'<'+p+'_turn>'+pad92(n)+'</'+p+'_turn>':'';
 const card='<'+p+'_book>'+story.slice(0,n).map((v,i)=>'<'+p+'_line>'+pad92(i+1)+' · '+v+'</'+p+'_line>').join('')+
 (bond?'<'+p+'_bond>เริ่มรับฟังกันมากขึ้น</'+p+'_bond>':'')+(thread?'<'+p+'_thread>ยังไม่รู้ว่าใครซื้อตั๋ว</'+p+'_thread>':'')+extras.map(id=>'<'+p+'_'+id+'>'+notes103.find(t=>t[0]===id)![2]+'</'+p+'_'+id+'>').join('')+'</'+p+'_book>';
 const rules=['MEMORY · ทุก '+n+' รอบ',
 clock?'หลังบทบรรยายและท้ายฉาก (ถ้ามี) ส่ง <'+p+'_turn>01</'+p+'_turn> ทุกคำตอบ เปลี่ยนเลขตามรอบล่าสุดของตัวละคร เริ่ม 01 เมื่อไม่มีประวัติ เพิ่มทีละหนึ่งจนถึง '+pad92(n)+' แล้วเริ่ม 01 ใหม่ แก้คำตอบเดิมใช้เลขเดิม ห้ามนับข้อความผู้เล่น ถ้ามีเลขรอบในท้ายฉากให้ใช้เลขเดียวกัน':'ยึดเลขรอบร่วมของชุด ห้ามเพิ่มตัวนับใหม่',
 'เฉพาะรอบ '+pad92(n)+' วางสมุดต่อจากตัวนับในส่วนสรุปท้ายสุด บรรทัดเดียวตามตัวอย่าง เรียง '+n+' เหตุการณ์ล่าสุดรวมรอบนี้ หนึ่งบรรทัดข้อมูลต่อรอบ ใช้เลขสองหลักและวลีสั้น ห้ามแต่งเรื่องหรือพูดแทนผู้เล่น ข้อมูลขาดให้เขียน ไม่ทราบ',
 bond?'ระบุความสัมพันธ์ที่เปลี่ยนจากหลักฐานในฉาก':'',thread?'ระบุปมค้างจริง หากคลี่คลายแล้วเขียน ไม่มี':'',...extras.map(id=>'ช่อง '+p+'_'+id+' บันทึก'+notes103.find(t=>t[0]===id)![1]+' จากฉากจริง ถ้าไม่มีให้เขียน ไม่มี'),instructions?'แนวทางเพิ่มเติม\n'+instructions:'','ตัวอย่างสมุด '+card].filter(Boolean).join('\n');
 return {prompt:rules,sample:[tick,card].filter(Boolean).join('\n')};
}
export function memory92(s:typeof default92):Pack{
 const p=s.prefix;
 if(!/^[a-z][a-z0-9]{1,9}$/.test(p)||/script/i.test(p))throw Error('Prefix ใช้อักษรเล็กขึ้นต้น รวมอักษรและตัวเลข 2–10 ตัว');
 if(!s.name.trim()||/[<>\r\n]/.test(s.name)||!story[s.rounds-1]||!Number.isInteger(s.rounds)||s.rounds<1)throw Error('ตรวจชื่อและจำนวนรอบ');
 const {bg,ink}=s.paper;
 if(!s.title.trim()||(s.other&&!s.custom.trim())||/[<>&$|\[\]\r\n]|script/i.test(s.title+s.icon+(s.other?s.custom:''))||s.custom.includes('ตัวอย่างสมุด '))throw Error('ตรวจชื่อสมุด ไอคอน และชื่อหัวข้ออื่น ๆ');
 const art=photo103(p,s.paper.photo),heading=s.icon+' '+s.title;
 const inner=(s.paper.position===0?art:'')+'$1'+(s.paper.position===1?art:'');
 const extras=notes103.filter((_,i)=>[s.promise,s.remember,s.other][i]);
 const note=s.instructions.trim()||advice103;
 if(/script|[<>]|ตัวอย่างสมุด |แนวทางเพิ่มเติม/i.test(note))throw Error('ใช้คำสั่งข้อความธรรมดา ไม่ต้องใส่แท็กเอง');
 const tags:Pack['tags']=[];
 function add(id:string,html:string){tags.push({id:makeRubiiPackId(),name:p+'_'+id,target:'character',html})}
 add('turn','<span class="'+p+'-tick">รอบ $1</span>');
 add('book',s.fold?'<details '+(s.open?'open ':'')+'class="'+p+'-box"><summary>'+heading+' ▾</summary>'+inner+'</details>':'<span class="'+p+'-box"><span>'+heading+'</span>'+inner+'</span>');
 const rowCss:string[]=[];
 for(const [i,key] of ['line','bond','thread','promise','remember','other'].entries()){
  if(![true,s.bond,s.thread,s.promise,s.remember,s.other][i])continue;
  const r=s.rows[i],label=i===5?s.custom:r.label.trim();
  if(/[<>&$|\[\]\r\n]|script/i.test(label)||(r.color&&!/^#[a-f0-9]{6}$/i.test(r.color)))throw Error('ตรวจชื่อหรือสีหัวข้อบันทึก');
  add(key,'<span class="'+p+'-row '+p+'-entry'+i+'">'+(label?'<span class="'+p+'-label">'+label+'</span> · ':'')+'$1</span>');
  if(r.color||r.size)rowCss.push('.'+p+'-entry'+i+'{'+(r.color?'color:'+r.color+' !important;':'')+(r.size?'font-size:'+r.size+'px;':'')+'}');
 }
 const css=paint103(p,s.paper,('.zz-init{display:none !important;}.zz-box br{display:none !important;}.zz-box p{margin:0 !important;padding:0 !important;display:inline !important;}.zz-ghost{display:none !important;}.zz-box{display:block;}.zz-box,.zz-tick{color:'+ink+' !important;background:'+bg+' !important;border-radius:18px;padding:12px 16px;margin:8px 0;line-height:1.7;overflow-wrap:anywhere;}.zz-tick{display:inline-block;font-size:12px;padding:3px 10px;}.zz-row{display:block;padding:6px 0;border-top:1px solid '+ink+'33;font-size:14px;}.zz-box summary{cursor:pointer;font-weight:700;padding:5px;}').replaceAll('.zz-','.'+p+'-'))+rowCss.join('');
 return {name:s.name.trim(),by:'immajuju',format:'rubii-style-pack',version:1,intro:'Memory Studio · '+s.rounds,css,tags,regex_rules:[],...template92(p,s.rounds,s.bond,s.thread,true,extras.map(t=>t[0]),(s.other?'หัวข้ออื่น ๆ คือ '+s.custom.trim()+'\n':'')+note)};
}
