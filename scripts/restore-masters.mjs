// Offline handover utility. The application never imports this module.
import {readFileSync,existsSync,copyFileSync,constants} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
const entries=JSON.parse(readFileSync(resolve(root,'masters/index.json'),'utf8'))
function pathFor(name,folder){
 const path=resolve(root,name)
 if(!path.startsWith(resolve(root,folder)+sep))throw Error('Invalid asset path '+name)
 return path
}
function verify(path,expected){
 if(createHash('sha256').update(readFileSync(path)).digest('hex')!==expected)throw Error('Checksum mismatch '+path)
}
const jobs=entries.map(({master,stored,sha256})=>{
 const dest=pathFor(master,'masters')
 const source=stored===master?dest:pathFor(stored,'public')
 verify(source,sha256)
 if(existsSync(dest))verify(dest,sha256)
 return {source,dest,sha256}
})
let copied=0
for(const {source,dest,sha256} of jobs){
 if(!existsSync(dest)){copyFileSync(source,dest,constants.COPYFILE_EXCL);copied++}
 verify(dest,sha256)
}
console.log('Verified',jobs.length,'master files. Restored',copied)
