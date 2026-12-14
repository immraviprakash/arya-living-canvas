const {chromium}=require('playwright'),assert=require('node:assert/strict'),sharp=require('sharp')
const ids='cover about bakbak farmlicious mythology moral-stories merchandise promotional posters digital-art cinema sketches contact'.split(' ')
const groups='cover about bakbak bakbak mythology mythology merchandise promotional promotional digital-art promotional digital-art contact'.split(' ')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 for(const [width,height] of [[1440,900],[390,844],[768,1024],[900,700],[320,568]]){
 const touch=width<900
 const p=await browser.newPage({viewport:{width,height},hasTouch:touch})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(6500)
 await p.goto(require('node:url').pathToFileURL(process.cwd()+'/Arya-Portfolio-V3.0.html').href)
 const shot=name=>p.screenshot({path:'docs/screens/nav-'+width+'-'+name+'.jpg',quality:91})
 const activate=async selector=>touch?p.locator(selector).tap():p.locator(selector).click()
 const verify=async i=>{
  await p.waitForFunction(([id,group])=>!document.querySelector("main[data-travel]")&&Math.abs(document.getElementById(id).getBoundingClientRect().top)<2&&document.querySelector('header [aria-current]')?.hash==='#'+group&&document.querySelector('#index [data-here]')?.hash==='#'+id,[ids[i],groups[i]])
 }
 await verify(0)
 await p.waitForTimeout(1900)
 const initial=await p.screenshot()
 await shot('hero')
 assert.equal(await p.locator('header nav a:visible').count(),touch?0:7)
 assert.equal(await p.locator('#index nav a').count(),13)
 assert.equal(await p.locator('#viewer,.overview,.piece:is(button,a,[tabindex]),.piece [role=button]').count(),0)
 assert(await p.evaluate(()=>[...document.querySelectorAll('.piece:not(.poster-set[aria-hidden] .piece)')].length===43&&[...document.querySelectorAll('.piece')].every(e=>(e.closest('#poster-wall')||getComputedStyle(e).cursor==='default')&&/^\d\d$/.test(e.querySelector('span').textContent))))
 assert(await p.evaluate(()=>[...document.querySelectorAll('header a,header button')].map(e=>e.getBoundingClientRect()).filter(r=>r.width).every((r,k,a)=>r.x>=0&&r.right<=innerWidth&&(!k||r.x>a[k-1].right))))
 if(!touch){
  for(const i of [1,2,4,6,7,9,12]){
   console.log(width,'direct',ids[i])
   await activate('header nav a[href="#'+ids[i]+'"]')
   await verify(i)
  }
 }
 for(const i of [...ids.keys(),...Array.from(ids.keys()).reverse()]){
  await p.evaluate(id=>document.getElementById(id).scrollIntoView({behavior:'instant'}),ids[i])
  await verify(i)
 }
 if(width===1440||width===390){
  for(const i of ids.keys()){
   console.log(width,'index',ids[i])
   await activate('#menu')
   if(i===0)await shot('index')
   const link='#index nav a[href="#'+ids[i]+'"]'
   if(width===1440){await p.locator(link).focus();await p.keyboard.press('Enter')}
   else await activate(link)
   await verify(i)
   assert.equal(await p.evaluate(()=>document.activeElement.id),ids[i])
  }
 }else{
  await activate('#menu');await shot('index')
  await activate('#index a[href="#contact"]');await verify(12)
 }
 await p.waitForTimeout(1370)
 await shot('contact')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.end h2,.end p,.channel a,.signoff a')].every(e=>{
 const r=e.getBoundingClientRect()
 return r.left>=0&&r.right<=innerWidth&&r.top>document.querySelector('.mark').getBoundingClientRect().bottom&&r.bottom<=innerHeight
 })))
 assert.equal(await p.locator('.channel a').first().getAttribute('href'),'mailto:aryakambli2020@gmail.com')
 await p.evaluate(()=>{window.samples=[];window.addEventListener('scroll',()=>window.samples.push(scrollY))})
 await activate('.mark')
 await verify(0)
 await p.waitForTimeout(550)
 const samples=await p.evaluate(()=>window.samples)
 assert(samples.length>3&&samples.every((y,k)=>y>=0&&(!k||y<=samples[k-1])),String(samples))
 await p.mouse.move(0,0)
 await p.waitForTimeout(300)
 const [before,after]=await Promise.all([initial,await p.screenshot()].map(s=>sharp(s).raw().toBuffer()))
 let n=0
 for(let i=0;i<before.length;i++)if(Math.abs(before[i]-after[i])>3)n++
 console.log(width,'hero difference',n,'of',before.length)
 assert(n<before.length*.001)
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.evaluate(()=>document.getElementById('contact').scrollIntoView())
 await verify(12)
 await activate('.signoff a')
 await verify(0)
 assert.deepEqual(errors,[])
 console.log(width,'passed')
 await p.close()
 }
 }finally{await browser.close()}
})()
