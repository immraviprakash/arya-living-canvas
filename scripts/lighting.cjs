const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs")
;(async()=>{
 const b=await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]})
 try{
 const out=[]
 for(const file of [process.env.ARYA_BASE,"preview/index.html"].filter(Boolean)){
 const p=await b.newPage({viewport:{width:1280,height:800}})
 await p.goto(require('node:url').pathToFileURL(require("node:path").resolve(file)).href)
 await p.waitForTimeout(2000)
 const data=await p.evaluate(async()=>{
 let reads=0
 const get=Element.prototype.getBoundingClientRect
 Element.prototype.getBoundingClientRect=function(){if(this.matches('.room'))reads++;return get.call(this)}
 const frame=()=>new Promise(r=>requestAnimationFrame(r))
 const title=document.querySelector('#cover h1'),scene=document.querySelector('#scene')
 const start=get.call(title),before=scene.style.getPropertyValue('--optic-x')
 for(let i=0;i<30;i++){
 document.querySelector('#cover').dispatchEvent(new PointerEvent('pointermove',{clientX:200+30*i,clientY:100,pointerType:'mouse'}))
 await frame()
 }
 const end=get.call(title)
 return {reads,moved:scene.style.getPropertyValue('--optic-x')!==before,titleShift:Math.abs(start.x-end.x)+Math.abs(start.y-end.y)}
 })
 console.log(file,data)
 out.push(data)
 if(file==='preview/index.html'){
 assert(data.moved&&!data.titleShift&&data.reads===0)
 await p.locator('.scroll').click()
 await p.waitForFunction(()=>document.getElementById('about').dataset.identity==='settled')
 const h=p.locator('.bio h2')
 const r=await h.boundingBox()
 await p.mouse.move(r.x+r.width*.34,r.y+r.height*.27)
 await p.waitForTimeout(350)
 assert(await h.evaluate(e=>e.hasAttribute('data-playing')))
 await p.mouse.wheel(0,25)
 await p.waitForTimeout(950)
 assert(await h.evaluate(e=>!e.hasAttribute('data-playing')&&getComputedStyle(e).transform==='none'))
 for(const id of ['bakbak','farmlicious','promotional','digital-art','sketches']){
 const delta=await p.evaluate(async id=>{
 const e=document.getElementById(id),h=e.querySelector('h2')
 const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 scrollTo(0,e.offsetTop+90);await wait()
 const a=h.getBoundingClientRect().top+scrollY
 scrollBy(0,36);await wait()
 return Math.abs(h.getBoundingClientRect().top+scrollY-a)
 },id)
 assert(delta<.02,id+' '+delta)
 }
 console.log('Piano release and five settled chapter positions passed')
 }
 await p.close()
 }
 if(out.length===2)fs.writeFileSync('docs/lighting.json',JSON.stringify(out,null,2))
 }finally{await b.close()}
})()
