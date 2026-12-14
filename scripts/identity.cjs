const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const folder='docs/screens/'
fs.mkdirSync(folder,{recursive:true})
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const [width,height] of [[1440,900],[390,844],[768,1024],[1024,768]]){
  const touch=width<=768,desktop=width===1440
  const p=await b.newPage({viewport:{width,height},hasTouch:touch})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(9000)
  await p.addInitScript(()=>{
   window.traces=[]
   const proto=WebGL2RenderingContext.prototype
   const old=proto.uniform1f
   proto.uniform1f=function(loc,x){if(window.light===loc)window.traces.push(x);return old.call(this,loc,x)}
   const get=proto.getUniformLocation
   proto.getUniformLocation=function(program,name){const loc=get.call(this,program,name);if(name==='identityLight')window.light=loc;return loc}
  })
  await p.goto(require('url').pathToFileURL(process.cwd()+'/Arya-Portfolio-V3.0.html').href)
  await p.evaluate(async()=>{
   await document.fonts.ready
   await document.querySelector('.bio img').decode()
   window.events=[]
   const el=document.querySelector('#about')
   new MutationObserver(()=>{
    const state=el.dataset.identity
    if(state!==events.at(-1)?.state)events.push({state,at:performance.now()})
   }).observe(el,{attributes:true,attributeFilter:['data-identity']})
  })
  const shot=async name=>p.screenshot({type:'jpeg',quality:94,path:folder+'identity-'+width+'-'+name+'.jpg'})
  const jump=id=>p.evaluate(id=>document.getElementById(id).scrollIntoView({behavior:'instant'}),id)
  const state=s=>p.waitForFunction(s=>document.getElementById('about').dataset.identity===s,s)
  const boxes=()=>p.evaluate(()=>['.bio .piece','.bio h2','.bio p','#bakbak'].map(sel=>{
   const r=document.querySelector(sel).getBoundingClientRect()
   return [r.x,r.y,r.width,r.height]
  }))
  const paths=p.locator('#name-ink path')
  const heights=()=>paths.evaluateAll(es=>es.map(e=>e.getBoundingClientRect().height))
  const count=()=>p.evaluate(()=>events.filter(e=>e.state==='reflecting').length)
  await jump('about')
  await state('arriving')
  if(desktop){
   await shot('01-entrance')
   await p.waitForFunction(()=>Number(document.querySelector('.bio img').style.opacity)>.53)
   await shot('02-reveal')
  }
  await state('reflecting')
  const position=()=>p.evaluate(()=>document.querySelector('#silver-plane').gradientTransform.baseVal.getItem(0).matrix.e)
  const x=await position()
  await p.waitForFunction(()=>document.querySelector('#silver-plane').gradientTransform.baseVal.getItem(0).matrix.e>1)
  assert(await position()>x)
  assert.equal(await p.locator('.silver').getAttribute('visibility'),'visible')
  await shot('03-reflection')
  await state('settled')
  await shot('04-rest')
  const origin=await boxes(),original=await heights()
  const data=await p.evaluate(()=>({events,peak:Math.max(...traces),last:traces.at(-1),frames:traces.length}))
  console.log(width,data)
  assert(data.peak>.9&&data.last===0)
  assert.equal(await p.locator('.silver').getAttribute('visibility'),'hidden')
  assert.equal(await p.locator('.bio h2 .sr').textContent(),'Arya Kambli')
  await p.waitForTimeout(360)
  assert.equal(await p.evaluate(()=>traces.length),data.frames)
  assert.equal(original.length,10)
  const r=await paths.nth(1).boundingBox()
  await p.mouse.move(r.x+r.width/2,r.y+r.height/2)
  await p.waitForTimeout(540)
  const h=await heights()
  if(touch)assert.deepEqual(h,original)
  else{
   const gain=h.map((n,i)=>n/original[i]-1)
   console.log('piano',gain.slice(0,4))
   assert(gain[1]>.08&&gain[1]<.12&&gain[1]>gain[0]&&gain[2]>gain[3]&&gain[3]>0)
   await shot('05-piano')
   assert.deepEqual(await boxes(),origin)
   const k=await paths.nth(6).boundingBox()
   await p.mouse.move(k.x+k.width/2,k.y+k.height/2)
   await p.waitForTimeout(460)
   assert((await heights())[6]>1.08*original[6])
  }
  const photo=p.locator('.bio img')
  const v=await photo.boundingBox()
  await p.mouse.move(v.x+.18*v.width,v.y+.23*v.height)
  await p.waitForTimeout(630)
  const moved=await photo.evaluate(e=>e.style.transform)
  if(touch)assert.equal(moved,'')
  else{assert(moved.includes('rotateY'));await shot('06-portrait')}
  await p.mouse.move(1,1)
  await p.waitForTimeout(1100)
  assert.deepEqual(await boxes(),origin)
  assert.deepEqual(await heights(),original)
  assert.equal(await photo.evaluate(e=>e.style.transform),'')
  await p.evaluate(()=>scrollBy(0,42));await p.waitForTimeout(100);await jump('about')
  await p.waitForTimeout(300)
  assert.equal(await count(),1)
  await jump('bakbak');await p.waitForTimeout(300)
  await jump('about');await state('settled')
  assert.equal(await count(),2)
  await p.emulateMedia({reducedMotion:'reduce'})
  await jump('cover');await p.waitForTimeout(260);await jump('about')
  await p.waitForTimeout(1000)
  assert.equal(await count(),2)
  assert.equal(await photo.evaluate(e=>getComputedStyle(e).opacity),'1')
  assert.equal(await p.locator('.bio p').evaluate(e=>getComputedStyle(e).opacity),'1')
  assert.deepEqual(errors,[])
  console.log(width,'passed')
  await p.close()
 }
}finally{await b.close()}
})()
