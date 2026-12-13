import {makeRubiiPackId as id} from './rubiiStylePack';
import {decode,encode,voice,type Project} from './dialogProject';
export type Entry={kind:'งาน'|'ลุค'|'ร่าง'|'กล่อง'|'ร่างกล่อง';title:string;folder:string;data:string;at:number;trash:boolean;rev:string};
export type Shelf=Record<string,Entry>;
export function readShelf(raw:unknown):Shelf{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('ข้อมูลไม่ครบ');
 for(const [k,x] of Object.entries(raw)){
  if(!/^[\w-]{21}$/.test(k)||!x||!['งาน','ลุค','ร่าง','กล่อง','ร่างกล่อง'].includes(x.kind)||typeof x.trash!=='boolean'||!Number.isSafeInteger(x.at)||![x.data,x.title,x.folder,x.rev].every(s=>typeof s==='string'))throw Error('ข้อมูลชิ้นงานไม่ครบ');
 }
 return raw as Shelf;
}
export function entry(kind:Entry['kind'],title:string,folder:string,data:string):Entry{
 return {kind,title,folder,data,at:Date.now(),rev:id(),trash:false}
}
export function mergeShelf(base:Shelf,local:Shelf,remote:Shelf){
 const result={...remote};
 for(const [k,x] of Object.entries(local)){
  const r=remote[k];
  if(!r||r.rev===base[k]?.rev)result[k]=x;
  else if(x.rev!==r.rev&&x.rev!==base[k]?.rev){
   // Two independent edits. Keep the remote revision and a recoverable local copy.
   result[x.rev]={...x,title:x.title+' · สำเนาต่างเครื่อง',trash:false};
  }
 }
 return result;
}
export function backup(p:Project,title:string){
 return new File([encode(p)],(title||'NPC').replace(/[^ก-๙a-zA-Z0-9_-]/g,'_')+'.project.json',{type:'application/json'})
}
export function inspect(x:Entry){
 return x.kind==='ลุค'?voice(JSON.parse(x.data)):decode(x.data);
}
