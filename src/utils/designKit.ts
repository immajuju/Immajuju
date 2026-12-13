import { getFontById } from '../data/fonts';

export type Motion = 'none'|'float'|'jelly'|'pulse'|'flicker';
export interface DesignKit {
  palette:string[];
  heading:string;
  body:string;
  motion:Motion|'original';
  seconds:number;
  radius:number|null;
  glow:number|null;
  opacity:number;
  artwork:string;
  hideImages?:boolean;
}
export const blankKit:DesignKit={palette:[],heading:'',body:'',motion:'original',seconds:2,radius:null,glow:null,opacity:100,artwork:''};
export interface DesignRecipe {
  id:string; name:string; source:string; kit:DesignKit;
  edits?:{colors:Record<string,string>;images:Record<string,string>;texts:Record<string,string>};
}
const key='immajuju.designKit.v1';
export const imageLink=(s:string)=>/^https?:\/\/[^\s<>"'(){}\\]+$/i.test(s) && !/script/i.test(s);
const hex=(rgb:number[])=>'#'+rgb.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('');
const rgb=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a:string,b:string,t:number)=>hex(rgb(a).map((n,i)=>n*(1-t)+rgb(b)[i]*t));
export const brightness=(h:string)=>rgb(h).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
export function paletteFromPixels(data:Uint8ClampedArray) {
  const bins=new Map<number,number[]>();
  for(let i=0;i<data.length;i+=4){
    if(data[i+3]<128)continue;
    const r=data[i],g=data[i+1],b=data[i+2],id=(r>>5)*64+(g>>5)*8+(b>>5);
    const bucket=bins.get(id)||[0,0,0,0];
    bucket[0]+=r;bucket[1]+=g;bucket[2]+=b;bucket[3]++;
    bins.set(id,bucket);
  }
  const chosen:string[]=[];
  const candidates=Array.from(bins.values()).map(([r,g,b,n])=>({h:hex([r/n,g/n,b/n]),n}));
  while(candidates.length && chosen.length<5){
    const score=({h,n}:typeof candidates[number])=>{
      const c=rgb(h);
      const distance=Math.min(280,...chosen.map(k=>Math.hypot(...rgb(k).map((x,i)=>x-c[i]))));
      return Math.sqrt(n)*distance*(1+(Math.max(...c)-Math.min(...c))/150);
    };
    candidates.sort((a,b)=>score(b)-score(a));
    chosen.push(candidates.shift()!.h);
  }
  if(!chosen.length)throw Error('ภาพโปร่งใสทั้งภาพ');
  return chosen;
}
export async function readPalette(file:File){
  if(!/^image\/(png|jpe?g|webp|gif|avif)$/i.test(file.type)||file.size>16*1024*1024)throw Error('ใช้ JPG, PNG, GIF, WebP หรือ AVIF ไม่เกิน 16 MB');
  const url=URL.createObjectURL(file);
  try {
    const img=new Image(); img.src=url; await img.decode();
    const canvas=document.createElement('canvas'); canvas.width=canvas.height=96;
    const ctx=canvas.getContext('2d')!;
    ctx.drawImage(img,0,0,96,96);
    return paletteFromPixels(ctx.getImageData(0,0,96,96).data);
  } finally {URL.revokeObjectURL(url)}
}
export function dnaLooks(swatches:string[]){
  const a=swatches[0], b=swatches[1]||mix(a,'#9b6ed5',.55);
  const warm=rgb(a)[0]>rgb(a)[2];
  return [
    {name:'ตามสีภาพ',palette:[a,b,swatches[2]||mix(a,b,.5)],heading:warm?'mali':'chakra-petch',body:'anuphan'},
    {name:'ละมุน',palette:[mix(a,'#ffeaf5',.48),mix(b,'#edf1ff',.48),mix(a,'#633150',.36)],heading:'kodchasan',body:'mali'},
    {name:'ยามค่ำ',palette:[mix(a,'#26163b',.52),mix(b,'#26243b',.48),mix(a,'#fff1cf',.6)],heading:'trirong',body:'noto-serif-thai'}
  ];
}
// Preserve dark/light roles when transferring colors between unrelated layouts.
export function mapPalette(keys:string[],colors:string[]){
  let index=0;
  return Object.fromEntries(keys.map(k=>{
    const light=brightness(k);
    let hue=colors[index%colors.length]||k;
    if(light<48) hue=mix(hue,'#110e1c',.82);
    else if(light>232) hue=mix(hue,'#fffaff',.9);
    else {
      index++;
      const target=Math.max(0,Math.abs(light-brightness(hue))-36);
      if(target) hue=light>brightness(hue)?mix(hue,'#ffffff',target/(255-brightness(hue))):mix(hue,'#000000',target/brightness(hue));
    }
    return [k,hue];
  }));
}
export function readDesigns():DesignRecipe[]{
  try{
    const rows=JSON.parse(localStorage.getItem(key)||'[]');
    return Array.isArray(rows)?rows.filter(({kit:k,name,source,id,edits})=>
      [name,source,id].every(v=>typeof v==='string') && k && Array.isArray(k.palette) && k.palette.every((v:string)=>/^#[a-f0-9]{6}$/i.test(v))
      && ['original','none','float','pulse','flicker','jelly'].includes(k.motion)
      && [k.heading,k.body].every(v=>v===''||getFontById(v))
      && [k.radius,k.glow,k.seconds,k.opacity].every(v=>v===null||(Number.isFinite(v)&&v>=0&&v<=100))
      && (k.artwork===''||imageLink(k.artwork))
      && (!edits||[edits.colors,edits.images,edits.texts].every(m=>m&&Object.values(m).every(v=>typeof v==='string')))
    ):[];
  }catch{return []}
}
export function writeDesign(entry:Omit<DesignRecipe,'id'>){
  const rows=[{...entry,id:crypto.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)},...readDesigns()];
  localStorage.setItem(key,JSON.stringify(rows));return rows;
}
export function deleteDesign(id:string){
  const rows=readDesigns().filter(r=>r.id!==id);
  localStorage.setItem(key,JSON.stringify(rows));return rows;
}
