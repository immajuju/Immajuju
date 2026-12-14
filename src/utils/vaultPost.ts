import type {CodeEntry, RubiiMessageTarget} from '../data/seedData';
import {combine,type Piece} from './vaultPack';

const targets: Record<'both'|'character'|'user',RubiiMessageTarget>={both:'all',character:'char',user:'user'};

export function vaultPost(piece:Piece,title:string,description:string,author:string,slug:string):CodeEntry {
  if(/JUJU100\//i.test(piece.pack.intro))throw Error('โปรดเปิดผลงานต้นทางเพื่อรักษาเครดิต');
  if(piece.pack.tags.some(t=>t.name.endsWith('_event')&&/<img/i.test(t.html)))throw Error('นำภาพออกก่อนแชร์การ์ดเหตุการณ์สาธารณะ');
  if(!author) throw Error('กรุณาเข้าสู่ระบบก่อนโพสต์');
  if(!title.trim()||title.trim().length>120||description.trim().length>300)
    throw Error('ระบุชื่อไม่เกิน 120 ตัวอักษรและคำอธิบายไม่เกิน 300 ตัวอักษร');
  // Match single-piece export. Do not apply a bot outfit's summary interval here.
  const {pack}=combine(title,[{slot:'status',pack:{...piece.pack,name:title.trim(),intro:description.trim()}}]);
  if(pack.css.length>150000||pack.prompt.length>50000)throw Error('CSS หรือ Prompt ยาวเกินขนาดที่คลังรองรับ');
  const now=Date.now();
  return {
    slug,title:title.trim(),desc:description.trim(),author,type:'tag_regex',pinned:false,
    likes:0,saves:0,fires:0,views:0,created:now,updated:now,helps:['mobile'],vars:[],
    cover:{img:null,bg:'linear-gradient(135deg,#643e72,#d18ab2)'},html:'',fillers:{},
    css:pack.css,prompt:pack.prompt,sample:pack.sample,
    tags:pack.tags.map(t=>({name:t.name,html:t.html,target:targets[t.target]})),
    rules:pack.regex_rules.map(r=>{
      const end=r.expression.lastIndexOf('/');
      return {name:r.name,target:targets[r.target],enabled:r.enabled,
        searchIn:r.scope==='display'?'display_text':'raw_html',expression:r.expression,
        find:r.expression.slice(1,end),flags:r.expression.slice(end+1),replace:r.replacement};
    })
  };
}
