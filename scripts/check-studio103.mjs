import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['utils/paper103','data/bgPatternThemes','data/dialogPresets','data/dialogDuets','utils/dialogEmotion','utils/events98','utils/workspace95','utils/memory92','utils/scene93','utils/sound91','utils/assistant90','utils/studio89','utils/design88','utils/life87','utils/chat86','utils/money85','utils/social84','utils/phone83','utils/emotion82','utils/dialogText','utils/mind81','data/fonts','utils/profile79','utils/masterPrompt','data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
function verify(p){
 a.checkRubii(a.readPack(p))
 assert(!/script|dashed|dotted|<summary[^>]*>[^<]*<div/i.test(JSON.stringify(p)))
 const init=p.css.indexOf('-init{')
 assert(init>0&&p.css.lastIndexOf('@import')<init&&p.css.lastIndexOf('@font-face')<init)
 for(const term of ['-box br{','-box p{','-ghost{'])assert(p.css.includes(term))
 return p
}
const art='https://example.org/test.png'
assert.equal(a.eventLooks.length,20)
assert.equal(a.memoryLooks.length,50)
for(let i=0;i<10;i++){
 const seen=new Set()
 for(let j=0;j<20;j++){
  const paper=a.paper103(j,true)
  const pack=verify(a.event98({...a.preset98(i),enabled:true,look:j,paper,image:art}))
  assert(pack.tags[0].html.includes(art));seen.add(pack.css)
 }
 assert.equal(seen.size,20)
}
const styles=new Set()
for(let i=0;i<50;i++)for(let n=1;n<=8;n++){
 const paper={...a.paper103(i),photo:art}
 const m=verify(a.memory92({...a.default92,paper,theme:i,rounds:n,other:true,custom:'เบาะแส',promise:true,remember:true,instructions:'สรุปอย่างใจดี'}))
 styles.add(m.css)
 assert.equal(m.sample.match(/<rs_line>/g).length,n)
 const pieces=[{slot:'summary',pack:m},{slot:'summary',pack:m}]
 const t=9-n,z=a.combine('Test',pieces,t,a.standard)
 verify(z.pack)
 assert.equal(z.pack.sample.match(/<rs_line>/g).length,t)
 assert.equal(z.pack.sample.match(/<rs\d*_turn>/g).length,1)
 for(const key of ['promise','remember','other','thread','bond'])assert(z.pack.sample.includes('<rs_'+key+'>'))
 for(const text of ['สรุปอย่างใจดี','เบาะแส'])assert(z.pack.prompt.includes(text))
 for(let r=1;r<=t;r++){
  const v=a.scene93(z.blocks,r,t)
  assert.equal(v.sample.includes('<rs_book>'),r===t)
  assert.deepEqual(v.inspect(v.sample),[])
 }
}
assert.equal(styles.size,50)
for(const [i,pat] of a.BG_PATTERN_THEMES.entries())verify(a.memory92({...a.default92,paper:{...a.paper103(1),pattern:pat.id,border:i%24,motion:i%16}}))
for(const f of a.soundFonts){
 verify(a.sound91({...a.start91,font:f.id}).pack)
 verify(a.memory92({...a.default92,paper:{...a.paper103(1),font:f.id}}))
}
for(const rounds of [0,1.5,9])assert.throws(()=>a.memory92({...a.default92,rounds}))
console.log('PASS 200 events, 50 themes x 8 rounds, merged clocks, custom prompts, patterns, fonts',a.soundFonts.length)
