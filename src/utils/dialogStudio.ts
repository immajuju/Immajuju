import {moodRule,feelings,type Emotions} from './dialogEmotion';
import {inkRules,trimStyle} from './dialogInk';
import {generateFontCss,getFontById} from '../data/fonts';
import {buildRubiiStylePackV1,type RubiiStylePackV1} from './rubiiStylePack';
import {checkRubii} from './vaultPack';

export const speakers=['character','user'] as const;
export type Speaker=typeof speakers[number];
export const frames={inline:'ในบรรทัด',soft:'Soft Bubble',bar:'Editorial Bar',double:'Double Frame',vn:'VN'};
export type Frame=keyof typeof frames;
export const looks=['หมึก','เรืองแสง','ไฮไลต์','ขีดเส้น','พื้นไล่เฉด'];
export const marks=['ทั้งสองแบบ','“ … ”','「 … 」'];
export type Voice={
  emotions?:Emotions;
  photoOn:boolean;photo:string;photoSize:number;photoRight:boolean;shape:number;
  before:string;after:string;subtitle:string;nameInk:string;nameEnd:string;fadeName:boolean;nameSize:number;
  variant:number;extra:string[];motion:number;speed:number;cue:string;
  frame:Frame;speaker:string;showName:boolean;opacity:number;
  enabled:boolean;look:number;font:string;size:number;weight:number;italic:boolean;
  ink:string;tint:string;strength:number;start:string;end:string;mark:number;
};
export type Pair=Record<Speaker,Voice>;
const base={photoOn:false,photo:'',photoSize:34,photoRight:false,shape:0,before:'',after:'',subtitle:'',nameInk:'',nameEnd:'#ffe8ad',fadeName:false,nameSize:13,
  variant:0,extra:[] as string[],motion:0,speed:4,cue:'▾',frame:'inline' as Frame,showName:true,opacity:32,enabled:true,look:2,font:'anuphan',size:16,weight:600,italic:false,
  strength:33,start:'',end:'',mark:0};
