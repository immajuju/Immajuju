import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['utils/album108','utils/paper103','data/bgPatternThemes','utils/events98','utils/workspace95','utils/memory92','utils/scene93','utils/sound91','utils/assistant90','utils/studio89','utils/design88','utils/life87','utils/chat86','utils/money85','utils/social84','utils/phone83','utils/emotion82','utils/dialogText','utils/mind81','data/fonts','utils/profile79','utils/masterPrompt','data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
const parts=a.INITIAL_VERIFIED_STICKERS;
const recipe={shellId:'diary',boxTitle:'Rose Diary',cornerEmoji:'♡',stickers:parts,surfaceId:'vintage-paper',accentColor:'#91385e',secondaryColor:'#714d99',borderKind:'solid',borderWidth:1.5,borderColor:'#cd8da1',glowSize:0,glowColor:'#cd8da1',transparentBox:false,bgPatternId:'',bgImageUrl:'',bgOverlayOpacity:45,borderRadius:16,motionKind:'none',motionSpeed:2,fontPairId:'sweet-coquette',headingFontId:'mali',bodyFontId:'mali',splitFontMode:false,enableFooterGuardRegex:false,packNameCustom:'',packIntroCustom:'',packAuthor:'immajuju',density:'normal',collapsible:false,room:'light'};
function copy(s){return {...s,id:s.id+'_copy1',origin:s.id,shortKey:s.shortKey+'c1',ink:'#883344',section:'รายละเอียด',face:'anuphan',enabled:true}}
function generate(shell,activeStickers,extra={}){return a.generateVerifiedShellBundle({...recipe,...extra,activeStickers,shell,prefix:'xx',surface:{id:'vintage-paper',bg:'#fffbff',cardBg:'#fff8fa',ink:'#443344',muted:'#665566'},fontPair:a.getFontPairPreset(recipe.fontPairId)})}
import {readFileSync} from 'node:fs'
const old=a.decodeRecipe(JSON.parse(readFileSync('examples/Frost107.box.json')).code,{...recipe,look107:{},book108:a.blank108})
assert.deepEqual(old.book108,a.blank108)
assert.equal(a.rooms.length,20)
assert.equal(old.stickers.filter(x=>x.category==='mind108').length,20)
const first=a.newAlbum('ภูผา',[])
const second=a.newAlbum('นที',[first])
assert.equal(first.rows.length,12)
assert.throws(()=>a.ready108(first))
first.rows.forEach(r=>r.url='https://example.org/'+r.code+'.png?rev=1+2')
first.rows.push({code:'sleepy',label:'ง่วง',url:'https://example.org/nap.webp',on:true})
first.preview='jealous'
second.rows[0].url='https://example.org/other.webp'
second.rows[1]={...second.rows[1],url:'https://example.org/hidden.png',on:false}
const book108={albums:[first,second]}
const m={...a.start81,prefix:'gls',keys:a.rooms.map(x=>x[0]),book108}
const {pack,html}=a.mind(m)
assert.equal(pack.regex_rules.length,14)
assert(html.includes('jealous.png')&&html.includes('other.webp')&&!html.includes('[gls_'))
assert(pack.sample.includes('[gls_chibi:jealous]')&&pack.sample.includes('[gls_chibi2:neutral]'))
assert(!pack.prompt.includes('https://')&&!pack.css.includes('https://example.org'))
assert.deepEqual(a.inspect90(pack,pack.sample),[])
assert(a.inspect90(pack,pack.sample.replace(':jealous]',':other]')).length)
for(const b of [first,second])for(const r of a.ready108(b)){
 const matching=pack.regex_rules.filter(x=>new RegExp(x.expression.slice(1,-2)).test('[gls_'+b.key+':'+r.code+']'))
 assert.equal(matching.length,1)
 assert(matching[0].replacement.includes(r.url))
}
for(const bad of [{code:'a.*'},{code:'happy'},{url:'http://example.org/a.png'},{url:'https://example.org/"'},{label:'<img>'}])assert.throws(()=>a.ready108({...first,rows:[...first.rows,{...first.rows[0],...bad}]}))
const urlBook={albums:[{...first,mode:'url'}]}
const direct=a.mind({...m,book108:urlBook})
assert(direct.html.includes('jealous.png')&&!direct.html.includes('[gls_'))
assert.deepEqual(a.inspect90(direct.pack,direct.pack.sample),[])
assert(!new RegExp(direct.pack.regex_rules[0].expression.slice(1,-2)).test('[gls_chibi:https://exampleXorg/neutral.png?rev=1+2]'))
const only=a.mind({...m,keys:[]})
assert(only.html.includes('other.webp'))
const list=old.stickers.filter(x=>x.enabled&&!x.hidden)
for(const shell of a.VERIFIED_BOX_SHELLS){
 const out=generate(shell,list,{...old,book108})
 assert.equal(out.testText.split('[xx_chibi:jealous]').length,2)
 assert(out.previewSrcDoc.includes('jealous.png')&&out.previewSrcDoc.includes('other.webp'))
 assert(out.systemPrompt.includes('sleepy')&&out.regexRules.filter(x=>x.name.startsWith('xx-chibi')).length===14)
}
assert.deepEqual(a.decodeRecipe(a.encodeRecipe({...old,book108}),old).book108,book108)
const base=a.mind({...m,book108:undefined})
assert(!base.pack.prompt.includes('chibi'))
console.log('PASS V108')
const icons=['1f610','1f604','1f620','1f622','1f624','1f632','1f615','1f633','1f60d','1f612','1f644','1f60f']
const demoAlbum=a.newAlbum('ภูผา',[])
demoAlbum.preview='jealous'
demoAlbum.rows.forEach((r,i)=>r.url='https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/'+icons[i]+'.png')
const demoBook={albums:[demoAlbum]}
const example=a.mind({...a.start81,person:'ภูผา',prefix:'gls',fold:false,title:'หลังฝนหยุด',keys:['feel','need','inner','versus','almost'],book108:demoBook})
const credit='Twemoji © Twitter and other contributors · https://github.com/twitter/twemoji · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/'
example.pack.intro='V108 · ทดสอบอารมณ์ด้วยภาพตัวอย่าง · '+credit
a.checkRubii(a.readPack(example.pack))
assert.equal(example.pack.regex_rules.length,12)
assert(!example.pack.prompt.includes('https://'))
if(process.argv.includes('--demo')){
 writeFileSync('examples/Emotion108.json',JSON.stringify(example.pack,null,2))
 writeFileSync('examples/Emotion108.album.json',JSON.stringify({format:'immajuju-albums108',book:demoBook,credit},null,2))
 writeFileSync('examples/Frost108.box.json',JSON.stringify({format:'immajuju-box',version:77,code:a.encodeRecipe({...old,book108:demoBook,packIntroCustom:credit})}))
}
