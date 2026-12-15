import {blank116,validate116} from './rules116'
import {check110,entry110} from './search110'
import {validate111} from './device111'
import {validate109} from './gauge109'
import {checkBook,blank108} from './album108'
import {validate107} from './look107'
import {forms,borders101,moves101,positions} from '../data/status101';
import { INITIAL_VERIFIED_STICKERS as catalog, type StickerPartConfig } from '../data/stickerPartsCatalog';
import { VERIFIED_BOX_SHELLS } from '../data/stickerBoxShells';
import { getFontById } from '../data/fonts';
import { getBgPatternById } from '../data/bgPatternThemes';
import { FONT_PAIR_PRESETS } from './fontPairings';

const choices: Record<string, readonly string[]> = {
  shellId: VERIFIED_BOX_SHELLS.map(s => s.id),
  surfaceId: ['pastel-cream','dark-glass','cyber-neon','vintage-paper'],
  fontPairId: FONT_PAIR_PRESETS.map(f => f.id),
  room: ['dark','light','wallpaper'], density: ['compact','normal','airy'],
  motionKind: ['none','float','jelly','flicker','pulse',...moves101.map(m=>m.id)],
  borderKind: ['solid','double','glow','dotted',...borders101.map(b=>b.id)],
};
const limits: Record<string,number> = {form101:forms.length,borderWidth:4, glowSize:36, motionSpeed:4, borderRadius:32, bgOverlayOpacity:85};
type Config = { stickers:StickerPartConfig[] };
function check(ok: unknown): asserts ok {
  if (!ok) throw Error('Invalid recipe');
}

// Store only editable fields. Never accept markup, CSS or prompt rules from a recipe.
export function encodeRecipe<T extends Config>(state:T) {
  const stickers = state.stickers.map(s => {
    const base = catalog.find(x=>x.id===(s.origin||s.id))!;
    const layout=s.line106||s.span106||s.expanded106;
    const custom=layout||s.clear!==base.clear||s.still||s.place||s.gapY||s.inset;
    return [s.id, s.enabled?1:0, ...(['emoji','label','sampleValue'] as const).map(k=>s[k]===base[k]?null:s[k]),...(custom||s.origin||s.hidden||s.ink||s.face||s.section?[s.hidden||false,s.ink||"",s.face||"",s.section||""]:[]),...(custom?[s.place||0,s.gapY||0,s.inset||0,!!s.clear,!!s.still]:[]),...(layout?[s.line106||0,s.span106||0,!!s.expanded106]:[])];
  });
  const bytes = new TextEncoder().encode(JSON.stringify({...state,stickers,devices111:Object.fromEntries(state.stickers.filter(s=>s.device111).map(s=>[s.id,s.device111])),search110:Object.fromEntries(state.stickers.filter(s=>s.info110&&s.info110!==catalog.find(t=>t.id===(s.origin||s.id))?.info110).map(s=>[s.id,s.info110])),meters109:Object.fromEntries(state.stickers.filter(s=>s.meter109).map(s=>[s.id,s.meter109]))}));
  check(bytes.length <= 60000);
  return 'JU60.'+btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}

