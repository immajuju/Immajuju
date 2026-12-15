import {readdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
const files=readdirSync('scripts').filter(f=>/^check(?:-|\d).*\.mjs$/.test(f)).sort()
for(const file of files){
 console.log('→',file)
 const result=spawnSync(process.execPath,['scripts/'+file],{stdio:'inherit'})
 if(result.status!==0)process.exit(result.status||1)
}
console.log('PASS',files.length,'test suites')
