import {FONTS,generateFontCss} from '../data/fonts';
import {makeRubiiPackId,type RubiiStylePackV1} from './rubiiStylePack';
import {readPack,checkRubii} from './vaultPack';

export const effects91=[
 ['loud','เสียงตะโกน','ห้ามไปประตูนั้น!','ตะโกนหรือเน้นเสียงหนัก','เสียงหนึ่งดังข้ามชานชาลา','translateY(2px)','translateY(-2px)'],
 ['soft','เสียงกระซิบ','ขออีกนาทีเดียว','เสียงกระซิบหรือพึมพำ','เขาลดเสียงจนแทบกลืนไปกับฝน','translateY(1px)','translateY(-1px)'],
 ['beat','หัวใจเต้น','ตึก ตึก','เสียงหัวใจเมื่อประหม่า','เงียบจนได้ยินเสียงในอก','translateY(0px)','translateY(-2px)'],
 ['shake','เสียงสั่น','กะ… ก็เปล่า','เสียงขาดห้วงหรือตกใจ','ปลายนิ้วขยับไม่เป็นจังหวะ','translateX(-2px)','translateX(2px)'],
 ['echo','เสียงสะท้อน','เจอกันใหม่…','เสียงไกลหรือค่อย ๆ จาง','คำสุดท้ายยังค้างในอุโมงค์','translateX(0px)','translateX(4px)'],
 ['mind','ความคิดในใจ','อีกนิดเดียวก็จะพูดแล้ว','เสียงในใจที่คนอื่นไม่ได้ยิน','เขาก้มมองตั๋วในมือ','translateY(2px)','translateY(0px)'],
 ['glow','เน้นคำสำคัญ','เที่ยวสุดท้าย','คำสำคัญในบทบรรยาย','สายตาหยุดที่คำเดียวบนป้าย','translateY(0px)','translateY(-1px)']
] as const;
export const soundFonts=FONTS.filter(f=>{const x=generateFontCss(f);return x.isRubiiSafe&&!/script/i.test(x.headCss+x.bodyFontFamily)});
export const tones91=[
 ['Rose Radio','#feb0bc','#ffdaed','#ff95b7','#ffca98','#badbff','#dfc4ff','#ffe599'],
 ['Ocean Night','#85efff','#c2eafe','#bfa7ff','#83bdff','#aadeff','#cefff3','#eeedb3'],
 ['Tea Letter','#a12c57','#774072','#bf2857','#9f462a','#235b85','#704097','#735206']
];
export const start91={name:'เสียงระหว่างบรรทัด',prefix:'vx',font:'mali',frequency:1,still:false,
 items:effects91.map((e,i)=>({on:true,color:tones91[0][i+1],size:[20,14,17,16,16,15,17][i],speed:[160,950,390,90,970,850,620][i],motion:true,text:String(e[2])}))};
