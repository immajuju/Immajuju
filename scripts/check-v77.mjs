import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['utils/events98','utils/workspace95','utils/memory92','utils/scene93','utils/sound91','utils/assistant90','utils/studio89','utils/design88','utils/life87','utils/chat86','utils/money85','utils/social84','utils/phone83','utils/emotion82','utils/dialogText','utils/mind81','data/fonts','utils/profile79','utils/masterPrompt','data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
const parts=a.INITIAL_VERIFIED_STICKERS;
const recipe={shellId:'diary',boxTitle:'Rose Diary',cornerEmoji:'♡',stickers:parts,surfaceId:'vintage-paper',accentColor:'#91385e',secondaryColor:'#714d99',borderKind:'solid',borderWidth:1.5,borderColor:'#cd8da1',glowSize:0,glowColor:'#cd8da1',transparentBox:false,bgPatternId:'',bgImageUrl:'',bgOverlayOpacity:45,borderRadius:16,motionKind:'none',motionSpeed:2,fontPairId:'sweet-coquette',headingFontId:'mali',bodyFontId:'mali',splitFontMode:false,enableFooterGuardRegex:false,packNameCustom:'',packIntroCustom:'',packAuthor:'immajuju',density:'normal',collapsible:false,room:'light'};
function copy(s){return {...s,id:s.id+'_copy1',origin:s.id,shortKey:s.shortKey+'c1',ink:'#883344',section:'รายละเอียด',face:'anuphan',enabled:true}}
function generate(shell,activeStickers){return a.generateVerifiedShellBundle({...recipe,activeStickers,shell,prefix:'xx',surface:{id:'vintage-paper',bg:'#fffbff',cardBg:'#fff8fa',ink:'#443344',muted:'#665566'},fontPair:a.getFontPairPreset(recipe.fontPairId)})}
assert.equal(a.encodeRecipe(a.decodeRecipe(a.encodeRecipe(recipe),recipe)),a.encodeRecipe(recipe));
for(const shell of a.VERIFIED_BOX_SHELLS)for(const s of parts){
 const c=copy(s);
 const out=generate(shell,[{...s,enabled:true},c]);
 assert(out.previewSrcDoc.includes('data-ju-part="'+c.id+'"'),c.id);
 assert(out.globalCss.includes('#883344')&&out.globalCss.includes('Anuphan'));
 assert(out.testText.includes('<xx_group1>'));
 assert(out.testText.includes('xx_'+c.shortKey),c.id);
 const keys=out.tagDecorators.map(d=>d.tagName);
 assert.equal(new Set(keys).size,keys.length);
 assert(!/<summary[^>]*>(?:(?!<\/summary>)[^])*?<div/.test(out.previewSrcDoc));
 if(s.kind==='special_regex'||s.kind==='bar'){
  assert.equal(out.regexRules.length,2);
  for(const r of out.regexRules)assert.equal(out.testText.match(new RegExp(r.expression.slice(1,-2),'g'))?.length,1,c.id);
 }else assert(keys.includes('xx_'+c.shortKey));
}
const demo={...recipe,stickers:[...parts.map(s=>s.kind==='thought'?{...s,section:'รายละเอียด'}:s.kind==='bar'?{...s,hidden:true}:s),{...copy(parts.find(x=>x.kind==='thought')),label:'สิ่งที่อยากบอก',sampleValue:'อยู่ด้วยกันอีกหน่อยนะ'}]};
const code=a.encodeRecipe(demo),loaded=a.decodeRecipe(code,recipe);
assert.equal(a.encodeRecipe(loaded),code);
const out=generate(a.VERIFIED_BOX_SHELLS[0],loaded.stickers.filter(x=>x.enabled));
assert(!out.testText.includes('xx_bar:'));assert.equal(out.testText.match(/<xx_group1>/g).length,1);
const status=a.buildRubiiStylePackV1({name:'Rose Diary',intro:'V77',by:'immajuju',prompt:out.systemPrompt,sample:out.testText,css:out.globalCss,tags:out.tagDecorators.map(d=>({name:d.tagName,html:d.replacement,target:'character'})),regexRules:[]});
const project=a.fresh();project.cast.on=true;
const paired=a.combine('Rose Diary',[{slot:'status',pack:status},{slot:'dialog',pack:a.makeScene(project.scene,'NPC',project.cast).pack}]).pack;
assert(paired.prompt.includes('NPC')&&paired.prompt.includes('group1'));
if(process.argv.includes('--sample'))writeFileSync('../RoseDiary-v77.box.json',JSON.stringify({format:'immajuju-box',version:77,code}));
console.log('PASS V77 · 175 copy combinations, isolated regex, styles, sections, hidden items, recipe round trip, NPC merge');
const dialog=a.makeScene(project.scene,'NPC',project.cast).pack;
for(const level of ['Lite','Balanced','Detailed','Strict'])for(let rounds=4;rounds<=8;rounds++){
 const options={level,budget:1800,notes:'เล่าผ่านมุมมองชา'};
 const fake=(name,sample)=>({...status,name,tags:[],css:'.zz-init{}',prompt:'แสดง '+sample,sample});
 const pieces=[{slot:'summary',pack:fake('summary','[rs_item:a|b]')},{slot:'footer',pack:fake('ท้าย','<foo_box>[foo_msg:คน|คำ|เวลา]</foo_box>')},{slot:'dialog',pack:dialog},{slot:'status',pack:status}];
 const {pack,report}=a.combine('ทดสอบ',pieces,rounds,options);
 assert(pack.prompt===report.prompt&&pack.prompt.includes('เมื่อครบ '+rounds+' รอบ'));
 assert(pack.prompt.indexOf('◆ กล่องสถานะ')<pack.prompt.indexOf('◆ ท้ายฉาก'));
 assert(pack.prompt.includes('1800')&&pack.prompt.includes(options.notes));
 assert.equal(pack.prompt.includes('foo_msg  3 ช่อง'),['Detailed','Strict'].includes(level));
 a.checkRubii(a.readPack(pack));
}
const issue=a.combine('ตรวจ',[{slot:'footer',pack:{...status,prompt:'[xx_code:1|2] [รูป](https://example.com)',sample:'<xx_box>[xx_code:1]'}}],4,{level:'Strict',budget:0,notes:''});
assert(issue.report.warnings.length>=3);
const sample78=a.combine('Rose Diary',[{slot:'dialog',pack:dialog},{slot:'status',pack:status}],4,{level:'Strict',budget:1800,notes:''});
assert(!sample78.pack.prompt.includes('เมื่อครบ 4 รอบ'));
if(process.argv.includes('--v78'))writeFileSync('../immajuju-v78-prompt.txt',sample78.pack.prompt);
console.log('PASS V78 levels, routing, warnings, rounds, source prompts');
const opts79={...a.standard,level:'Strict',profile:a.sample,rules:a.presets.slice(0,4)};
const draft79=JSON.parse(JSON.stringify({name:'ชา',items:['a','b'],rounds:4,master:opts79}));
const combined79=a.combine('ชา',[{slot:'status',pack:status},{slot:'dialog',pack:dialog}],4,a.settings(draft79.master));
a.checkRubii(a.readPack(combined79.pack));
assert.equal(combined79.pack.prompt,combined79.report.prompt);
for(const word of ['อีโก้','คชา','ความหึง','ความปากแข็ง','วันที่เหลือ','NPC'])assert(combined79.pack.prompt.includes(word));
for(let mode=0;mode<8;mode++){
 const r={...a.presets[0],mode};
 assert(a.profileText({},[r]).includes(a.modes79[mode]));
 assert(!a.profileText({},[{...r,on:false}]).includes(r.title));
}
assert.throws(()=>a.profileText({},[a.rule('ค่า','120')]));
assert.throws(()=>a.profileText({},[a.rule(),a.rule()]));
assert.throws(()=>a.profileText({},[{...a.rule(),down:'-1'}]));
assert.equal(a.profileText({},[]),'');
assert.throws(()=>a.combine('bad',[{slot:'dialog',pack:dialog}],4,{...opts79,profile:{name:'script'}}));
if(process.argv.includes('--v79'))writeFileSync('../immajuju-v79-example.txt',combined79.pack.prompt);
console.log('PASS V79 profile, 8 modes, JSON round trip, bounds, duplicates, disabled and Rubii guards');
const image80={group:'จิบิ',code:'happy',label:'ยิ้ม',on:true,url:'https://example.org/joy.png'};
const test80=(assets,imageCodes=true,pack=dialog)=>a.combine('test',[{slot:'dialog',pack}],4,{...opts79,assets,imageCodes}).pack;
const img80=test80([image80,{...image80,url:'https://example.org/private.jpg',on:false}]);
assert(!JSON.stringify(img80).includes('private.jpg'));
assert(img80.prompt.includes('[jupic_pic:happy]')&&!img80.prompt.includes(image80.url));
const rule80=img80.regex_rules.find(x=>x.name==='jupic-happy');
assert.equal('[jupic_pic:happy]'.replace(new RegExp(rule80.expression.slice(1,-2),'g'),rule80.replacement).includes(image80.url),true);
assert(test80([image80],false).prompt.includes(image80.url));
assert(test80([image80],true,{...dialog,css:dialog.css+'.jupic-box{color:red}'}).prompt.includes('[jupic2_pic:happy]'));
assert.throws(()=>test80([image80,image80]));
for(const url of ['http://x','https://a/"','https://a/script','https://x/a&b'])assert.throws(()=>test80([{...image80,url}]));
a.checkRubii(a.readPack(img80));
console.log('PASS V80 image modes, privacy, invalid URLs, collision, regex');
for(let mask=1;mask<128;mask++)for(const fold of [true,false]){
 const keys=a.rooms.filter((_,i)=>mask&(1<<i)).map(r=>r[0]);
 const {pack,html}=a.mind({...a.start81,keys,fold,palette:mask%4});
 assert.equal(pack.tags.length,keys.length+1);
 assert(!html.includes('<jumi_')&&!html.includes('$1'));
 assert(pack.prompt.includes(pack.sample));
 assert.equal(html.includes('<details>'),fold||keys.includes('secret'));
 a.checkRubii(pack);
}
console.log(a.mindFonts.length);for(const f of a.mindFonts)a.mind({...a.start81,font:f.id});
const foot81=a.mind({...a.start81,keys:a.rooms.map(x=>x[0]),person:'ชา',tone:'ปากแข็ง'}).pack;
const both81=a.combine('คู่',[{slot:'dialog',pack:dialog},{slot:'footer',pack:foot81},{slot:'footer',pack:foot81}],4,opts79);
assert(both81.pack.prompt.includes('<jumi2_box>'));
assert.throws(()=>a.mind({...a.start81,title:'<em>'}));
assert.throws(()=>a.mind({...a.start81,photo:'http://x'}));
if(process.argv.includes('--v81'))writeFileSync('../immajuju-v81-sample.json',JSON.stringify(foot81,null,2));
console.log('PASS V81 254 layouts, fonts, master and duplicate footer');
const b82={gauges:a.gauges82.slice(0,4),primary:1,photos:[0,1,2].map(n=>'https://example.org/p'+n+'.png')};
const apply82=(pack,text)=>pack.regex_rules.reduce((html,r)=>a.displayText(html,new RegExp(r.expression.slice(1,-2),'g'),r.replacement,r.target),text);
for(let n=0;n<=100;n++){
 const {pack,html}=a.mind({...a.start81,keys:[]},{...b82,gauges:[a.presets[0],{...a.presets[1],start:String(n)}]});
 assert(html.includes('width:'+n+'% !important'));
 assert(html.includes(b82.photos[n<34?0:n<67?1:2]));
 assert.equal(html.split('<img').length,2);
 assert(!html.includes('[jumi_'));
 assert.equal(apply82(pack,'[jumi_g2:101]'),'[jumi_g2:101]');
}
const {pack:g82}=a.mind(a.start81,b82);
const pair82=a.combine('test',[g82,g82].map(pack=>({pack,slot:'footer'})),4,opts79).pack;
assert(!apply82(pair82,pair82.sample).includes('_g2:'));
assert(pair82.prompt.includes('jumi2_g2'));
for(const start of ['-1','101','1.5','00'])assert.throws(()=>a.mind(a.start81,{...a.empty82,gauges:[{...a.presets[0],start}]}));
assert.throws(()=>a.mind(a.start81,{...b82,photos:['http://x','','']}));
assert.throws(()=>a.mind(a.start81,{...b82,gauges:[a.presets[0],a.presets[0]]}));
const sample82=a.mind({...a.start81,person:'ชา',tone:'ปากแข็ง หวงแต่ไม่ยอมรับ'},{...b82,photos:['','','']}).pack;
a.checkRubii(sample82);
if(process.argv.includes('--v82'))writeFileSync('../immajuju-v82-sample.json',JSON.stringify(sample82,null,2));
console.log('PASS V82 101 scores, mood images, limits, combined prefixes');
const conflict82=a.combine('warn',[{slot:'footer',pack:g82}],4,{...opts79,rules:[{...a.presets[0],start:'1'}]});
assert(conflict82.report.warnings.some(x=>x.includes('กฎสถานะต่างกัน')));
const set83={...a.start81,title:'มือถือส่วนตัว',person:'ชา',prefix:'juph',keys:[]};
for(let mask=1;mask<16;mask++)for(const live of [false,true])for(const fold of [false,true]){
 const ids=a.apps83.filter((_,i)=>mask&(1<<i)).map(x=>x.id);
 const {pack,html}=a.mind({...set83,fold},a.empty82,{ids,live});
 assert.equal(pack.regex_rules.length,ids.length);
 assert.equal(html.split('<details>').length-1,ids.length+Number(fold));
 assert(!html.includes('[juph_')&&!html.includes('$1'));
 assert(pack.prompt.includes(pack.sample));
 for(const app of a.apps83)assert.equal(pack.prompt.includes('juph_ph'+app.id),ids.includes(app.id));
 a.checkRubii(pack);
}
const sample83=a.mind(set83,a.empty82,a.full83).pack;
const mix83=a.mind(a.start81,b82,a.full83);
assert(!mix83.html.includes('[jumi_'));
const combo83=a.combine('มือถือ',[sample83,sample83].map(pack=>({slot:'footer',pack})),4,opts79);
assert(!apply82(combo83.pack,combo83.pack.sample).includes('[juph'));
assert(combo83.pack.prompt.includes('juph2_phsearch'));
assert(combo83.pack.prompt.includes('6 ช่อง (5 ขีด |)'));
if(process.argv.includes('--v83'))writeFileSync('../immajuju-v83-sample.json',JSON.stringify(sample83,null,2));
console.log('PASS V83 60 phone combinations, multi footer, prompt and prefix');
const set84={...set83,title:'บันทึกบนฟีด',prefix:'juso'};
const photos84=a.frames84.map((_,k)=>'https://example.org/juso-'+k+'.jpg');
for(let mask=1;mask<16;mask++)for(const live of [false,true])for(const fold of [true,false])for(const photos of [photos84,a.off84.photos]){
 const enabled=a.sections84.map((_,i)=>!!(mask&(1<<i)));
 const {pack,html}=a.mind({...set84,fold},a.empty82,a.off83,{enabled,live,photos,handle:'kacha.p',labels:a.defaults84});
 assert.equal(pack.regex_rules.length,enabled.filter(Boolean).length);
 assert.equal(html.split('<details>').length-1,pack.regex_rules.length+Number(fold));
 assert(!html.includes('[juso_')&&!html.includes('$1'));
 assert(pack.prompt.includes(pack.sample));
 photos84.forEach((url,k)=>assert.equal(JSON.stringify(pack).includes(url),photos===photos84&&enabled[k<2?k:3]));
 a.checkRubii(pack);
}
const sample84=a.mind(set84,a.empty82,a.off83,{...a.full84,handle:'kacha.p'}).pack;
const mix84=a.mind(a.start81,b82,a.full83,a.full84);
assert(!mix84.html.includes('[jumi_'));
const combo84=a.combine('โซเชียล',[sample84,sample84].map(pack=>({slot:'footer',pack})),4,opts79);
assert(!apply82(combo84.pack,combo84.pack.sample).includes('[juso'));
assert(combo84.pack.prompt.includes('juso2_igpost'));
for(const patch of [{handle:'<b>'},{photos:['http://a',...photos84]},{labels:['script',...a.defaults84]}])
 assert.throws(()=>a.mind(set84,a.empty82,a.off83,{...a.full84,...patch}));
if(process.argv.includes('--v84'))writeFileSync('../immajuju-v84-sample.json',JSON.stringify(sample84,null,2));
console.log('PASS V84 120 social combinations, image privacy, validation, merged prefixes');
const set85={...set83,title:'กระเป๋าของฉัน',prefix:'juba'};
const w85={...a.off85,enabled:true,rows:a.demo85};
assert.equal(a.ledger85(w85).balance,'449,970.00');
assert.equal(a.ledger85({...w85,opening:'0.10',rows:[{...a.demo85[0],amount:'0.20'}]}).balance,'0.30');
for(const opening of ['-1','1,00','4.555','1e4','','9999999999999'])assert.throws(()=>a.cents85(opening));
assert.throws(()=>a.ledger85({...w85,opening:'0'}));
for(const title of ['<b>','a|b','script',''])assert.throws(()=>a.ledger85({...w85,rows:[{...a.demo85[0],title}]}));
for(let n=0;n<=3;n++)for(let mask=0;mask<(1<<n);mask++)for(let palette=0;palette<4;palette++)for(const fold of [false,true]){
 const rows=a.demo85.slice(0,n).map((r,i)=>({...r,kind:mask&(1<<i)?'in':'out'}));
 const {pack,html}=a.mind({...set85,palette,fold},a.empty82,a.off83,a.off84,{...w85,rows});
 assert.equal(html.split('juba-cashline').length-1,3);
 assert.equal(html.split('ยังไม่มีรายการ').length-1,3-n);
 assert(!html.includes('[juba_')&&!html.includes('<juba_')&&!html.includes('$1'));
 assert(pack.prompt.includes(pack.sample));a.checkRubii(pack);
}
const sample85=a.mind(set85,a.empty82,a.off83,a.off84,w85).pack;
assert(sample85.sample.indexOf('05:10')<sample85.sample.indexOf('00:15'));
const mix85=a.mind(a.start81,b82,a.full83,a.full84,w85);
assert(!mix85.html.includes('[jumi_'));
const combo85=a.combine('บัญชี',[sample85,sample85].map(pack=>({slot:'footer',pack})),4,opts79);
assert(!apply82(combo85.pack,combo85.pack.sample).includes('[juba'));
assert(combo85.pack.prompt.includes('juba2_txout'));
if(process.argv.includes('--v85'))writeFileSync('../immajuju-v85-sample.json',JSON.stringify(sample85,null,2));
console.log('PASS V85 120 layouts, cents, history, limits, merged prefixes');
const set86={...set83,title:'กล่องข้อความ',prefix:'jusc',person:'ชา'};
const build86=(chat,fold=true)=>a.mind({...set86,fold},a.empty82,a.off83,a.off84,a.off85,chat);
for(let mask=1;mask<=7;mask++)for(let n=1;n<=5;n++)for(let status=0;status<=2;status++)for(const fold of [true,false]){
 const enabled=a.chats86.map((_,i)=>!!(mask&(1<<i)));
 const friends=Array.from({length:n},(_,i)=>a.speaker86('คน'+i,'นิ่ง'));
 const {pack,html}=build86({...a.full86,enabled,status,friends,tease:n%2===0},fold);
 assert.equal(pack.tags.length,1+enabled.filter(Boolean).length);
 assert.equal(pack.regex_rules.length,(enabled[0]?n+1:0)+(enabled[1]?5:0)+(enabled[2]?3:0));
 assert(!html.includes('[jusc_')&&!html.includes('<jusc_')&&!html.includes('$1'));
 assert.equal(html.includes('คน0'),enabled[0]);
 assert.equal(JSON.stringify(pack).includes('สไมล์'),enabled[2]);
 assert.equal(JSON.stringify(pack).includes('เพื่อนจำเป็น'),enabled[1]);
 if(enabled[2])assert(html.includes(a.statuses86[status||1]));
 assert(pack.prompt.includes(pack.sample));a.checkRubii(pack);
}
const sample86=build86(a.full86).pack;
assert.throws(()=>build86({...a.full86,group:'<b>'}));
assert.throws(()=>build86({...a.full86,friends:[a.full86.dm,a.full86.dm]}));
const mix86=a.mind(a.start81,b82,a.full83,a.full84,w85,a.full86);
assert(!mix86.html.includes('[jumi_'));
const combo86=a.combine('ห้องแชท',[{slot:'dialog',pack:dialog},...[sample86,sample86].map(pack=>({slot:'footer',pack}))],4,opts79);
assert(!apply82(combo86.pack,combo86.pack.sample).includes('[jusc'));
assert(combo86.pack.prompt.includes('jusc2_pal1'));
if(process.argv.includes('--v86'))writeFileSync('../immajuju-v86-sample.json',JSON.stringify(sample86,null,2));
console.log('PASS V86 210 layouts, hidden channels, dialogue and prefix merge');
const set87={...set83,title:'ชีวิตลับ',prefix:'jusl',person:'ชา'};
const build87=(life,fold=true)=>a.mind({...set87,fold},a.empty82,a.off83,a.off84,a.off85,a.off86,life);
for(let mask=1;mask<128;mask++)for(const fold of [true,false]){
 const enabled=a.lifeSections.map((_,i)=>!!(mask&(1<<i)));
 const {pack,html}=build87({...a.full87,enabled},fold);
 assert.equal(pack.regex_rules.length,enabled.filter(Boolean).length);
 assert.equal(html.split('<details>').length-1,pack.regex_rules.length+Number(fold));
 assert(!html.includes('[jusl_')&&!html.includes('<jusl_')&&!html.includes('$1'));
 a.lifeSections.forEach(({id},i)=>assert.equal(JSON.stringify(pack).includes('jusl_lf'+id),enabled[i]));
 assert(pack.prompt.includes(pack.sample));a.checkRubii(pack);
}
const modify87=(i,rows)=>({...a.full87,data:a.full87.data.map((v,j)=>j===i?rows:v)});
for(const bad of ['0','-1','1.5',''])assert.throws(()=>build87(modify87(5,[['วัน',bad,'0']])));
assert.throws(()=>build87(modify87(5,[['วัน','120','121']])));
assert.throws(()=>build87(modify87(1,[['ชื่อ','x','y'],['ชื่อ','z','k']])));
assert.throws(()=>build87(modify87(6,[['<b>','x']])));
assert(build87(modify87(5,[['ทริป','120','30']])).html.includes('width:25%'));
assert.deepEqual(a.advance87(3,120,0,2),{count:5,left:120});
assert.deepEqual(a.advance87(3,120,2,1),{count:1,left:118});
assert.deepEqual(a.advance87(3,1,2,0),{count:0,left:0});
const sample87=build87(a.full87).pack;
const mix87=a.mind(a.start81,b82,a.full83,a.full84,w85,a.full86,a.full87);
assert(!mix87.html.includes('[jumi_'));
const combo87=a.combine('ทดสอบ',[sample87,sample87].map(pack=>({slot:'footer',pack})),4,opts79);
assert(!apply82(combo87.pack,combo87.pack.sample).includes('[jusl'));
assert(combo87.pack.prompt.includes('jusl2_lfradar'));
if(process.argv.includes('--v87'))writeFileSync('../immajuju-v87-sample.json',JSON.stringify(sample87,null,2));
console.log('PASS V87 254 layouts, daily reset, countdown, validation, merged prefixes');
const paint={accent:'#724053',ink:'#332233',bg:'#fff1f8',font:'mali',border:2,shadow:8};
const design88={layout:2,motion:2,order:[6,5,4,3,2,1,0],styles:Object.fromEntries(a.categories.map((x,i)=>[i,paint]))};
for(const [palette,t] of a.themes.entries())for(let layout=0;layout<4;layout++)for(let motion=0;motion<4;motion++){
 const args=[{...a.start81,palette,font:t[4]},b82,a.full83,a.full84,w85,a.full86,a.full87,{...design88,layout,motion}];
 const {pack,html}=a.mind(...JSON.parse(JSON.stringify(args)));
 a.checkRubii(pack);
 assert(pack.sample.startsWith('<jumi_box><jumi_mask>'));
 assert(pack.prompt.includes(pack.sample));
 assert(html.indexOf('jumi-paint6')<html.indexOf('jumi-paint0'));
 for(let i=0;i<7;i++)assert(html.includes('jumi-paint'+i));
 assert(!html.includes('[jumi_'));
 assert(pack.css.lastIndexOf('@import')<pack.css.indexOf('.jumi-init'));
}
const sample88=a.mind({...a.start81,title:'เรื่องหลังฉาก',person:'ชา',font:'trirong',palette:5,keys:['mask','inner']},{...b82,photos:['','','']},{ids:['search'],live:false},a.off84,a.off85,a.off86,a.off87,{...design88,styles:{4:paint}}).pack;
const pair88=a.combine('สองธีม',[sample88,sample88].map(pack=>({slot:'footer',pack})),4,opts79);
assert(pair88.pack.css.includes('@keyframes jumi2-reveal88'));
assert(pair88.pack.sample.includes('jumi2_phsearch'));
assert.throws(()=>a.mind(a.start81,a.empty82,a.off83,a.off84,a.off85,a.off86,a.off87,{...design88,order:[1,1]}));
if(process.argv.includes('--v88'))writeFileSync('../immajuju-v88-sample.json',JSON.stringify(sample88,null,2));
console.log('PASS V88 192 styles, 7 categories, font order, recipe restore and merged prefixes');
const draft89={recipe:a.preset89(0),id:'test'};
let h89={past:[],now:draft89,future:[]};
for(let i=0;i<a.presets89.length;i++)for(let n=0;n<a.themes.length;n++){
 const r=a.theme89(a.preset89(i,{...a.start81,person:'ชา'}),n);
 const {pack,html}=a.mind(...JSON.parse(JSON.stringify(r)));
 assert(pack.name.includes('ชา'));assert(pack.prompt.includes(pack.sample));
 assert(!html.includes('[jumi_'));a.checkRubii(pack);
 h89=a.edit89(h89,{recipe:r,id:'test'});
}
assert.equal(h89.past.length,40);
const back89=a.travel89(h89,false);
assert.deepEqual(a.travel89(back89,true),h89);
assert.equal(a.edit89(back89,draft89).future.length,0);
if(process.argv.includes('--v89'))writeFileSync('../immajuju-v89-sample.json',JSON.stringify(a.mind(...a.preset89(0,{...a.start81,person:'ชา'})).pack,null,2));
console.log('PASS V89 six presets × twelve themes, undo, redo, branch, history cap');
const recipe90=[{...set87,keys:['inner']},b82,a.full83,a.full84,w85,a.full86,a.full87,a.base88];
const pack90=a.mind(...recipe90).pack;
assert.deepEqual(a.inspect90(pack90,pack90.sample),[]);
const sim90=a.simulate90(recipe90,pack90,a.turns90);
for(const t of sim90)assert.deepEqual(a.inspect90(pack90,t.sample,t.sample),[]);
assert.equal(sim90[0].balance,'449,959.75');
assert.equal(sim90[1].balance,sim90[0].balance);
assert.equal(sim90[2].balance,'449,979.75');
assert.equal(sim90[2].left,119);
assert.equal(sim90[2].count,1);
assert.equal(sim90[2].scores[1],22);
assert(sim90[0].sample.includes('449,959.75'));
assert(sim90[2].sample.includes('jusl_lfdays:119|99'));
assert(a.inspect90(pack90,pack90.sample,sim90[2].sample).length>=3);
for(const bad of [pack90.sample.slice(0,-2),pack90.sample.replace('jusl_lfradar:', 'jusl_lfradar:x|'),pack90.sample.replace('jusl_g1:95','jusl_g1:120'),pack90.sample.replace('</jusl_inner>','')])assert(a.inspect90(pack90,bad).length>0);
assert(a.review90(recipe90,pack90,{notes:'ห้ามส่ง Footer'}).some(n=>n.tab===1));
const tooMuch=a.simulate90(recipe90,pack90,[{money:'-999999',days:'200',delta:'500',count:'2'}])[0];
assert.equal(tooMuch.left,0);assert.equal(tooMuch.balance,'449,970.00');assert.equal(tooMuch.scores[1],25);
assert(tooMuch.warnings.length>=2);
const demo90=[{...set87,keys:['inner']},{...b82,photos:['','','']},a.off83,a.off84,w85,a.off86,{...a.full87,enabled:[false,false,false,false,true,true,false]},a.base88];
const sample90=a.mind(...demo90).pack;
if(process.argv.includes('--v90')){
 writeFileSync('../immajuju-v90-sample.json',JSON.stringify(sample90,null,2));
 writeFileSync('../immajuju-v90-rounds.txt',a.simulate90(demo90,sample90,a.turns90).map((r,i)=>'รอบ '+(i+1)+'\n'+r.sample).join('\n\n'));
}
console.log('PASS V90 state transitions, money, invalid, incomplete, conflicts and limits');
assert(a.inspect90(sample90,sample90.sample.replace('120|100','30|90')).some(x=>x.includes('เปอร์เซ็นต์')));
for(let mask=1;mask<128;mask++)for(const still of [true,false]){
 const {pack,cards}=a.sound91({...a.start91,still,items:a.start91.items.map((x,i)=>({...x,on:!!(mask&(1<<i))}))});
 a.checkRubii(a.readPack(pack));
 assert.equal(cards.length,pack.tags.length);
 assert.equal((pack.css.match(/@keyframes/g)||[]).length,still?0:cards.length);
 assert(!/@keyframes[^}]*%|script|dashed|dotted/i.test(JSON.stringify(pack)));
 for(const [i,[key]] of a.effects91.entries()){
  const on=!!(mask&(1<<i));
  for(const t of [pack.sample,pack.prompt])assert.equal(t.includes('<vx_'+key+'>'),on);
  assert.equal(pack.css.includes('.vx-'+key+'{'),on);
  assert.equal(pack.tags.some(t=>t.name==='vx_'+key),on);
 }
}
for(const f of a.soundFonts)a.sound91({...a.start91,font:f.id});
assert.throws(()=>a.sound91({...a.start91,items:a.start91.items.map(x=>({...x,on:false}))}));
assert.throws(()=>a.sound91({...a.start91,items:a.start91.items.map(x=>({...x,text:'script'}))}));
const sample91=a.sound91(a.start91).pack;
const pair91=a.combine('test',[{slot:'status',pack:status},{slot:'dialog',pack:dialog},{slot:'dialog',pack:sample91},{slot:'dialog',pack:sample91},{slot:'footer',pack:sample90}],4,opts79).pack;
assert(pair91.prompt.includes('<vx2_loud>'));
assert(pair91.css.includes('@keyframes vx2-loud-fx'));
a.checkRubii(pair91);
if(process.argv.includes('--v91'))writeFileSync('../immajuju-v91-sample.json',JSON.stringify(sample91,null,2));
console.log('PASS V91 254 configurations, duplicate prefix, fonts',a.soundFonts.length);
for(let rounds=4;rounds<=8;rounds++)for(let theme=0;theme<3;theme++)for(let i=0;i<8;i++){
 const m=a.memory92({...a.default92,rounds,theme,open:!!(i&4),bond:!!(i&1),thread:!!(i&2)});
 a.checkRubii(a.readPack(m));
 assert.equal(m.sample.split('<rs_line>').length-1,rounds);
 assert(!/script|dashed|dotted|<summary[^>]*>[^<]*<div/i.test(JSON.stringify(m)));
}
const m92=a.memory92(a.default92),piece92={slot:'summary',pack:m92};
const fx94=[sample91,a.sound91({...a.start91,frequency:2}).pack].map(pack=>({slot:'dialog',pack}));
assert(a.combine('x',fx94,4,a.standard).report.warnings.some(w=>w.includes('ความถี่เสียง')));
for(let n=4;n<=8;n++)for(const full of [true,false]){
 const list=full?[piece92,{slot:'footer',pack:sample90},{slot:'status',pack:status},{slot:'dialog',pack:dialog},...fx94,piece92]:[piece92];
 const z=a.combine('Memory',list,n,{...a.standard,compact:true,fx:a.fx94[0]});
 assert(z.pack.prompt.includes('เฉพาะรอบ 0'+n));
 assert.equal(z.pack.sample.match(/<rs\d*_turn>/g).length,1);
 assert.equal(z.pack.sample.match(/<rs_line>/g).length,n);
 if(full){assert(z.report.saved>0);assert(!z.pack.prompt.includes('ไม่เกิน 3 จุดต่อเทิร์น'))}
 for(let t=1;t<=n;t++){
  const r=a.scene93(z.blocks,t,n);
  assert.equal(r.sample.includes('<rs_book>'),t===n);
  assert(r.sample.includes('<rs_turn>0'+t+'</rs_turn>'));
  assert.deepEqual(r.inspect(r.sample),[]);
  assert(r.inspect(r.sample.replace('</rs_turn>','')).length);
  assert(r.inspect(r.sample.replace('<rs_turn>0'+t,'<rs_turn>99')).length);
  if(t===n)assert(r.inspect(r.sample.replace(/<rs_line>.*?<\/rs_line>/,'')).length);
 }
 if(process.argv.includes('--v94')&&full&&n===4){
  const demo=a.combine('Rose Memory',[{slot:'status',pack:status},{slot:'dialog',pack:dialog},fx94[0],{slot:'footer',pack:sample90},piece92],4,a.standard).pack;
  writeFileSync('../immajuju-v94-sample.json',JSON.stringify(demo,null,2));
 }
}
console.log('PASS V92–94 120 designs, 60 scene rounds, prompt conflicts');
const fields93=a.scene93([{name:'A',slot:'footer',sample:'<ft_box>[ft_row:a|b]</ft_box>',prompt:''}],1,4);
assert(fields93.inspect('<ft_box>[ft_row:a]</ft_box>').some(v=>v.includes('2 ช่อง')));
assert(fields93.inspect('<ft_box>[ft_row:a|b]</ft_box><rs_book></rs_book>').length);
if(process.argv.includes('--v94'))writeFileSync('../immajuju-v92-memory.json',JSON.stringify(m92,null,2));
const theme95={...a.blank95(),font:'mali',still:true,colors:{'#fff1f6':'#123456'}};
const edited95=a.style95(piece92,'key',theme95);
assert(edited95.pack.css.includes('#123456'));
assert(!piece92.pack.css.includes('#123456'));
assert.equal(a.style95(piece92,'key',{...theme95,locks:['key']}),piece92);
const still95=a.style95(fx94[0],'x',theme95);
assert(!still95.pack.css.includes('animation:'));
for(const font of a.fonts95){
 const c=a.combine('Rose',[a.style95(piece92,'key',{...theme95,font:font.id}),still95],8,a.standard);
 a.checkRubii(a.readPack(c.pack));
 assert(c.pack.css.includes('#123456'));
}
let d95={name:'A',rounds:4,items:['key']};
for(let i=1;i<=7;i++)d95=a.next95({...d95,name:'Test'+i},d95);
assert.equal(d95.history.length,5);
assert.equal(d95.history[0].recipe.name,'Test6');
assert(!('history' in d95.history[0].recipe));
console.log('PASS V95 themes, locked pieces, fonts, history',a.fonts95.length);
const fact98={...a.initial98,started:true,matched:true,value:4};
for(let i=0;i<10;i++)for(let gate=0;gate<4;gate++)for(let skin=0;skin<4;skin++)for(const fold of [true,false]){
 const s={...a.preset98(i),gate,skin,fold,limit:4,enabled:true};
 const p=a.event98(s);a.checkRubii(a.readPack(p));
 assert.equal(a.evaluate98(s,fact98),'ปลดล็อก');
 for(const x of [{started:false},{matched:false},{cancelled:true},...(s.once?[{claimed:true}]:[])])
  assert.notEqual(a.evaluate98(s,{...fact98,...x}),'ปลดล็อก');
 if(gate)assert.notEqual(a.evaluate98(s,{...fact98,value:gate===1?3:5}),'ปลดล็อก');
 assert(!/script|dashed|dotted|<summary[^>]*>[^<]*<div/i.test(JSON.stringify(p)));
}
const event98={...a.preset98(7),enabled:true};
for(const patch of [{enabled:false},{image:'http://bad.com/x'},{name:'script'},{reward:'<b>'},{prefix:'-1'}])assert.throws(()=>a.event98({...event98,...patch}));
const ev98={slot:'event',pack:a.event98(event98)};
const test98=a.combine('ทดสอบ',[{slot:'status',pack:status},{slot:'dialog',pack:dialog},ev98,ev98,{slot:'footer',pack:sample90},piece92],4,opts79);
assert(test98.pack.prompt.includes('<ev82_event>'));
for(const active of [true,false]){
 const sc=a.scene93(test98.blocks,4,4,active);
 assert.equal(sc.sample.includes('ev82_event'),active);
 assert.deepEqual(sc.inspect(sc.sample),[]);
}
const gated=a.combine('รอบ',[{slot:'event',pack:a.event98({...event98,gate:2})}],4,a.standard);
assert.equal(a.scene93(gated.blocks,2,4,true).sample,'');
assert(a.scene93(gated.blocks,3,4,true).sample);
if(process.argv.includes('--v98'))writeFileSync('../immajuju-v98-event.json',JSON.stringify(ev98.pack,null,2));
console.log('PASS V97–98 320 designs, eligibility, repeats, cancellation, expiry, hidden scenes and prefix collisions');
