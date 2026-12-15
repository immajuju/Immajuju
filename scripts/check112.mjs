import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['utils/social112','utils/device111','utils/search110','utils/gauge109','utils/album108','utils/paper103','data/bgPatternThemes','utils/events98','utils/workspace95','utils/memory92','utils/scene93','utils/sound91','utils/assistant90','utils/studio89','utils/design88','utils/life87','utils/chat86','utils/money85','utils/social84','utils/phone83','utils/emotion82','utils/dialogText','utils/mind81','data/fonts','utils/profile79','utils/masterPrompt','data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
const parts=a.INITIAL_VERIFIED_STICKERS;
const recipe={shellId:'diary',boxTitle:'Rose Diary',cornerEmoji:'♡',stickers:parts,surfaceId:'vintage-paper',accentColor:'#91385e',secondaryColor:'#714d99',borderKind:'solid',borderWidth:1.5,borderColor:'#cd8da1',glowSize:0,glowColor:'#cd8da1',transparentBox:false,bgPatternId:'',bgImageUrl:'',bgOverlayOpacity:45,borderRadius:16,motionKind:'none',motionSpeed:2,fontPairId:'sweet-coquette',headingFontId:'mali',bodyFontId:'mali',splitFontMode:false,enableFooterGuardRegex:false,packNameCustom:'',packIntroCustom:'',packAuthor:'immajuju',density:'normal',collapsible:false,room:'light'};
function copy(s){return {...s,id:s.id+'_copy1',origin:s.id,shortKey:s.shortKey+'c1',ink:'#883344',section:'รายละเอียด',face:'anuphan',enabled:true}}
function generate(shell,activeStickers,extra={}){return a.generateVerifiedShellBundle({...recipe,...extra,activeStickers,shell,prefix:'xx',surface:{id:'vintage-paper',bg:'#fffbff',cardBg:'#fff8fa',ink:'#443344',muted:'#665566'},fontPair:a.getFontPairPreset(recipe.fontPairId)})}
import {readFileSync} from 'node:fs'
const old=a.decodeRecipe(JSON.parse(readFileSync('examples/Frost111.box.json')).code,{...recipe,book108:a.blank108,look107:{}})
const app=(id,items,open=false)=>({...a.app111(id),social112:{enabled:true,theme:0,items},open})
const img=n=>'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/'+n+'.png'
const line={...a.item112('line'),avatar:img('1f431')}
const story={...a.item112('story'),avatar:img('1f319'),image:img('1f327')}
const post={...a.item112('post'),avatar:img('1f319'),image:img('2615')}
const dm={...a.item112('dm'),avatar:img('1f43b')}
const fb={...a.item112('fb'),avatar:img('1f319'),image:img('1f303')}
const photo={...a.item112('photo'),image:img('2614'),fav:true}
const secret={...photo,secret:true,fav:false,image:img('1f48c'),values:['ของที่เก็บไว้','จดหมายที่ยังไม่ได้ส่ง','เมื่อวาน']}
const device={...a.device111(),title:'มือถือของภูผา',apps:[app('line',[line],true),app('ig',[story,post,dm]),app('fb',[fb]),app('gallery',[photo,secret])]}
const make=d=>a.mind({...a.start81,prefix:'gls',title:'คืนฝนพรำ',fold:false,keys:[]},a.empty82,{...a.off83,show111:true,device:d})
const {pack,html}=make(device)
assert.equal(pack.regex_rules.length,8)
assert.equal(pack.tags.length,6)
assert.deepEqual(a.inspect90(pack,pack.sample),[])
assert(!pack.prompt.includes('https://')&&!pack.sample.includes('https://'))
assert(!html.includes('[gls_device')&&!html.includes('<gls_')&&html.includes(line.values[1]))
assert(!html.includes('$1'))
for(const t of [line,story,post,dm,fb,photo,secret])assert(html.includes(t.values[1]))
assert(a.inspect90(pack,pack.sample.replace('|128|','|-3|')).length)
for(const skin of a.skins111.keys()){
 const d={...device,skin,apps:device.apps.map(x=>({...x,social112:{...x.social112,theme:skin%3}}))}
 const out=a.build111(d,'xx')
 assert(!out.html.includes('[xx_')&&!out.html.includes('<xx_'))
 assert(out.html.includes('จดหมายที่ยังไม่ได้ส่ง'))
 a.checkRubii(a.readPack(make(d).pack))
}
for(const patch of [{avatar:'javascript:alert(1)'},{image:'https://x.y/"'},{values:['X','<a>','21:00']},{sides:[]},{kind:'dm'}])assert.throws(()=>make({...device,apps:[app('line',[{...line,...patch}])]}))
const four={...line,sides:[true,false,true,false],values:[...line.values,'อีกข้อความ','21:49','ฝันดี','22:00']}
const two={...fb,values:[...fb.values,'เพื่อน','สวยมาก']}
const last=make({...device,apps:[app('line',[four]),app('fb',[two])]})
assert(last.html.includes('22:00')&&last.html.includes('สวยมาก')&&!last.html.includes('$9'))
const basic=make({...device,apps:[{...device.apps[0],social112:{...device.apps[0].social112,enabled:false}}]})
assert(!basic.pack.prompt.includes('deviceline1')&&!basic.html.includes(line.avatar))
const stickers=old.stickers.map(x=>x.id==='device111'?{...x,label:device.title,device111:device}:x)
const code=a.encodeRecipe({...old,stickers})
const saved=a.decodeRecipe(code,old)
const st=saved.stickers.find(s=>s.id==='device111')
assert.deepEqual(st.device111,device)
for(const shell of a.VERIFIED_BOX_SHELLS){
 const out=generate(shell,saved.stickers.filter(s=>s.enabled),saved)
 assert(out.previewSrcDoc.includes('จดหมายที่ยังไม่ได้ส่ง')&&!out.previewSrcDoc.includes('[xx_device'))
 assert(out.tagDecorators.some(t=>t.tagName==='xx_deviceigapp'))
 const check=a.buildRubiiStylePackV1({name:'V112',by:'immajuju',intro:'เครื่องจำลอง',sample:out.testText,prompt:out.systemPrompt,css:out.globalCss,tags:out.tagDecorators.map(d=>({name:d.tagName,html:d.replacement,target:'character'})),regexRules:out.regexRules.map(r=>({name:r.name,expression:r.expression,replacement:r.replacement,enabled:true,scope:'source',target:'character'}))})
 a.checkRubii(a.readPack(check))
 const pair=generate(shell,[st,copy(st)])
 assert.equal(new Set(pair.tagDecorators.map(x=>x.tagName)).size,pair.tagDecorators.length)
 assert(pair.testText.includes('[xx_devicec1line1:'))
}
const credit='Twemoji © Twitter and other contributors · https://github.com/twitter/twemoji · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/'
pack.intro='V112 · '+credit
a.checkRubii(a.readPack(pack))
if(process.argv.includes('--demo')){
 writeFileSync('examples/Social112.json',JSON.stringify(pack,null,2))
 writeFileSync('examples/Social112.device.json',JSON.stringify({format:'immajuju-phone111',device,credit},null,2))
 writeFileSync('examples/Frost112.box.json',JSON.stringify({format:'immajuju-box',version:77,code}))
}
console.log('PASS V112')
