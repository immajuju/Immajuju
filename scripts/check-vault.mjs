// Run from project root with node scripts/check-vault.mjs
import assert from 'node:assert/strict';
import { build } from 'vite';
const files = ['utils/community100','utils/vaultPost','utils/vaultPack','utils/rubiiStylePack','utils/stickerShellGenerator','utils/fontPairings','data/stickerBoxShells','data/stickerPartsCatalog','data/bgPatternThemes','data/fonts','data/stickerLooks'];
const result = await build({configFile:false,logLevel:'silent',build:{write:false,minify:false,lib:{entry:'entry',formats:['es']}},plugins:[{
  name:'sticker-check', resolveId(id){if(id==='entry'||id.endsWith('/entry'))return '\0entry'},
  load(id){if(id==='\0entry')return files.map(f=>'export * from '+JSON.stringify(process.cwd()+'/src/'+f+'.ts')).join(';')}
}]});
const api = await import('data:text/javascript;base64,'+Buffer.from(result[0].output[0].code).toString('base64'));
const {VERIFIED_BOX_SHELLS:shells, INITIAL_VERIFIED_STICKERS:parts}=api;
const {combine,readPack,checkRubii,order}=api;
const fixture={format:'rubii-style-pack',version:1,name:'จู',intro:'',by:'Ju',sample:'<xx_test>1</xx_test>',prompt:'<xx_test>',tags:[{id:'abc',name:'xx_test',target:'both',html:'<span class="xx-test">$1</span>'}],regex_rules:[{id:'xy',name:'xx-test',expression:'/\\[xx_bar:([0-9]+)\\]/g',replacement:'<span class="xx-test">$1</span>',scope:'source',target:'user',enabled:true}],css:'.xx-test{background:url(https://example.com/xx-test.png);color:red}'};
const all=p=>order.map(slot=>({slot,pack:p}));
const joined=combine('ชุดจู',all(fixture),7).pack;
assert(joined.prompt.includes('ทุก 7 รอบ'));
assert(joined.prompt.includes('xx4_test')&&joined.css.includes('.xx3-test')&&joined.regex_rules[1].expression.includes('xx2_bar'));
assert(joined.css.split('/xx-test.png').length===order.length+1);
assert(joined.tags.every(t=>t.target==='both'&&t.html.includes('$1')));
assert.equal(joined.regex_rules[2].target,'user');
assert.equal(new Set(joined.tags.map(t=>t.id)).size,order.length);
assert.deepEqual(readPack(JSON.parse(JSON.stringify(joined))),joined);
assert.throws(()=>readPack({...fixture,version:2}));
assert.throws(()=>readPack({...fixture,regex_rules:[{}]}));
for(const css of ['display:grid','position: absolute','dashed','border:dotted','var(--a)','calc(0)','clip-path','drop-shadow','data:image/svg+xml','<strong>','<script>','<em>','<b>','<summary><div>','@keyframes a{from{width:10%}to{width:10px}}','@keyframes a{0%{}}'])assert.throws(()=>combine('จู',all({...fixture,css})));
for(const shell of shells)for(const batch of [parts.slice(0,35),parts.slice(35,90),parts.slice(90),parts]){
 const result=api.generateVerifiedShellBundle({prefix:'zz',shell,boxTitle:'ทดสอบ',cornerEmoji:'✦',activeStickers:batch,
 surface:{id:'dark-glass',bg:'#151526',cardBg:'#182536',ink:'#ffffff',muted:'#ccccdd'},
 accentColor:'#993355',secondaryColor:'#447788',borderKind:'dotted',borderRadius:16,motionKind:'pulse',motionSpeed:2,
 fontPair:api.getFontPairPreset('sweet-coquette'),headingFontId:'mali',enableFooterGuardRegex:true,collapsible:true});
 const pack=api.buildRubiiStylePackV1({name:'ทดสอบ',intro:'',sample:result.testText,prompt:result.systemPrompt,css:result.globalCss,tags:result.tagDecorators.map(t=>({name:t.tagName,html:t.replacement})),regexRules:result.regexRules});
 const before=JSON.stringify(pack);
 if(batch===parts){checkRubii(readPack(pack));assert.throws(()=>combine('เกินโควตา',all(pack)),/500/);continue}
 const combined=combine('ทดสอบ',all(pack)).pack;
 assert.equal(before,JSON.stringify(pack));
 assert.equal(combined.tags.length,pack.tags.length*order.length);
 assert.equal(combined.regex_rules.length,pack.regex_rules.length*order.length);
 assert(combined.css.includes('.zz4-box br')&&combined.css.includes('@keyframes zz4-pulse')&&combined.prompt.includes('zz4_box')&&combined.sample.includes('zz4_box'));
 assert(combined.css.lastIndexOf('@import')<combined.css.indexOf('.zz-init'));
 assert(!/script|display\s*:\s*grid|position\s*:\s*absolute|dashed|dotted|var\(|calc\(|clip-path|drop-shadow|data:image\/svg\+xml|<\/?(?:b|strong|em)\b/i.test(JSON.stringify(combined)));
}
console.log('PASS Vault · 5 slots, 5 shells, 110 parts and 500-rule limit, import, prefix collisions, CSS, rejected inputs');
const imported={...fixture,css:".xx-test{color:red}@font-face{font-family:'Ju';src:url('https://example.com/a.woff')}@import url('https://example.com/css?wght=400;700');"};
const merged=combine('Ju',all(imported)).pack;
assert(merged.css.startsWith('@import'));
assert(merged.css.indexOf('@font-face')<merged.css.indexOf('.xx-init'));
assert.equal(merged.css.match(/@import/gi).length,1);
assert.equal(merged.css.match(/@font-face/gi).length,1);
assert.equal(merged.css.match(/-init\{/g).length,order.length);
assert.throws(()=>combine('Ju',[{slot:'dialog',pack:{...fixture,css:'.xx-box{animation:xx-pulse 2s;box-shadow:none !important;}'}}]));
assert.throws(()=>combine('Ju',all({...fixture,css:'display:gr/**/id'})));
assert.throws(()=>combine('Ju',all({...fixture,regex_rules:[{...fixture.regex_rules[0],expression:'/hello/g'}]})));
console.log('PASS Vault · font ordering, CSS guards and unsafe exports');
for(const slot of order){
  const many=combine('หลายชิ้น',Array.from({length:6},()=>({slot,pack:fixture})),6).pack;
  assert.equal(many.tags.length,6);
  assert.equal(many.regex_rules.length,6);
  assert(many.sample.includes('xx6_test'));
  assert.equal(many.prompt.split('ให้สรุปเนื้อเรื่องทุก 6 รอบเท่านั้น').length,slot==='summary'?2:1);
  checkRubii(readPack(JSON.parse(JSON.stringify(many))));
}
console.log('PASS 6 pieces per category');

const sharePiece={slot:'dialog',pack:{...fixture,regex_rules:[{...fixture.regex_rules[0],scope:'display',enabled:false}]}};
assert.throws(()=>api.vaultPost(sharePiece,'Title','Desc','','vault-1'));
assert.throws(()=>api.vaultPost(sharePiece,'Title','<script>','creator','vault-1'));
const post=api.vaultPost(sharePiece,'Title','Desc','creator','vault-1');
assert.equal(post.author,'creator');
const again=api.buildRubiiStylePackFromCodeEntry(post);
checkRubii(readPack(again));
assert.equal(again.tags[0].target,'both');
assert.equal(again.regex_rules[0].target,'user');
assert.equal(again.regex_rules[0].scope,'display');
assert.equal(again.regex_rules[0].enabled,false);
assert.equal(again.sample,fixture.sample);
assert.equal(again.prompt,fixture.prompt);
console.log('PASS Vault sharing and Rubii round trip');
const source100='aaaaaaaa-0000-4000-8000-000000000001';
const remix100={slot:'status',pack:{...fixture,intro:'JUJU100/'+source100+' · v2',by:'A → B'}};
assert.equal(api.origin100(remix100),source100);
const bundle100=combine('Pair',[remix100,{slot:'footer',pack:fixture}]).pack;
assert.equal(api.origin100({slot:'status',pack:bundle100}),source100);
assert(bundle100.by.includes('A → B'));
assert.throws(()=>api.vaultPost(remix100,'Copy','Test','creator','vault-1'));
assert.throws(()=>api.public100({slot:'event',pack:{...fixture,tags:[{...fixture.tags[0],name:'xx_event',html:'<img src="https://example.org/x.jpg">'}]}}));
assert(!('draft' in api.public100({...remix100,pack:{...remix100.pack,draft:'private'}})));
console.log('PASS V100 origin, merged credits, personal fields, event privacy, legacy sharing');
