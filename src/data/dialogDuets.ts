import {choicesFor} from './dialogPresets';
import type {Pair,Voice} from '../utils/dialogStudio';

// Preset numbers choose typography and trim. Each palette has its own paired inks.
const rows:[string,number,string,string,string][]=[
 ['Vampire & Rose',21,'ffd4cc b63256','ffc6da df719a','♜♡'],
 ['Midnight & Moon',24,'b7cfff 465fac','fff3d4 c6a670','☾✧'],
 ['Mafia & Doll',15,'ffe7ac 987437','ffe2ed cd7b98','♛୨'],
 ['Ice & Fire',4,'b6f4ff 418adc','ffd1a8 e35b37','❄☀'],
 ['Matcha & Latte',14,'d3f6c8 65975c','ffe6c7 b48662','❧☕'],
 ['Angel & Devil',16,'fff7df d9b36b','ffacae a73356','♢♠'],
 ['Ocean & Pearl',12,'9cecff 25809c','fff1fa c695bc','≈◌'],
 ['Cyber Lovers',13,'deb4ff 953ed1','9dfffc 0e9aaf','✦✧'],
 ['Cherry Soda',8,'ffbbcc d54d68','ffedb0 dba346','♡⋆'],
 ['Rain & Lilac',3,'c4dbff 6d89bd','efd1ff a475ce','☂❀'],
 ['Velvet Waltz',17,'ffd293 b47236','e3ceff 8864b0','♩♫'],
 ['Mint Choco',5,'afffe7 439f8c','ffd7c2 9d6959','✿◇'],
 ['Paper Letters',9,'f9e6c8 b99668','c9ecff 6f96c3','✉✎'],
 ['Royal Oath',18,'ffcacc b45864','b4d7ff 5376aa','♕♞'],
 ['Orbit',22,'cacfff 7372c7','ffddb3 db8f55','☆☄'],
 ['Peach Picnic',1,'ffcab9 e47d67','ebffb0 82ac51','❁❧'],
 ['Butterfly',23,'ead2ff 9563c3','b5fcff 54a0bf','ʚɞ'],
 ['Old Cinema',19,'ffedc2 b0815b','ebecff 717eae','◈◇'],
 ['Sakura Tea',48,'ffd1e4 cf7290','dcf8ce 79ab7b','❀✽'],
 ['Stardust',47,'dad5ff 806dc9','fff8be cab16b','☽☆']
];
const lists=[choicesFor('character'),choicesFor('user')];
export const duets=rows.map(([title,id,a,b,icons])=>{
 const styles=[a,b].map((palette,i)=>{
   const [ink,tint]=palette.split(' ').map(x=>'#'+x);
   const {font,frame,variant,look}=lists[i][id-1].style;
   const style:Partial<Voice>={font,frame,variant,look,ink,tint,extra:[],motion:0,opacity:52,
     nameInk:ink,nameEnd:i?'#fff1ce':'#fff0ff',fadeName:true,before:icons[i]+' ',after:'',start:'',end:'',weight:600,italic:false};
   return style;
 });
 return {title,styles};
});
export function dressPair(p:Pair,index:number):Pair{
 const [a,b]=duets[index].styles;
 return {character:{...p.character,...a},user:{...p.user,...b}};
}
export function swapLooks(p:Pair):Pair{
 function swap(owner:Voice,style:Voice):Voice{
   const {enabled,mark,speaker,subtitle,showName,photoOn,photo,photoRight}=owner;
   return {...style,enabled,mark,speaker,subtitle,showName,photoOn,photo,photoRight};
 }
 return {character:swap(p.character,p.user),user:swap(p.user,p.character)};
}

const names102=['จดหมายสีชมพู','ฟ้าหลังฝน','ชานมวันอาทิตย์','เทียนหอม','กุหลาบแก้ว','นัดดูดาว','คืนงานเลี้ยง','เมฆสีครีม','ห้องสมุด','ชั้นหนังสือ','ฤดูชมพู','กาแฟเช้า','ขอบฟ้า','แสงบ่าย','ลูกอม','คืนหิมะ','สวนดอกไม้','กล่องเพลง','ฉากหนัง','เกาะเล็ก','กลิ่นฝน','เสียงคลื่น','กระดาษโน้ต','สนธยา','จันทร์เต็มดวง','ใต้ต้นไม้','ร้านขนม','รอยยิ้ม','ริมหน้าต่าง','ดอกไม้ไฟ']
const mix102=(a:string,b:string)=>'#'+[1,3,5].map(i=>Math.round((parseInt(a.slice(i,i+2),16)+parseInt(b.slice(i,i+2),16))/2).toString(16).padStart(2,'0')).join('')
export const trios102=Array.from({length:50},(_,i)=>{
 const id=(i*13+3)%200
 const [a,b]=duets[i]?.styles??lists.map(items=>items[id].style)
 const ink=mix102(a.ink!,b.ink!),tint=mix102(a.tint!,b.tint!)
 const npc:Partial<Voice>={...a,ink,tint,extra:[],motion:0,nameInk:ink,before:'✧ ',start:'· ',end:' ·',weight:500}
 return {title:duets[i]?.title??names102[i-duets.length],styles:[a,b,npc]}
})
