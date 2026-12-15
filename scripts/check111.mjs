import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['utils/device111','utils/search110','utils/gauge109','utils/album108','utils/paper103','data/bgPatternThemes','utils/events98','utils/workspace95','utils/memory92','utils/scene93','utils/sound91','utils/assistant90','utils/studio89','utils/design88','utils/life87','utils/chat86','utils/money85','utils/social84','utils/phone83','utils/emotion82','utils/dialogText','utils/mind81','data/fonts','utils/profile79','utils/masterPrompt','data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
const parts=a.INITIAL_VERIFIED_STICKERS;
const recipe={shellId:'diary',boxTitle:'Rose Diary',cornerEmoji:'♡',stickers:parts,surfaceId:'vintage-paper',accentColor:'#91385e',secondaryColor:'#714d99',borderKind:'solid',borderWidth:1.5,borderColor:'#cd8da1',glowSize:0,glowColor:'#cd8da1',transparentBox:false,bgPatternId:'',bgImageUrl:'',bgOverlayOpacity:45,borderRadius:16,motionKind:'none',motionSpeed:2,fontPairId:'sweet-coquette',headingFontId:'mali',bodyFontId:'mali',splitFontMode:false,enableFooterGuardRegex:false,packNameCustom:'',packIntroCustom:'',packAuthor:'immajuju',density:'normal',collapsible:false,room:'light'};
function copy(s){return {...s,id:s.id+'_copy1',origin:s.id,shortKey:s.shortKey+'c1',ink:'#883344',section:'รายละเอียด',face:'anuphan',enabled:true}}
function generate(shell,activeStickers,extra={}){return a.generateVerifiedShellBundle({...recipe,...extra,activeStickers,shell,prefix:'xx',surface:{id:'vintage-paper',bg:'#fffbff',cardBg:'#fff8fa',ink:'#443344',muted:'#665566'},fontPair:a.getFontPairPreset(recipe.fontPairId)})}
import {readFileSync} from 'node:fs'
const d=a.device111()
assert.equal(a.skins111.length,10)
assert.equal(a.apps111.length,12)
const full={...d,apps:a.apps111.map(([id],i)=>{
 const v=a.app111(id)
 return {...v,open:i===0,compact:i%2===0,rows:[v.rows[0],['รายการสอง','ข้อความสอง','เวลาสอง'],['รายการสาม','ข้อความสาม','เวลาสาม']]}
})}
const phone=device=>a.mind({...a.start81,prefix:'gls',person:'ภูผา',title:'คืนที่ยังไม่หลับ',keys:[],fold:false},a.empty82,{...a.off83,show111:true,device})
const seen=new Set()
for(let skin=0;skin<10;skin++){
 const {pack,html}=phone({...full,skin,cols:skin%3+1,fold:skin%2===0})
 a.checkRubii(a.readPack(pack))
 assert.equal(pack.regex_rules.length,13)
 assert(!html.includes('[gls_device')&&!html.includes('$9'))
 assert.equal(html.split('เวลาสาม').length-1,12)
 assert.deepEqual(a.inspect90(pack,pack.sample),[])
 assert(a.inspect90(pack,pack.sample.replace('21:45|78','28:10|101')).length)
 assert(a.inspect90(pack,pack.sample.replace('21:45|78','21:45|101')).length)
 seen.add(pack.css)
}
assert.equal(seen.size,10)
for(const patch of [{apps:[d.apps[0],d.apps[0]]},{battery:'101'},{time:'24:00'},{title:'<img>'},{wall:'javascript:alert(1)'},{skin:10},{apps:[{...d.apps[0],rows:[]}]}])assert.throws(()=>phone({...d,...patch}))
const moved={...d,apps:d.apps.slice(1).reverse()}
const {pack:trimmed}=phone(moved)
assert(!trimmed.prompt.includes('devicenotice')&&!trimmed.sample.includes('devicenotice'))
assert(trimmed.sample.indexOf('devicenotes')<trimmed.sample.indexOf('deviceline'))
const old=a.decodeRecipe(JSON.parse(readFileSync('examples/Frost110.box.json')).code,{...recipe,book108:a.blank108,look107:{}})
const example={...d,title:'มือถือของภูผา',apps:['notice','line','ig','gallery','music','bank'].map(a.app111)}
example.apps[1].open=true
const stickers=old.stickers.map(s=>s.id==='device111'?{...s,enabled:true,device111:example,label:example.title}:['phoneBar','wallet','notif','socialNote','outfit_copy2'].includes(s.id)?{...s,enabled:false}:s)
const code=a.encodeRecipe({...old,stickers})
const opened=a.decodeRecipe(code,old)
const device=opened.stickers.find(s=>s.id==='device111')
assert.deepEqual(device.device111,example)
for(const shell of a.VERIFIED_BOX_SHELLS){
 const out=generate(shell,opened.stickers.filter(s=>s.enabled),opened)
 assert(out.previewSrcDoc.includes('มือถือของภูผา')&&!out.previewSrcDoc.includes('[xx_device'))
 assert(out.testText.includes('[xx_deviceline:')&&out.systemPrompt.includes('devicestatus'))
 const check=a.buildRubiiStylePackV1({name:'V111',by:'immajuju',intro:'เครื่องจำลอง',sample:out.testText,prompt:out.systemPrompt,css:out.globalCss,tags:out.tagDecorators.map(d=>({name:d.tagName,html:d.replacement,target:'character'})),regexRules:out.regexRules.map(r=>({name:r.name,expression:r.expression,replacement:r.replacement,enabled:true,scope:'source',target:'character'}))})
 a.checkRubii(a.readPack(check))
 const pair=generate(shell,[device,copy(device)])
 assert(pair.testText.includes('[xx_devicec1line:'))
}
if(process.argv.includes('--demo')){
 writeFileSync('examples/Phone111.device.json',JSON.stringify({format:'immajuju-phone111',device:example},null,2))
 writeFileSync('examples/Phone111.json',JSON.stringify(phone({...example,apps:a.apps111.map(([id])=>({...a.app111(id),open:id==='line'}))}).pack,null,2))
 writeFileSync('examples/Frost111.box.json',JSON.stringify({format:'immajuju-box',version:77,code}))
}
console.log('PASS V111')
