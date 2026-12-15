// Run from project root with node scripts/check-sticker-box.mjs
import assert from 'node:assert/strict';
import { build } from 'vite';
const files = ['utils/stickerShellGenerator','utils/fontPairings','data/stickerBoxShells','data/stickerPartsCatalog','data/bgPatternThemes','data/fonts','data/stickerLooks'];
const result = await build({configFile:false,logLevel:'silent',build:{write:false,minify:false,lib:{entry:'entry',formats:['es']}},plugins:[{
  name:'sticker-check', resolveId(id){if(id==='entry'||id.endsWith('/entry'))return '\0entry'},
  load(id){if(id==='\0entry')return files.map(f=>'export * from '+JSON.stringify(process.cwd()+'/src/'+f+'.ts')).join(';')}
}]});
const api = await import('data:text/javascript;base64,'+Buffer.from(result[0].output[0].code).toString('base64'));
const {VERIFIED_BOX_SHELLS:shells, INITIAL_VERIFIED_STICKERS:parts,BG_PATTERN_THEMES:patterns,FONTS:fonts,STICKER_LOOKS:looks}=api;
assert.equal(parts.length,161);
assert.equal(new Set(parts.map(s=>s.shortKey)).size,161);
for(const [,id,,,,h,b] of looks) assert(api.getBgPatternById(id)&&api.getFontById(h)&&api.getFontById(b),id);
let count=0;
const forbidden=/position\s*:\s*absolute|display\s*:\s*(?:inline-)?grid|\b(?:dashed|dotted)\b|var\s*\(|calc\s*\(|clip-path|drop-shadow|data:image\/svg\+xml|<\/?(?:b|strong|em)\b|script/i;
function check(opts){
 const out=api.generateVerifiedShellBundle({prefix:'xx',boxTitle:'ทดสอบ',cornerEmoji:'✦',activeStickers:parts,
 surface:{id:'dark-glass',bg:'#151526',cardBg:'#182536',ink:'#ffffff',muted:'#ccccdd'},
 accentColor:'#993355',secondaryColor:'#447788',borderKind:'dotted',borderRadius:16,motionKind:'pulse',motionSpeed:2,
 fontPair:api.getFontPairPreset('sweet-coquette'),headingFontId:'mali',enableFooterGuardRegex:true,...opts});
 const css=out.globalCss, html=out.previewSrcDoc;
 const source=[css,html,out.allDecoratorsCopyText,out.testText,out.systemPrompt,...out.regexRules.map(r=>r.expression+r.replacement)].join('\n');
 const match=forbidden.exec(source);
 if(match) throw Error(source.slice(match.index-40,match.index+65));
 for(const str of ['.xx-init{display:none !important;}','.xx-box br{display:none !important;}','.xx-box p{margin:0 !important;padding:0 !important;display:inline !important;}','.xx-ghost{']) assert(css.includes(str),str);
 const start=css.indexOf('.xx-init');
 assert(css.lastIndexOf('@import')<start && css.lastIndexOf('@font-face')<start);
 if(css.includes('@font-face'))assert(css.lastIndexOf('@import')<css.indexOf('@font-face'));
 assert.equal(html.split('<style>')[1].split('</style>')[0].trim(),css);
 for(const m of html.matchAll(/<summary\b[^>]*>([\s\S]*?)<\/summary>/g))assert(!m[1].includes('<div'));
 for(const m of css.matchAll(/@keyframes [^{]+\{([^]*?\}\})/g))assert(/^from\{[^%{}]*\}to\{[^%{}]*\}\}$/.test(m[1]));
 if(css.includes('@keyframes xx-pulse'))assert(!/\.xx-box\{[^}]*box-shadow:[^;]*!important/.test(css));
 if(!opts.borderKind)assert(css.split('repeating-linear-gradient').length>=5);
 if(!opts.singleStickerOnly)assert.equal(html.includes('<details open class="xx-det"'),opts.collapsible??opts.shell.hasCollapsible);
 for(const r of out.regexRules) new RegExp(r.expression.slice(1,-2),'g');
 if(opts.activeStickers?.length>1){
   const ids=opts.activeStickers.map(s=>s.id);
   assert.deepEqual([...html.matchAll(/data-ju-part="([^"]+)"/g)].map(m=>m[1]),ids);
   assert(out.testText.indexOf('[xx_dual:')<out.testText.indexOf('<xx_'+opts.activeStickers[1].shortKey+'>'));
   assert(out.systemPrompt.includes(out.testText.split('\n\n')[0]));
 }
 count++;
}
for(const shell of shells){
 for(const [i,pat] of patterns.entries())for(const collapsible of [true,false])for(const density of ['normal','compact','airy'])
 check({shell,bgPatternId:pat.id,collapsible,density,motionKind:['none','float','pulse','jelly','flicker'][i%5]});
 for(const collapsible of [true,false])check({shell,collapsible,activeStickers:['dualGauge','date','phoneBar','time'].map(id=>parts.find(s=>s.id===id))});
 for(const part of parts)check({shell,activeStickers:[part],collapsible:true});
 for(const borderKind of ['solid','double','glow','dotted'])for(const transparentBox of [true,false])check({shell,borderKind,transparentBox,bgImageUrl:transparentBox?'':'https://example.com/a.gif'});
}
for(const shell of shells) for (const [,bgPatternId,accentColor,secondaryColor,borderColor,headingFontId,bodyFontId] of looks){
 check({shell,bgPatternId,accentColor,secondaryColor,borderColor,headingFontId,bodyFontId,collapsible:true,room:'wallpaper'});
}
for(const f of fonts)check({shell:shells[0],headingFontId:f.id,bodyFontId:f.id,singleStickerOnly:true});
console.log('PASS',count,'bundles',shells.length,'shells',parts.length,'parts',fonts.length,'fonts',patterns.length,'patterns');
