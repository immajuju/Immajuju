import {generateFontCss,getFontById} from '../data/fonts';
import {buildRubiiStylePackV1,type RubiiStylePackV1} from './rubiiStylePack';
import {checkRubii} from './vaultPack';

export const speakers=['character','user'] as const;
export type Speaker=typeof speakers[number];
export const looks=['หมึก','เรืองแสง','ไฮไลต์','ขีดเส้น','ไล่เฉด'];
export const marks=['ทั้งสองแบบ','“ … ”','「 … 」'];
export type Voice={
  enabled:boolean;look:number;font:string;size:number;weight:number;italic:boolean;
  ink:string;tint:string;strength:number;start:string;end:string;mark:number;
};
export type Pair=Record<Speaker,Voice>;
const base={enabled:true,look:2,font:'anuphan',size:16,weight:600,italic:false,
  strength:33,start:'',end:'',mark:0};
export const initialPair:Pair={
  character:{...base,ink:'#ffc8de',tint:'#e16498'},
  user:{...base,ink:'#c7e9ff',tint:'#538bdf'}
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
  const {look,font,size,weight,italic,strength,start,end}=a;
  return {...b,look,font,size,weight,italic,strength,start,end};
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
    css.push('.'+cls+'{'+paint(v,i===0?fonts.headingFontFamily:fonts.bodyFontFamily)+'}');
    return {name:target==='user'?'jud-user':'jud-char',expression:quotePattern(v.mark),
      replacement:'<span class="jud-box '+cls+'">'+escape(v.start)+'$1'+escape(v.end)+'</span>',
      scope:'display',target,enabled:true};
  });
  const pack=buildRubiiStylePackV1({
    name:name.trim()||'บทพูด · Char & User',intro:'ไฮไลต์บทพูดอัตโนมัติ',by:'immajuju',tags:[],prompt:'',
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
    return '<div style="text-align:'+(k==='user'?'right':'left')+'"><span style="font-size:11px;letter-spacing:1px;opacity:.8">'+(k==='user'?'YOU　♡':'✦　CHAR')+'</span><div>'+inner.replaceAll('\n','<br>')+'</div></div>';
  });
  return '<!doctype html><html lang="th"><head><meta charset="utf-8"><style>'+pack.css+'</style><style>body{margin:0;padding:9px 13px;font:14px/1.65 system-ui;overflow-wrap:anywhere;background:'+colors[room]+';background-attachment:fixed;color:'+(room===1?'#4e3347':'#fff7fd')+'}body>div+div{margin-top:5px}body>div:nth-child(n+3){display:none}@media(min-height:350px){body{padding:20px;font-size:16px}body>div+div{margin-top:20px}body>div:nth-child(n+3){display:block}}</style></head><body>'+rows.join('')+'</body></html>';
}
