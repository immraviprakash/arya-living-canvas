// Stop the browser animation clock at reproducible points in the real timeline.
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}})
  const epoch=new Date('2026-12-12T12:00:00Z')
  await p.clock.install({time:epoch})
  await p.clock.pauseAt(new Date(+epoch+2000))
  await p.goto(require('url').pathToFileURL(process.cwd()+'/Arya-Portfolio-V3.0.html').href)
  await p.evaluate(async()=>{await document.fonts.ready;await document.querySelector('.bio img').decode()})
  await p.clock.runFor(64)
  await p.evaluate(()=>document.getElementById('about').scrollIntoView())
  for(let i=0;i<40;i++){await p.clock.runFor(16);if(await p.evaluate(()=>document.getElementById('about').dataset.identity==='arriving'))break;await new Promise(r=>setTimeout(r,25))}
  let last=0
  for(const [ms,label] of [[110,'01-entrance'],[260,'02-reveal'],[1584,'03-reflection'],[2700,'04-rest']]){
   await p.clock.fastForward(ms-last-32)
   await p.clock.runFor(32)
   last=ms
   console.log(ms,await p.evaluate(()=>[document.getElementById('about').dataset.identity,document.getElementById('silver-plane').getAttribute('gradientTransform')]))
   await p.screenshot({path:'docs/screens/identity-1440-'+label+'.jpg',quality:95,timeout:6000})
  }
 }finally{await browser.close()}
})()
