// Run with node scripts/check-mine.mjs. Vite is provided by Astro 5.
import {build} from 'vite';
const output=await build({configFile:false,logLevel:'silent',build:{write:false,minify:false,lib:{entry:'scripts/check-mine.ts',formats:['es']}}});
try{await import('data:text/javascript;base64,'+Buffer.from(output[0].output[0].code).toString('base64'))}
catch(error){console.error(error.message);process.exitCode=1}
