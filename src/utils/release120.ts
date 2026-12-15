import {levels} from './masterPrompt'
import {public100,origin100} from './community100'
import {checkRubii,readPack,type Piece} from './vaultPack'
import type {Parts119} from './link119'
import {roles119} from './link119'
export function review120(piece:Piece){
 const errors:string[]=[],notes:string[]=[]
 const p=piece.pack
 try{
  public100(piece)
  const raw=JSON.stringify(p)
  if(/_event[^a-z]/i.test(raw)&&/<img/i.test(raw))errors.push('Creator Hub รุ่นปัจจุบันไม่รับการ์ด Event ร่วมกับแท็กรูปภาพ ปิด Event หรือถอดภาพก่อนโพสต์')
  if(new Set(p.tags.map(t=>t.name.toLowerCase()+':'+t.target)).size!==p.tags.length)errors.push('พบแท็กซ้ำ')
  if(/https?:\/\/(?:example\.|placeholder)|src=""/i.test(raw))notes.push('ตรวจลิงก์ภาพตัวอย่าง')
  if(/https?:\/\//i.test(raw))notes.push('ตรวจสิทธิ์และความเป็นส่วนตัวของลิงก์ภายนอก')
  if(!p.sample.trim()||!p.prompt.trim())notes.push('ยังไม่มีตัวอย่างหรือพรอมต์')
  if(p.prompt.length>10000)notes.push('พรอมต์เกิน 10,000 ตัวอักษร')
 }catch(e){errors.push((e as Error).message)}
 return {errors,notes,origin:origin100(piece),bytes:new TextEncoder().encode(JSON.stringify(p)).length}
}
export function copy120(piece:Piece,title:string){
 const pack=readPack(piece.pack)
 checkRubii(pack)
 if(!title.trim())throw Error('ใส่ชื่อสำเนา')
 return {...piece,pack:{...pack,name:title.trim().slice(0,90)}}
}
export function project120(code:string,parts:Parts119,name:string,rounds:number,level:typeof levels[number]="Balanced"){
 if(!levels.includes(level)||!/^JU60\.[\w-]+$/.test(code)||!name.trim()||!Number.isInteger(rounds)||rounds<1||rounds>8)throw Error('ตรวจสูตร ชื่อชุด และรอบ')
 const extras:Parts119={}
 for(const r of roles119)if(r!=='Footer'&&parts[r]){
  const pack=readPack(parts[r])
  checkRubii(pack)
  extras[r]=pack
 }
 return {format:'immajuju-remix',version:120,level,code,name:name.trim(),rounds,extras}
}
export function read120(text:string){
 const x=JSON.parse(text)
 if(x?.format!=='immajuju-remix'||x.version!==120||typeof x.code!=='string'||typeof x.name!=='string'||!x.extras||typeof x.extras!=='object')throw Error('เลือกไฟล์ .remix.json ของ V120')
 return project120(x.code,x.extras,x.name,x.rounds,x.level)
}