export function decodeRecipe<T extends Config>(code:string, template:T):T {
  check(code.length <= 80100 && /^JU60\.[\w-]+$/.test(code));
  const binary = atob(code.slice(5).replace(/-/g,'+').replace(/_/g,'/'));
  const raw = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(binary,c=>c.charCodeAt(0))));
  const result:Record<string,unknown> = {};
  for (const [key,example] of Object.entries(template)) {
    if(key==='studio116'){validate116(raw[key]??blank116());result[key]=raw[key]??blank116();continue}
    if(key==='book108'){checkBook(raw[key]??blank108);result[key]=raw[key]??blank108;continue}
    if(key==='look107'){validate107(raw[key]??{});result[key]=raw[key]??{};continue}
    if (key==='stickers') {result.stickers=null;continue}
    const v=raw[key]===undefined?({form101:0,showTitle:true,showCorner:true} as Record<string,unknown>)[key]:raw[key];
    if(key==='form101')check(Number.isInteger(v)&&(!v||raw.shellId==='card'));
    check(typeof v===typeof example);
    if (choices[key]) check(choices[key].includes(v));
    if (typeof v==='number') check(v >= (key==='motionSpeed'?0.8:0) && v<=limits[key]);
    if (key.endsWith('Color')) check(/^#[0-9a-f]{6}$/i.test(v));
    if (key.endsWith('FontId')) check(getFontById(v));
    if (key==='bgPatternId' && v) check(getBgPatternById(v));
    if (key==='bgImageUrl' && v.trim()) check(/^https?:\/\/[^\s"'()<>\\{}]+$/i.test(v.trim()));
    result[key]=v;
  }
  check(Array.isArray(raw.stickers) && raw.stickers.length>=35);
  const seen=new Set<string>();
  const stickers:StickerPartConfig[]=raw.stickers.map((row:unknown[])=>{
    check(Array.isArray(row) && [5,9,14,17].includes(row.length));
    const [id,enabled,emoji,label,sampleValue]=row;
    check(typeof id==='string');
    const [source,no,...rest]=id.split('_copy');
    check(!rest.length&&(no===undefined||/^[1-9][0-9]{0,5}$/.test(no)));
    const base=catalog.find(s=>s.id===source);
    const [hidden,ink,face,section]=row.slice(5);
    if(row.length>=9)check(typeof hidden==='boolean'&&typeof ink==='string'&&(!ink||/^#[a-f0-9]{6}$/i.test(ink))&&typeof face==='string'&&(!face||getFontById(face))&&typeof section==='string'&&section.length<=40);
    check(typeof id==="string" && base && !seen.has(id) && (enabled===0 || enabled===1));
    const [place,gapY,inset,clear,still]=row.slice(9);
    if(row.length>=14)check(typeof place==='number'&&typeof gapY==='number'&&typeof inset==='number'&&[place,gapY,inset].every(n=>Number.isInteger(n))&&place>=0&&place<positions.length&&gapY>=0&&gapY<=48&&inset>=0&&inset<=64&&typeof clear==='boolean'&&typeof still==='boolean');
    const [line106,span106,expanded106]=row.slice(14);
    if(row.length===17)check(typeof line106==='number'&&Number.isInteger(line106)&&line106>=0&&line106<=24&&typeof span106==='number'&&[0,25,33,40,50,60,66,75,100].includes(span106)&&typeof expanded106==='boolean');
    const meter109=raw.meters109?.[id]
    if(meter109!==undefined){check(base.kind==='bar');validate109(meter109)}
    seen.add(id);
    check([emoji,label,sampleValue].every(v=>v===null || typeof v==='string'));
    const device111=base.device111?(raw.devices111?.[id]??base.device111):undefined
    if(device111!==undefined)validate111(device111)
    return {...base,device111,info110:base.info110?(raw.search110?.[id]??base.info110):undefined,meter109,...(row.length===17?{line106,span106,expanded106}:{}),...(row.length>=14?{place,gapY,inset,clear,still}:{}),...(no?{origin:base.id,id:id as StickerPartConfig['id'],shortKey:base.shortKey+'c'+no}:{}),...(row.length>=9?{hidden,ink,face,section}:{}),enabled:!!enabled,emoji:emoji??base.emoji,label:label??base.label,sampleValue:sampleValue??base.sampleValue};
  });
  for(const s of catalog.slice(35))if(!seen.has(s.id)){stickers.push({...s});seen.add(s.id)}
  check(catalog.every(x=>seen.has(x.id))&&stickers.some(s=>s.enabled&&!s.hidden));
  for(const s of stickers)if(s.info110){
    try{check110(entry110(s))}catch(e){
      if(s.enabled&&!s.hidden)throw e
      s.info110=catalog.find(t=>t.id===(s.origin||s.id))!.info110
    }
  }
  return {...result,stickers} as T;
}
