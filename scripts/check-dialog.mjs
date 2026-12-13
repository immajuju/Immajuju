// Run from project root with node scripts/check-dialog.mjs
import assert from 'node:assert/strict';
import { build } from 'vite';
const files = ['data/dialogPresets','utils/dialogInk','utils/dialogStudio','utils/dialogText','utils/vaultPost','utils/vaultPack','utils/rubiiStylePack','utils/stickerShellGenerator','utils/fontPairings','data/stickerBoxShells','data/stickerPartsCatalog','data/bgPatternThemes','data/fonts','data/stickerLooks'];
const result = await build({configFile:false,logLevel:'silent',build:{write:false,minify:false,lib:{entry:'entry',formats:['es']}},plugins:[{
  name:'sticker-check', resolveId(id){if(id==='entry'||id.endsWith('/entry'))return '\0entry'},
  load(id){if(id==='\0entry')return files.map(f=>'export * from '+JSON.stringify(process.cwd()+'/src/'+f+'.ts')).join(';')}
}]});
const api = await import('data:text/javascript;base64,'+Buffer.from(result[0].output[0].code).toString('base64'));
const {initialPair,makeDialog,chatDoc,displayText,readPack,combine,checkRubii,FONTS,linkedStyle}=api;
const defaults=makeDialog(initialPair,'ชา').pack;
assert.deepEqual(defaults.regex_rules.map(x=>x.target),['character','user']);
assert.equal(defaults.prompt,'');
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
assert.equal(together.prompt,sticker.prompt);
assert.equal(together.regex_rules.filter(r=>r.scope==='display').length,2);
checkRubii(readPack(together));
console.log('PASS Dialog',count,'combinations, targets, quote pairs, guard rules, vault + sticker export');

const {writeFileSync}=await import('node:fs');
for(const frame of ['soft','bar','double','vn']){
 const pair={character:{...initialPair.character,speaker:'ชา',frame,look:0},user:{...initialPair.user,speaker:'จู',frame,look:0}};
 const {pack,error}=makeDialog(pair,api.frames[frame]+' · ชา & จู');
 assert.equal(error,'');
 assert.equal(pack.prompt,'');
 assert.deepEqual(pack.regex_rules.map(r=>r.expression),defaults.regex_rules.map(r=>r.expression));
 const out=combine('ทดสอบ',[{slot:'status',pack:sticker},{slot:'dialog',pack}]).pack;
 assert.equal(out.prompt,sticker.prompt);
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
 assert.equal(options.length,50);
 assert.equal(options.filter(p=>p.frame==='inline').length,25);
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
assert.equal(distinct.size,100);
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
console.log('PASS V70 • 100 presets with/without names, decorations, 1–4 colors, 10 animations, export and merge');
