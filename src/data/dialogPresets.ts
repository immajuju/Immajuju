import type { Frame,Speaker,Voice } from '../utils/dialogStudio';

// The two sides share a motif, but have their own lettering, accents and ornaments.
type Row = [Frame,string,number,string,string,string,string,string,string];
const rows:Row[] = [
 ['soft','mali',0,'กุหลาบนมสด','🌷|♡','ffd1df ffafcb fff4dd','บลูเบอร์รี่นม','🫐|✧','d5daff bceaff fff3ff'],
 ['soft','mitr',1,'จันทร์เสี้ยว','☽ | ✧','ffe7ad fff9df','กระต่ายดาว','✧ | 🐇','d7d1ff f7c6fa'],
 ['soft','itim',0,'พุดดิ้งแมว','🐈 | ᵕ̈','ffdaa9','อุ้งเท้านุ่ม','🐾 | ᵕ̈','ffd4e7'],
 ['soft','anuphan',0,'ไอหมอก','❄ | ✦','b5ecff e1d3ff ffe1f3','หยดฝน','☂ | ⋆','b0f4ed c5dfff ddcaff'],
 ['soft','kodchasan',3,'พีชโซดา','🍑 | ✿','ffc9a5 ffa8b2','มะนาวซ่า','🍋 | ✳','f2ffa4 90e3cd'],
 ['soft','sriracha',0,'กล่องจดหมาย','✉ | xoxo','ffd8cb','ไปรษณียบัตร','ถึงเธอ · | 💌','c4dfff'],
 ['soft','krub',1,'โคมกระดาษ','🏮 | 朱','ffae98 ffe698','สวนไผ่','🍃 | 青','b3ffd2 b0ecfc'],
 ['soft','prompt',0,'เยลลี่องุ่น','✩ | 🍇','e5baff f0d3ff a7d8ff','เยลลี่เชอร์รี','♡ | 🍒','ffadc8 ffc3bc ffe7b0'],
 ['bar','pridi',0,'บทนำ','บทที่ ๑  |','ffe5cc','บทตอบ','บันทึก  |','e7d3ff'],
 ['bar','ibm-plex-sans-thai',3,'ข่าวด่วน','ON AIR　| ◉','ffb1a8 ffe1ce','สายเข้า','LIVE　| ◌','99e9ff e3fcff'],
 ['bar','bai-jamjuree',0,'ห้องอัด','▎เสียงต้นฉบับ　|','c7f8d5','คลื่นวิทยุ','♫ | ▏','d4caff'],
 ['bar','noto-serif-thai',0,'สนธยา','夕 | ·','ffbb91 ff9cae debfff','อรุณ','朝 | ·','fff4c4 ffd1ba f9c3ea'],
 ['bar','chakra-petch',1,'สถานีศูนย์','01 / | ⁺','9defff bdfdd6','ห้องสื่อสาร','02 / | ⁺','ffcafa ffd6a6'],
 ['bar','niramit',0,'เมนูวันนี้','☕ | ›','f9d4ad','ขนมท้ายมื้อ','🥐 | ›','ffe89e'],
 ['double','taviraj',0,'ตราราชินี','♛ | ♛','ffcf91 fffdd0','ตราอัศวิน','♞ | ♞','d6e8ff a8c8ff'],
 ['double','maitree',1,'จดหมายลับ','❧ | ☙','ffcfd7','ตราประทับ','⚜ | ⚜','ffd9a1'],
 ['double','charm',0,'โค้งวิหาร','✦ | ✦','cfd5ff fef1ca f3c2ff','กระจกสี','❖ | ❖','baffed ffebc8 f8c6df'],
 ['double','trirong',0,'ดวงใจวังหลวง','༺ | ༻','ffccb0 ffe49f','รั้วดอกแก้ว','❀ | ❀','cef7da e1ffc9'],
 ['double','sarabun',3,'หน้าหนังสือ','§ | •','d6e3ff','ที่คั่นหน้า','📖 | ⋄','f4d5ff'],
 ['vn','kanit',0,'คำสั่งลับ','ภารกิจ · |','ffc384 ffdcc6','ทางเลือก','เลือก · |','92efff aac5ff'],
 ['vn','mali',0,'ไดอารี่หัวใจ','♡ | 🎀','ffaed3 ffe9f4 dec1ff','หน้าคู่กัน','☆ | 🧸','ffe099 ffd3bc ffbdd2'],
 ['vn','noto-serif-thai',1,'ราชันราตรี','♚ |','e6c2ff acbaff','นักพยากรณ์','🔮 |','ade8ff d2ffdf'],
 ['vn','k2d',0,'ห้องนักบิน','COM 1　|','a4efff','ห้องควบคุม','COM 2　|','ffc697'],
 ['vn','charm',0,'คาถาดอกไม้','✧ | 🪄','ffd3fa ffd79e b9f7f7 d3bfff','ภูตจิ๋ว','🦋 | ✩','b2f8ff d6c0ff ffcde5 ffe4bb'],
 ['vn','mitr',3,'แถบพลัง','HP + | ❤️','ffc2c6 ffe597','แถบมานา','MP + | 💧','a9d8ff a1ffe9'],
 ['inline','anuphan',0,'หมึกชมพู','|','ffbfd8','หมึกฟ้า','|','bddcff'],
 ['inline','charmonman',0,'ลายมือรัก','แด่เธอ | ♡','ffcfb4 ffe1ed','คำลงท้าย','♡ | คิดถึง','ffe4cd cdc2ff'],
 ['inline','ibm-plex-sans-thai',0,'โน้ตแนบ','✎ |','ffddab','ตอบกลับ','↳ |','b2f5d5'],
 ['inline','sriracha',0,'จุ๊บแก้ม','| จุ๊บ','ffb3cb ffdddd ffe899','ยิ้มแฉ่ง','| ᵔᴥᵔ','e0d3ff b4ebff cbffd3'],
 ['inline','chakra-petch',0,'พิกัดเหนือ','N° | ⌖','9abfff 88f6ff','พิกัดใต้','S° | ⌖','ffbd91 f9d8fc'],
 ['inline','pattaya',1,'ไฟป้าย','◈ | ◈','ff94c4','ไฟนีออน','◇ | ◇','7dfeff'],
 ['inline','charm',1,'คาถาลับ','☾ | ༄','d8b3ff ffe1bf','ปีกผีเสื้อ','ʚ | ɞ','b7deff edbbff'],
 ['inline','mitr',1,'ฝนดาวตก','⋆ | 彡','ffe789 ffbcce c6baff','ละอองดาว','✦ | ˚','d4fff8 a0cfff ffe9ce'],
 ['inline','itim',1,'ปลาทอง','🐠 | 𓂃','ffcc80 fff9d5','ไข่มุก','🫧 | 🐚','a4faff d7dcff'],
 ['inline','kanit',1,'เปลวเพลิง','🔥 |','ffab81 ffdd94 fff6d1 ffa491','ผลึกน้ำแข็ง','🧊 |','a4ccff d8ffff b3ffff c9bfff'],
 ['inline','mali',2,'สมุดเพื่อน','☻ |','ffd5ec','คู่หู','☼ |','ffdca7'],
 ['inline','krub',2,'ปากกาเน้น','★ |','ffffbc e9ffc8','กระดาษโน้ต','⚑ |','d6ffd9 d8faff'],
 ['inline','sarabun',2,'คำสำคัญ','ใจความ · |','ffd8bd','เชิงอรรถ','หมายเหตุ · |','d7daff'],
 ['inline','fahkwang',2,'สวนเช้า','🌼 |','fff5b8 ffc5a5','สวนเย็น','🪻 |','decaff ffcee3'],
 ['inline','prompt',2,'เพลงโปรด','♫ | ♬','b2fbff d8c2ff ffc1eb','เพลงที่ส่งให้','♩ | ♪','ffb6bb ffe0a3 a6ffcf'],
 ['inline','pridi',3,'เสียงบรรยาย','— |','dfdcff','ขีดเส้นใต้','| —','f7d6b0'],
 ['inline','koho',3,'ริมทะเล','≈ | 🌊','a4ecff bbfade','ขอบฟ้า','〰 | ⛅','f8d3ff aee2ff'],
 ['inline','trirong',3,'บทกวี','❝ | ❞','ffe498 ffeaca','บทเพลง','♪ | ◌','cbedff dfd1ff'],
 ['inline','sriracha',3,'ขีดเล่น','〰 | ✎','ffc8d5 d9c4ff a6efff','เขียนต่อ','✐ | 〰','c5ffd1 fff2a4 ffcaaa'],
 ['inline','taviraj',3,'มงกุฎ','♔ | ♕','ffe7a1 f6c6ff','คู่ปรับ','♜ | ♝','b4d4ff e2fff2'],
 ['inline','anuphan',4,'รุ้งหลังฝน','🌈 |','ffb6c7 ffda94 a6fcd5 b7caff','แสงเหนือ','✧ |','c8bcff 8be9ff a0ffdb fde3ff'],
 ['inline','niramit',4,'ราตรี','☽ | ⋆','dbcaff b4dbff','พระจันทร์','☾ | ✳','fff9c5 ffd2bc'],
 ['inline','maitree',4,'กลีบซากุระ','🌸 | ⋆','ffb0c5 ffdfec fff4d2','ชาขาว','🍵 | ✿','d3ffd3 fff7ca ffdabf'],
 ['inline','bai-jamjuree',4,'โฮโลแกรม','✧ | ᐧ','bbfffd ffbaff ffe9bd d0caff','แผ่นเสียง','◉ | ✧','ffd591 ffc5ec c4d9ff cbffea'],
 ['inline','noto-serif-thai',4,'ผงเวท','❈ | ✦','fff9b9 ffb4b9 eecbff','น้ำค้าง','◇ | 𓈒','c8ffed bacfff ffe7ff']
];

