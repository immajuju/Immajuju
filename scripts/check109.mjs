import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['utils/gauge109','utils/album108','utils/paper103','data/bgPatternThemes','utils/events98','utils/workspace95','utils/memory92','utils/scene93','utils/sound91','utils/assistant90','utils/studio89','utils/design88','utils/life87','utils/chat86','utils/money85','utils/social84','utils/phone83','utils/emotion82','utils/dialogText','utils/mind81','data/fonts','utils/profile79','utils/masterPrompt','data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
const parts=a.INITIAL_VERIFIED_STICKERS;
const recipe={shellId:'diary',boxTitle:'Rose Diary',cornerEmoji:'♡',stickers:parts,surfaceId:'vintage-paper',accentColor:'#91385e',secondaryColor:'#714d99',borderKind:'solid',borderWidth:1.5,borderColor:'#cd8da1',glowSize:0,glowColor:'#cd8da1',transparentBox:false,bgPatternId:'',bgImageUrl:'',bgOverlayOpacity:45,borderRadius:16,motionKind:'none',motionSpeed:2,fontPairId:'sweet-coquette',headingFontId:'mali',bodyFontId:'mali',splitFontMode:false,enableFooterGuardRegex:false,packNameCustom:'',packIntroCustom:'',packAuthor:'immajuju',density:'normal',collapsible:false,room:'light'};
function copy(s){return {...s,id:s.id+'_copy1',origin:s.id,shortKey:s.shortKey+'c1',ink:'#883344',section:'รายละเอียด',face:'anuphan',enabled:true}}
function generate(shell,activeStickers,extra={}){return a.generateVerifiedShellBundle({...recipe,...extra,activeStickers,shell,prefix:'xx',surface:{id:'vintage-paper',bg:'#fffbff',cardBg:'#fff8fa',ink:'#443344',muted:'#665566'},fontPair:a.getFontPairPreset(recipe.fontPairId)})}
import {readFileSync} from 'node:fs'
const [love,ego]=a.presets109
assert.equal(a.presets109.length,20)
const board={...a.empty82,gauges:[love,ego]}
const r=[{...a.start81,prefix:'gls',fold:false,title:'เกราะอีโก้ · หลังเลิกกอง',person:'ชา',keys:['feel','inner']},board,a.off83,a.off84,a.off85,a.off86,a.off87,a.base88]
const {pack,html}=a.mind(...r)
assert(!html.includes('[gls_g')&&html.includes('เริ่มสนิท'))
assert.deepEqual(a.inspect90(pack,pack.sample),[])
const changes=[['+35','-9'],['0','+30'],['-30','+6'],['+3','-3']]
const sim=a.simulate90(r,pack,changes.map(([delta,x])=>({money:'0',days:'0',count:'0',delta,changes:{1:x}})))
assert.deepEqual(sim.map(t=>t.scores),[[45,92],[45,97],[42,100],[45,97]])
for(const t of sim)assert.deepEqual(a.inspect90(pack,t.sample),[])
assert(sim[2].sample.includes('[gls_g2:100|+3|'))
const bounded={...love,start:'15',min:'10',max:'75',detail:{...love.detail,levels:[{from:'10',label:'เริ่ม'},{from:'45',label:'ใกล้ชิด'}],remember:false,reason:false}}
assert.equal(a.step109(bounded,50,20).value,20)
assert.throws(()=>a.validate109({...bounded,min:'16'}))
assert.throws(()=>a.validate109({...bounded,detail:{...bounded.detail,color:'red;'}}))
assert.throws(()=>a.validate109({...love,detail:{...love.detail,levels:[...love.detail.levels,{from:'80',label:'ซ้ำ'}]}}))
for(const g of [...a.presets109,bounded]){
 const out=a.build109(g,'gls','gls_g1','gls-meter1','#cc8877',['https://example.org/1.png','https://example.org/2.png','https://example.org/3.png'])
 const match=s=>out.rules.filter(x=>new RegExp(x.expression.slice(1,-2)).test('[gls_g1:'+s+']'))
 for(let v=-1;v<=101;v++){
  const hits=match(a.value109(g,v))
  assert.equal(hits.length,+(v>=+g.min&&v<=+g.max))
  if(hits.length){
   assert(hits[0].replacement.includes(a.level109(g,v)))
   assert(hits[0].replacement.includes('/'+(v<34?1:v<67?2:3)+'.png'))
  }
 }
 for(const x of ['001','999','1.5','-1','<img>'])assert(!match(a.value109(g,x)).length)
}
for(const text of ['95|+6|ผิด','95|-4|ผิด','95|0|','95|+0|ผิด','95|0|<img>'])assert(a.inspect90(pack,pack.sample.replace(/95\|0\|[^\]]+/,text)).length)
const old=a.decodeRecipe(JSON.parse(readFileSync('examples/Frost108.box.json')).code,{...recipe,book108:a.blank108,look107:{}})
const stickers=old.stickers.map(s=>s.id==='moodBar'?{...s,meter109:love,sampleValue:'40',label:love.title}:s)
const idx=stickers.findIndex(s=>s.id==='moodBar')
stickers.splice(idx+1,0,{...copy(stickers[idx]),meter109:ego,sampleValue:'95',label:ego.title,section:''})
const demo={...old,stickers}
const code=a.encodeRecipe(demo)
const opened=a.decodeRecipe(code,old)
assert.deepEqual(opened.stickers[idx+1].meter109,ego)
for(const shell of a.VERIFIED_BOX_SHELLS){
 const out=generate(shell,opened.stickers.filter(x=>x.enabled),opened)
 assert(out.testText.includes('[xx_barc1:95|0|'))
 assert(out.previewSrcDoc.includes('เริ่มสนิท')&&!out.previewSrcDoc.includes('[xx_barc1:'))
 assert(out.systemPrompt.includes('กลัวสูญเสีย'))
 const zero=generate(shell,[{...stickers[idx],meter109:undefined,sampleValue:'0'}])
 assert(zero.previewSrcDoc.includes('0%')&&!new RegExp(zero.regexRules[0].expression.slice(1,-2)).test('[xx_bar:x|999]'))
}
if(process.argv.includes('--demo')){
 writeFileSync('examples/Gauge109.json',JSON.stringify(pack,null,2))
 writeFileSync('examples/Frost109.box.json',JSON.stringify({format:'immajuju-box',version:77,code}))
}
assert.deepEqual(a.compare109(r,sim[1].sample,sim[0].sample),[])
assert(a.compare109(r,sim[1].sample.replace('97|+5','97|+2'),sim[0].sample).length)
assert(a.compare109(r,sim[1].sample.replace('97|+5','100|+5'),sim[0].sample).length)
assert.deepEqual(a.compare109(r,pack.sample,''),[])
assert(a.mind(r[0],{...board,gauges:a.presets109}).pack.regex_rules.length>=20)
console.log('PASS V109')