export const initialPair:Pair={
  character:{...base,speaker:'Char',ink:'#ffc8de',tint:'#e16498'},
  user:{...base,photoRight:true,speaker:'User',ink:'#c7e9ff',tint:'#538bdf'}
};
export const samples:Record<Speaker,string>={
  character:'เขาเงยหน้าขึ้น “ยังไม่นอนอีกเหรอ”',
  user:'ฉันวางแก้วลง 「ก็รอเธออยู่ไง」'
};
export function adaptMarks(text:string,mark:number){
  return mark===1?text.replaceAll('「','“').replaceAll('」','”'):
    mark===2?text.replaceAll('“','「').replaceAll('”','」'):text;
}
export function linkedStyle(a:Voice,b:Voice):Voice{
  const {frame,variant,opacity,look,font,size,weight,italic,strength,motion,speed}=a;
  const extra=motion&&!b.extra.length?[a.extra.find(c=>c!==b.ink)||a.ink]:b.extra;
  return {...b,extra,frame,variant,opacity,look,font,size,weight,italic,strength,motion,speed};
}
function escape(s:string){
  return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll('$','&#36;');
}
export function quotePattern(mark:number){
  const curly='“(?!\\s*”)[^“”<>\\r\\n]+”';
  const corner='「(?!\\s*」)[^「」<>\\r\\n]+」';
  return '/('+(mark===1?curly:mark===2?corner:curly+'|'+corner)+')(?![^<>]*>)/g';
}
function paint(v:Voice,family:string){
  const {ink,tint,look,strength}=v;
  const rgb=tint.slice(1).match(/../g)!.map(n=>parseInt(n,16)).join(',');
  const wash='rgba('+rgb+','+strength/100+')';
  const effects=[
    '',
    'text-shadow:0 0 '+Math.round(strength/7)+'px '+tint+' !important;',
    'background-color:'+wash+' !important;border-radius:4px !important;padding:0 2px !important;',
    'box-shadow:inset 0 -'+(1+Math.round(strength/20))+'px 0 '+wash+' !important;',
    'background:linear-gradient(100deg,'+wash+',transparent) !important;padding:0 2px !important;'
  ];
  return 'font-family:'+family+';font-size:'+(v.size+(getFontById(v.font)?.sizeBoost||0))+
    'px !important;font-weight:'+v.weight+' !important;font-style:'+(v.italic?'italic':'normal')+
    ' !important;color:'+ink+' !important;-webkit-text-fill-color:'+ink+' !important;'+effects[look];
}
// Use spans throughout so a replacement remains valid inside a paragraph.
// The outer row handles alignment. Only the inner text gets the selected ink.
function words(v:Voice){
  return escape(v.start)+(v.extra.length?'<span class="jud-ink">$1</span>':'$1')+escape(v.end);
}
export function portraitUrl(v:Voice){
  if(!v.photoOn)return '';
  try{
    const u=new URL(v.photo.trim());
    if(u.protocol==='https:'&&!u.username&&!u.password&&!/\.svgz?$/i.test(u.pathname)&&!(/script/i.test(u.href)))return u.href;
  }catch{}
  return '';
}
function identity(v:Voice,target:Speaker,cls:string){
  const src=portraitUrl(v);
  const name=v.showName?escape(v.before+(v.speaker.trim()||(target==='user'?'User':'Char'))+v.after):'';
  if(!name&&!src)return {html:'',css:''};
  const inline=v.frame==='inline';
  const photo=src?'<img class="jud-photo" src="'+escape(src)+'" alt="" referrerpolicy="no-referrer">':'';
  const sub=name&&v.subtitle.trim()?'<span class="jud-sub">'+escape(v.subtitle.trim())+'</span>':'';
  const caption=name?'<span class="jud-id"><span class="jud-title">'+name+'</span>'+sub+'</span>':'';
  const html='<span class="jud-speaker">'+(v.photoRight?caption+photo:photo+caption)+'</span>'+(inline?' · ':'');
  const selector='.'+cls+' .jud-speaker';
  const size=v.photoSize+'px';
  const tone=v.nameInk||v.ink;
  const rule=(part:string,body:string)=>selector+part+'{'+body.split(';').filter(Boolean).map(s=>s+' !important;').join('')+'}';
  const css=rule('','display:'+(inline?'inline-flex':'flex')+';align-items:center;vertical-align:middle;max-width:100%;gap:7px;min-width:0')+
    (photo?rule(' .jud-photo','width:'+size+';height:'+size+';flex-shrink:0;object-fit:cover;box-sizing:border-box;border-radius:'+(v.shape===0?'50%':'10px')+';border:'+(v.shape===2?'3px double ':'1px solid ')+v.tint):'')+
    (name?rule(' .jud-id','min-width:0;display:flex;flex-direction:column;overflow-wrap:anywhere;line-height:1.45')+
      rule(' .jud-title','font-size:'+v.nameSize+'px;color:'+tone+';-webkit-text-fill-color:'+tone):'')+
    (sub?rule(' .jud-sub','font-size:11px;font-weight:400;letter-spacing:0;color:'+v.ink+';-webkit-text-fill-color:'+v.ink):'')+
    (name&&v.fadeName?'@supports (-webkit-background-clip:text){'+rule(' .jud-title','background-image:linear-gradient(100deg,'+tone+','+v.nameEnd+');-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent')+'}':'');
  return {html,css};
}
function inlineRules(v:Voice,cls:string,target:Speaker,family:string){
  const {html:label,css:identityCss}=identity(v,target,cls);
  return {css:'.'+cls+'{'+paint(v,family)+'}'+(label?'.'+cls+' .jud-speaker{font-size:13px !important;font-weight:700 !important;color:'+v.ink+' !important;-webkit-text-fill-color:'+v.ink+' !important;}':'')+identityCss,
    html:'<span class="jud-box '+cls+'">'+label+words(v)+'</span>'};
}
function frameRules(v:Voice,cls:string,target:Speaker,family:string){
  const right=target==='user';
  const edge=right?'flex-end':'flex-start';
  const {tint,ink,frame}=v;
  const rgb=ink.slice(1).match(/../g)!.map(n=>parseInt(n,16));
  const lightInk=rgb[0]*.299+rgb[1]*.587+rgb[2]*.114>145;
  const paper=lightInk?'#241e30':'#fffafd';
  const shade=lightInk?'#170f23':'#fffaff';
  const wash=tint+Math.round(v.opacity*1.8).toString(16).padStart(2,'0');
  const root='.'+cls;
  const rule=(suffix:string,body:string)=>root+suffix+'{'+body.split(';').filter(Boolean).map(s=>s+' !important;').join('')+'}';
  const {html:label,css:identityCss}=identity(v,target,cls);
  const text='<span class="jud-line">'+words(v)+'</span>';
  const row=rule('.jud-box','display:flex;flex-direction:column;align-items:'+edge+';max-width:100%;min-width:0;margin:6px 0;box-sizing:border-box;text-align:left');
  const card='display:flex;flex-direction:column;min-width:0;max-width:'+(frame==='soft'?'94%':'100%')+';box-sizing:border-box;overflow-wrap:anywhere;line-height:1.6;';
  const badge='font-family:'+family.replace(' !important','')+';font-size:12px;font-weight:700;font-style:normal;line-height:1.5;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere;color:'+ink+';-webkit-text-fill-color:'+ink+';';
  const fill='background:linear-gradient(115deg,'+wash+',transparent),'+paper+';';
  let shell='',labelStyle='',inner=label+text;
  if(frame==='soft'){
    shell='padding:7px 14px;border:1px solid '+tint+'88;border-radius:'+(right?'20px 20px 5px 20px':'20px 20px 20px 5px')+';box-shadow:0 3px 9px '+tint+'22;'+fill;
    labelStyle='align-self:'+edge+';opacity:.86;margin-bottom:1px';
  }else if(frame==='bar'){
    shell='width:100%;padding:7px 12px;border-left:4px solid '+tint+';border-radius:0 7px 7px 0;'+fill;
    labelStyle='letter-spacing:1px;margin-bottom:3px;align-self:flex-start;border-bottom:1px solid '+tint+'99';
  }else if(frame==='double'){
    shell='width:100%;padding:4px;border:1px solid '+tint+';border-radius:14px;'+fill;
    labelStyle='align-self:center;letter-spacing:1px;margin-bottom:3px';
    inner='<span class="jud-inner">'+label+text+'</span>';
  }else{
    shell='width:100%;border:1px solid '+tint+'99;border-radius:9px;box-shadow:0 4px 12px #150f221c;'+fill;
    labelStyle='align-self:'+edge+';padding:3px 15px;background:linear-gradient(110deg,'+tint+'66,'+tint+'22),'+shade+';border-bottom:1px solid '+tint+';border-radius:'+(right?'0 8px 0 12px':'8px 0 12px 0')+';letter-spacing:1px';
    inner=label+'<span class="jud-scene">'+text+(v.cue?'<span class="jud-cue">'+escape(v.cue)+'</span>':'')+'</span>';
  }
  const css=[
    row,rule(' .jud-card',card+shell+trimStyle(v.variant,tint,right)),
    label?rule(' .jud-speaker',badge+labelStyle):'',identityCss,
    root+' .jud-line{display:block !important;min-width:0 !important;max-width:100% !important;overflow-wrap:anywhere !important;white-space:normal !important;'+paint(v,family)+'}',
    frame==='double'?rule(' .jud-inner',card+'border:1px solid '+tint+'99;border-radius:10px;padding:5px 10px;text-align:center'):'',
    frame==='vn'?rule(' .jud-scene','display:flex;align-items:flex-end;justify-content:space-between;padding:8px 14px')+rule(' .jud-cue','font-size:14px;margin-left:8px;color:'+ink+';-webkit-text-fill-color:'+ink):''
  ].filter(Boolean).join('\n');
  return {css,html:'<span class="jud-box '+cls+'"><span class="jud-card">'+inner+'</span></span>'};
}

