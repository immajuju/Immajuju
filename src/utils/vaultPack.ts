import {template92} from './memory92';
import {activeAssets} from './assets80';
import {master,type Block,type Settings} from './masterPrompt';
import {makeRubiiPackId, type RubiiStylePackV1 as Pack} from './rubiiStylePack';

export const slots={status:'🎀 กล่องสถานะ',dialog:'💬 บทพูด ตัวเอียง & Sound FX',event:'🎁 เหตุการณ์',footer:'📎 แถบท้ายข้อความ',summary:'📝 สรุปเนื้อเรื่อง'};
export type Slot=keyof typeof slots;
export const order=Object.keys(slots) as Slot[];
export type Piece={slot:Slot;pack:Pack};
export type Recipe95={name:string;items:string[];rounds:number;master?:Settings;look?:import('./workspace95').Look95};
export type Outfit=Recipe95&{history?:{at:number;recipe:Recipe95}[]};
export const limit=1024*1024;
function requireValue(ok:unknown,msg:string):asserts ok {if(!ok)throw Error(msg)}
const badFormat='ต้องเป็นไฟล์ rubii-style-pack v1 ที่มีข้อมูลครบ';
export function readPack(raw:unknown):Pack{
  const p=raw as Pack;
  requireValue(p?.format==='rubii-style-pack'&&p.version===1&&Array.isArray(p.tags)&&Array.isArray(p.regex_rules)
    &&[p.name,p.intro,p.by,p.sample,p.prompt,p.css].every(s=>typeof s==='string')&&p.name.trim(),badFormat);
  requireValue(p.tags.length+p.regex_rules.length<=500,'จำนวนแท็กและกฎรวมเกิน 500 รายการ');
  requireValue(p.tags.length||p.regex_rules.length||p.css.trim(),'ไฟล์นี้ไม่มีชิ้นงาน');
  const target=(v:string)=>['character','user','both'].includes(v);
  const tags=p.tags.map(t=>{
    requireValue(t&&[t.id,t.name,t.html].every(x=>typeof x==='string')&&target(t.target)&&t.name.trim(),badFormat);
    return {id:t.id,name:t.name.trim(),target:t.target,html:t.html};
  });
  const regex_rules=p.regex_rules.map(r=>{
    requireValue(r&&[r.id,r.name,r.expression,r.replacement].every(x=>typeof x==='string')&&r.expression.trim()&&
      typeof r.enabled==='boolean'&&target(r.target)&&['display','source'].includes(r.scope),badFormat);
    const match=r.expression.match(/^\/([\s\S]+)\/([gimsuy]*)$/);
    requireValue(match,'รูปแบบ Regex ต้องเป็น /คำค้น/ ตามด้วยแฟล็ก');
    try{ new RegExp(match[1],match[2]); }catch{throw Error('ตรวจรูปแบบ Regex ใน '+r.name)}
    return {id:r.id,name:r.name,expression:r.expression,replacement:r.replacement,enabled:r.enabled,scope:r.scope,target:r.target};
  });
  return {format:p.format,version:p.version,name:p.name.trim(),intro:p.intro,by:p.by,sample:p.sample,prompt:p.prompt,css:p.css,tags,regex_rules};
}

