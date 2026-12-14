import fs from 'node:fs'
import {exhibition} from '../src/exhibition.ts'
const data=JSON.parse(fs.readFileSync('manifest.json','utf8'))
for(const section of exhibition().matchAll(/<section[^>]*id="([^"]+)"[^>]*>(.*?)<\/section>/gs)){
 let index=0
 for(const found of section[2].matchAll(/data-id="(\d+)"/g)){
  const id=found[1],item=data[id]
  item.exhibition={chapter:section[1],sequence:++index,thumbnail:fs.existsSync('public/art/'+id+'-sm.webp')?'/art/'+id+'-sm.webp':null,nativeInspection:false}
 }
}
fs.writeFileSync('manifest.json',JSON.stringify(data,null,2))
