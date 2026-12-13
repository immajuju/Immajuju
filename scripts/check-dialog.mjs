// Run from project root with node scripts/check-dialog.mjs
import assert from 'node:assert/strict';
import { build } from 'vite';
const files = ['utils/dialogStudio','utils/dialogText','utils/vaultPost','utils/vaultPack','utils/rubiiStylePack','utils/stickerShellGenerator','utils/fontPairings','data/stickerBoxShells','data/stickerPartsCatalog','data/bgPatternThemes','data/fonts','data/stickerLooks'];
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
for(const f of FONTS)for(let look=0;look<5;look++)for(let mark=0;mark<3;mark++){
 const v={...initialPair.character,font:f.id,look,mark,start:'✧',end:'♡'};
 const {pack,error,quota}=makeDialog({character:v,user:{...initialPair.user,font:f.id}},'ทดสอบ');
 assert.equal(error,'',f.id+' '+error);assert(quota<=8);
 checkRubii(readPack(pack));
 const css=pack.css;
 assert(css.lastIndexOf('@import')<css.indexOf('.jud-init')&&css.lastIndexOf('@font-face')<css.indexOf('.jud-init'));
 assert(css.includes('.jud-box br{display:none !important;}')&&css.includes('.jud-box p{margin:0 !important;padding:0 !important;display:inline !important;}')&&css.includes('.jud-ghost{'));
 assert(pack.regex_rules.every(r=>r.enabled&&r.scope==='display'));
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
if(process.argv.includes('--sample')){
  const {writeFileSync}=await import('node:fs');
  const {pack,error}=makeDialog(initialPair,'Starlight · Char + User');
  assert.equal(error,'');
  checkRubii(readPack(pack));
  writeFileSync('../immajuju-dialog-sample.json',JSON.stringify(pack,null,2));
}
