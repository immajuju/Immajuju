import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['utils/paper103','data/status101','data/bgPatternThemes','utils/events98','utils/workspace95','utils/memory92','utils/scene93','utils/sound91','utils/assistant90','utils/studio89','utils/design88','utils/life87','utils/chat86','utils/money85','utils/social84','utils/phone83','utils/emotion82','utils/dialogText','utils/mind81','data/fonts','utils/profile79','utils/masterPrompt','data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
const parts=a.INITIAL_VERIFIED_STICKERS;
const recipe={shellId:'diary',boxTitle:'Rose Diary',cornerEmoji:'♡',stickers:parts,surfaceId:'vintage-paper',accentColor:'#91385e',secondaryColor:'#714d99',borderKind:'solid',borderWidth:1.5,borderColor:'#cd8da1',glowSize:0,glowColor:'#cd8da1',transparentBox:false,bgPatternId:'',bgImageUrl:'',bgOverlayOpacity:45,borderRadius:16,motionKind:'none',motionSpeed:2,fontPairId:'sweet-coquette',headingFontId:'mali',bodyFontId:'mali',splitFontMode:false,enableFooterGuardRegex:false,packNameCustom:'',packIntroCustom:'',packAuthor:'immajuju',density:'normal',collapsible:false,room:'light'};
function copy(s){return {...s,id:s.id+'_copy1',origin:s.id,shortKey:s.shortKey+'c1',ink:'#883344',section:'รายละเอียด',face:'anuphan',enabled:true}}
function generate(shell,activeStickers,extra={}){return a.generateVerifiedShellBundle({...recipe,...extra,activeStickers,shell,prefix:'xx',surface:{id:'vintage-paper',bg:'#fffbff',cardBg:'#fff8fa',ink:'#443344',muted:'#665566'},fontPair:a.getFontPairPreset(recipe.fontPairId)})}
import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync('examples/ClearGlassFrost.json','utf8'))
a.checkRubii(a.readPack(data))
assert.equal(data.tags.filter(t=>t.html.includes('<details')).length,4)
const stickers=parts.map((x,i)=>i===0||i===2?{...x,section:'test',line106:2,expanded106:true,span106:50}:x)
const round=a.decodeRecipe(a.encodeRecipe({...recipe,stickers}),recipe)
assert.equal(round.stickers[0].span106,50)
for(const shell of a.VERIFIED_BOX_SHELLS){
 const bundle=generate(shell,round.stickers.slice(0,5))
 assert.equal(bundle.testText.match(/<xx_group1>/g)?.length,1)
 assert.ok(bundle.tagDecorators.some(t=>t.replacement.includes('<details open ')))
 assert.ok(bundle.testText.includes('<xx_line106>'))
}
for(let i=0;i<50;i++){
 const m=a.memory92({...a.default92,paper:a.paper103(i)})
 assert(!/!important\s*!important/.test(m.css))
}
console.log('PASS V106')
