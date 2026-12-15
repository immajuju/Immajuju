import {a,output} from './harness115.mjs'
import assert from 'node:assert/strict'
const k=a.kit118(0)
for(let n=0;n<a.effects115.length;n++){
 const f={...a.fx115(n),delay:.5,power:4}
 k.studio116.fx={box:f,open:f,mindinner:f,'detail:mindwish':f,album115:f}
 const p=output(k)
 if(n)for(const target of ['outer115','show115','item115','detail115','chibi115'])assert(p.css.includes(target))
 assert(!p.css.includes('undefined'))
}
k.studio116.paused=true
assert(output(k).css.includes('animation-play-state:paused'))
k.studio116.fx.box.id=44
assert.throws(()=>output(k))
console.log('PASS V115')
