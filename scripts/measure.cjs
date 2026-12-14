const {chromium}=require('playwright'),fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 await page.addInitScript(()=>{
 window.stats={lcpMs:null,cls:0,events:[]}
 for(const type of ['largest-contentful-paint','layout-shift','event']){
  new PerformanceObserver(list=>{
   for(const e of list.getEntries()){
    if(type==='largest-contentful-paint')stats.lcpMs=Math.round(e.startTime)
    if(type==='layout-shift'&&!e.hadRecentInput)stats.cls+=e.value
    if(type==='event'&&e.interactionId)stats.events.push([e.name,e.duration])
   }
  }).observe({type,buffered:true,durationThreshold:16})
 }
 })
 await page.goto(require('node:url').pathToFileURL(process.cwd()+'/preview/index.html').href)
 await page.waitForTimeout(1800)
 await page.locator('#menu').click()
 await page.keyboard.press('Escape')
 const results=await page.evaluate(async()=>{
  const gl=document.querySelector('canvas').getContext('webgl2')
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  const renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'Unknown'
  const frame=()=>new Promise(r=>requestAnimationFrame(r))
  async function sample(id,distance){
   const y=document.querySelector(id).offsetTop
   scrollTo(0,y);await frame();await frame()
   const start=await frame(),intervals=[]
   let t=start
   for(let i=1;i<=60;i++){
    scrollTo(0,y+distance*i/60)
    const now=await frame()
    intervals.push(now-t);t=now
   }
   return {fps:+(60000/(t-start)).toFixed(1),p95IntervalMs:+intervals.sort((a,b)=>a-b)[56].toFixed(1)}
  }
  return {renderer,hero:await sample('#cover',790),stack:await sample('#mythology',1700),...stats}
 })
 results.chrome=browser.version()
 fs.writeFileSync('docs/lab.json',JSON.stringify(results,null,2))
 console.log(results)
 }finally{await browser.close()}
})()
