const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 for(const [width,height] of [[1630,965],[390,844],[1024,768],[320,568],[768,1024],[1366,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<900})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
 p.setDefaultTimeout(8000)
 await p.addInitScript(fallback=>{
  if(fallback)HTMLCanvasElement.prototype.getContext=()=>null
  window.lightFrames=[]
  const gl=WebGL2RenderingContext.prototype,get=gl.getUniformLocation,set=gl.uniform1f
  gl.getUniformLocation=function(pr,n){const loc=get.call(this,pr,n);if(n==='identityLight')window.light=loc;return loc}
  gl.uniform1f=function(loc,x){if(loc===window.light)lightFrames.push(x);return set.call(this,loc,x)}
 },width===1366)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Arya-Portfolio-V3.0.html').href)
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('main img')].map(i=>{i.loading='eager';return i.decode()}))})
 const go=async id=>p.evaluate(id=>document.getElementById(id).scrollIntoView(),id)
 const links=p.locator('.channel a')
 const hrefs=await links.evaluateAll(es=>es.map(a=>a.getAttribute('href')))
 assert.deepEqual(hrefs,['mailto:aryakambli2020@gmail.com','tel:+919325009499','https://www.instagram.com/who_is_arya._/'])
 assert.equal(await links.nth(2).getAttribute('rel'),'noopener noreferrer')
 assert.equal(await p.locator('.city').innerText(),'Mumbai, India')
 assert.equal(await p.locator('#bakbak img').evaluateAll(els=>els.filter(i=>i.naturalWidth&&i.src.startsWith('data:image/webp')).length),6)
 await p.evaluate(()=>{window.high=0;const lamp=document.querySelector('.light');new MutationObserver(()=>window.high=Math.max(window.high,Number(lamp.getAttribute('opacity')))).observe(lamp,{attributes:true})})
 await go('contact')
 await p.waitForFunction(()=>window.high>.3)
 const layout=()=>p.evaluate(()=>[...document.querySelectorAll('.detail,.channel button,.city,.signoff a,.end h2')].map(e=>{const {x,y,width:w,height:h}=e.getBoundingClientRect();return [x,y,w,h]}))
 const entering=await layout()
 await p.waitForTimeout(1320)
 const stable=await layout()
 const stats=await p.evaluate(()=>[Math.max(...lightFrames),lightFrames.at(-1),lightFrames.length])
 console.log(width,stats)
 if(width!==1366)assert(stats[0]>.75&&stats[1]===0)
 else assert.equal(await p.locator('#scene.ready').count(),0)
 assert.equal(await p.locator('.light').getAttribute('opacity'),'0')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert(stable.every(([x,y,w,h],i)=>x>=0&&y>0&&x+w<=width&&y+h<=height&&Math.abs(entering[i][0]-x)<1),JSON.stringify(stable))
 assert(stable.slice(0,5).every(([x,y,w,h],i,a)=>a.slice(i+1).every(([u,v,l,m])=>x+w<=u+.1||u+l<=x+.1||y+h<=v+.1||v+m<=y+.1)))
 await p.screenshot({path:'docs/screens/contact-'+width+'.png'})
 assert.equal(await p.evaluate(()=>lightFrames.length),stats[2])
 assert.deepEqual(await layout(),stable)
 if(width===1630||width===390){
  const buttons=p.locator('[data-copy]')
  // Intercept writes to avoid replacing the workstation clipboard.
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>{window.saved=s}}}))
  for(const [i,val] of ['aryakambli2020@gmail.com','+919325009499'].entries()){
   await buttons.nth(i).focus();await p.keyboard.press('Enter')
   assert.equal(await p.evaluate(()=>window.saved),val)
   assert.equal(await p.locator('.confirmation').nth(i).innerText(),'Copied')
  }
  await p.evaluate(()=>{
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined})
   document.addEventListener('copy',e=>{window.fallback=document.activeElement.value;e.preventDefault()})
  })
  await buttons.last().click()
  assert.equal(await p.evaluate(()=>window.fallback),'+919325009499')
  await p.evaluate(()=>document.execCommand=()=>false)
  await buttons.first().click()
  assert.equal(await p.evaluate(()=>getSelection().toString()),'aryakambli2020@gmail.com')
  await p.evaluate(()=>getSelection().removeAllRanges())
  await p.locator('.signoff a').click()
  await p.waitForFunction(()=>!document.querySelector('main[data-travel]')&&scrollY===0)
  await p.waitForTimeout(350)
  if(width===1630){
   await p.locator('header nav a[href="#contact"]').click()
   await p.waitForTimeout(175)
   await p.locator('header nav a[href="#digital-art"]').click()
   await p.waitForFunction(()=>!document.querySelector('main[data-travel]')&&Math.abs(document.querySelector('#digital-art').getBoundingClientRect().top)<2)
   await p.locator('header nav a[href="#contact"]').click()
   await p.waitForTimeout(195);await p.mouse.wheel(0,110)
   await p.waitForTimeout(950)
   assert(await p.evaluate(()=>!document.querySelector('main[data-travel]')&&!document.querySelector('main').style.opacity&&Math.abs(document.querySelector('#contact').getBoundingClientRect().top)>5))
  }
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 await go('cover');await p.waitForTimeout(150);await go('contact');await p.waitForTimeout(280)
 assert.equal(await p.locator('.light').getAttribute('opacity'),'0')
 assert.equal(await p.locator('.reach').evaluate(e=>getComputedStyle(e).opacity),'1')
 assert.deepEqual(errors,[])
 console.log('passed',width)
 await p.close()
 }
 }finally{await b.close()}
})()