export const modes=['talk','mind','hush','phone'] as const;
export type Mode=typeof modes[number];
export type Scene=Record<Mode,Pair>;
export const channel={
 talk:{title:'บทพูด',sign:'“”',character:'เขาเงยหน้าขึ้น “ยังไม่นอนอีกเหรอ”',user:'ฉันวางแก้วลง “ก็รอเธออยู่ไง”'},
 mind:{title:'ในใจ',sign:'『』',character:'『อยากให้อยู่ต่ออีกหน่อยจัง』',user:'『ทำไมใจเต้นแรงแบบนี้นะ』'},
 hush:{title:'กระซิบ',sign:'「」',character:'「ขยับมาใกล้ ๆ สิ」',user:'「เบา ๆ เดี๋ยวคนอื่นได้ยิน」'},
 phone:{title:'มือถือ',sign:'【】',character:'【ถึงบ้านแล้วทักมานะ】',user:'【ถึงแล้วนะ ฝันดี ♡】'}
};
export function newScene():Scene{
 function duo(style:Partial<Voice>):Pair{
  const create=(k:Speaker)=>({...initialPair[k],enabled:false,look:0,showName:false,...style});
  return {character:create('character'),user:create('user')};
 }
 const talk=duo({frame:'soft',enabled:true,showName:true});
 return {talk,mind:duo({italic:true,ink:'#e5cbff',tint:'#a17dde',start:'☁ ',look:1}),
   hush:duo({frame:'bar',size:14,ink:'#ffe2cc',tint:'#cb9589',start:'₊˚ '}),
   phone:duo({frame:'soft',ink:'#c2fff3',tint:'#479e94',start:'💌 ',showName:true})};
}
export function feelingLine(scene:Scene,mode:Mode,k:Speaker,index:number){
 const sign=mode==='talk'&&!scene.hush[k].enabled&&scene.talk[k].mark===2?'「」':channel[mode].sign;
 return sign[0]+feelings[index].sample+sign[1];
}
export function exampleLine(scene:Scene,mode:Mode,k:Speaker){
 const settings=scene[mode][k].emotions;
 if(settings?.enabled){
   const enabled=settings.items.flatMap((f,i)=>f.on?[i]:[]);
   if(enabled.length)return feelingLine(scene,mode,k,enabled[(modes.indexOf(mode)+(k==='user'?4:0))%enabled.length]);
 }
 if(mode!=='talk')return channel[mode][k];
 return scene.hush[k].enabled?channel.talk[k]:adaptMarks(samples[k],scene.talk[k].mark);
}
export function sceneLines(scene:Scene,mode?:Mode){
 const line=(k:Speaker)=>mode?exampleLine(scene,mode,k):modes.filter(m=>scene[m][k].enabled).map(m=>exampleLine(scene,m,k)).join(' ');
 return {character:line('character'),user:line('user')};
}
function specialPattern(m:Mode){
 const [a,b]=channel[m].sign;
 return '/('+a+'(?!\\s*'+b+')[^『』「」【】“”<>\\r\\n]+'+b+')(?![^<>]*>)/g';
}
export function makeDialog(pair:Pair,name:string){
 return makeScene({...newScene(),talk:pair},name);
}
export type Actor={v:Voice;aliases:string;line:string};
export function actor(speaker:string,i:number,line='สวัสดี!'):Actor{
 const [ink,tint]=[['#ffcee5','#cb568a'],['#aff3e6','#328d89'],['#ffdb99','#bc7544'],['#ddd3ff','#7862ae']][i%4];
 return {v:{...initialPair.character,speaker,ink,tint,look:0,frame:(['soft','bar','double','soft'] as const)[i%4]},aliases:'',line};
}
export function newCast(){
 return {on:false,people:[] as Actor[],guest:actor('NPC',3,'ขอแจมด้วยได้ไหม?')};
}
export type Cast=ReturnType<typeof newCast>;
const names=(a:Actor)=>[a.v.speaker.trim(),...a.aliases.split(/[,，]/).map(n=>n.trim()).filter(Boolean)];
export function npcLine(a:Actor,named=false){return '<npc_dialog>'+(named?a.v.speaker.trim()+': ':'')+a.line+'</npc_dialog>'}
const validName=/^[^\s:：“”「」『』【】<>&"',，][^\r\n:：“”「」『』【】<>&"',，]{0,47}$/;
function castError(people:Actor[]){
 const used=new Set<string>();
 for(const a of people){
  for(const n of names(a)){
   if(!validName.test(n)&&!(a===people.at(-1)&&!n&&!a.v.showName))return 'ตรวจชื่อและชื่อสำรอง ใช้ 1–48 ตัวอักษร งดเครื่องหมายคำพูด โคลอน และ < > &';
   if(used.has(n))return 'ชื่อซ้ำ「'+n+'」กรุณาแก้ก่อนส่งออก';
   used.add(n);
  }
  if(!a.line.trim()||/[\r\n“”「」『』【】<>]/.test(a.line))return 'ตรวจบททดลองของ '+a.v.speaker+' ใส่ข้อความโดยไม่ซ้อนเครื่องหมาย';
 }
 return '';
}
function npcPattern(a:Actor,guest:boolean){
 const literal=names(a).filter(n=>validName.test(n)).map(n=>n.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')).join('|');
 const person=guest?'':'(?:'+(literal||'(?!)')+')[ \\t]*[:：][ \\t]*';
 return String.raw`/<npc_dialog>[ \t]*`+person+String.raw`(?![ \t]*<)([^<>“”「」『』【】\r\n]+)<\/npc_dialog>/g`;
}
function dialogPrompt(scene:Scene,cast?:Cast){
 const on=(m:Mode)=>scene[m].character.enabled;
 const main=scene.talk.character;
 const lines=['[บทบรรยายและบทพูด] ใช้ภายในเนื้อเรื่องเท่านั้น แยกจากการ์ดและช่องข้อมูลทุกชนิด',
 'รักษาบุคลิกและเหตุการณ์เดิม ห้ามแต่งคำพูด ความคิด การตัดสินใจ หรือการกระทำแทน {{user}} กฎฝั่งผู้เล่นใช้แสดงข้อความของผู้เล่นเองเท่านั้น'];
 const examples:string[]=[];
 if(on('talk')){
   const corner=!on('hush')&&main.mark===2;
   const q=corner?'「…」':'“…”';
   lines.push('เมื่อ {{char}} พูด ให้ครอบด้วย '+q+' เสมอ ไม่เติมชื่อหน้าประโยค'+(!on('hush')&&main.mark===0?' รองรับ 「…」 เป็นบทพูดอีกแบบ แต่ให้ใช้ “…” เป็นหลัก':''));
   examples.push(corner?'เขาเงยหน้า 「รออยู่เหรอ」':'เขาเงยหน้า “รออยู่เหรอ”');
 }
 if(on('mind')){lines.push('เมื่อเปิดเผยมุมคิดของ {{char}} ใช้ 『…』 เฉพาะสิ่งที่คิดในใจ คนอื่นไม่ได้ยิน');examples.push('『เกือบหลุดปากแล้วสิ』')}
 if(on('hush')){lines.push('สงวน 「…」 ให้คำกระซิบที่ออกเสียงจริงเท่านั้น');examples.push('「เบาหน่อยนะ」')}
 if(on('phone')){lines.push('ใช้ 【…】 เฉพาะข้อความที่ตัวละครส่งผ่านมือถือจริง หากมีการ์ดแชตแสดงข้อความนั้นแล้วให้ใช้การ์ดเพียงครั้งเดียว');examples.push('【ถึงแล้วบอกด้วย】')}
 function mood(v:Voice,label:string){
   const cfg=v.emotions;
   if(!cfg?.enabled)return;
   const keys=feelings.flatMap((f,i)=>cfg.items[i]?.on?[f.name+' '+f.marks[0]]:[]);
   if(keys.length)lines.push(label+' เลือกเครื่องหมายตามอารมณ์จริงก่อนปิดคำพูด ไม่บังคับทุกประโยค ('+keys.join(' / ')+')');
 }
 for(const m of modes)if(on(m))mood(scene[m].character,channel[m].title);
 if(cast?.on){
  lines.push('[NPC] เฉพาะตัวประกอบที่กำลังพูดในฉาก ใช้ <npc_dialog>บทพูด</npc_dialog> หนึ่งประโยคต่อแท็ก บรรทัดเดียว ไม่ครอบคำพูด ไม่ซ้อนแท็ก ห้ามใช้กับ {{char}} หรือ {{user}} หากไม่มีตัวประกอบพูดให้งด');
  for(const a of cast.people){
    lines.push('ลุคเฉพาะ '+a.v.speaker.trim()+(names(a).length>1?' (ชื่อสำรอง '+names(a).slice(1).join(', ')+')':'')+' ใช้ชื่อในแท็กเท่านั้น เช่น '+npcLine(a,true));
    mood(a.v,a.v.speaker.trim());
  }
  examples.push(npcLine(cast.guest));
  mood(cast.guest.v,'NPC');
 }
 if(examples.length||cast?.on){
  lines.push('ใช้เฉพาะประเภทที่เกิดในฉาก ห้ามบังคับให้ครบทุกแบบ ห้ามใช้เครื่องหมายคำพูดตรง ห้ามซ้อนคู่หรือขึ้นบรรทัดใหม่กลางคู่ ไม่พิมพ์ HTML หรือ CSS เอง');
  if(examples.length)lines.push('ตัวอย่างแยกกรณี เปลี่ยนเนื้อหาตามฉากทุกครั้ง\n'+examples.join('\n'));
  lines.push('ก่อนส่ง ตรวจผู้พูด เครื่องหมายเปิดปิด และแยกคำบรรยายออกจากคำพูดให้ครบ ไม่พิมพ์รายการตรวจนี้');
 }
 return lines.join('\n');
}
export function makeScene(scene:Scene,name:string,cast?:Cast){
 const people=cast?.on?cast.people:[];
 const actors=cast?.on?[...people,cast.guest]:[];
 const prompt=dialogPrompt(scene,cast);
 const active=modes.flatMap(m=>speakers.filter(k=>scene[m][k].enabled).map(target=>({m,target,v:scene[m][target]})));
 if(!active.length&&!actors.length)throw Error('เลือกผู้พูดอย่างน้อยหนึ่งฝั่ง');
 const ids=[...active,...actors].map(a=>a.v.font);
 const fonts=generateFontCss(ids[0],ids[1],ids.slice(2));
  const css=[fonts.headCss,'.jud-init{display:none !important;}',
    '.jud-box br{display:none !important;}',
    '.jud-box p{margin:0 !important;padding:0 !important;display:inline !important;}',
    '.jud-ghost{font-size:1px !important;color:transparent !important;}',
    '.jud-box{display:inline !important;overflow-wrap:anywhere !important;}'];
  const regexRules=active.map(({m,target,v},i)=>{
    const suffix=m==='talk'?'':'-'+m;
    const cls=(target==='user'?'jud-u':'jud-c')+suffix;
    const family=i===0?fonts.headingFontFamily:i===1?fonts.bodyFontFamily:generateFontCss(v.font).headingFontFamily;
    const expression=m==='talk'?quotePattern(scene.hush[target].enabled?1:v.mark):specialPattern(m);
    const decorated=v.frame==='inline'
      ? inlineRules(v,cls,target,family)
      : frameRules(v,cls,target,family);
    const mood=moodRule(expression,decorated.html,cls,v.emotions);
    css.push(decorated.css,inkRules(v,cls),mood.css);
    return {name:(target==='user'?'jud-user':'jud-char')+suffix,expression:mood.expression,
      replacement:mood.html,
      scope:'display',target,enabled:true};
  });
  // More specific tag contents are matched before the general NPC style.
  const npcRules=actors.map((a,i)=>{
    const guest=i===people.length,cls='jud-npc'+(guest?'guest':i);
    const v=a.v;
    const family=generateFontCss(v.font).headingFontFamily;
    const box=(v.frame==='inline'?inlineRules:frameRules)(v,cls,'character',family);
    const mood=moodRule(npcPattern(a,guest),box.html,cls,v.emotions);
    const expression=mood.expression;
    css.push(box.css,inkRules(v,cls),mood.css);
    return {name:cls,expression,replacement:mood.html,scope:'display',target:'character' as const,enabled:true};
  });
  regexRules.unshift(...npcRules);
  const pack=buildRubiiStylePackV1({
    name:name.trim()||'บทพูดอัตโนมัติ',intro:(actors.length?'NPC · ':'')+active.map(({m,v})=>m==='talk'?frames[v.frame]:channel[m].title).join(' · ')+' · บทพูดอัตโนมัติ',by:'immajuju',tags:[],prompt,
    sample:speakers.filter(k=>active.some(a=>a.target===k)).map(k=>(k==='user'?'{{user}}':'{{char}}')+' · '+sceneLines(scene)[k]).join('\n')+actors.map((a,i)=>'\n'+npcLine(a,i<people.length)).join(''),
    css:css.filter(Boolean).join('\n').replace(/NopScript(?=\.ttf)/gi,'Nop%53cript').replace(/TFNopScript/gi,'TFNopFace'),regexRules});
  let error=fonts.isRubiiSafe?'':'เกิน 8 กฎฟอนต์ ลองเลือกฟอนต์เดียวกันทั้งคู่';
  try{checkRubii(pack)}catch(e){error=(e as Error).message}
  const bad=active.find(({v})=>v.photoOn&&!portraitUrl(v));
  if(bad)error='ตรวจลิงก์ภาพ HTTPS ฝั่ง '+(bad.target==='user'?'User':'Char')+' · '+channel[bad.m].title+' หรือปิดรูปก่อนส่งออก';
  const broken=actors.find(a=>a.v.photoOn&&!portraitUrl(a.v));
  if(broken)error='ตรวจลิงก์รูป HTTPS ของ '+broken.v.speaker;
  return {pack,error:castError(actors)||error,quota:fonts.ruleCount};
}
export function chatDoc(pack:RubiiStylePackV1,lines:Record<Speaker,string>,room:number){
  const colors=['#251f31','#fff7f9','radial-gradient(ellipse at top left,#824c78,transparent 70%),linear-gradient(130deg,#312941,#2f5870)'];
  const rows=(pack.regex_rules.some(r=>/-(mind|hush|phone)$|^jud-npc/.test(r.name))?[...speakers]:[...speakers,...speakers]).map((k,i)=>{
    if(i>=2&&pack.regex_rules.length===1)return '';
    const rules=pack.regex_rules.filter(r=>r.target===k);
    const rule=rules[0];
    const mark=rule?.expression.includes('“')?1:2;
    const text=i<2?lines[k]:adaptMarks(k==='character'?'เขาเงียบไปครู่หนึ่ง ก่อนจะยิ้มออกมา “งั้นคืนนี้อยู่คุยกันก่อนนะ”':'“อื้ม” ฉันพยักหน้า 「อีกห้านาทีนะ」',mark);

    // Only allow the exact NPC delimiters through preview escaping.
    const inner=text.split(/(<npc_dialog>[^<>\r\n]*<\/npc_dialog>|<[^>]*>)/g).map(part=>{
      const tagged=part.startsWith('<npc_dialog>')&&part.endsWith('</npc_dialog>');
      if(!rule||part.startsWith('<')&&!tagged)return escape(part);
      if(tagged){
        for(const r of rules.filter(r=>r.name.startsWith('jud-npc'))){
          const rx=new RegExp(r.expression.slice(1,-2),'g');
          const safe='<npc_dialog>'+escape(part.slice(12,-13))+'</npc_dialog>';
          if(safe.match(rx))return safe.replace(rx,r.replacement);
        }
        return escape(part);
      }
      return rules.filter(r=>!r.name.startsWith('jud-npc')).reduce((html,r)=>html.split(/(<[^>]*>)/g).map((chunk,j)=>j%2?chunk:chunk.replace(new RegExp(r.expression.slice(1,-2),'g'),r.replacement)).join(''),escape(part));
    }).join('');
    if(!rules.length||!text)return '';
    return '<div data-turn="'+k+'" style="text-align:'+(k==='user'?'right':'left')+'">'+inner.replaceAll('\n','<br>')+'</div>';
  });
  return '<!doctype html><html lang="th"><head><meta charset="utf-8"><style>'+pack.css+'</style><style>body{margin:0;padding:9px 13px;font:14px/1.65 system-ui;overflow-wrap:anywhere;background:'+colors[room]+';background-attachment:fixed;color:'+(room===1?'#4e3347':'#fff7fd')+'}body>div+div{margin-top:5px}body>div:nth-child(n+3){display:none}@media(max-height:245px){body{padding:3px 13px;line-height:1.35}body>div+div{margin-top:0}}@media(min-height:350px){body{padding:20px;font-size:16px}body>div+div{margin-top:20px}body>div:nth-child(n+3){display:block}}</style></head><body>'+rows.join('')+'</body></html>';
}

export const roles102=['character','user','npc'] as const
export type Role102=typeof roles102[number]
export function enabled102(scene:Scene,cast:Cast){
 return roles102.filter(k=>k==='npc'?cast.on:modes.some(m=>scene[m][k].enabled))
}
export function subset102(scene:Scene,cast:Cast,roles:Role102[]){
 const filtered={...scene}
 for(const m of modes){
  const next=filtered[m]={...scene[m]}
  for(const k of speakers)if(!roles.includes(k))next[k]={...next[k],enabled:false}
 }
 return {scene:filtered,cast:{...cast,on:cast.on&&roles.includes('npc')}}
}
