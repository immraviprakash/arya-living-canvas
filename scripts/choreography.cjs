const {chromium}=require('playwright'),sharp=require('sharp'),fs=require('node:fs'),assert=require('node:assert/strict')
const root='docs/screens/'
fs.mkdirSync(root,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 for(const [width,height] of [[1440,900],[390,844],[768,1024],[1920,1080],[1280,800]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:width<900})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(5000)
  await p.goto(require('node:url').pathToFileURL(process.cwd()+'/Arya-Portfolio-V3.0.html').href)
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('main img')].map(i=>{i.loading='eager';return i.decode()})))
  const [bak,board,farm,start,book]=await p.evaluate(()=>['.launch','.campaign','.drink','.blue','#mythology'].map(s=>document.querySelector(s).getBoundingClientRect().top+scrollY))
  const yAt=t=>Math.floor(start+(book-start-height)*t/100)
  const move=y=>p.evaluate(async y=>{scrollTo(0,y);for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r))},y)
  const rows=async selector=>p.locator(selector).evaluateAll(els=>els.map(e=>{
   const {x,y,width:w,height:h}=e.getBoundingClientRect()
   return {id:e.dataset.id,phase:e.dataset.phase,x,y,w,h,alpha:getComputedStyle(e).opacity}
  }))
  const overlap=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1
  const bounds=items=>items.every((a,i)=>a.x>=0&&a.y>=0&&a.x+a.w<=width&&a.y+a.h<=height&&items.slice(i+1).every(b=>!overlap(a,b)))
  const tiles=[],w=width>900?360:185,h=Math.round(w*height/width),cols=width>900?3:4
  const shots={intro:bak,board:(board+farm-height)/2,farm, ...Object.fromEntries([0,25,40,55,70,85,100].map(t=>['assembly-'+t,yAt(t)])),release:book-height*.60,book}
  for(const [key,y] of Object.entries(shots)){
   await move(y)
   const shot=await p.screenshot({type:'jpeg',quality:89})
   const i=tiles.length
   tiles.push({input:await sharp(shot).resize(w,h).png().toBuffer(),left:i%cols*w,top:Math.floor(i/cols)*h})
   if([1440,768,390].includes(width))fs.writeFileSync(root+width+'-'+key+'.jpg',shot)
  }
  await sharp({create:{width:w*cols,height:Math.ceil(tiles.length/cols)*h,channels:3,background:'black'}}).composite(tiles).jpeg({quality:91}).toFile(root+'capture'+width+'.jpg')
  if(process.argv.includes('--look')){await p.close();continue}
  assert.equal(await p.locator('.launch .piece').getAttribute('data-id'),'104')
  assert.equal(await p.locator('.drink .piece').getAttribute('data-id'),'123')
  await move(shots.board)
  const art=await rows('.campaign .piece')
  assert.deepEqual(art.map(a=>a.id),['77','109','100','87','82'])
  assert(bounds(art),JSON.stringify(art))
  const gallery=()=>rows('.belt .piece')
  // Start while the intro is still visible. Crossing the sticky boundary
  // during the flight must not force the last print into its final pose.
  await move(start-height*.76)
  await p.waitForFunction(()=>document.querySelector('.belt .piece').dataset.phase==='travelling')
  await move(yAt(100)+height*.04)
  assert.notEqual((await gallery())[2].phase,'settled')
  await move(yAt(10))
  const anchor=await p.evaluate(()=>scrollY)
  await p.waitForFunction(()=>document.querySelectorAll('.belt [data-phase="settled"]').length===3)
  assert.equal(await p.evaluate(()=>scrollY),anchor)
  const stable=await gallery()
  assert(bounds(stable),JSON.stringify(stable))
  assert(stable[0].x<stable[2].x&&stable[2].x<stable[1].x)
  assert(stable.every(item=>item.alpha==='1'))
  for(const t of [40,85,25,5,90]){
   await move(yAt(t))
   assert.deepEqual(await gallery(),stable)
  }
  await move(yAt(100)+height*.24)
  const released=await gallery()
  released.forEach((item,k)=>assert(Math.abs(stable[k].y-item.y-height*.24)<1.1))
  if([1440,390,768].includes(width)){
   for(const id of [104,77,109,100,87,82,123,131,135,127]){
    const el=p.locator('[data-id="'+id+'"]')
    const drink=[131,135,127].includes(id)
    if(drink)await move(yAt(98))
    else if([104,123].includes(id))await el.evaluate(e=>e.scrollIntoView({block:'center'}))
    else await move(shots.board)
    await p.waitForTimeout(90)
    if(width===1440&&id===77){await el.hover();await p.waitForTimeout(340)}
    assert.equal(await el.evaluate(e=>e.tabIndex),-1)
    if(width<900)await el.tap()
    else await el.click()
    assert.equal(await p.locator('dialog[open]').count(),0)
   }
   await move(yAt(45));await p.locator('.route button').last().click();await p.waitForTimeout(1200)
   assert.deepEqual(await gallery(),stable)
   await p.locator('#menu').click();await p.locator('#index nav a[href="#mythology"]').click();await p.waitForTimeout(1100)
   assert(Math.abs(await p.locator('#mythology').evaluate(e=>e.getBoundingClientRect().top))<2)
  }
  assert.deepEqual(errors,[])
  console.log(width,'passed')
  await p.close()
 }
 }finally{await b.close()}
})()
