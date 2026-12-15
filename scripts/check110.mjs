import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['utils/search110','utils/gauge109','utils/album108','utils/paper103','data/bgPatternThemes','utils/events98','utils/workspace95','utils/memory92','utils/scene93','utils/sound91','utils/assistant90','utils/studio89','utils/design88','utils/life87','utils/chat86','utils/money85','utils/social84','utils/phone83','utils/emotion82','utils/dialogText','utils/mind81','data/fonts','utils/profile79','utils/masterPrompt','data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
const parts=a.INITIAL_VERIFIED_STICKERS;
const recipe={shellId:'diary',boxTitle:'Rose Diary',cornerEmoji:'♡',stickers:parts,surfaceId:'vintage-paper',accentColor:'#91385e',secondaryColor:'#714d99',borderKind:'solid',borderWidth:1.5,borderColor:'#cd8da1',glowSize:0,glowColor:'#cd8da1',transparentBox:false,bgPatternId:'',bgImageUrl:'',bgOverlayOpacity:45,borderRadius:16,motionKind:'none',motionSpeed:2,fontPairId:'sweet-coquette',headingFontId:'mali',bodyFontId:'mali',splitFontMode:false,enableFooterGuardRegex:false,packNameCustom:'',packIntroCustom:'',packAuthor:'immajuju',density:'normal',collapsible:false,room:'light'};
function copy(s){return {...s,id:s.id+'_copy1',origin:s.id,shortKey:s.shortKey+'c1',ink:'#883344',section:'รายละเอียด',face:'anuphan',enabled:true}}
function generate(shell,activeStickers,extra={}){return a.generateVerifiedShellBundle({...recipe,...extra,activeStickers,shell,prefix:'xx',surface:{id:'vintage-paper',bg:'#fffbff',cardBg:'#fff8fa',ink:'#443344',muted:'#665566'},fontPair:a.getFontPairPreset(recipe.fontPairId)})}
import {readFileSync} from 'node:fs'
const all=a.inventory110
assert.equal(new Set(all.map(x=>x.shortKey)).size,30)
assert.equal(all.filter(a.counted110).length,15)
const mint=all[18]
const used=a.move110(mint,-1,'ในมือ','หยิบให้เพื่อน')
assert.equal(used.info110.count,'2')
assert.equal(a.move110(used,0,'ในรถ','ย้ายที่').info110.count,'2')
assert.equal(a.move110(used,-2,'ในรถ','ใช้หมด').info110.count,'0')
assert.throws(()=>a.move110(used,-3,'ในรถ','ใช้เกิน'))
assert.throws(()=>a.move110(all[1],1,'บนโต๊ะ','ถอด'))
for(const invalid of [{count:'-1'},{count:'02'},{count:'10000'},{place:'<img>'},{event:' | '},{mode:4,instruction:''}]){
 assert.throws(()=>a.check110({...mint,info110:{...mint.info110,...invalid}}))
}
const base=[{...a.start81,keys:[],person:'ภูผา',title:'คืนฝนตก',prefix:'gls',fold:false},a.empty82,a.off83,a.off84,a.off85,a.off86,{...a.off87,search110:all},a.base88]
const {pack,html}=a.mind(...base)
assert.equal(pack.regex_rules.length,30)
assert.equal(pack.tags.length,5)
assert(!html.includes('[gls_peek')&&html.includes('ลูกอมมิ้นต์'))
assert.deepEqual(a.inspect90(pack,pack.sample),[])
assert.deepEqual(a.compare110(base,pack.sample,''),[])
assert(a.inspect90(pack,pack.sample.replace('มิ้นต์|3','มิ้นต์|-1')).length)
assert(a.compare110(base,pack.sample.replace('มิ้นต์|3','มิ้นต์|2'),pack.sample).length)
for(const item of all){
 const sample=a.build110(item,'gls','#884466').sampleLine
 assert.equal(pack.regex_rules.filter(x=>new RegExp(x.expression.slice(1,-2)).test(sample)).length,1)
}
const old=a.decodeRecipe(JSON.parse(readFileSync('examples/Frost109.box.json')).code,{...recipe,book108:a.blank108,look107:{}})
assert.equal(old.stickers.filter(s=>s.info110&&!s.enabled).length,30)
const enabled=[0,1,2,7,8,10,15,18,19,23,28]
const chosen=enabled.map(i=>all[i])
const ids=new Set(chosen.map(t=>t.id))
const stickers=old.stickers.map(s=>ids.has(s.id)?{...s,enabled:true}:['outfit_copy1','action_copy1','inventory'].includes(s.id)?{...s,enabled:false}:s)
const idx=stickers.findIndex(s=>s.id===mint.id)
stickers.push({...copy(stickers[idx]),sampleValue:'กุญแจสำรอง',info110:{...used.info110,view:'fold'}})
const code=a.encodeRecipe({...old,stickers})
const opened=a.decodeRecipe(code,old)
assert.equal(opened.stickers.at(-1).info110.count,'2')
assert.equal(opened.stickers.at(-1).info110.view,'fold')
for(const shell of a.VERIFIED_BOX_SHELLS){
 const out=generate(shell,opened.stickers.filter(s=>s.enabled),opened)
 assert(out.previewSrcDoc.includes('กุญแจสำรอง')&&out.testText.includes('[xx_peek19c1:'))
 assert(out.systemPrompt.includes('ย้ายที่')&&out.systemPrompt.includes('ความลับสำหรับผู้อ่าน'))
 const check=a.buildRubiiStylePackV1({name:'V110',by:'immajuju',intro:'จำลอง',sample:out.testText,prompt:out.systemPrompt,css:out.globalCss,tags:out.tagDecorators.map(d=>({name:d.tagName,html:d.replacement,target:'character'})),regexRules:out.regexRules.map(r=>({name:r.name,expression:r.expression,replacement:r.replacement,enabled:true,scope:'source',target:'character'}))})
 a.checkRubii(a.readPack(check))
}
const demo=a.mind({...base[0],keys:['inner']},...base.slice(1,6),{...a.off87,search110:chosen},a.base88)
a.checkRubii(a.readPack(demo.pack))
if(process.argv.includes('--demo')){
 writeFileSync('examples/Search110.json',JSON.stringify(demo.pack,null,2))
 writeFileSync('examples/Frost110.box.json',JSON.stringify({format:'immajuju-box',version:77,code}))
}
console.log('PASS V110')
