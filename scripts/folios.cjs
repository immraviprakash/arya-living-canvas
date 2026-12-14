const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const [width,height] of [[1440,900],[390,844]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width===390})
 await p.goto(require('node:url').pathToFileURL(process.cwd()+'/preview/index.html').href)
 p.setDefaultTimeout(5000)
 for(const id of ['mythology','moral-stories']){
 await p.evaluate(id=>document.getElementById(id).scrollIntoView(),id)
 const keys=p.locator('#'+id+' .folio-nav button')
 for(const k of [0,1,2,3,4,2,0]){
 if(width===390)await keys.nth(k).tap()
 else await keys.nth(k).click()
 await p.waitForFunction(([id,k])=>document.querySelectorAll('#'+id+' .folio-nav button')[k].getAttribute('aria-current')==='true',[id,k])
 await p.waitForTimeout(390)
 }
 await keys.first().focus()
 await p.keyboard.press('End')
 await p.waitForFunction(id=>document.querySelectorAll('#'+id+' .folio-nav button')[4].getAttribute('aria-current')==='true',id)
 console.log(width,id,'forward, reverse, End passed')
 }
 const values=await p.evaluate(async()=>{
 const el=document.getElementById('merchandise'),h=el.querySelector('h2 svg'),y=el.offsetTop
 let vals=[]
 for(const f of [.36,.46,.56]){
 scrollTo(0,y+f*(el.offsetHeight-innerHeight))
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 vals.push(h.getBoundingClientRect().top)
 }
 return vals
 })
 console.log(width,values)
 assert(Math.max(...values)-Math.min(...values)<2)
 await p.close()
 }
 }finally{await browser.close()}
})()
