import {readPack,checkRubii,type Piece,type Slot} from './vaultPack';
export const tests100={draft:'ยังไม่ได้ทดสอบ',web:'เว็บ',app:'แอป',both:'เว็บและแอป'};
export type Release={id:string;work_id:string;rev:number;author_id:string;author_name:string;source_id:string|null;credits:{id:string;name:string;author:string;rev:number}[];title:string;guide:string;testing:keyof typeof tests100;slot:Slot;visible:boolean;remix:boolean;created_at:string};
export const columns100='id,work_id,rev,author_id,author_name,source_id,credits,title,guide,testing,slot,visible,remix,created_at';
export const origin100=(p:Piece)=>p.pack.intro.match(/JUJU100\/([a-f0-9-]{36})/i)?.[1];
export function public100(piece:Piece){
 const pack=readPack(piece.pack);
 checkRubii(pack);
 if(pack.tags.some(t=>t.name.endsWith('_event')&&/<img/i.test(t.html)))throw Error('นำรูปเหตุการณ์ออกก่อนเผยแพร่');
 if(new TextEncoder().encode(JSON.stringify(pack)).length>600000)throw Error('ชิ้นงานใหญ่เกิน 600 KB');
 return pack;
}