function baseChoices(side:Speaker){
  return rows.map(([frame,font,look,a,p,c,b,q,d],i)=>{
    const left=side==='character';
    const colors=(left?c:d).split(' ').map(x=>'#'+x);
    const [start,end]=(left?p:q).split('|');
    const style:Partial<Voice>={frame,font,look,start,end,ink:colors[0],extra:colors.slice(1),
      tint:'#'+colors[0].slice(1).match(/../g)!.map(x=>Math.round(parseInt(x,16)*.68).toString(16).padStart(2,'0')).join(''),
      variant:i<25?i:0,motion:colors.length>1&&i%3!==0?1+i%10:0,speed:4,
      weight:[400,600,500,700,500][i%5],italic:i===26||i===35,strength:look===1?47:31,opacity:32};
    return {id:i+1,title:left?a:b,frame,style,colors,start,end};
  });
}

// Retain the original 50 IDs for existing paired looks.
export function choicesFor(side:Speaker){
 const base=baseChoices(side)
 const editions=[
   {name:'ประกายดาว',font:'mali',left:'✦ ',right:' ˚',weight:600,look:1},
   {name:'หมึกเย็น',font:'anuphan',left:'〈 ',right:' 〉',weight:500,look:3},
   {name:'จดหมาย',font:'pridi',left:'❝ ',right:' ❞',weight:400,look:0},
 ]
 return [...base,...editions.flatMap((e,j)=>base.map((item,i)=>{
   const {style}=item
   const companion=base[(i+7+j*4)%50]
   const colors=j===0?[item.colors[0],companion.colors[0]]:j===1?[item.colors[0]]:[...item.colors].reverse()
   const start=e.left+(j===0?item.start:''),end=(j===2?item.end:'')+e.right
   const next:Partial<Voice>={...style,font:e.font,start,end,weight:e.weight,italic:j===2,
    variant:item.frame==='inline'?0:(i+5*(j+1))%25,opacity:[46,21,67][j],
    size:[16,15,17][j],strength:[45,36,28][j],look:e.look,ink:colors[0],
    extra:colors.slice(1),motion:j===0?1+i%10:0}
   return {...item,id:51+j*50+i,title:item.title+' · '+e.name,colors,start,end,style:next}
 }))]
}
