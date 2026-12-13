import {makeRubiiPackId,type RubiiStylePackV1 as Pack} from './rubiiStylePack';
export const pad92=(n:number)=>String(n).padStart(2,'0');
export const themes92=[['Rose Letter','#fff1f6','#91385e'],['Blue Hour','#edf6ff','#335488'],['Plum Night','#35263f','#ffd2ea']];
export const default92={name:'สมุดท้ายฉาก',prefix:'rs',rounds:4,theme:0,bond:true,thread:true,open:false};
const story=['เจอตั๋วรถไฟในกระเป๋า','ชาเดินกลับมาที่ชานชาลา','ทั้งคู่หลบฝนใต้หลังคา','ชาขอโทษเรื่องเมื่อวาน','ประกาศเลื่อนเวลาเดินรถ','ชาแบ่งหูฟังให้หนึ่งข้าง','เพลงเก่าดังขึ้นอีกครั้ง','รถไฟจอดที่ชานชาลา'];
export function template92(p:string,n:number,bond:boolean,thread:boolean,clock=true){
 const tick=clock?'<'+p+'_turn>'+pad92(n)+'</'+p+'_turn>':'';
 const card='<'+p+'_book>'+story.slice(0,n).map((v,i)=>'<'+p+'_line>'+pad92(i+1)+' · '+v+'</'+p+'_line>').join('')+
 (bond?'<'+p+'_bond>เริ่มรับฟังกันมากขึ้น</'+p+'_bond>':'')+(thread?'<'+p+'_thread>ยังไม่รู้ว่าใครซื้อตั๋ว</'+p+'_thread>':'')+'</'+p+'_book>';
 const rules=['MEMORY · ทุก '+n+' รอบ',
 clock?'หลังบทบรรยายและท้ายฉาก (ถ้ามี) ส่ง <'+p+'_turn>01</'+p+'_turn> ทุกคำตอบ เปลี่ยนเลขตามรอบล่าสุดของตัวละคร เริ่ม 01 เมื่อไม่มีประวัติ เพิ่มทีละหนึ่งจนถึง '+pad92(n)+' แล้วเริ่ม 01 ใหม่ แก้คำตอบเดิมใช้เลขเดิม ห้ามนับข้อความผู้เล่น ถ้ามีเลขรอบในท้ายฉากให้ใช้เลขเดียวกัน':'ยึดเลขรอบร่วมของชุด ห้ามเพิ่มตัวนับใหม่',
 'เฉพาะรอบ '+pad92(n)+' วางสมุดต่อจากตัวนับในส่วนสรุปท้ายสุด บรรทัดเดียวตามตัวอย่าง เรียง '+n+' เหตุการณ์ล่าสุดรวมรอบนี้ หนึ่งบรรทัดข้อมูลต่อรอบ ใช้เลขสองหลักและวลีสั้น ห้ามแต่งเรื่องหรือพูดแทนผู้เล่น ข้อมูลขาดให้เขียน ไม่ทราบ',
 bond?'ระบุความสัมพันธ์ที่เปลี่ยนจากหลักฐานในฉาก':'',thread?'ระบุปมค้างจริง หากคลี่คลายแล้วเขียน ไม่มี':'','ตัวอย่างสมุด '+card].filter(Boolean).join('\n');
 return {prompt:rules,sample:[tick,card].filter(Boolean).join('\n')};
}
export function memory92(s:typeof default92):Pack{
 const p=s.prefix;
 if(!/^[a-z][a-z0-9]{1,9}$/.test(p)||/script/i.test(p))throw Error('Prefix ใช้อักษรเล็กขึ้นต้น รวมอักษรและตัวเลข 2–10 ตัว');
 if(!s.name.trim()||/[<>\r\n]/.test(s.name)||!story[s.rounds-1]||s.rounds<4)throw Error('ตรวจชื่อและจำนวนรอบ');
 const [,bg,ink]=themes92[s.theme];
 const tags:Pack['tags']=[];
 function add(id:string,html:string){tags.push({id:makeRubiiPackId(),name:p+'_'+id,target:'character',html})}
 add('turn','<span class="'+p+'-tick">รอบ $1</span>');
 add('book','<details '+(s.open?'open ':'')+'class="'+p+'-box"><summary>✧ บันทึกท้ายฉาก ▾</summary>$1</details>');
 add('line','<span class="'+p+'-row">$1</span>');
 if(s.bond)add('bond','<span class="'+p+'-row">♡ ความสัมพันธ์ · $1</span>');
 if(s.thread)add('thread','<span class="'+p+'-row">◇ ปมค้าง · $1</span>');
 const css=('.zz-init{display:none !important;}.zz-box br{display:none !important;}.zz-box p{margin:0 !important;padding:0 !important;display:inline !important;}.zz-ghost{display:none !important;}.zz-box,.zz-tick{color:'+ink+' !important;background:'+bg+' !important;border-radius:18px;padding:12px 16px;margin:8px 0;line-height:1.7;overflow-wrap:anywhere;}.zz-tick{display:inline-block;font-size:12px;padding:3px 10px;}.zz-row{display:block;padding:6px 0;border-top:1px solid '+ink+'33;font-size:14px;}.zz-box summary{cursor:pointer;font-weight:700;padding:5px;}').replaceAll('.zz-','.'+p+'-');
 return {name:s.name.trim(),by:'immajuju',format:'rubii-style-pack',version:1,intro:'Memory Studio · '+s.rounds,css,tags,regex_rules:[],...template92(p,s.rounds,s.bond,s.thread)};
}
