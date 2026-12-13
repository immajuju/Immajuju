import {INITIAL_CODES} from '../src/data/seedData';
import {FONTS} from '../src/data/fonts';
import {compileMine,emptyDraft,mineFields,mineProblem,resolveMine} from '../src/utils/makeMine';
import {dnaLooks,paletteFromPixels,mapPalette,type DesignKit} from '../src/utils/designKit';
import {buildRubiiStylePackFromCodeEntry} from '../src/utils/rubiiStylePack';
import {buildCombinedCodeBundle} from '../src/utils/rubiiHelpers';
function check(ok:unknown,msg:string){if(!ok)throw Error(msg)}
const swatches=paletteFromPixels(new Uint8ClampedArray([0,0,0,0,215,45,131,255,50,116,173,255]));
check(swatches.length===2&&!swatches.includes('#000000'),'transparent pixels');
const moods=dnaLooks(swatches);
let tested=0;
const motions:DesignKit['motion'][]=['original','none','float','pulse','jelly','flicker'];
for(const c of INITIAL_CODES){
 const code=resolveMine(c,Object.fromEntries(c.vars.map(v=>[v.key,v.value])));
 const snapshot=JSON.stringify(code);
 const fields=mineFields(code);
 check(fields.colors.length>0,c.slug+' color detector');
 const plain=compileMine(code,emptyDraft);
 check(!mineProblem(plain)&&JSON.stringify(plain)===JSON.stringify(compileMine(code,emptyDraft)),c.slug+' reset');
 for(const [i,f] of FONTS.entries())for(const motion of motions){
  const {palette}=moods[i%3];
  const images=fields.images[0]?{[fields.images[0].url]:'https://example.org/pic.gif'}:{};
  const texts=fields.texts[0]?{[fields.texts[0].original]:'จูทดสอบ'}:{};
  const draft={kit:{...emptyDraft.kit,heading:f.id,body:'mali',motion,palette,glow:12,radius:16},edits:{colors:mapPalette(fields.colors.map(v=>v.hex),palette),images,texts}};
  const result=compileMine(code,draft);
  const css=result.css||result.html?.match(/<style>([\s\S]*?)<\/style>/)?.[1]||'';
  const out=JSON.stringify(result);
  const issue=mineProblem(result);
  check(!issue,c.slug+' '+f.id+' '+motion+' '+issue);
  check(!/position\s*:\s*absolute|display\s*:\s*grid|\b(?:dotted|dashed)\b|calc\(|var\(--|clip-path|drop-shadow|data:image\/svg\+xml|<\/?(?:b|em|strong)\b|script/i.test(css+(result.html||'')),c.slug+' banned');
  const first=css.indexOf('-init{display:none !important;}');
  check(first>=0&&css.lastIndexOf('@import')<first&&css.lastIndexOf('@font-face')<first,c.slug+' font order');
  check(!css.includes('@font-face')||css.lastIndexOf('@import')<css.indexOf('@font-face'),'import');
  check(css.includes('-ghost{')&&css.includes('-box p{margin:0 !important;padding:0 !important;display:inline !important;}')&&css.includes('-box br{display:none !important;}'),'guard');
  if(motion==='pulse')check(!/box-shadow:[^;}]*!important/i.test(css),'pulse');
  if(fields.images[0])check(result.html?.includes('https://example.org/pic.gif'),'image');
  if(fields.texts[0])check(result.html?.includes('จูทดสอบ'),'text');
  check(!out.includes('{{accent}}'),'variable resolution');
  if(c.type==='tag_regex'){
    const pack=buildRubiiStylePackFromCodeEntry(result);
    check(pack.css===css&&pack.tags[0].html.includes('$1')&&result.rules?.[0].expression===c.rules?.[0].expression,'tag/regex');
  }
  tested++;
 }
 check(JSON.stringify(code)===snapshot,'mutated source '+c.slug);
 check(!!mineProblem({...code,css:'x{display:grid}'}),'guard negative control');
}
const bundle=buildCombinedCodeBundle(INITIAL_CODES.slice(0,2).map(c=>({slug:c.slug,title:c.title,typeLabel:c.type,css:"@import url('font');.x{}"})));
check(bundle.mergedCss.startsWith('@import')&&bundle.mergedCss.split('@import').length===2,'bundle import order');
console.log('PASS Make It Mine',tested,'combinations');
