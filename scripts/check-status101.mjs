import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['data/status101','data/bgPatternThemes','utils/events98','utils/workspace95','utils/memory92','utils/scene93','utils/sound91','utils/assistant90','utils/studio89','utils/design88','utils/life87','utils/chat86','utils/money85','utils/social84','utils/phone83','utils/emotion82','utils/dialogText','utils/mind81','data/fonts','utils/profile79','utils/masterPrompt','data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
const parts=a.INITIAL_VERIFIED_STICKERS;
const recipe={shellId:'diary',boxTitle:'Rose Diary',cornerEmoji:'♡',stickers:parts,surfaceId:'vintage-paper',accentColor:'#91385e',secondaryColor:'#714d99',borderKind:'solid',borderWidth:1.5,borderColor:'#cd8da1',glowSize:0,glowColor:'#cd8da1',transparentBox:false,bgPatternId:'',bgImageUrl:'',bgOverlayOpacity:45,borderRadius:16,motionKind:'none',motionSpeed:2,fontPairId:'sweet-coquette',headingFontId:'mali',bodyFontId:'mali',splitFontMode:false,enableFooterGuardRegex:false,packNameCustom:'',packIntroCustom:'',packAuthor:'immajuju',density:'normal',collapsible:false,room:'light'};
function copy(s){return {...s,id:s.id+'_copy1',origin:s.id,shortKey:s.shortKey+'c1',ink:'#883344',section:'รายละเอียด',face:'anuphan',enabled:true}}
function generate(shell,activeStickers,extra={}){return a.generateVerifiedShellBundle({...recipe,...extra,activeStickers,shell,prefix:'xx',surface:{id:'vintage-paper',bg:'#fffbff',cardBg:'#fff8fa',ink:'#443344',muted:'#665566'},fontPair:a.getFontPairPreset(recipe.fontPairId)})}
const card=a.getVerifiedBoxShell('card')
const forms=[...a.VERIFIED_BOX_SHELLS,...a.forms.map(()=>card)]
const borders=['solid','dotted','double','glow',...a.borders101.map(x=>x.id)]
const motions=['none','float','pulse','jelly','flicker',...a.moves101.map(x=>x.id)]
assert.deepEqual([forms.length,parts.length,a.BG_PATTERN_THEMES.length,borders.length,motions.length],[50,161,170,24,16])
for(const list of [parts,a.BG_PATTERN_THEMES])assert.equal(new Set(list.map(s=>s.id)).size,list.length)
let n=0
for(const [j,shell] of forms.entries()){
 const form101=Math.max(0,j-4)
 for(let i=0;i<parts.length;i++){
  const opts={form101,showTitle:i%2===0,showCorner:i%4<2,collapsible:i%3===0,bgPatternId:a.BG_PATTERN_THEMES[n%170].id,borderKind:borders[n%24],motionKind:motions[n%16],shellId:shell.id}
  const item={...parts[i],enabled:true,place:i%7,inset:2,gapY:3,clear:i%5===0,still:false}
  const o=generate(shell,[item],opts)
  const css=o.globalCss, box=o.tagDecorators[0].replacement
  assert.equal(box.includes('Rose Diary'),opts.showTitle)
  assert.equal(box.includes('♡'),opts.showCorner)
  assert.equal(css.includes('-dance0'),item.category==='jiggle')
  assert(o.previewSrcDoc.split('<style>')[1].trim().startsWith(css))
  assert(css.includes('.xx-box br{display:none !important;}')&&css.includes('.xx-box p{margin:0 !important;padding:0 !important;display:inline !important;}')&&css.includes('.xx-ghost'))
  assert(css.indexOf('@import')<css.indexOf('.xx-init')&&css.lastIndexOf('@font-face')<css.indexOf('.xx-init'))
  const pack=a.buildRubiiStylePackV1({name:'Test',intro:'V101',by:'immajuju',sample:o.testText,prompt:o.systemPrompt,css,tags:o.tagDecorators.map(d=>({name:d.tagName,html:d.replacement,target:'character'})),regexRules:o.regexRules})
  a.checkRubii(a.readPack(pack))
  if(i<24){
   const state={...recipe,...opts,stickers:parts.map(s=>s.id===item.id?item:s)}
   const restored=a.decodeRecipe(a.encodeRecipe(state),state)
   assert.equal(restored.form101,form101);assert.equal(restored.stickers[i].place,item.place)
  }
  n++
 }
}
const old=a.encodeRecipe({...recipe,stickers:parts.slice(0,35)})
const upgraded=a.decodeRecipe(old,{...recipe,form101:1,showTitle:false,showCorner:false})
assert.equal(upgraded.stickers.length,161);assert.equal(upgraded.form101,0);assert(upgraded.showTitle)
console.log('PASS V101',n,'exports and 1200 recipe checks + legacy upgrade')
