const {chromium}=require('playwright'),assert=require('node:assert/strict'),sharp=require('sharp'),fs=require('node:fs')
const local=f=>require('node:url').pathToFileURL(require('node:path').resolve(f)).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[],report=[]
 for(const [width,height] of [[1440,900],[390,844]]){
 let base=[]
 for(const file of [...(process.env.ARYA_BASE?[process.env.ARYA_BASE]:[]),'preview/index.html']){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<500})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,130))})
 p.on('requestfailed',r=>errors.push(r.url().slice(0,100)))
 p.setDefaultTimeout(7000)
 await p.goto(local(file))
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))})
 await p.waitForTimeout(1720)
 const ids=await p.evaluate(()=>[...document.querySelectorAll('main section')].map(e=>e.id))
 assert.equal(ids.length,13)
 for(const [k,id] of ids.entries()){
 await p.evaluate(id=>document.getElementById(id).scrollIntoView(),id)
 if(k===1)await p.waitForFunction(()=>document.querySelector('#about').dataset.identity==='settled')
 await p.waitForTimeout(k===12?1350:175)
 const boxes=await p.evaluate(id=>[...document.getElementById(id).querySelectorAll('h1,h2,.piece')].map(e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}),id)
 const shot=await sharp(await p.screenshot()).raw().toBuffer()
 if(file===process.env.ARYA_BASE){base.push({boxes,shot});continue}
 if(base.length){
 let diff=0
 for(let j=0;j<shot.length;j++)if(Math.abs(shot[j]-base[k].shot[j])>3)diff++
 report.push({width,id,geometry:JSON.stringify(boxes)===JSON.stringify(base[k].boxes),channelsChanged:diff,total:shot.length})
 }
 }
 if(file!==process.env.ARYA_BASE){
 const summary=await p.evaluate(()=>({images:document.images.length,missing:[...document.images].filter(e=>!e.naturalWidth||!e.alt||!e.width||!e.hasAttribute('height')).length,broken:[...document.links].filter(e=>e.hash&&!document.getElementById(e.hash.slice(1))).length,overflow:document.documentElement.scrollWidth>innerWidth}))
 console.log(width,summary)
 assert(!summary.missing&&!summary.broken&&!summary.overflow)
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.locator('.mark').click()
 await p.locator('.scroll').click()
 await p.waitForFunction(()=>document.activeElement.id==='about')
 assert.equal(await p.locator('#step, [aria-label="Previous chapter"], [aria-label="Next chapter"]').count(),0)
 await p.locator('#menu').click()
 await p.locator('#index a[href="#bakbak"]').click()
 await p.waitForFunction(()=>document.activeElement.id==='bakbak')
 await p.locator('#menu').click()
 await p.locator('#index a[href="#about"]').click()
 await p.waitForFunction(()=>document.activeElement.id==='about')
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.setViewportSize({width:844,height:390})
 await p.waitForTimeout(450)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('.bio h2').getBoundingClientRect().width>0))
 }
 await p.close()
 }
 }
 if(report.length){fs.writeFileSync('docs/regression.json',JSON.stringify(report,null,2));console.log(report.filter(x=>!x.geometry||x.channelsChanged>0))}
 assert.deepEqual(errors,[])
 console.log('Release checks passed')
 }finally{await b.close()}
})()
