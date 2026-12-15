import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['utils/circle114','utils/daily113','utils/social112','utils/device111','utils/search110','utils/gauge109','utils/album108','utils/paper103','data/bgPatternThemes','utils/events98','utils/workspace95','utils/memory92','utils/scene93','utils/sound91','utils/assistant90','utils/studio89','utils/design88','utils/life87','utils/chat86','utils/money85','utils/social84','utils/phone83','utils/emotion82','utils/dialogText','utils/mind81','data/fonts','utils/profile79','utils/masterPrompt','data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
const parts=a.INITIAL_VERIFIED_STICKERS;
const recipe={shellId:'diary',boxTitle:'Rose Diary',cornerEmoji:'♡',stickers:parts,surfaceId:'vintage-paper',accentColor:'#91385e',secondaryColor:'#714d99',borderKind:'solid',borderWidth:1.5,borderColor:'#cd8da1',glowSize:0,glowColor:'#cd8da1',transparentBox:false,bgPatternId:'',bgImageUrl:'',bgOverlayOpacity:45,borderRadius:16,motionKind:'none',motionSpeed:2,fontPairId:'sweet-coquette',headingFontId:'mali',bodyFontId:'mali',splitFontMode:false,enableFooterGuardRegex:false,packNameCustom:'',packIntroCustom:'',packAuthor:'immajuju',density:'normal',collapsible:false,room:'light'};
function copy(s){return {...s,id:s.id+'_copy1',origin:s.id,shortKey:s.shortKey+'c1',ink:'#883344',section:'รายละเอียด',face:'anuphan',enabled:true}}
function generate(shell,activeStickers,extra={}){return a.generateVerifiedShellBundle({...recipe,...extra,activeStickers,shell,prefix:'xx',surface:{id:'vintage-paper',bg:'#fffbff',cardBg:'#fff8fa',ink:'#443344',muted:'#665566'},fontPair:a.getFontPairPreset(recipe.fontPairId)})}
import {readFileSync} from 'node:fs'
const old=a.decodeRecipe(JSON.parse(readFileSync('examples/Frost112.box.json')).code,{...recipe,book108:a.blank108,look107:{}})
const app={...a.app111('ai'),circle114:a.start114()}
const device={...a.device111(),title:'คืนฝนตก',apps:[app]}
const make=d=>a.mind({...a.start81,prefix:'gls',title:'คืนฝนพรำ',fold:false,keys:[]},a.empty82,{...a.off83,show111:true,device:d})
const {pack,html}=make(device)


assert.equal(pack.regex_rules.length,7)
assert.deepEqual(a.inspect90(pack,pack.sample),[])
for(const patch of [{theme:7},{people:[]},{room:'<x>'},{messages:[{...app.circle114.messages[0],sender:44}]},{ai:false,group:false,radar:false}])assert.throws(()=>make({...device,apps:[{...app,circle114:{...app.circle114,...patch}}]}))
for(const key of ['ai','group','radar']){
 const solo=structuredClone(device)
 Object.assign(solo.apps[0].circle114,{ai:false,group:false,radar:false,motion:false,[key]:true})
 const result=a.build111(solo,'xx')
 assert.equal(result.panels.length,1)
 assert(!result.css.includes('@keyframes'))
 a.checkRubii(a.readPack(make(solo).pack))
}
const far=structuredClone(device)
far.apps[0].circle114.people[0].near=false
assert(!make(far).html.includes('ทำไมวันนี้ดูเงียบไปนะ'))
assert(make(far).html.includes('นนท์'))
far.apps[0].circle114.enabled=false
assert(!make(far).pack.prompt.includes('deviceradar1'))
const mixed=JSON.parse(readFileSync('examples/Social112.device.json')).device
mixed.apps.push(...JSON.parse(readFileSync('examples/Daily113.device.json')).device.apps,app)
a.checkRubii(a.readPack(make(mixed).pack))
for(const skin of a.skins111.keys()){
 const d=structuredClone(device)
 d.skin=skin
 d.apps[0].circle114.theme=skin%3
 const out=a.build111(d,'xx')
 assert(!out.html.includes('[xx_')&&!out.html.includes('<xx_'))
 assert(out.html.includes('ถือร่มสองคันมารอใครกัน'))
 a.checkRubii(a.readPack(make(d).pack))
}
const stickers=old.stickers.map(x=>x.id==='device111'?{...x,label:device.title,device111:device}:x)
const code=a.encodeRecipe({...old,stickers})
const saved=a.decodeRecipe(code,old)
const st=saved.stickers.find(s=>s.id==='device111')
assert.deepEqual(st.device111,device)
for(const shell of a.VERIFIED_BOX_SHELLS){
 const out=generate(shell,saved.stickers.filter(s=>s.enabled),saved)
 assert(out.previewSrcDoc.includes('ถือร่มสองคันมารอใครกัน')&&!out.previewSrcDoc.includes('[xx_device'))
 assert(out.tagDecorators.some(t=>t.tagName==='xx_deviceradarapp'))
 const check=a.buildRubiiStylePackV1({name:'V114',by:'immajuju',intro:'เครื่องจำลอง',sample:out.testText,prompt:out.systemPrompt,css:out.globalCss,tags:out.tagDecorators.map(d=>({name:d.tagName,html:d.replacement,target:'character'})),regexRules:out.regexRules.map(r=>({name:r.name,expression:r.expression,replacement:r.replacement,enabled:true,scope:'source',target:'character'}))})
 a.checkRubii(a.readPack(check))
 const pair=generate(shell,[st,copy(st)])
 assert.equal(new Set(pair.tagDecorators.map(x=>x.tagName)).size,pair.tagDecorators.length)
 assert(pair.testText.includes('[xx_devicec1friends1:'))
}
a.checkRubii(a.readPack(pack))
if(process.argv.includes('--demo')){
 writeFileSync('examples/Circle114.json',JSON.stringify(pack,null,2))
 writeFileSync('examples/Circle114.device.json',JSON.stringify({format:'immajuju-phone111',device},null,2))
 writeFileSync('examples/Frost114.box.json',JSON.stringify({format:'immajuju-box',version:77,code}))
}
console.log('PASS V114')
