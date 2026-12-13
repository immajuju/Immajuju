import type {Recipe88} from '../components/Design88';
import {themes,base88} from './design88';
import {empty82,gauges82} from './emotion82';
import {off83} from './phone83';
import {off84} from './social84';
import {off85} from './money85';
import {off86} from './chat86';
import {off87} from './life87';
import {start81} from './mind81';

export const tabs89=['✨ เริ่มต้น','🪞 เจ้าของ','♡ ความคิด','💗 เกจ','📱 มือถือ','📷 โซเชียล','◈ บัญชี','💬 แชท','🗝 ชีวิตลับ','🎨 ดีไซน์','📋 พรอมต์','🔍 ตรวจงาน'];
export const presets89=[
 {name:'ปากแข็งแต่หวง',hint:'พิรุธ · ความหึง · กลุ่มเพื่อน',theme:6,tone:'พูดห้วน กลบเกลื่อนความห่วงด้วยคำประชด',keys:['mask','inner','tell'],meters:[0,1],phone:['search'],chat:[true,false,false]},
 {name:'แอบชอบรุ่นพี่',hint:'ร่างข้อความ · ความหวั่นไหว · สตอรี่',theme:0,tone:'สุภาพ เขินง่าย มักพิมพ์แล้วลบ',keys:['inner','draft','wish'],meters:[2],phone:[],social:[false,true,false,false]},
 {name:'ทายาทเก็บอาการ',hint:'ความไว้ใจ · บัญชี · ของติดตัว',theme:5,tone:'สุขุม เลือกคำอย่างระวัง ไม่เปิดใจง่าย',keys:['mask','secret'],meters:[3],phone:['notes'],money:true,life:3},
 {name:'เพื่อนสายกวน',hint:'กรุ๊ปเพื่อน · AI คู่กัด · โพสต์',theme:8,tone:'ขี้เล่น ชอบแซวแต่รู้ว่าเมื่อไรควรหยุด',keys:['tell','inner'],meters:[4],phone:[],chat:[true,true,false],social:[true,false,true,false]},
 {name:'นักเขียนกลางคืน',hint:'ไดอารี่ · คำค้น · กาแฟ',theme:9,tone:'ใช้ประโยคสั้น มักสังเกตสิ่งเล็ก ๆ รอบตัว',keys:['diary','wish'],meters:[],phone:['search'],life:4},
 {name:'รูมเมทใกล้ลา',hint:'นับถอยหลัง · โน้ต · อัลบั้ม',theme:4,tone:'คุยเหมือนปกติแต่แอบนับวันที่เหลืออยู่ด้วยกัน',keys:['mask','inner'],meters:[3,2],phone:['notes'],life:5,social:[false,false,false,true]}
];
export function theme89(recipe:Recipe88,n:number):Recipe88{
 const t=themes[n],next:Recipe88=[...recipe];
 next[0]={...recipe[0],palette:n,font:t[4]};
 next[7]={...recipe[7],layout:t[5],motion:t[6]};
 return next;
}
export function preset89(index:number,owner=start81):Recipe88{
 const p=presets89[index];
 return theme89([{...start81,title:p.name,prefix:owner.prefix,person:owner.person,photo:owner.photo,tone:p.tone,keys:p.keys},
 {...empty82,gauges:p.meters.map(i=>gauges82[i])},{...off83,ids:p.phone},
 {...off84,enabled:p.social||off84.enabled},{...off85,enabled:!!p.money},
 {...off86,enabled:p.chat||off86.enabled},{...off87,enabled:off87.enabled.map((_,n)=>n===p.life)},base88],p.theme);
}
export type Draft89={recipe:Recipe88;id:string};
export type History89={past:Draft89[];now:Draft89;future:Draft89[]};
export function edit89(h:History89,next:Draft89):History89{
 if(JSON.stringify(h.now)===JSON.stringify(next))return h;
 return {past:[...h.past.slice(-39),h.now],now:next,future:[]};
}
export function travel89(h:History89,forward:boolean):History89{
 const {past,now,future}=h;
 if(forward)return future.length?{past:[...past,now],now:future[0],future:future.slice(1)}:h;
 return past.length?{past:past.slice(0,-1),now:past[past.length-1],future:[now,...future]}:h;
}