// Validation only. Preview rendering is isolated in a worker and sandboxed frame.
export function checkRubii(p:Pack){
  const raw=[p.name,p.by,p.intro,p.sample,p.prompt,p.css,...p.tags.flatMap(t=>[t.name,t.html]),
    ...p.regex_rules.flatMap(r=>[r.name,r.expression,r.replacement])].join('\n');
  const text=raw+'\n'+raw.replace(/\/\*[\s\S]*?\*\//g,'');
  const bad=text.match(/position\s*:\s*absolute|display\s*:\s*(?:inline-)?grid|\b(?:dashed|dotted)\b|var\s*\(|calc\s*\(|clip-path|drop-shadow|data\s*:\s*image\/svg\+xml|<\s*\/?\s*(?:b|strong|em)\b|script|<\s*(?:iframe|object|embed|style|link|meta|base)\b|\son\w+\s*=/i);
  requireValue(!bad,'พบคำที่ Rubii ไม่รองรับ '+bad?.[0]);
  requireValue(!/<summary\b[^>]*>(?:(?!<\/summary\s*>)[\s\S])*?<div\b/i.test(text),'พบ div ใน summary');
  for(const m of text.matchAll(/@(?:-\w+-)?keyframes\b/gi)){
    const frames=text.slice(m.index).match(/^@keyframes\s+[\w-]+\s*\{\s*from\s*\{[^{}%]*\}\s*to\s*\{[^{}%]*\}\s*\}/i);
    requireValue(frames&&!/\d(?:em|rem|v[hw]|vw|vmin|vmax|pt|cm|in)\b/i.test(frames[0]),'แอนิเมชันต้องใช้ from และ to โดยไม่มี %');
  }
  requireValue(!/@(?:import|font-face|keyframes)\b/i.test(p.tags.map(t=>t.html).concat(p.regex_rules.map(r=>r.replacement)).join('')),'กรุณาแยกกฎ CSS ไปไว้ใน CSS กลาง');
}
const sources=/@import\s+(?:url\(\s*(?:"[^"]*"|'[^']*'|[^)]*)\s*\)|"[^"]*"|'[^']*')[^;{}]*;|@font-face\s*\{[^{}]*\}/gi;
const url=/url\(\s*(?:"[^"]*"|'[^']*'|[^)]*)\s*\)|https?:\/\/[^\s"'<>]+/gi;
const roots=(css:string)=>Array.from(css.matchAll(/\.([a-z][\w-]*?)-(?:init|box|ghost)(?=[\s.,:{>])/gi),m=>m[1]);
const guards=(p:string,hasGhost:boolean)=>'.'+p+'-init{display:none !important;}.'+p+'-box br{display:none !important;}.'+p+'-box p{margin:0 !important;padding:0 !important;display:inline !important;}'+(hasGhost?'':'.'+p+'-ghost{font-size:1px !important;color:transparent !important;}');
// V68–72 dialog packs may have different expressions that claim the same quotes.
function overlappingQuotes(a:string,b:string){
  const signs=(s:string)=>['“','「','『','【'].filter(c=>s.includes('('+c+'(?!')||s.includes('|'+c+'(?!'));
  return signs(a).some(c=>signs(b).includes(c));
}
export function dialogConflict(items:Piece[]){
 for(const [i,{pack:a}] of items.entries())for(const {pack:b} of items.slice(i+1)){
  for(const x of a.regex_rules)for(const y of b.regex_rules){
   if(!x.enabled||!y.enabled||x.scope!==y.scope||!(x.target===y.target||x.target==='both'||y.target==='both'))continue;
   const npc=(n:string)=>/^jud\d*-npc/.test(n);
   const other=npc(x.name)?y:x;
   const both=npc(x.name)&&npc(y.name);
   const mixed=((npc(x.name)&&!x.expression.includes('<npc_dialog>'))||(npc(y.name)&&!y.expression.includes('<npc_dialog>')))&&overlappingQuotes(other.expression,'(“(?!');
   if(overlappingQuotes(x.expression,y.expression)||both||mixed)
    return 'เครื่องหมายบทพูดหรือ Regex ซ้ำ · '+a.name+' ('+x.name+') กับ '+b.name+' ('+y.name+') เลือกชุดเดียวหรือรวมในตู้บทพูด';
  }
 }
 return '';
}
export function combine(name:string,pieces:Piece[],rounds=4,options?:Settings){
  const blocks:Block[]=[];
  requireValue(name.trim(),'ตั้งชื่อชุดประจำบอทก่อน');
  requireValue(pieces.length,'เลือกชิ้นงานอย่างน้อย 1 ชิ้น');
  requireValue(Number.isInteger(rounds)&&rounds>=1&&rounds<=8,'เลือกรอบสรุป 1–8 รอบ');
  const conflict=dialogConflict(pieces.map(p=>({...p,pack:readPack(p.pack)})));
  requireValue(!conflict,conflict);
  const imports=new Set<string>(),faces=new Set<string>(),used=new Set<string>(),classes=new Set<string>(),names=new Set<string>();
  const headers:string[]=[],bodies:string[]=[],changes:string[]=[],prompts:string[]=[],samples:string[]=[];
  const tags:Pack['tags']=[],rules:Pack['regex_rules']=[];
  let clock=false;
  for(const {pack,slot} of pieces){
    let p=readPack(pack);
    const mem=slot==='summary'&&p.prompt.startsWith('MEMORY · ทุก ')&&p.sample.match(/^<([a-z][a-z0-9]*)_turn>/);
    if(mem){
      const key=mem[1];
      if(!p.prompt.startsWith('MEMORY · ทุก '+rounds+' รอบ'))changes.push(p.name+' → '+rounds+' รอบ');
      const extra=['promise','remember','other'].filter(id=>p.sample.includes('<'+key+'_'+id+'>'));
      const note=p.prompt.match(/\nแนวทางเพิ่มเติม\n([\s\S]*?)\nตัวอย่างสมุด /)?.[1]||'';
      const base=template92(key,Number(p.prompt.match(/ทุก (\d+) รอบ/)?.[1]),p.sample.includes('<'+key+'_bond>'),p.sample.includes('<'+key+'_thread>'),true,extra,note);
      if(base.prompt===p.prompt&&base.sample===p.sample){
        p={...p,...template92(key,rounds,p.sample.includes('<'+key+'_bond>'),p.sample.includes('<'+key+'_thread>'),!clock,extra,note)};
        clock=true;
      }else throw Error('สมุดถูกแก้ภายนอก ตรวจรูปแบบก่อนใช้กับชุด');
    }
    checkRubii(p);
    const body=p.css.replace(/\/\*[\s\S]*?\*\//g,'').replace(sources,x=>{
      (/^@import/i.test(x)?imports:faces).add(x);return '';
    }).trim();
    requireValue(!/@(?:import|font-face)\b/i.test(body),'ตรวจรูปแบบ @import และ @font-face');
    const cssTokens=body.replace(url,'');
    requireValue(!/\.(?:[a-z][\w-]*)-box\s*\{(?=[^}]*animation\s*:[^;}]*-pulse)[^}]*box-shadow\s*:[^;}]*!important/i.test(cssTokens),'เงาตั้งต้นของ pulse ต้องไม่มี !important');
    const prefixes=new Set(roots(cssTokens));
    for(const t of p.tags){
      const m=t.name.match(/^([a-z]\w*?)[_-]/i);
      if(m&&!Array.from(prefixes).some(a=>t.name.startsWith(a+'_')))prefixes.add(m[1]);
    }
    for(const r of p.regex_rules){
      for(const m of r.expression.matchAll(/(?:\\\[|<)([a-z][a-z0-9]*)_[\w-]+/gi))prefixes.add(m[1]);
    }
    if(!prefixes.size)prefixes.add('ju'+slot);
    const guardRoots=[...prefixes];
    for(const m of cssTokens.matchAll(/(?:\.|@keyframes\s+)([a-z][a-z0-9]*)[-_][\w-]+/gi)){
      if(!['rubii','rb'].includes(m[1])&&!guardRoots.some(a=>a.startsWith(m[1]+'-')))prefixes.add(m[1]);
    }
    const renames=new Map<string,string>();
    for(const a of prefixes){
      let b=a,i=2;
      while(used.has(b.toLowerCase())||(b!==a&&prefixes.has(b)))b=a+i++;
      used.add(b.toLowerCase());
      if(a!==b){renames.set(a,b);changes.push(slots[slot]+' · '+a+' → '+b)}
    }
    const cssNames=new Set(Array.from(cssTokens.matchAll(/(?:\.|@keyframes\s+)([a-z][\w-]*)/gi),m=>m[1]));
    function rewrite(s:string,isCSS=false){
      if(!renames.size)return s;
      return s.replace(/url\(\s*(?:"[^"]*"|'[^']*'|[^)]*)\s*\)|https?:\/\/[^\s"'<>]+|(?<![a-zA-Z0-9_-])[a-zA-Z][\w-]*[-_][\w-]*/g,(token,offset)=>{
        if(/^(?:https?:|url\()/i.test(token))return token;
        if(isCSS&&(!cssNames.has(token)||(s[offset-1]!=='.'&&s[offset+token.length]===':')))return token;
        for(const [a,b] of renames)if(token.startsWith(a+'-')||token.startsWith(a+'_'))return b+token.slice(a.length);
        return token;
      });
    }
    let css=rewrite(body,true);
    for(const a of guardRoots){
      const b=renames.get(a)||a;
      const header=guards(b,true);
      for(const rule of header.match(/[^}]+}/g)??[])css=css.replaceAll(rule,'');
      headers.push(guards(b,css.includes('.'+b+'-ghost{')));
    }
    const local=new Set(Array.from(css.replace(url,'').matchAll(/(?:\.|@keyframes\s+)([a-z][\w-]*)/gi),m=>m[1]));
    for(const c of local){
      requireValue(!classes.has(c)||c.startsWith('rb-')||c.startsWith('rubii-'),'ชื่อคลาสซ้ำ .'+c+' กรุณาเปลี่ยนชิ้นงาน');
      classes.add(c);
    }
    bodies.push(css);
    for(const t of p.tags){
      const n=rewrite(t.name);
      const key=n.toLowerCase();
      requireValue(!names.has(key+'both')&&!names.has(key+t.target)&&!(t.target==='both'&&(names.has(key+'user')||names.has(key+'character'))),'ชื่อแท็กซ้ำ '+n);
      names.add(key+t.target);
      tags.push({...t,id:makeRubiiPackId(),name:n,html:rewrite(t.html)});
    }
    for(const r of p.regex_rules){
      const expression=rewrite(r.expression);
      requireValue(!r.enabled||!rules.some(x=>x.enabled&&x.expression===expression&&x.scope===r.scope&&(x.target===r.target||x.target==='both'||r.target==='both')),'Regex ซ้ำใน '+slots[slot]);
      requireValue(!r.enabled||!rules.some(x=>x.enabled&&x.scope===r.scope&&(x.target===r.target||x.target==='both'||r.target==='both')&&overlappingQuotes(x.expression,expression)),'เครื่องหมายบทพูดซ้ำในฝั่ง '+r.target+' ลองปิดกฎเดิมหรือรวมประเภทในตู้บทพูด');
      rules.push({...r,id:makeRubiiPackId(),name:rewrite(r.name),expression,replacement:rewrite(r.replacement)});
    }
    const previous=prompts.length;
    if(p.prompt.trim()){
      let prompt=rewrite(p.prompt);
      for(const [a,b] of renames)prompt=prompt.replaceAll(' · '+a.toUpperCase()+'\n',' · '+b.toUpperCase()+'\n');
      if(slot==='summary'&&!mem)prompt=prompt.replace(/ทุก\s*[1-8]\s*รอบ/g,'ทุก '+rounds+' รอบ');
      prompts.push(prompt);
    }
    
    blocks.push({slot,name:p.name,sample:rewrite(p.sample),prompt:prompts[previous]||""});
    if(p.sample.trim())samples.push(rewrite(p.sample));
  }
  if(pieces.some(p=>p.slot==='summary'))prompts.push('ให้สรุปเนื้อเรื่องทุก '+rounds+' รอบเท่านั้น');
  requireValue(imports.size+faces.size<=8,'ฟอนต์รวมเกิน 8 กฎ ลองใช้ฟอนต์เดียวกัน');
  let prefix='jupic',index=2;
  const images=options?.imageCodes?activeAssets(options.assets):[];
  if(images.length){
    while(used.has(prefix))prefix='jupic'+index++;
    if(prefix!=='jupic')changes.push('ภาพ · jupic → '+prefix);
    headers.push(guards(prefix,false));
    bodies.push('.'+prefix+'-box{display:flex;justify-content:center;margin:8px auto;}.'+prefix+'-photo{max-width:100%;height:auto;border-radius:14px;}');
    for(const r of images){
      const width=r.group==='จิบิ'?132:320;
      rules.push({id:makeRubiiPackId(),name:prefix+'-'+r.code,enabled:true,target:'character',scope:'display',
        expression:'/\\['+prefix+'_pic:'+r.code+'\\]/g',
        replacement:'<span class="'+prefix+'-box"><img class="'+prefix+'-photo" width="'+width+'" src="'+r.url+'" alt="'+r.code+'"></span>'});
    }
    samples.unshift('['+prefix+'_pic:'+images[0].code+']');
  }
  const pack:Pack={format:'rubii-style-pack',version:1,name:name.trim(),intro:pieces.map(x=>[x.pack.name,...(x.pack.intro.match(/JUJU100\/[a-f0-9-]{36}/gi)||[])].join(' ')).join(' · '),
    by:[...new Set(pieces.map(x=>x.pack.by))].join(' · '),css:[...imports,...faces,...headers,...bodies].join('\n'),
    tags,regex_rules:rules.sort((a,b)=>Number(/-cleanup$/.test(a.name))-Number(/-cleanup$/.test(b.name))),
    sample:samples.join('\n'),prompt:prompts.join('\n\n')};
  const report=options?master(blocks,rounds,options,prefix):undefined;
  if(report)pack.prompt=report.prompt;
  checkRubii(readPack(pack));
  return {pack,changes,report,blocks};
}
