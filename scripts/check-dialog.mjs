// Run from project root with node scripts/check-dialog.mjs
import assert from 'node:assert/strict';
import { build } from 'vite';
const files = ['utils/dialogProject','utils/dialogEmotion','data/dialogDuets','data/dialogPresets','utils/dialogInk','utils/dialogStudio','utils/dialogText','utils/vaultPost','utils/vaultPack','utils/rubiiStylePack','utils/stickerShellGenerator','utils/fontPairings','data/stickerBoxShells','data/stickerPartsCatalog','data/bgPatternThemes','data/fonts','data/stickerLooks'];
const result = await build({configFile:false,logLevel:'silent',build:{write:false,minify:false,lib:{entry:'entry',formats:['es']}},plugins:[{
  name:'sticker-check', resolveId(id){if(id==='entry'||id.endsWith('/entry'))return '\0entry'},
  load(id){if(id==='\0entry')return files.map(f=>'export * from '+JSON.stringify(process.cwd()+'/src/'+f+'.ts')).join(';')}
}]});
const api = await import('data:text/javascript;base64,'+Buffer.from(result[0].output[0].code).toString('base64'));
const {initialPair,makeDialog,chatDoc,displayText,readPack,combine,checkRubii,FONTS,linkedStyle}=api;
const defaults=makeDialog(initialPair,'ชา').pack;
assert.deepEqual(defaults.regex_rules.map(x=>x.target),['character','user']);
assert(defaults.prompt.includes('ห้ามแต่งคำพูด'));
assert.equal(defaults.tags.length,0);
const [c,u]=defaults.regex_rules;
const re=r=>new RegExp(r.expression.slice(1,-2),'g');
const test='“สวัสดี” เขาพูด 「อีกครั้ง」 "ปล่อยไว้" “…”';
assert.deepEqual(test.match(re(c)),['“สวัสดี”','「อีกครั้ง」','“…”']);
for(const s of ['"Hello"',"'no'",'“  ”','「」','“เปิด','「ข้าม\nบรรทัด」','“ผิดคู่」','<div title="“อย่าแตะ”">ข้อความ</div>','<img alt="「รูป」">','“<a>”'])assert.equal(s.replace(re(c),c.replacement),s,s);
const preview=defaults.regex_rules.reduce((s,r)=>displayText(s,re(r),r.replacement,r.target),defaults.sample);
assert.equal((preview.match(/class="jud-box/g)||[]).length,2);
assert(preview.split('\n')[0].includes('jud-c')&&preview.split('\n')[1].includes('jud-u'));
const link=linkedStyle({...initialPair.character,font:'mali'},initialPair.user);
assert.equal(link.font,'mali');assert.equal(link.ink,initialPair.user.ink);
const alone=k=>makeDialog({...initialPair,[k]:{...initialPair[k],enabled:false}},k).pack;
assert.equal(alone('user').regex_rules[0].target,'character');
assert.equal(alone('character').regex_rules[0].target,'user');
const both=combine('ชุด',[{slot:'dialog',pack:alone('user')},{slot:'dialog',pack:alone('character')}]).pack;
assert(both.css.includes('.jud2-u')&&both.regex_rules[1].replacement.includes('jud2-u'));
assert.throws(()=>combine('ซ้ำ',[{slot:'dialog',pack:defaults},{slot:'dialog',pack:defaults}]));
let count=0;
for(const frame of Object.keys(api.frames))for(const f of FONTS)for(let look=0;look<5;look++)for(let mark=0;mark<3;mark++){
 const v={...initialPair.character,frame,speaker:'ชา',font:f.id,look,mark,start:'✧',end:'♡'};
 const {pack,error,quota}=makeDialog({character:v,user:{...initialPair.user,frame,speaker:'จู',font:f.id}},'ทดสอบ');
 assert.equal(error,'',f.id+' '+error);assert(quota<=8);
 checkRubii(readPack(pack));
 const css=pack.css;
 assert(css.lastIndexOf('@import')<css.indexOf('.jud-init')&&css.lastIndexOf('@font-face')<css.indexOf('.jud-init'));
 assert(css.includes('.jud-box br{display:none !important;}')&&css.includes('.jud-box p{margin:0 !important;padding:0 !important;display:inline !important;}')&&css.includes('.jud-ghost{'));
 assert(pack.regex_rules.every(r=>r.enabled&&r.scope==='display'));
 if(frame!=='inline'){
   for(const [i,r] of pack.regex_rules.entries()){
     assert(r.replacement.includes('jud-speaker')&&r.replacement.includes(i?'จู':'ชา'));
     assert.equal(r.replacement.split('$1').length,2);
     assert.equal(r.expression,api.quotePattern(i?0:mark));
   }
 }
 assert.equal(test.match(re(pack.regex_rules[0])).length,[3,2,1][mark]);
 const doc=chatDoc(pack,{character:test,user:'「จู」'},look%3);
 assert(doc.indexOf('<style>'+css+'</style>')===doc.indexOf('<style>'));
 assert(!/script|position\s*:\s*absolute|display\s*:\s*grid|\b(?:dotted|dashed)\b|calc\(|var\(--|clip-path|drop-shadow|data:image\/svg\+xml|<\/?(?:b|em|strong)\b/i.test(JSON.stringify(pack)+doc));
 count++;
}
const s=api.generateVerifiedShellBundle({prefix:'dns',shell:api.VERIFIED_BOX_SHELLS[0],boxTitle:'ตัวอย่าง',cornerEmoji:'✦',activeStickers:api.INITIAL_VERIFIED_STICKERS,
 surface:{id:'dark-glass',bg:'#151526',cardBg:'#182536',ink:'#ffffff',muted:'#ccccdd'},
 accentColor:'#993355',secondaryColor:'#447788',borderKind:'dotted',borderRadius:16,motionKind:'pulse',motionSpeed:2,
 fontPair:api.getFontPairPreset('sweet-coquette'),headingFontId:'mali',enableFooterGuardRegex:true,collapsible:true});
const sticker=api.buildRubiiStylePackV1({name:'กล่อง',intro:'',sample:s.testText,prompt:s.systemPrompt,css:s.globalCss,tags:s.tagDecorators.map(t=>({name:t.tagName,html:t.replacement})),regexRules:s.regexRules});
const together=combine('ทดสอบ',[{slot:'status',pack:sticker},{slot:'dialog',pack:defaults}]).pack;
assert(together.prompt.includes(sticker.prompt)&&together.prompt.includes(defaults.prompt));
assert.equal(together.regex_rules.filter(r=>r.scope==='display').length,2+sticker.regex_rules.filter(r=>r.scope==='display').length);
checkRubii(readPack(together));
console.log('PASS Dialog',count,'combinations, targets, quote pairs, guard rules, vault + sticker export');

const {writeFileSync}=await import('node:fs');
for(const frame of ['soft','bar','double','vn']){
 const pair={character:{...initialPair.character,speaker:'ชา',frame,look:0},user:{...initialPair.user,speaker:'จู',frame,look:0}};
 const {pack,error}=makeDialog(pair,api.frames[frame]+' · ชา & จู');
 assert.equal(error,'');
 assert(pack.prompt.includes('ห้ามแต่งคำพูด'));
 assert.deepEqual(pack.regex_rules.map(r=>r.expression),defaults.regex_rules.map(r=>r.expression));
 const out=combine('ทดสอบ',[{slot:'status',pack:sticker},{slot:'dialog',pack}]).pack;
 assert(out.prompt.includes(sticker.prompt)&&out.prompt.includes(pack.prompt));
 checkRubii(readPack(out));
 const split=['character','user'].map(k=>({slot:'dialog',pack:makeDialog({...pair,[k]:{...pair[k],enabled:false}},'เดี่ยว').pack}));
 const joined=combine('ทดสอบ',split).pack;
 assert(joined.css.includes('.jud2-card')&&joined.regex_rules[1].replacement.includes('jud2-card'));
 const hidden=makeDialog({...pair,user:{...pair.user,showName:false}},'test').pack;
 assert(!hidden.regex_rules[1].replacement.includes('jud-speaker'));
 const custom=makeDialog({...pair,user:{...pair.user,speaker:'<จู> $1 & $&'}},'test').pack;
 assert(custom.regex_rules[1].replacement.includes('&lt;จู&gt; &#36;1 &amp; &#36;&amp;'));
 assert.equal(linkedStyle(pair.character,pair.user).speaker,'จู');
 if(process.argv.includes('--sample'))writeFileSync('../dialog-'+frame+'.json',JSON.stringify(pack,null,2));
}
console.log('PASS four frames, badges, V68 patterns, single-target merge and status pack');

const distinct=new Set();
for(const [i,target] of api.speakers.entries()){
 const options=api.choicesFor(target);
 assert.equal(options.length,200);
 assert.equal(options.filter(p=>p.frame==='inline').length,100);
 for(const p of options){
   assert(FONTS.some(f=>f.id===p.style.font),p.style.font);
   assert(p.colors.length>=1&&p.colors.length<=4);
   distinct.add(JSON.stringify(p.style));
   for(const showName of [true,false]){
    const voice={...initialPair[target],...p.style,showName,speaker:'จู $1 <ชา>',start:'🌷 $1',end:'♡ & เจอกัน'};
    const {pack,error}=makeDialog({...initialPair,[target]:voice},p.title);
    assert.equal(error,'',p.title+' '+error);
    checkRubii(readPack(pack));
    const r=pack.regex_rules[i];
    assert.equal(r.expression,defaults.regex_rules[i].expression);
    assert.equal(r.replacement.includes('jud-speaker'),showName);
    assert.equal(r.replacement.includes('จู &#36;1 &lt;ชา&gt;'),showName);
    assert.equal(r.replacement.includes('jud-card'),p.frame!=='inline');
    assert(r.replacement.includes('🌷 &#36;1')&&r.replacement.includes('♡ &amp; เจอกัน'));
    assert.equal(r.replacement.split('$1').length,2);
    assert.equal(r.replacement.includes('jud-ink'),p.colors.length>1);
    assert.equal(pack.regex_rules[1-i].replacement,defaults.regex_rules[1-i].replacement);
   }
 }
}
assert.equal(distinct.size,400);
assert.equal(api.motions.length,10);
for(let n=1;n<=4;n++){
 const extra=['#ff9834','#cc51b1','#a6feff'].slice(0,n-1);
 const all=new Set();
 for(let motion=0;motion<=(n===1?0:10);motion++){
   const character={...initialPair.character,extra,motion};
   const {pack,error}=makeDialog({character,user:linkedStyle(character,initialPair.user)},'ทดสอบ');
   assert.equal(error,'');
   checkRubii(readPack(pack));
   for(const col of extra)assert(pack.css.includes(col));
   assert.equal((pack.css.match(/@keyframes/g)||[]).length,motion?2:0);
   all.add(pack.css);
 }
 assert.equal(all.size,n===1?1:11);
}
const samplePair={
 character:{...initialPair.character,...api.choicesFor('character')[23].style,speaker:'ชา',ink:'#ffadce',extra:['#ffdfa3','#ffcbe7','#ddaaff'],motion:1},
 user:{...initialPair.user,...api.choicesFor('user')[45].style,speaker:'จู',motion:9,showName:false}
};
const example=makeDialog(samplePair,'แสงเหนือ · ชากับจู');
assert.equal(example.error,'');
checkRubii(readPack(combine('ทดสอบ',[{slot:'status',pack:sticker},{slot:'dialog',pack:example.pack}]).pack));
if(process.argv.includes('--sample'))writeFileSync('../immajuju-v70-sample.json',JSON.stringify(example.pack,null,2));
console.log('PASS V70 • 400 presets with/without names, decorations, 1–4 colors, 10 animations, export and merge');
assert.equal(api.duets.length,20);
for(let i=0;i<20;i++){
 const pair=api.dressPair(initialPair,i);
 Object.assign(pair.character,{speaker:'ชา',photoOn:true,photo:'https://example.org/a.gif?a=1&b=$1',shape:i%3,subtitle:'วิศวะ <ปี 4> $1'});
 Object.assign(pair.user,{speaker:'จู',photoOn:true,photo:'https://example.org/b.png',showName:i%2===0});
 const swap=api.swapLooks(pair);
 assert.equal(swap.user.photo,pair.user.photo);
 assert.equal(swap.character.speaker,'ชา');
 assert.deepEqual(api.swapLooks(swap),pair);
 for(const item of [pair,swap]){
  const {pack,error}=makeDialog(item,'ทดสอบคู่');
  assert.equal(error,'');
  assert.deepEqual(pack.regex_rules.map(x=>x.expression),defaults.regex_rules.map(x=>x.expression));
  assert(pack.regex_rules[0].replacement.includes('a.gif?a=1&amp;b=&#36;1'));
  assert(pack.regex_rules[0].replacement.includes('&lt;ปี 4&gt; &#36;1'));
  assert.equal(pack.regex_rules[1].replacement.includes('jud-title'),item.user.showName);
  checkRubii(readPack(combine('คู่',[{slot:'status',pack:sticker},{slot:'dialog',pack}]).pack));
 }
}
for(const photo of ['','http://example.org/1','data:image/svg+xml','https://name:pass@test.org/x','https://example.org/x.svg','javascript:alert(1)']){
 const r=makeDialog({...initialPair,character:{...initialPair.character,photoOn:true,photo}},'unsafe');
 assert(r.error);assert(!r.pack.regex_rules[0].replacement.includes('<img'));
}
const duo=api.dressPair(initialPair,1);
Object.assign(duo.character,{speaker:'ชา',subtitle:'วิศวะ • ปี 4'});
Object.assign(duo.user,{speaker:'จู',subtitle:'เพื่อนสนิท'});
const test71=makeDialog(duo,'Midnight & Moon · ชาและจู');
assert.equal(test71.error,'');
if(process.argv.includes('--v71'))writeFileSync('../immajuju-v71-sample.json',JSON.stringify(test71.pack,null,2));
console.log('PASS V71 • 20 pairs, swaps, portrait URLs, escaping, status merge');
const turn='“พูด” 『คิด』 「เบา」 【ทัก】';
for(let mask=1;mask<256;mask++){
 const scene=api.newScene();
 api.modes.forEach((m,i)=>api.speakers.forEach((k,j)=>scene[m][k].enabled=!!(mask&(1<<(2*i+j)))));
 const {pack,error}=api.makeScene(scene,'V72');
 assert.equal(error,'');
 checkRubii(readPack(pack));
 assert.equal(pack.regex_rules.length,mask.toString(2).split('1').length-1);
 const doc=chatDoc(pack,api.sceneLines(scene),1);
 assert(doc.includes('<style>'+pack.css+'</style><style>body'));
 for(const k of api.speakers){
  const rules=pack.regex_rules.filter(r=>r.target===k);
  for(const [i,part] of turn.split(' ').entries()){
   const mustMatch=scene[api.modes[i]][k].enabled||(i===2&&scene.talk[k].enabled);
   assert.equal(rules.filter(r=>re(r).test(part)).length,Number(mustMatch));
  }
  for(const r of rules)for(const bad of ['『  』','【】','「」','【ข้าม\nแถว】','<img alt="『คิด』 【ทัก】 「เบา」">','"Hello"','【ผิด』'])assert(!re(r).test(bad));
 }
 const result=pack.regex_rules.reduce((s,r)=>displayText(s,re(r),r.replacement,r.target),pack.sample);
 assert.equal((result.match(/class="jud-box/g)||[]).length,pack.regex_rules.length);
 checkRubii(readPack(combine('ครบ',[{slot:'status',pack:sticker},{slot:'dialog',pack}]).pack));
}
const all=api.newScene();
for(const m of api.modes)for(const k of api.speakers){
 const v=all[m][k];v.enabled=true;v.speaker=k==='character'?'ชา':'จู';
 v.font=({talk:'anuphan',mind:'mali',hush:'pridi',phone:'mitr'})[m];
}
const demo72=api.makeScene(all,'เสียงในคืนฝนพรำ · ชาและจู');
assert.equal(demo72.error,'');
assert.equal(demo72.quota,1);
assert.throws(()=>combine('ซ้ำ',[defaults,demo72.pack].map(pack=>({slot:'dialog',pack}))),/เครื่องหมาย/);
all.talk.character.mark=2;
assert.equal(api.makeScene(all,'เดิม').pack.regex_rules[0].expression,api.quotePattern(1));
all.hush.character.enabled=false;
assert.equal(api.makeScene(all,'คืน').pack.regex_rules[0].expression,api.quotePattern(2));
if(process.argv.includes('--v72'))writeFileSync('../immajuju-v72-sample.json',JSON.stringify(demo72.pack,null,2));
console.log('PASS V72 • 255 channel combinations, preview, quotation conflicts, restore, fonts and merge');
const demoScene=api.newScene();
const moodConfig={enabled:true,items:api.defaultFeelings()};
for(const side of api.speakers){
 const voice=demoScene.talk[side];
 voice.speaker=side==='character'?'ชา':'จู';
 voice.emotions=moodConfig;
 voice.frame='soft';
}
const moodSample=api.makeScene(demoScene,'เสียงของเรา · 5 อารมณ์');
assert.equal(moodSample.error,'');
assert.equal(moodSample.pack.regex_rules.length,2);
for(const r of moodSample.pack.regex_rules){
 for(const [left,right] of ['“”','「」']){
  for(const f of api.feelings)for(const mark of f.marks){
   const phrase=left+'รอนะ'+mark+' '+right;
   const result=phrase.replace(re(r),r.replacement);
   assert(result.includes('mood'+mark+'"'),result);
   assert(result.includes(phrase));
   assert(!result.includes('$'));
  }
  for(const s of ['ไม่มีอารมณ์','หือ? เขาไปแล้ว','กด! แต่ไม่ได้ส่ง']){
   const result=(left+s+right).replace(re(r),r.replacement);
   assert(result.includes('mood"'));
  }
 }
 for(const bad of ['“”','「 」','“ผิดคู่」','“ข้าม\nบรรทัด!”','<img title="“ห้าม!”">','"ตรง!"'])assert(!re(r).test(bad));
 const mixed='“ไป!” เขาหันมา 「หือ?」 “ช้าก่อน!!!” “คิดถึง♡” “เอ่อ...” “ปกติ”';
 assert.equal((mixed.replace(re(r),r.replacement).match(/jud-box/g)||[]).length,6);
}
const legacy=api.newScene();
legacy.talk.character.emotions={enabled:false,items:api.defaultFeelings()};
const off=api.makeScene(legacy,'ปิด').pack;
assert.equal(off.regex_rules[0].expression,api.quotePattern(0));
assert(!off.css.includes('jud-feel'));
assert.throws(()=>combine('ชน',[off,moodSample.pack].map(pack=>({slot:'dialog',pack}))),/เครื่องหมาย/);
for(const m of api.modes)for(const k of api.speakers){
 Object.assign(all[m][k],{enabled:true,mark:0,emotions:moodConfig});
}
for(let motion=0;motion<=8;motion++)for(const frame of Object.keys(api.frames)){
 for(const m of api.modes)for(const k of api.speakers)Object.assign(all[m][k],{frame,extra:['#ffdfcc'],motion:1,emotions:{enabled:true,items:api.defaultFeelings().map(f=>({...f,motion,loop:k==='user'}))}});
 const {pack,error}=api.makeScene(all,'ครบ');
 assert.equal(error,'');
 assert.equal(pack.regex_rules.length,8);
 assert.equal((pack.css.match(/@keyframes/g)||[]).length,motion?48:8);
 checkRubii(readPack(pack));
 const live=chatDoc(pack,api.sceneLines(all),0);
 assert.equal((live.match(/class="jud-box/g)||[]).length,8);
 for(const r of pack.regex_rules){
  const m=api.modes.find(x=>r.name.endsWith('-'+x))||'talk';
  for(const [i,f] of api.feelings.entries()){
   const line=api.feelingLine(all,m,r.target,i);
   assert(line.replace(re(r),r.replacement).includes('mood'+f.marks[0]+'"'));
  }
 }
 checkRubii(readPack(combine('ทดสอบ',[{slot:'status',pack:sticker},{slot:'dialog',pack}]).pack));
}
moodSample.pack.sample='{{char}} · “รอก่อน!” เขาชะงัก “คือว่า...” 「คิดถึงกันไหม?」\n{{user}} · “ห้ามไป!!!” ฉันดึงแขนเขาไว้ “อยู่ต่ออีกนิดนะ♡”';
checkRubii(readPack(moodSample.pack));
if(process.argv.includes('--v73'))writeFileSync('../immajuju-v73-sample.json',JSON.stringify(moodSample.pack,null,2));
console.log('PASS V73 • endings, disabled mode, mixed messages, 45 motion/frame combinations × 8 channels, vault');
{
 const castFixture=()=>['ชา','นนท์','จ๋าย'].map((n,i)=>api.actor(n,i));
 const cast=api.newCast(),scene=api.newScene();
 assert(api.makeScene(scene,'test',cast).pack.prompt.includes('ห้ามแต่งคำพูด'));
 cast.on=true;
 cast.people=castFixture();const [a,b]=cast.people;
 a.aliases='พี่ชา, ชา(1), ชา+, A/B';
 b.v.speaker='ชาช่า';
 a.v.emotions=cast.guest.v.emotions={enabled:true,items:api.defaultFeelings()};
 a.v.photoOn=true;a.v.photo='https://example.org/a.gif';
 const build=()=>api.makeScene(scene,'NPC',cast);
 const {pack,error}=build();
 assert.equal(error,'');
 const apply=(s,target='character',p=pack)=>p.regex_rules.filter(x=>x.target===target).reduce((s,r)=>s.replace(re(r),r.replacement),s);
 for(const n of ['ชา','พี่ชา','ชา(1)','ชา+','A/B']){
  const out=apply('<npc_dialog>'+n+': หยุด!!!</npc_dialog>');
  assert(out.includes('jud-npc0 mood!!!')&&out.includes('a.gif')&&out.includes('>ชา<'),out);
 }
 const input='<npc_dialog>ชา: มึงจะไปไหน</npc_dialog>\n<npc_dialog>ชาช่า： ปล่อยเขาไปเถอะ</npc_dialog>\n<npc_dialog>จ๋าย: หวงก็บอกว่าหวงดิครับ</npc_dialog>\n<npc_dialog>คนขับรถ: กลับไหม?</npc_dialog>\n“รอด้วย”';
 for(const p of [pack,combine('ทดสอบ',[{slot:'dialog',pack}]).pack]){
  const out=apply(input,'character',p);
  assert.equal((out.match(/class="jud-box /g)||[]).length,5,out);
  assert(out.includes('jud-npc1')&&out.includes('jud-npcguest mood?')&&out.includes('คนขับรถ: กลับไหม?'));
  assert(!apply(input,'user',p).includes('jud-npc'));
  assert(p.prompt.includes('พี่ชา'));
 }
 b.aliases='ชา';assert.match(build().error,/ซ้ำ/);
 const sample=api.newCast();sample.on=true;sample.people=castFixture();
 sample.people[0].aliases='พี่ชา, ชาช่า';
 sample.people[1].v.font='mali';
 sample.people[2].v.emotions={enabled:true,items:api.defaultFeelings()};
 const demo=api.makeScene(scene,'NPC · ชา ไผ่ จ๋าย',sample);
 assert.equal(demo.error,'');
 if(process.argv.includes('--v74'))writeFileSync('../immajuju-v74-npc.json',JSON.stringify(demo.pack,null,2));
 console.log('PASS V74 • NPC aliases, escaping, guest, mixed lines, moods, user isolation, duplicate names, vault');
}
{
 const p=api.fresh();
 p.name='สามคนในร้านกาแฟ';
 p.cast.on=true;p.cast.people=["ชา","นนท์","จ๋าย"].map((n,i)=>api.actor(n,i));
 p.cast.people[0].aliases='พี่ชา, ชาช่า';
 p.cast.people[1].v.font='mali';
 p.cast.people[2].v.emotions={enabled:true,items:api.defaultFeelings()};
 p.custom={character:p.cast.people.map(api.npcLine).join('\n'),user:'“ใครหวงใครนะ?”'};
 const data=api.encode(p),q=api.decode(data);
 assert.deepEqual(q,p);
 assert.throws(()=>api.decode(JSON.stringify(defaults)));
 const bad=JSON.parse(data);bad.project.cast.people[0].v.tint='bad';assert.throws(()=>api.decode(JSON.stringify(bad)));
 let h={now:p,past:[],future:[]};
 h=api.step(h,{cast:api.newCast()});assert.equal(h.now.cast.on,false);
 h=api.step(h,'undo');assert.deepEqual(h.now,p);
 h=api.step(h,'redo');assert.equal(h.now.cast.on,false);
 h=api.step(api.step(h,'undo'),{name:'อื่น'});assert.equal(h.future.length,0);
 const [a,b]=p.cast.people;
 for(const g of api.keys){
  const v=api.transfer(a.v,b.v,[g]);
  assert.equal(v.speaker,a.v.speaker);
  for(const k of api.groups[g])assert.deepEqual(v[k],b.v[k]);
 }
 assert.equal(api.contrast('#ffffff','#000000'),21);
 assert.equal(api.contrast('#ffffff','#ffffff'),1);
 const out=api.makeScene(q.scene,q.name,q.cast);
 assert.equal(out.error,'');
 assert.throws(()=>combine('คู่',[out.pack,out.pack].map(pack=>({slot:'dialog',pack}))),/เครื่องหมาย/);
 if(process.argv.includes('--v75'))writeFileSync('../immajuju-v75.project.json',data);
 console.log('PASS V75 · project round trip, malformed input, history, transfers, contrast, NPC collisions');
}
{
 const s=api.newScene();
 s.talk.character.mark=2;
 assert(api.makeScene(s,'test').pack.prompt.includes('「รออยู่เหรอ」'));
 for(const m of api.modes)s[m].character.enabled=true;
 const p=api.makeScene(s,'test').pack;
 for(const v of ['“รออยู่เหรอ”','『','「เบาหน่อยนะ」','【'])assert(p.prompt.includes(v));
 assert(!p.prompt.includes('「รออยู่เหรอ」'));
 for(const m of api.modes)s[m].character.enabled=false;
 assert(!api.makeScene(s,'test').pack.prompt.includes('เมื่อ {{char}} พูด'));
 console.log('PASS 77.1 dialog prompt routing');
}
