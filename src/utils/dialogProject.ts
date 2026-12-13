import {newScene,newCast,initialPair,frames,modes,speakers,makeScene,type Voice} from './dialogStudio';
import {defaultFeelings} from './dialogEmotion';
export const fresh=()=>({scene:newScene(),cast:newCast(),name:'เสียงของเรา',custom:null as null|{character:string;user:string}});
export type Project=ReturnType<typeof fresh>;
export type History={past:Project[];now:Project;future:Project[]};
export function step(h:History,a:Partial<Project>|'undo'|'redo'):History{
 const {past,now,future}=h;
 if(a==='undo')return past.length?{past:past.slice(0,-1),now:past[past.length-1],future:[now,...future]}:h;
 if(a==='redo')return future.length?{past:[...past,now],now:future[0],future:future.slice(1)}:h;
 return {past:[...past.slice(-79),now],now:{...now,...a},future:[]};
}
export const groups={สี:['ink','tint','extra','motion','speed','nameInk','nameEnd','fadeName'],ฟอนต์:['font','size','weight','italic','nameSize'],กรอบ:['frame','variant','opacity','shape','photoSize','photoRight','look','strength']} as const;
export type Group=keyof typeof groups;
export const keys=Object.keys(groups) as Group[];
export function transfer(to:Voice,from:Voice,parts:Group[]){
 const v={...to};
 for(const part of parts)for(const k of groups[part])Object.assign(v,{[k]:from[k]});
 return v;
}
export function contrast(hex:string,bg:string){
 const lum=(s:string)=>s.slice(1).match(/../g)!.reduce((n,x,i)=>{
 const c=parseInt(x,16)/255;return n+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4)},0);
 const a=lum(hex),b=lum(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}
function check(x:unknown):asserts x{if(!x)throw Error('ข้อมูลโปรเจกต์ไม่ครบหรือผิดรูปแบบ')}
function shape(x:any,model:any){
 check(x&&typeof x==='object');
 for(const k of Object.keys(model)){
  if(model[k]===undefined)continue;
  check(typeof x[k]===typeof model[k]);
  if(typeof x[k]==='string')check(x[k].length<=4096);
  if(typeof x[k]==='number')check(Number.isFinite(x[k])&&x[k]>=0&&x[k]<=1000);
 }
}
const color=(x:any)=>typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x);
export function voice(v:Voice){
 shape(v,initialPair.character);
 check(Object.hasOwn(frames,v.frame)&&Number.isInteger(v.mark)&&v.mark<=2&&Number.isInteger(v.look)&&v.look<=4);
 check(Array.isArray(v.extra)&&v.extra.length<=3&&[v.ink,v.tint,v.nameInk||v.ink,v.nameEnd,...v.extra].every(color));
 if(v.emotions!==undefined){
  check(typeof v.emotions.enabled==='boolean'&&Array.isArray(v.emotions.items)&&v.emotions.items.length===5);
  for(const f of v.emotions.items){shape(f,defaultFeelings()[0]);check(color(f.color)&&Number.isInteger(f.motion)&&f.motion<=8)}
 }
 return v;
}
export function decode(text:string):Project{
 const file=JSON.parse(text);
 if(file?.format!=='immajuju-dialog-project'||file.version!==75)throw Error('เลือกไฟล์ .project.json ของ V75 สำหรับเปิดแก้ไข');
 const p:Project=file.project;
 check(typeof p.name==='string'&&typeof p.cast.on==='boolean'&&Array.isArray(p.cast.people));
 check(p.custom===null||speakers.every(k=>typeof p.custom?.[k]==='string'));
 for(const m of modes)for(const k of speakers)voice(p.scene[m][k]);
 for(const a of [...p.cast.people,p.cast.guest]){
  check(typeof a.aliases==='string'&&a.aliases.length<=320&&typeof a.line==='string');voice(a.v);
 }
 makeScene(p.scene,p.name,p.cast);
 return {name:p.name,scene:p.scene,cast:p.cast,custom:p.custom};
}
export const encode=(project:Project)=>JSON.stringify({format:'immajuju-dialog-project',version:75,project});
