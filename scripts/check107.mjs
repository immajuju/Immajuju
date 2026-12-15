import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['utils/paper103','data/bgPatternThemes','utils/events98','utils/workspace95','utils/memory92','utils/scene93','utils/sound91','utils/assistant90','utils/studio89','utils/design88','utils/life87','utils/chat86','utils/money85','utils/social84','utils/phone83','utils/emotion82','utils/dialogText','utils/mind81','data/fonts','utils/profile79','utils/masterPrompt','data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
const parts=a.INITIAL_VERIFIED_STICKERS;
const recipe={shellId:'diary',boxTitle:'Rose Diary',cornerEmoji:'♡',stickers:parts,surfaceId:'vintage-paper',accentColor:'#91385e',secondaryColor:'#714d99',borderKind:'solid',borderWidth:1.5,borderColor:'#cd8da1',glowSize:0,glowColor:'#cd8da1',transparentBox:false,bgPatternId:'',bgImageUrl:'',bgOverlayOpacity:45,borderRadius:16,motionKind:'none',motionSpeed:2,fontPairId:'sweet-coquette',headingFontId:'mali',bodyFontId:'mali',splitFontMode:false,enableFooterGuardRegex:false,packNameCustom:'',packIntroCustom:'',packAuthor:'immajuju',density:'normal',collapsible:false,room:'light'};
function copy(s){return {...s,id:s.id+'_copy1',origin:s.id,shortKey:s.shortKey+'c1',ink:'#883344',section:'รายละเอียด',face:'anuphan',enabled:true}}
function generate(shell,activeStickers,extra={}){return a.generateVerifiedShellBundle({...recipe,...extra,activeStickers,shell,prefix:'xx',surface:{id:'vintage-paper',bg:'#fffbff',cardBg:'#fff8fa',ink:'#443344',muted:'#665566'},fontPair:a.getFontPairPreset(recipe.fontPairId)})}
import {readFileSync} from 'node:fs'
const old=a.decodeRecipe(JSON.parse(readFileSync('examples/ClearGlassFrost.box.json')).code,{...recipe,look107:{}})
const list=old.stickers.filter(s=>s.enabled&&!s.hidden)
const group=list.find(s=>s.section).section
const paint={ink:'#123456',bg:'#fedabc',radius:13,shadow:8,width:2,line:'#aa8833',font:'krub',hide:true}
const look107={theme:68,shape:47,items:{['s:'+list[0].id]:paint,['g:'+group]:{...paint,hide:false}}}
assert.deepEqual(a.decodeRecipe(a.encodeRecipe({...old,look107}),old).look107,look107)
assert.throws(()=>a.decodeRecipe(a.encodeRecipe({...old,look107:{items:{bad:{bg:'red;}'}}}}),old))
assert.equal(new Set(a.themes.map(t=>t[1])).size,100)
assert.equal(a.layouts.length,50)
const shapes=new Set()
for(let n=0;n<100;n++){
 const r=a.theme89([a.start81,a.empty82,a.off83,a.off84,a.off85,a.off86,a.off87,a.base88],n)
 r[7]={...r[7],look107:{items:{'t:mask':paint}}}
 const {pack,html}=a.mind(...r)
 assert(html.includes('jumi-item0')&&pack.css.includes('#fedabc'))
 if(n<50)shapes.add(a.paint88({...a.base88,layout:n},'xx',[],'#ddaaaa'))
}
assert.equal(shapes.size,50)
const out=generate(a.VERIFIED_BOX_SHELLS.find(s=>s.id===old.shellId),list,{...old,look107})
assert(out.previewSrcDoc.includes('#fedabc')&&out.previewSrcDoc.includes('xx-fold'))
assert(out.globalCss.includes('#fedabc'))
const [,bg,accent,ink,font]=a.themes[44]
const demo={...old,look107:{theme:44,shape:47,items:{['s:'+list.find(s=>s.label.includes('ความรู้สึก')).id]:{ink:'#413052',line:'#a799c8',bg:'#f9f5ff',radius:14,shadow:8,width:1},['g:'+group]:{bg:'#f1f8ff',line:'#8cb9cf',radius:18,width:2}}},accentColor:accent,borderColor:accent,headingFontId:font,bodyFontId:font,splitFontMode:false}
const bundle=generate(a.VERIFIED_BOX_SHELLS.find(s=>s.id===old.shellId),list,demo)
const pack=a.buildRubiiStylePackV1({name:'Clear Glass Frost · V107',by:'immajuju',intro:'ตัวอย่างการแต่งรายชิ้นและหมวดพับ',sample:bundle.testText,prompt:bundle.systemPrompt,css:bundle.globalCss,tags:bundle.tagDecorators.map(d=>({name:d.tagName,html:d.replacement,target:'character'})),regexRules:bundle.regexRules.map(r=>({name:r.name,expression:r.expression,replacement:r.replacement,enabled:true,scope:'source',target:'character'}))})
a.checkRubii(a.readPack(pack))
assert(pack.css.includes('#f9f5ff')&&pack.css.includes('#f1f8ff'))
if(process.argv.includes('--demo')){
 writeFileSync('examples/Frost107.box.json',JSON.stringify({format:'immajuju-box',version:77,code:a.encodeRecipe(demo)}))
 writeFileSync('examples/Frost107.json',JSON.stringify(pack,null,2))
}
console.log('PASS V107')
