import fs from 'node:fs'
const html=fs.readFileSync('preview/index.html','utf8')
const source=html.replaceAll('../public/','./').replace(/ srcset="[^"]*"/g,'').replace(/\.\/(art\/\d+(?:-sm\.webp|-detail\.webp|-print\.webp|\.jpg)|static\.webp|portrait\.webp|portfolio\.pdf)/g,(_,file)=>{
 const mime=file.endsWith('pdf')?'application/pdf':file.endsWith('jpg')?'image/jpeg':'image/webp'
 return 'data:'+mime+';base64,'+fs.readFileSync('public/'+file).toString('base64')
}).replace('" download>Portfolio PDF','" download="Arya-Kambli.pdf">Portfolio PDF')
fs.writeFileSync('Arya-Portfolio-V3.0.html',source)
