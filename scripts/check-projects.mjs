import {build} from 'esbuild';
import assert from 'node:assert/strict';
const bundle=await build({stdin:{contents:`export * from './src/utils/projectShelf';export * from './src/lib/projectSync';export * from './src/utils/dialogProject';`,resolveDir:process.cwd()},format:'esm',platform:'node',bundle:true,write:false});
const {syncProjects,entry,readShelf,mergeShelf,encode,fresh,inspect,backup}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
const p=fresh();p.cast.on=true;p.cast.people=[structuredClone(p.cast.guest)];p.cast.people[0].v.speaker='ชา';p.cast.people[0].aliases='พี่ชา';
const x=entry('ร่าง','ทดสอบ','เพื่อน',encode(p)),k=x.rev;
const base={[k]:x},trash={[k]:{...x,trash:true,rev:'T'.repeat(21)}};
assert.deepEqual(inspect(readShelf(JSON.parse(JSON.stringify(base)))[k]),p);
assert.equal(await backup(p,'ฉาก').text(),encode(p));
assert.deepEqual(mergeShelf(base,base,trash),trash);
assert.deepEqual(mergeShelf(trash,base,trash),base);
assert.throws(()=>readShelf({bad:x}));
const other={[k]:entry('งาน','ใหม่','',x.data)};
assert.equal(Object.keys(mergeShelf(base,trash,other)).length,2);
let row=null,race=false;
const db={from(t){assert.equal(t,'juju_projects_v76');let mode='',payload,rev;
 return {select(){if(!mode)return this;
 if(race){race=false;row={revision:row.revision+1,entries:other};return {data:[]}}
 if(mode==='update')assert.equal(rev,row.revision);
 row={revision:1,...payload};return {data:[{revision:row.revision}]}},
 eq(field,value){if(field==='owner_id')assert.equal(value,'u');else rev=value;return this},
 maybeSingle(){return {data:row}},insert(x){assert.equal(x.owner_id,'u');mode='insert';payload=x;return this},update(x){mode='update';payload=x;return this}}
}};
assert.deepEqual(await syncProjects(db,'u',{},base),base);
assert.deepEqual(await syncProjects(db,'u',{},{}),base);
race=true;
const out=await syncProjects(db,'u',base,trash);
assert.equal(Object.keys(out).length,2);
assert.deepEqual(out[k],other[k]);
assert.equal(row.revision,3);
assert.deepEqual(await syncProjects(db,'u',out,out),out);
console.log('PASS V76 · draft restore, backup, trash, recovery, mock cloud insert/pull, conflict copy and revision retry');
