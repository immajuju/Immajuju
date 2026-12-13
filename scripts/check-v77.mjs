import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const modules=['data/stickerPartsCatalog','data/stickerBoxShells','utils/stickerRecipes','utils/stickerShellGenerator','utils/fontPairings','utils/vaultPack','utils/dialogProject','utils/dialogStudio','utils/rubiiStylePack'];
const b=await build({stdin:{contents:modules.map(m=>"export * from './src/"+m+"'").join(';'),resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const a=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
const parts=a.INITIAL_VERIFIED_STICKERS;
const recipe={shellId:'diary',boxTitle:'Rose Diary',cornerEmoji:'♡',stickers:parts,surfaceId:'vintage-paper',accentColor:'#91385e',secondaryColor:'#714d99',borderKind:'solid',borderWidth:1.5,borderColor:'#cd8da1',glowSize:0,glowColor:'#cd8da1',transparentBox:false,bgPatternId:'',bgImageUrl:'',bgOverlayOpacity:45,borderRadius:16,motionKind:'none',motionSpeed:2,fontPairId:'sweet-coquette',headingFontId:'mali',bodyFontId:'mali',splitFontMode:false,enableFooterGuardRegex:false,packNameCustom:'',packIntroCustom:'',packAuthor:'immajuju',density:'normal',collapsible:false,room:'light'};
function copy(s){return {...s,id:s.id+'_copy1',origin:s.id,shortKey:s.shortKey+'c1',ink:'#883344',section:'รายละเอียด',face:'anuphan',enabled:true}}
function generate(shell,activeStickers){return a.generateVerifiedShellBundle({...recipe,activeStickers,shell,prefix:'xx',surface:{id:'vintage-paper',bg:'#fffbff',cardBg:'#fff8fa',ink:'#443344',muted:'#665566'},fontPair:a.getFontPairPreset(recipe.fontPairId)})}
assert.deepEqual(a.decodeRecipe(a.encodeRecipe(recipe),recipe),recipe);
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
