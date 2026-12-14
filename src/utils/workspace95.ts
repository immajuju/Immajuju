import type {Outfit,Piece} from './vaultPack';
import {FONTS,generateFontCss} from '../data/fonts';

export type Look95={colors:Record<string,string>;locks:string[];font:string;still:boolean};
export const blank95=():Look95=>({colors:{},locks:[],font:'',still:false});
export const fonts95=FONTS.filter(f=>{
 const info=generateFontCss(f);
 return info.isRubiiSafe&&!/script/i.test(info.headCss+info.bodyFontFamily);
});
const valid=/^#[a-f0-9]{6}$/i;
export function clean95(x?:Look95):Look95{
 const colors:Record<string,string>={};
 for(const [k,v] of Object.entries(x?.colors||{}))if(valid.test(k)&&typeof v==='string'&&valid.test(v))colors[k]=v;
 return {colors,font:fonts95.find(f=>f.id===x?.font)?.id||'',still:x?.still===true,locks:Array.isArray(x?.locks)?x.locks.filter(id=>typeof id==='string'):[]};
}
// Only change declaration values. Keep URLs, quoted content, selectors and font sources intact.
const protected95=/@import\s+(?:url\(\s*(?:"[^"]*"|'[^']*'|[^)]*)\s*\)|"[^"]*"|'[^']*')[^;{}]*;|@font-face\s*\{[^}]*\}|url\(\s*(?:"[^"]*"|'[^']*'|[^)]*)\s*\)|"[^"]*"|'[^']*'|\/\*[\s\S]*?\*\//gi;
function map95(css:string,color:(key:string)=>string,still=false){
 const keep:string[]=[];
 const source=css.replace(protected95,m=>{keep.push(m);return '\u0001'+keep.length+'\u0002'});
 return source.replace(/\{([^{}]*)\}/g,(_,body:string)=>{
  if(still)body=body.replace(/(^|;)\s*(?:-webkit-)?animation(?:-[a-z-]+)?\s*:[^;]*/gi,'$1');
  return '{'+body.replace(/#[a-f\d]{6}(?=(?:[a-f\d]{2})?\b)/gi,m=>color(m.toLowerCase()))+'}';
 }).replace(/\u0001(\d+)\u0002/g,(_,n)=>keep[+n-1]);
}
export function palette95(items:Piece[]){
 const all=new Map<string,number>();
 for(const item of items)map95(item.pack.css,k=>{all.set(k,(all.get(k)||0)+1);return k});
 return [...all].sort((a,b)=>b[1]-a[1]);
}
export function style95(piece:Piece,key:string,look?:Look95):Piece{
 if(!look)return piece;
 const t=clean95(look);
 if(t.locks.includes(key)||(!t.font&&!t.still&&!Object.keys(t.colors).length))return piece;
 let css=map95(piece.pack.css,k=>t.colors[k]||k,t.still);
 if(t.font){
  const font=generateFontCss(t.font);
  const names=[...new Set(Array.from(css.replace(protected95,'').matchAll(/\.([a-z][\w]*-[\w-]+)(?=[\s,:>{.])/gi),m=>'.'+m[1]))];
  if(names.length)css=font.headCss+'\n'+css+'\n'+names.join(',')+'{font-family:'+font.bodyFontFamily+' !important;}';
 }
 return {...piece,pack:{...piece.pack,css}};
}
export function snapshot95(d:Outfit){
 const {history,...recipe}=d;
 return recipe;
}
export function next95(d:Outfit,previous?:Outfit):Outfit{
 const history=previous?[{at:Date.now(),recipe:snapshot95(previous)},...(previous.history||[])].slice(0,5):[];
 return {...snapshot95(d),name:d.name.trim(),history};
}
