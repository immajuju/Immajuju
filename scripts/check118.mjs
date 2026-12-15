import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['utils/trial117','utils/kits118','utils/rules116','utils/motion115','utils/circle114','utils/daily113','utils/social112','utils/device111','utils/search110','utils/gauge109','utils/album108','utils/paper103','data/bgPatternThemes','utils/events98','utils/workspace95','utils/memory92','utils/scene93','utils/sound91','utils/assistant90','utils/studio89','utils/design88','utils/life87','utils/chat86','utils/money85','utils/social84','utils/phone83','utils/emotion82','utils/dialogText','utils/mind81','data/fonts','utils/profile79','utils/masterPrompt','data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
const parts=a.INITIAL_VERIFIED_STICKERS;
const recipe={shellId:'diary',boxTitle:'Rose Diary',cornerEmoji:'♡',stickers:parts,surfaceId:'vintage-paper',accentColor:'#91385e',secondaryColor:'#714d99',borderKind:'solid',borderWidth:1.5,borderColor:'#cd8da1',glowSize:0,glowColor:'#cd8da1',transparentBox:false,bgPatternId:'',bgImageUrl:'',bgOverlayOpacity:45,borderRadius:16,motionKind:'none',motionSpeed:2,fontPairId:'sweet-coquette',headingFontId:'mali',bodyFontId:'mali',splitFontMode:false,enableFooterGuardRegex:false,packNameCustom:'',packIntroCustom:'',packAuthor:'immajuju',density:'normal',collapsible:false,room:'light'};
function copy(s){return {...s,id:s.id+'_copy1',origin:s.id,shortKey:s.shortKey+'c1',ink:'#883344',section:'รายละเอียด',face:'anuphan',enabled:true}}
function generate(shell,activeStickers,extra={}){return a.generateVerifiedShellBundle({...recipe,...extra,activeStickers,shell,prefix:'ju'+String.fromCharCode(97+a.kits118.findIndex(k=>k[0]===extra.boxTitle)),surface:{id:'pastel-cream',bg:'linear-gradient(155deg, #fff7fb, #f4ebff)',cardBg:'rgba(255,255,255,0.82)',ink:'#351b49',muted:'#73508e'},fontPair:a.getFontPairPreset(recipe.fontPairId)})}
for(const [i,[name]] of a.kits118.entries()){
 console.log(name)
 const kit=a.kit118(i)
 const code=a.encodeRecipe(kit)
 const saved=a.decodeRecipe(code,kit)
 const out=generate(a.VERIFIED_BOX_SHELLS[4],saved.stickers.filter(s=>s.enabled),saved)
 const check=a.buildRubiiStylePackV1({name:name,by:'immajuju',intro:kit.packIntroCustom,sample:out.testText,prompt:out.systemPrompt,css:out.globalCss,tags:out.tagDecorators.map(d=>({name:d.tagName,html:d.replacement,target:'character'})),regexRules:out.regexRules.map(r=>({name:r.name,expression:r.expression,replacement:r.replacement,enabled:true,scope:'source',target:'character'}))})
 a.checkRubii(a.readPack(check))
 assert.deepEqual(a.audit117(check,saved.stickers.filter(s=>s.enabled),a.sample117(check)),[])
 if(process.argv.includes('--demo')){
 writeFileSync('examples/'+name.replaceAll(' ','')+'118.box.json',JSON.stringify({format:'immajuju-box',version:77,code}))
 writeFileSync('examples/'+name.replaceAll(' ','')+'118.json',JSON.stringify(check,null,2))
 }
}
console.log('PASS V118')
