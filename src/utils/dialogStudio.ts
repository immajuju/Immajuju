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
  variant:number;extra:string[];motion:number;speed:number;cue:string;
  frame:Frame;speaker:string;showName:boolean;opacity:number;
  enabled:boolean;look:number;font:string;size:number;weight:number;italic:boolean;
  ink:string;tint:string;strength:number;start:string;end:string;mark:number;
};
export type Pair=Record<Speaker,Voice>;
const base={variant:0,extra:[] as string[],motion:0,speed:4,cue:'▾',frame:'inline' as Frame,showName:true,opacity:32,enabled:true,look:2,font:'anuphan',size:16,weight:600,italic:false,
  strength:33,start:'',end:'',mark:0};
export const initialPair:Pair={
  character:{...base,speaker:'Char',ink:'#ffc8de',tint:'#e16498'},
  user:{...base,speaker:'User',ink:'#c7e9ff',tint:'#538bdf'}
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
function inlineRules(v:Voice,cls:string,target:Speaker,family:string){
  const name=v.showName?escape(v.speaker.trim()||(target==='user'?'User':'Char')):'';
  const label=name?'<span class="jud-speaker">'+name+' · </span>':'';
  return {css:'.'+cls+'{'+paint(v,family)+'}'+(name?'.'+cls+' .jud-speaker{font-size:13px !important;font-weight:700 !important;color:'+v.ink+' !important;-webkit-text-fill-color:'+v.ink+' !important;}':''),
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
  const name=v.showName?escape(v.speaker.trim()||(right?'User':'Char')):'';
  const label=name?'<span class="jud-speaker">'+name+'</span>':'';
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
    name?rule(' .jud-speaker',badge+labelStyle):'',
    root+' .jud-line{display:block !important;min-width:0 !important;max-width:100% !important;overflow-wrap:anywhere !important;white-space:normal !important;'+paint(v,family)+'}',
    frame==='double'?rule(' .jud-inner',card+'border:1px solid '+tint+'99;border-radius:10px;padding:5px 10px;text-align:center'):'',
    frame==='vn'?rule(' .jud-scene','display:flex;align-items:flex-end;justify-content:space-between;padding:8px 14px')+rule(' .jud-cue','font-size:14px;margin-left:8px;color:'+ink+';-webkit-text-fill-color:'+ink):''
  ].filter(Boolean).join('\n');
  return {css,html:'<span class="jud-box '+cls+'"><span class="jud-card">'+inner+'</span></span>'};
}

export function makeDialog(pair:Pair,name:string){
  const active=speakers.filter(k=>pair[k].enabled);
  if(!active.length)throw Error('เลือกผู้พูดอย่างน้อยหนึ่งฝั่ง');
  const fonts=generateFontCss(pair[active[0]].font,active[1]?pair[active[1]].font:undefined);
  const css=[fonts.headCss,'.jud-init{display:none !important;}',
    '.jud-box br{display:none !important;}',
    '.jud-box p{margin:0 !important;padding:0 !important;display:inline !important;}',
    '.jud-ghost{font-size:1px !important;color:transparent !important;}',
    '.jud-box{display:inline !important;overflow-wrap:anywhere !important;}'];
  const regexRules=active.map((target,i)=>{
    const v=pair[target],cls=target==='user'?'jud-u':'jud-c';
    const family=i===0?fonts.headingFontFamily:fonts.bodyFontFamily;
    const decorated=v.frame==='inline'
      ? inlineRules(v,cls,target,family)
      : frameRules(v,cls,target,family);
    css.push(decorated.css,inkRules(v,cls));
    return {name:target==='user'?'jud-user':'jud-char',expression:quotePattern(v.mark),
      replacement:decorated.html,
      scope:'display',target,enabled:true};
  });
  const pack=buildRubiiStylePackV1({
    name:name.trim()||'บทพูด · Char & User',intro:active.map(k=>frames[pair[k].frame]).join(' · ')+' · บทพูดอัตโนมัติ',by:'immajuju',tags:[],prompt:'',
    sample:active.map(k=>(k==='user'?'{{user}}':'{{char}}')+' · '+adaptMarks(samples[k],pair[k].mark)).join('\n'),
    css:css.filter(Boolean).join('\n').replace(/NopScript(?=\.ttf)/gi,'Nop%53cript').replace(/TFNopScript/gi,'TFNopFace'),regexRules});
  let error=fonts.isRubiiSafe?'':'เกิน 8 กฎฟอนต์ ลองเลือกฟอนต์เดียวกันทั้งคู่';
  try{checkRubii(pack)}catch(e){error=(e as Error).message}
  return {pack,error,quota:fonts.ruleCount};
}
export function chatDoc(pack:RubiiStylePackV1,lines:Record<Speaker,string>,room:number){
  const colors=['#251f31','#fff7f9','radial-gradient(ellipse at top left,#824c78,transparent 70%),linear-gradient(130deg,#312941,#2f5870)'];
  const rows=[...speakers,...speakers].map((k,i)=>{
    const rule=pack.regex_rules.find(r=>r.target===k);
    const mark=rule?.expression.includes('“')?1:2;
    const text=i<2?lines[k]:adaptMarks(k==='character'?'เขาเงียบไปครู่หนึ่ง ก่อนจะยิ้มออกมา “งั้นคืนนี้อยู่คุยกันก่อนนะ”':'“อื้ม” ฉันพยักหน้า 「อีกห้านาทีนะ」',mark);
    const re=rule&&new RegExp(rule.expression.slice(1,-2),'g');
    // Keep the same text boundaries as Display while escaping typed markup.
    const inner=text.split(/(<[^>]*>)/g).map((part,n)=>{
      if(!rule||!re||n%2)return escape(part);
      return escape(part).replace(re,rule.replacement);
    }).join('');
    return '<div data-turn="'+k+'" style="text-align:'+(k==='user'?'right':'left')+'">'+inner.replaceAll('\n','<br>')+'</div>';
  });
  return '<!doctype html><html lang="th"><head><meta charset="utf-8"><style>'+pack.css+'</style><style>body{margin:0;padding:9px 13px;font:14px/1.65 system-ui;overflow-wrap:anywhere;background:'+colors[room]+';background-attachment:fixed;color:'+(room===1?'#4e3347':'#fff7fd')+'}body>div+div{margin-top:5px}body>div:nth-child(n+3){display:none}@media(max-height:245px){body{padding:3px 13px;line-height:1.35}body>div+div{margin-top:0}}@media(min-height:350px){body{padding:20px;font-size:16px}body>div+div{margin-top:20px}body>div:nth-child(n+3){display:block}}</style></head><body>'+rows.join('')+'</body></html>';
}
