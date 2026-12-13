import type { CodeEntry } from '../data/seedData';
import { generateFontCss } from '../data/fonts';
import { applySmartOverrides,scanCodeForSmartCustomize,type SmartOverrides } from './smartCustomizer';
import { blankKit, imageLink,type DesignKit } from './designKit';

export type MineDraft={kit:DesignKit;edits:SmartOverrides};
export const emptyDraft:MineDraft={kit:blankKit,edits:{colors:{},images:{},texts:{}}};
export function resolveMine(code:CodeEntry,values:Record<string,string>):CodeEntry {
  const fill=(s='')=>s.replace(/\{\{([^{}]+)\}\}/g,(m,k)=>Object.hasOwn(values,k)?values[k]:m);
  return {...code,html:fill(code.html),css:fill(code.css),sample:fill(code.sample),prompt:fill(code.prompt),
    tags:code.tags?.map(t=>({...t,html:fill(t.html)})),rules:code.rules?.map(r=>({...r,replace:fill(r.replace)}))};
}
export function mineFields(code:CodeEntry){
  const html=[code.html,...(code.tags||[]).map(t=>t.html),...(code.rules||[]).map(r=>r.replace)].join('\n');
  const scan=scanCodeForSmartCustomize(code, {},true);
  scan.texts=scan.texts.filter(t=>!(/\$\d|\{\{|\}\}/.test(t.original)||t.original in (code.fillers||{})));
  const used=new Set(scan.texts.map(t=>t.original));
  for(const variable of code.vars||[]){
    if(variable.type!=='text'&&variable.type!=='textarea')continue;
    const text=variable.value.trim();
    if(text && !used.has(text) && html.split(/<[^>]+>/).some(t=>t.includes(text))){
      scan.texts.unshift({original:text,label:variable.label,kind:'text'});used.add(text);
    }
  }
  scan.texts=scan.texts.filter(t=>!Object.keys(code.fillers||{}).some(f=>t.original.includes(f)));
  return scan;
}
const styleBlock=/<style\b[^>]*>([\s\S]*?)<\/style>/gi;
export function compileMine(source:CodeEntry,{kit:k,edits}:MineDraft) {
  const safe:SmartOverrides={images:{},texts:{},colors:{}};
  for(const [a,b] of Object.entries(edits.colors))if(/^#[a-f0-9]{6}$/i.test(b))safe.colors[a]=b;
  for(const [a,b] of Object.entries(edits.images))if(imageLink(b))safe.images[a]=b;
  for(const [a,b] of Object.entries(edits.texts))if(b.trim())safe.texts[a]=b.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\$/g,'&#36;');
  // The legacy helper returns its input for an empty patch. Always isolate the draft.
  const code={...applySmartOverrides(source,safe)};
  for(const v of source.vars||[]){
    if((v.type==='text'||v.type==='textarea') && safe.texts[v.value] && code.prompt)
      code.prompt=code.prompt.split(v.value).join(safe.texts[v.value]);
  }
  const p='jm'+Array.from(code.slug).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,1).toString(36);
  const box='.'+p+'-box';
  let css=code.css||'';
  const mark=(s='')=>{
    s=s.replace(styleBlock,(_,body)=>{css+='\n'+body;return ''});
    s=s.replace(/<(b|strong|em)(?=\s|>)/gi,'<span data-ju-weight="bold"').replace(/<\/(b|strong|em)>/gi,'</span>');
    return s.replace(/<(div|span|article|section|details|main|header|aside|figure|p|img)\b([^>]*)>/i,(_,tag,attrs)=>{
      const cl=p+'-box';
      const marked=/\sclass\s*=\s*["']/i.test(attrs)?attrs.replace(/(\sclass\s*=\s*["'])/i,'$1'+cl+' '):' class="'+cl+'"'+attrs;
      return '<'+tag+marked+'>';
    });
  };
  code.html=mark(code.html);
  code.tags=code.tags?.map(t=>({...t,html:mark(t.html)}));
  code.rules=code.rules?.map(r=>({...r,replace:mark(r.replace)}));
  // Convert the original two-channel gallery to normal flow without touching its controls.
  if(/-slide\.is-active/.test(css)&&/-lace\s*\{/.test(css)){
    css=css.replace(/(-lace\s*\{)\s*position:\s*absolute;/g,'$1 margin-bottom:6px;')
      .replace(/(-slide\s*\{)\s*position:\s*absolute;/g,'$1 display:none;height:100%;')
      .replace(/(-slide\.is-active\s*\{)/g,'$1 display:block;')
      .replace(/(-cap\s*\{)\s*position:\s*absolute;/g,'$1 position:relative;display:inline-block;top:-36px;left:8px;')
      .replace(/display:\s*grid;\s*grid-template-columns:\s*1fr 1fr;/g,'display:flex;flex-wrap:wrap;')
      .replace(/(-item\s*\{)/g,'$1 flex:1 1 115px;min-width:0;')
      .replace(/-(note|item) b\s*\{/g,'-$1 [data-ju-weight]{')
      .replace(/0%,\s*100%\s*\{/g,'from{').replace(/50%\s*\{/g,'to{')
      .replace(/(animation:[^;]*infinite);/g,'$1 alternate;');
  }
  const cleanBorder=(s:string)=>s.replace(/(border(?:-\w+)?\s*:[^;{}"']*?)\b(?:dashed|dotted)\b/gi,'$1solid');
  css=cleanBorder(css);

  const fixInline=(s:string)=>cleanBorder(s).replace(/style=(["'])(.*?)\1/gi,(_,quote,style)=>{
    if(k.motion==='pulse')style=style.replace(/(box-shadow:[^;}]+?)\s*!important/gi,'$1');
    return 'style='+quote+style+quote;
  });
  code.html=fixInline(code.html);
  code.tags=code.tags?.map(t=>({...t,html:fixInline(t.html)}));
  code.rules=code.rules?.map(r=>({...r,replace:fixInline(r.replace)}));
  const imports:string[]=[],faces:string[]=[];
  const extract=(s:string)=>s.replace(/@import\s+(?:url\([^)]*\)|"[^"]*"|'[^']*')[^;]*;/gi,m=>{imports.push(m);return ''})
    .replace(/@font-face\s*\{[^}]*\}/gi,m=>{faces.push(m);return ''});
  css=extract(css);
  const root:string[]=['overflow-wrap:anywhere !important'];
  const rules=[box+' [data-ju-weight]{font-weight:700 !important;}'];
  if(k.hideImages)rules.push(box+' img,'+box+' [class$="-gallery"],'+box+' [class$="-nav"]{display:none !important;}');
  if(k.heading||k.body){
    const f=generateFontCss(k.heading||k.body,k.body||k.heading);
    extract(f.headCss);
    if(k.body)rules.push(box+box+','+box+box+' *{font-family:'+f.bodyFontFamily+';}');
    if(k.heading)rules.push(
      ['h1','h2','h3','h4','summary','[class*="title"]','[class*="head"]','[data-ju-weight]'].map(sel=>box+box+' '+sel).join(',')+'{font-family:'+f.headingFontFamily+';}');
  }
  if(k.radius!==null)root.push('border-radius:'+k.radius+'px !important');
  if(k.opacity!==100 && k.motion!=='flicker')root.push('opacity:'+k.opacity/100+' !important');
  const color=k.palette[0]||Object.values(safe.colors)[0]||'#b975ae';
  if(k.glow!==null && k.motion!=='pulse')root.push('box-shadow:'+(k.glow?'0 0 '+k.glow+'px '+color+'99':'none')+' !important');
  if(k.artwork && imageLink(k.artwork))root.push("background-image:url('"+k.artwork+"') !important","background-size:cover !important","background-position:center !important");
  if(k.motion!=='original'){
    if(k.motion==='none')rules.push(box+','+box+' *{animation:none !important;}');
    else {
      const frames={
        float:'from{transform:translateY(0px)}to{transform:translateY(-5px)}',
        jelly:'from{transform:scale(1)}to{transform:scale(1.02)}',
        flicker:'from{opacity:'+k.opacity/100+'}to{opacity:'+Math.round(k.opacity*.72)/100+'}',
        pulse:'from{box-shadow:0 0 3px '+color+'44}to{box-shadow:0 0 '+(k.glow||20)+'px '+color+'bb}'
      };
      if(k.motion==='pulse')css=css.replace(/(box-shadow:[^;}]+?)\s*!important/gi,'$1');
      root.push('animation:'+p+'-move '+k.seconds+'s ease-in-out infinite alternate !important');
      rules.push('@keyframes '+p+'-move{'+frames[k.motion]+'}');
    }
  }
  const guard='.'+p+'-init{display:none !important;}\n'+box+' br{display:none !important;}\n'+box+' p{margin:0 !important;padding:0 !important;display:inline !important;}\n.'+p+'-ghost{font-size:1px !important;color:transparent !important;}';
  const output=[...new Set(imports),...new Set(faces),guard,css,box+box+'{'+root.join(';')+';}',...rules].join('\n')
    .replace(/NopScript(?=\.ttf)/gi,'Nop%53cript').replace(/TFNopScript/gi,'TFNopFace');
  if(code.type==='status_single'){
    code.html='<style>'+output+'</style>'+code.html.replace(/<br\s*\/?\s*>/gi,'<span style="display:block"></span>');
    code.css='';
  }else code.css=output;
  return code;
}
export function mineProblem(code:CodeEntry){
  const out=[code.css,code.html,...(code.tags||[]).map(t=>t.html),...(code.rules||[]).map(r=>r.replace)].join('\n');
  const issue=out.match(/position\s*:\s*absolute|display\s*:\s*(?:inline-)?grid|border[^;{}]*:\s*[^;{}]*\b(?:dashed|dotted)\b|var\s*\(|calc\s*\(|clip-path|drop-shadow|data:image\/svg\+xml|<\/?(?:b|strong|em)\b|script|<summary\b[^>]*>(?:(?!<\/summary>)[\s\S])*?<div\b/i);
  if(issue)return issue[0].slice(0,32);
  for(const m of out.matchAll(/@(?:-webkit-)?keyframes\s+[^{}]+\{((?:[^{}]|\{[^{}]*\})*)\}/gi)){
    if(m[1].includes('%')||!/^\s*from\s*\{[^}]*\}\s*to\s*\{[^}]*\}\s*$/i.test(m[1]))return '@keyframes';
  }
  return '';
}