export type Sound91=typeof start91;
export const frequency91=['เมื่อจำเป็นเท่านั้น','1–2 จุดต่อเทิร์น','ไม่เกิน 3 จุดต่อเทิร์น'];
export function sound91(s:Sound91){
 const p=s.prefix;
 if(!/^[a-z][a-z0-9]{1,9}$/.test(p))throw Error('Prefix ใช้อักษรอังกฤษเล็กขึ้นต้น ตามด้วยอักษรเล็กหรือตัวเลข รวม 2–10 ตัว');
 if(!s.name.trim()||/[<>\r\n]/.test(s.name))throw Error('กรอกชื่อผลงานเป็นข้อความธรรมดา');
 if(!s.items.some(x=>x.on))throw Error('เปิดอย่างน้อยหนึ่งเอฟเฟกต์');
 if(!soundFonts.some(f=>f.id===s.font)||!frequency91[s.frequency])throw Error('ตรวจฟอนต์และความถี่');
 const f=generateFontCss(s.font);
 let css=f.headCss+'\n.'+p+'-init{display:none !important;}.'+p+'-box br{display:none !important;}.'+p+'-box p{margin:0 !important;padding:0 !important;display:inline !important;}.'+p+'-ghost{font-size:1px !important;color:transparent !important;}'+
 '.'+p+'-box{display:inline-block !important;vertical-align:baseline !important;max-width:100% !important;overflow-wrap:anywhere !important;line-height:1.65 !important;font-family:'+f.bodyFontFamily+';}';
 const tags:RubiiStylePackV1['tags']=[],samples:string[]=[],cards:string[]=[];
 const commands=['เสียงและน้ำหนักคำในบทบรรยายของ {{char}} · '+frequency91[s.frequency],
 'เลือกใช้ตามอารมณ์จริง ครอบวลีสั้นหนึ่งวลีด้วยแท็กคู่ที่กำหนด เปิดและปิดชื่อเดียวกันในบรรทัดเดียว ห้ามซ้อนแท็ก ห้ามใส่ในช่องข้อมูล การ์ด หรือรหัสอื่น ไม่สวมบทผู้เล่น',
 'ถ้ามีกฎบทพูด ใช้เครื่องหมายบทพูดเดิมกับประโยคสนทนาเสมอ วางเอฟเฟกต์แยกในคำบรรยาย เช่น เสียงที่หลุดออกมา ห้ามแทรกแท็กในคู่คำพูดหรือซ้ำเนื้อหาเดิม ไม่ใช้ดอกจันเน้นคำ',
 'ตัวอย่างแยกตามจังหวะ ห้ามพิมพ์ทุกตัวอย่างต่อกัน'];
 effects91.forEach(([key,title,,when,lead,from,to],i)=>{
  const a=s.items[i]; if(!a.on)return;
  if(!/^#[0-9a-f]{6}$/i.test(a.color)||!Number.isInteger(a.size)||a.size<12||a.size>28||!Number.isInteger(a.speed)||a.speed<60||a.speed>2000)throw Error('ตรวจสี ขนาด หรือความเร็วของ '+title);
  if(!a.text.trim()||a.text.length>80||/[<>&|$\[\]"“”「」『』【】\r\n]/.test(a.text))throw Error(title+' · ใส่ข้อความสั้นโดยไม่ครอบเครื่องหมายคำพูดหรือแท็ก');
  const name=p+'_'+key,c=p+'-'+key,animate=a.motion&&!s.still;
  const extra=['font-weight:700 !important;letter-spacing:1px;', 'font-weight:400;letter-spacing:1px;', 'font-weight:700;', 'font-weight:600;', 'letter-spacing:2px;', 'font-style:italic;', 'font-weight:700;'][i];
  const shadow=key==='echo'?'3px 0 2px '+a.color+'77,7px 0 4px '+a.color+'44':key==='glow'?'0 0 9px '+a.color+'aa':'0 1px 4px '+a.color+'40';
  css+='.'+c+'{color:'+a.color+' !important;font-size:'+a.size+'px !important;'+extra+'text-shadow:'+shadow+';'+(animate?'animation:'+c+'-fx '+a.speed+'ms ease-in-out '+(key==='shake'?8:4)+' alternate;':'')+'}';
  if(animate)css+='@keyframes '+c+'-fx{from{transform:'+from+';opacity:'+(key==='echo'?'.5':'.85')+';}to{transform:'+to+';opacity:1;'+(key==='beat'?'text-shadow:0 0 10px '+a.color+';':'')+'}}';
  const html='<span class="'+p+'-box '+c+'">$1</span>';
  tags.push({name,id:makeRubiiPackId(),html,target:'character'});
  const tag='<'+name+'>'+a.text.trim()+'</'+name+'>';
  samples.push(lead+' '+tag);cards.push(lead+' '+html.replace('$1',a.text.trim()));commands.push(when+' → '+tag);
 });
 const pack:RubiiStylePackV1={format:'rubii-style-pack',version:1,name:s.name.trim(),by:'immajuju',intro:'Sound FX · บทบรรยาย',tags,css,regex_rules:[],sample:samples.join('\n'),prompt:commands.join('\n')};
 checkRubii(readPack(pack));
 return {pack,cards};
}
