// The speaker marker belongs to the sample only. Rubii selects by rule.target.
export function displayText(html:string,re:RegExp,replacement:string,target:string){
  const marked=/(?:^|\n)\{\{(?:char|user)\}\} · /.test(html);
  if(re.source.includes('<npc_dialog>'))return html.split('\n').map(line=>line.startsWith('{{user}} · ')?line:line.replace(re,replacement)).join('\n');
  const textOnly=(s:string)=>s.split(/(<[^>]*>)/g).map((text,i)=>i%2?text:text.replace(re,replacement)).join('');
  if(!marked)return textOnly(html);
  return html.split('\n').map(line=>{
    const side=line.startsWith('{{user}} · ')?'user':'character';
    const match=target==='both'||target==='all'||(target==='char'?'character':target)===side;
    return match?textOnly(line):line;
  }).join('\n');
}
