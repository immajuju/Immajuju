import {generateFontCss} from '../data/fonts';
export const categories=['ชีวิตลับ','แชท','บัญชี','โซเชียล','มือถือ','เกจอารมณ์','ห้องลับในใจ'];
import {cuts,frame107,type Look} from './look107';
export const layouts=['การ์ดมน','สมุดบันทึก','กรอบคู่','แถบข้าง',...['เส้นบาง','กรอบซ้อน','สันหนังสือ','แถบยอด','เงาพิมพ์'].flatMap(x=>cuts.map(y=>x+' · '+y)).slice(4)];
export const motions=['ไม่เคลื่อนไหว','ค่อย ๆ ปรากฏ','เลื่อนขึ้น','เลื่อนจากซ้าย'];
export const themes=[
 ['Rose Milk','#fff4f7','#933959','#45263a','mali',0,1],
 ['Lilac Moon','#f3efff','#7046a0','#382952','kodchasan',2,2],
 ['Matcha','#eef8ec','#336652','#203e34','mitr',3,1],
 ['Midnight','#342c49','#ffcadf','#fff8fe','noto-serif-thai',0,3],
 ['Sky Diary','#eef8ff','#285c89','#243750','itim',1,2],
 ['Old Money','#fff8e9','#795722','#392b23','trirong',2,1],
 ['Cherry Ink','#431929','#ffbfca','#fff1ec','pridi',3,2],
 ['Peach Letter','#fff0e6','#954329','#522c24','sriracha',1,3],
 ['Sea Glass','#e5faf9','#156468','#164246','anuphan',0,2],
 ['Blue Hour','#202f51','#bddcff','#f6f9ff','krub',2,3],
 ['Honey Tea','#fff8d9','#815217','#48361e','maitree',3,1],
 ['Orchid Note','#faeefa','#87417e','#542a50','koho',1,1],
 ['กุหลาบ · หมอก','#f9f3f5','#721f3e','#381f28','mali',4,0],
 ['กุหลาบ · น้ำนม','#f8dbe6','#5f1a33','#2c1820','krub',5,1],
 ['กุหลาบ · สนธยา','#482532','#e9adc3','#f5eef0','pridi',6,2],
 ['กุหลาบ · ราตรี','#2a111a','#e191ae','#eddee4','anuphan',7,3],
 ['พีโอนี · หมอก','#f9f3f7','#721f51','#381f2e','krub',8,0],
 ['พีโอนี · น้ำนม','#f8dbed','#5f1a44','#2c1824','pridi',9,1],
 ['พีโอนี · สนธยา','#48253a','#e9add1','#f5eef2','anuphan',10,2],
 ['พีโอนี · ราตรี','#2a1120','#e191c1','#eddee7','mitr',11,3],
 ['พลัม · หมอก','#f9f3f9','#721f6a','#381f35','pridi',12,0],
 ['พลัม · น้ำนม','#f8dbf5','#5f1a58','#2c182a','anuphan',13,1],
 ['พลัม · สนธยา','#482545','#e9ade3','#f5eef5','mitr',14,2],
 ['พลัม · ราตรี','#2a1128','#e191d9','#eddeeb','itim',15,3],
 ['ม่วงคราม · หมอก','#f7f3f9','#581f72','#301f38','anuphan',16,0],
 ['ม่วงคราม · น้ำนม','#efdbf8','#491a5f','#26182c','mitr',17,1],
 ['ม่วงคราม · สนธยา','#3d2548','#d6ade9','#f3eef5','itim',18,2],
 ['ม่วงคราม · ราตรี','#22112a','#c791e1','#e8deed','koho',19,3],
 ['ไอริส · หมอก','#f5f3f9','#401f72','#291f38','mitr',20,0],
 ['ไอริส · น้ำนม','#e7dbf8','#361a5f','#20182c','itim',21,1],
 ['ไอริส · สนธยา','#332548','#c5ade9','#f1eef5','koho',22,2],
 ['ไอริส · ราตรี','#1b112a','#b191e1','#e4deed','maitree',23,3],
 ['ลาเวนเดอร์ · หมอก','#f4f3f9','#2d1f72','#231f38','itim',24,0],
 ['ลาเวนเดอร์ · น้ำนม','#e0dbf8','#261a5f','#1c182c','koho',25,1],
 ['ลาเวนเดอร์ · สนธยา','#2b2548','#b7ade9','#efeef5','maitree',26,2],
 ['ลาเวนเดอร์ · ราตรี','#15112a','#9e91e1','#e1deed','mali',27,3],
 ['ไพลิน · หมอก','#f3f4f9','#1f2d72','#1f2338','koho',28,0],
 ['ไพลิน · น้ำนม','#dbe0f8','#1a265f','#181c2c','maitree',29,1],
 ['ไพลิน · สนธยา','#252b48','#adb7e9','#eeeff5','mali',30,2],
 ['ไพลิน · ราตรี','#11152a','#919ee1','#dee1ed','krub',31,3],
 ['เดนิม · หมอก','#f3f6f9','#1f4272','#1f2938','maitree',32,0],
 ['เดนิม · น้ำนม','#dbe7f8','#1a375f','#18212c','mali',33,1],
 ['เดนิม · สนธยา','#253448','#adc6e9','#eef1f5','krub',34,2],
 ['เดนิม · ราตรี','#111c2a','#91b2e1','#dee4ed','pridi',35,3],
 ['ฟ้าฝน · หมอก','#f3f7f9','#1f5572','#1f2f38','mali',36,0],
 ['ฟ้าฝน · น้ำนม','#dbeef8','#1a475f','#18252c','krub',37,1],
 ['ฟ้าฝน · สนธยา','#253c48','#add4e9','#eef3f5','pridi',38,2],
 ['ฟ้าฝน · ราตรี','#11212a','#91c5e1','#dee8ed','anuphan',39,3],
 ['ธารน้ำ · หมอก','#f3f8f9','#1f6272','#1f3338','krub',40,0],
 ['ธารน้ำ · น้ำนม','#dbf2f8','#1a515f','#18282c','pridi',41,1],
 ['ธารน้ำ · สนธยา','#254148','#addde9','#eef4f5','anuphan',42,2],
 ['ธารน้ำ · ราตรี','#11252a','#91d1e1','#deeaed','mitr',43,3],
 ['เทอร์ควอยซ์ · หมอก','#f3f9f9','#1f726f','#1f3837','pridi',44,0],
 ['เทอร์ควอยซ์ · น้ำนม','#dbf8f7','#1a5f5d','#182c2c','anuphan',45,1],
 ['เทอร์ควอยซ์ · สนธยา','#254847','#ade9e7','#eef5f5','mitr',46,2],
 ['เทอร์ควอยซ์ · ราตรี','#112a29','#91e1de','#deedec','itim',47,3],
 ['หยก · หมอก','#f3f9f7','#1f725c','#1f3831','anuphan',48,0],
 ['หยก · น้ำนม','#dbf8f1','#1a5f4d','#182c27','mitr',49,1],
 ['หยก · สนธยา','#25483f','#ade9d9','#eef5f3','itim',0,2],
 ['หยก · ราตรี','#112a23','#91e1cb','#deede9','koho',1,3],
 ['มิ้นต์ · หมอก','#f3f9f6','#1f7247','#1f382b','mitr',2,0],
 ['มิ้นต์ · น้ำนม','#dbf8e9','#1a5f3c','#182c22','itim',3,1],
 ['มิ้นต์ · สนธยา','#254836','#ade9ca','#eef5f1','koho',4,2],
 ['มิ้นต์ · ราตรี','#112a1d','#91e1b7','#deede5','maitree',5,3],
 ['สน · หมอก','#f3f9f4','#1f722d','#1f3823','itim',6,0],
 ['สน · น้ำนม','#dbf8e0','#1a5f26','#182c1c','koho',7,1],
 ['สน · สนธยา','#25482b','#ade9b7','#eef5ef','maitree',8,2],
 ['สน · ราตรี','#112a15','#91e19e','#deede1','mali',9,3],
 ['มะกอก · หมอก','#f6f9f3','#46721f','#2b381f','koho',10,0],
 ['มะกอก · น้ำนม','#e9f8db','#3a5f1a','#222c18','maitree',11,1],
 ['มะกอก · สนธยา','#364825','#c9e9ad','#f1f5ee','mali',12,2],
 ['มะกอก · ราตรี','#1d2a11','#b6e191','#e5edde','krub',13,3],
 ['มะนาว · หมอก','#f8f9f3','#62721f','#33381f','maitree',14,0],
 ['มะนาว · น้ำนม','#f2f8db','#515f1a','#282c18','mali',15,1],
 ['มะนาว · สนธยา','#414825','#dde9ad','#f4f5ee','krub',16,2],
 ['มะนาว · ราตรี','#252a11','#d1e191','#eaedde','pridi',17,3],
 ['น้ำผึ้ง · หมอก','#f9f8f3','#72621f','#38331f','mali',18,0],
 ['น้ำผึ้ง · น้ำนม','#f8f2db','#5f511a','#2c2818','krub',19,1],
 ['น้ำผึ้ง · สนธยา','#484125','#e9ddad','#f5f4ee','pridi',20,2],
 ['น้ำผึ้ง · ราตรี','#2a2511','#e1d191','#edeade','anuphan',21,3],
 ['อำพัน · หมอก','#f9f7f3','#72521f','#382e1f','krub',22,0],
 ['อำพัน · น้ำนม','#f8eddb','#5f451a','#2c2518','pridi',23,1],
 ['อำพัน · สนธยา','#483b25','#e9d2ad','#f5f2ee','anuphan',24,2],
 ['อำพัน · ราตรี','#2a2011','#e1c291','#ede7de','mitr',25,3],
 ['คาราเมล · หมอก','#f9f6f3','#72451f','#382a1f','pridi',26,0],
 ['คาราเมล · น้ำนม','#f8e8db','#5f391a','#2c2118','anuphan',27,1],
 ['คาราเมล · สนธยา','#483525','#e9c8ad','#f5f1ee','mitr',28,2],
 ['คาราเมล · ราตรี','#2a1c11','#e1b591','#ede5de','itim',29,3],
 ['พีช · หมอก','#f9f5f3','#72391f','#38271f','anuphan',30,0],
 ['พีช · น้ำนม','#f8e5db','#5f301a','#2c1f18','mitr',31,1],
 ['พีช · สนธยา','#483025','#e9c0ad','#f5f0ee','itim',32,2],
 ['พีช · ราตรี','#2a1911','#e1aa91','#ede3de','koho',33,3],
 ['ปะการัง · หมอก','#f9f4f3','#722d1f','#38231f','mitr',34,0],
 ['ปะการัง · น้ำนม','#f8e0db','#5f261a','#2c1c18','itim',35,1],
 ['ปะการัง · สนธยา','#482b25','#e9b7ad','#f5efee','koho',36,2],
 ['ปะการัง · ราตรี','#2a1511','#e19e91','#ede1de','maitree',37,3],
 ['เชอร์รี · หมอก','#f9f3f4','#721f28','#381f21','itim',38,0],
 ['เชอร์รี · น้ำนม','#f8dbde','#5f1a21','#2c181a','koho',39,1],
 ['เชอร์รี · สนธยา','#482529','#e9adb3','#f5eeee','maitree',40,2],
 ['เชอร์รี · ราตรี','#2a1114','#e19199','#eddee0','mali',41,3]
] as const;
export type Paint={accent:string;bg:string;ink:string;font:string;border:number;shadow:number};
export type Design={art?:number;look107?:Look;layout:number;motion:number;order:number[];styles:Record<number,Paint>};
export const base88:Design={layout:0,motion:0,order:categories.map((_,i)=>i),styles:{}};
export function paint88(d:Design,p:string,enabled:number[],accent:string){
 if(d.order.length!==7||new Set(d.order).size!==7||!d.order.every(n=>Number.isInteger(n)&&categories[n]))throw Error('ตรวจลำดับหมวด');
 const box='.'+p+'-box',row=box+' .'+p+'-row';
 let css=d.layout>=4?frame107(p,d.layout,accent):['',box+'{border-radius:6px !important;border-left:5px solid '+accent+' !important;}'+row+'{border-radius:0 !important;background:transparent !important;border-bottom:1px solid '+accent+'44 !important;}',
 box+'{border:4px double '+accent+' !important;border-radius:16px !important;}'+box+' .'+p+'-head{justify-content:center !important;}',
 box+'{border-radius:6px 24px 24px 6px !important;}'+row+'{border-left:4px solid '+accent+' !important;border-radius:0 14px 14px 0 !important;}'][d.layout];
 if(d.motion){
  const shift=['','','transform:translateY(12px);','transform:translateX(-10px);'][d.motion];
  const move='animation:'+p+'-reveal88 .32s ease-out;';
  css+='@keyframes '+p+'-reveal88{from{opacity:0;'+shift+'}to{opacity:1;'+(shift?'transform:translateY(0px);':'')+'}}'+box+'{'+move+'}'+box+' details[open] > :not(summary){'+move+'}';
 }
 for(const i of enabled){
  const a=d.styles[i];
  if(!a)continue;
  if(![a.bg,a.accent,a.ink].every(c=>/^#[a-f0-9]{6}$/i.test(c))||![0,1,2,3].includes(a.border)||![0,4,8,12].includes(a.shadow))throw Error('ตรวจสี กรอบ และเงา');
  const target=box+' .'+p+'-paint'+i;
  css+=target+'{background:'+a.bg+' !important;color:'+a.ink+' !important;border:'+a.border+'px solid '+a.accent+' !important;box-shadow:'+(a.shadow?'0 3px '+a.shadow+'px '+a.accent+'38':'none')+' !important;'+(a.font?'font-family:'+generateFontCss(a.font).bodyFontFamily+';':'')+(i===5?'padding:8px;border-radius:12px;':'')+'}';
  css+=target+' .'+p+'-label,'+target+' .'+p+'-head,'+target+' .'+p+'-sum{color:'+a.accent+' !important;}';
 }
 return css;
}
