import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['data/dialogPresets','data/dialogDuets','utils/dialogEmotion','utils/events98','utils/workspace95','utils/memory92','utils/scene93','utils/sound91','utils/assistant90','utils/studio89','utils/design88','utils/life87','utils/chat86','utils/money85','utils/social84','utils/phone83','utils/emotion82','utils/dialogText','utils/mind81','data/fonts','utils/profile79','utils/masterPrompt','data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
const {scene,cast}=a.fresh();cast.on=true
function generate(s,c){
 const {pack,error}=a.makeScene(s,'dialog',c)
 assert.equal(error,'')
 a.checkRubii(a.readPack(pack))
 const css=pack.css
 for(const rule of ['.jud-init{display:none !important;}','.jud-box br{display:none !important;}','.jud-box p{margin:0 !important;padding:0 !important;display:inline !important;}','.jud-ghost'])assert(css.includes(rule))
 assert(css.lastIndexOf('@import')<css.indexOf('.jud-init')&&css.lastIndexOf('@font-face')<css.indexOf('.jud-init'))
 for(const rule of pack.regex_rules)new RegExp(rule.expression.slice(1,-2),'g')
 return pack
}
const singles=[]
for(let mask=1;mask<8;mask++){
 const select=a.roles102.filter((_,i)=>mask&(1<<i))
 const part=a.subset102(scene,cast,select)
 const pack=generate(part.scene,part.cast)
 assert.equal(pack.regex_rules.length,select.length)
 assert.equal(pack.prompt.includes('npc_dialog'),select.includes('npc'))
 assert.equal(pack.sample.includes('{{user}}'),select.includes('user'))
 assert.equal(pack.sample.includes('{{char}}'),select.includes('character'))
 assert.equal(pack.css.includes('.jud-npc'),select.includes('npc'))
 assert.equal(/\.jud-c\b/.test(pack.css),select.includes('character'))
 assert.equal(/\.jud-u\b/.test(pack.css),select.includes('user'))
 if(select.length===1)singles.push({slot:'dialog',pack})
 const doc=a.chatDoc(pack,{character:'<npc_dialog>รอด้วย!</npc_dialog>',user:'“ดี”'},0)
 assert(doc.indexOf('<style>'+pack.css+'</style>')>0)
 if(mask&4)assert(doc.includes('class="jud-box jud-npcguest'))
}
const merged=a.combine('separate',singles).pack
assert.equal(merged.regex_rules.length,3)
assert.throws(()=>a.combine('dupe',[singles[2],singles[2]]))
for(const role of a.roles102){
 const list=a.choicesFor(role==='user'?'user':'character')
 assert.equal(list.length,200);assert.equal(list.filter(p=>p.frame==='inline').length,100)
 const seen=new Set()
 for(const choice of list){
  const {scene:s,cast:c}=structuredClone(a.subset102(scene,cast,[role]))
  Object.assign(role==='npc'?c.guest.v:s.talk[role],choice.style)
  const p=generate(s,c)
  seen.add(p.css+p.regex_rules[0].replacement)
 }
 assert.equal(seen.size,200)
}
assert.equal(a.trios102.length,50)
for(const {styles} of a.trios102){
 const {scene:s,cast:c}=structuredClone({scene,cast})
 ;[s.talk.character,s.talk.user,c.guest.v].forEach((v,i)=>Object.assign(v,styles[i]))
 generate(s,c)
}
cast.people.push(a.actor('ไผ่',1))
cast.guest.v.emotions={enabled:true,items:a.defaultFeelings()}
const pack=generate(scene,cast)
const run=t=>pack.regex_rules.filter(r=>r.target==='character').reduce((s,r)=>a.displayText(s,new RegExp(r.expression.slice(1,-2),'g'),r.replacement,'character'),t)
for(const text of ['ไผ่: รอหน่อย','ไผ่: “รอหน่อย”','<npc_dialog> </npc_dialog>','<npc_dialog>ขาดปิด','<npc_dialogue>อื่น</npc_dialogue>'])assert(!run(text).includes('jud-npc'))
assert(run('<npc_dialog>ไผ่: รอด้วย</npc_dialog>').includes('jud-npc0'))
assert(run('<npc_dialog>รอด้วย!!!</npc_dialog>').includes('mood!!!'))
assert(!run('{{user}} · <npc_dialog>รอด้วย</npc_dialog>').includes('jud-npc'))
assert.equal(run('<npc_dialog>รอด้วย</npc_dialog> “มาแล้ว”').match(/class="jud-box /g).length,2)
console.log('PASS 7 subsets, 600 distinct role presets, 50 trios, NPC-only tags, mood, preview, Vault')
