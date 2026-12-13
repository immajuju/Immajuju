import {displayText} from './dialogText';
import type { RubiiStylePackV1 } from './rubiiStylePack';

// Keep user-provided regex work off the UI thread. The caller enforces a timeout.
self.onmessage=({data:p}:MessageEvent<RubiiStylePackV1>)=>{
  try {
    let html=p.sample.trim() || p.tags.map(t=>'<'+t.name+'>ตัวอย่าง</'+t.name+'>').join('\n') || '“ตัวอย่างบทพูด”';
    const bound=(s:string)=>{
      if(s.length>240000)throw Error();
      return s;
    };
    for(const r of p.regex_rules){
      if(!r.enabled||r.scope!=='source')continue;
      const i=r.expression.lastIndexOf('/');
      html=bound(html.replace(new RegExp(r.expression.slice(1,i),r.expression.slice(i+1)),r.replacement));
    }
    for(const t of p.tags){
      const key=t.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      html=bound(html.replace(new RegExp('<'+key+'>([\\s\\S]*?)</'+key+'>','gi'),(_,body)=>t.html.replaceAll('$1',()=>body)));
    }
    for(const r of p.regex_rules){
      if(!r.enabled||r.scope!=='display')continue;
      const i=r.expression.lastIndexOf('/');
      const re=new RegExp(r.expression.slice(1,i),r.expression.slice(i+1));
      html=bound(displayText(html,re,r.replacement,r.target));
    }
    html=html.replaceAll('{{char}} · ','Char · ').replaceAll('{{user}} · ','User · ');
    self.postMessage(html.replace(/\n(?=(?:Char|User) · )/g,'<br>'));
  }catch{self.postMessage(null)}
};
