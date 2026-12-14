// Drive the opening from the exhibition's existing scroll and render clock.
export function opening(signal:AbortSignal,wake:()=>void){
 const cover=document.getElementById('cover')!
 const wall=document.getElementById('wall')!
 const scene=document.getElementById('scene')!
 const floor=document.querySelector<HTMLElement>('.floor-light')!
 const lead=cover.querySelector<HTMLElement>('.lead')!
 const label=lead.querySelector('small')!
 const title=lead.querySelector('h1')!
 const thread=cover.querySelector<SVGSVGElement>('.thread')!
 const path=thread.querySelector('path')!
 const spark=thread.querySelector<SVGGElement>('.spark')!
 const fine=matchMedia('(pointer:fine) and (hover:hover)')
 const quiet=matchMedia('(prefers-reduced-motion:reduce)')
 const clamp=(x:number)=>Math.min(1,Math.max(0,x))
 const ease=(n:number)=>{const u=clamp(n);return u*u*(3-2*u)}
 const hadCanvas=!!scene.querySelector('canvas')
 let distance=0,hit=.56,start=-1,done=false,visible=false
 let x=0,y=0,goalX=0,goalY=0,last=0
 const targets=[scene,wall,floor]
 function measure(){
  // Use layout coordinates so pointer motion and the returning title never offset the path.
  const w=cover.clientWidth,h=cover.offsetHeight
  const left=lead.offsetLeft+label.offsetLeft+label.offsetWidth+16
  const top=lead.offsetTop+label.offsetTop+label.offsetHeight/2
  const end=w*(w/h<.85 ? .87 : .782)
  const edge=Math.min(.278*h,top+.012*h)
  const span=end-left
  thread.setAttribute('viewBox','0 0 '+w+' '+h)
  thread.style.display=span<46?'none':''
  path.setAttribute('d','M'+left+' '+top+' C'+(left+span*.36)+' '+(top-.003*h)+' '+(left+span*.67)+' '+(edge-.063*h)+' '+end+' '+edge)
  distance=path.getTotalLength()
  hit=1-2*edge/h
 }
 function recenter(){
  goalX=goalY=0
  if(visible&&(x||y))wake()
 }
 cover.addEventListener('pointermove',e=>{
  if(!visible||!fine.matches||quiet.matches||e.pointerType==='touch')return
  goalX=clamp(e.clientX/innerWidth)*2-1
  goalY=clamp(e.clientY/innerHeight)*2-1
  wake()
 },{signal,passive:true})
 cover.addEventListener('pointerleave',recenter,{signal})
 window.addEventListener('blur',recenter,{signal})
 fine.addEventListener('change',recenter,{signal})
 const sizes=new ResizeObserver(measure)
 sizes.observe(label)
 sizes.observe(lead)
 function settle(){
  done=true
  title.style.removeProperty('translate')
  spark.setAttribute('opacity','0')
  for(const key of ['--emerge','--title','--credit','--caption','--guide','--beam'])cover.style.removeProperty(key)
  scene.style.removeProperty('--arrival')
  wall.style.removeProperty('--lamp')
  floor.style.removeProperty('--light-rise')
 }
 function clear(){
  settle()
  x=y=goalX=goalY=0
  visible=false
  wall.style.removeProperty('--studio')
  wall.style.removeProperty('--twilight')
  floor.style.removeProperty('--floor')
  for(const el of targets){
   el.style.removeProperty('--optic-x')
   el.style.removeProperty('--optic-y')
  }
 }
 signal.addEventListener('abort',()=>{sizes.disconnect();clear()},{once:true})
 function draw(scroll:number,height:number){
  const now=performance.now()
  const weight=1-ease(scroll/Math.max(1,height*.88))
  if(weight===0){
   if(visible||!done)clear()
   return [0,0,hit]
  }
  visible=true
  if(!done&&(quiet.matches||scroll>2||location.hash&&location.hash!=='#cover'))settle()
  // The moving section edge never clips a lighting layer. Keep the
  // original sculpture weight independent of the atmospheric crossover.
  const progress=clamp(scroll/Math.max(1,height*.88))
  wall.style.setProperty('--studio',String(weight))
  wall.style.setProperty('--twilight',String(.19*4*weight*(1-weight)))
  floor.style.setProperty('--floor',String(1-ease(progress/.84)))
  let accent=0
  if(!done){
   if(start<0)start=now
   const t=now-start
   const rise=ease(t/435),reveal=ease((t-290)/550)
   const travel=ease((t-380)/780)
   cover.style.setProperty('--emerge',String(rise))
   if(reveal<1){
    cover.style.setProperty('--title',String(reveal))
    title.style.translate='0 '+(1-reveal)*14+'px'
   }else if(title.style.translate){
    cover.style.removeProperty('--title')
    title.style.removeProperty('translate')
   }
   cover.style.setProperty('--credit',String(ease((t-935)/415)))
   cover.style.setProperty('--caption',String(ease((t-1060)/420)))
   cover.style.setProperty('--guide',String(ease((t-1180)/430)))
   cover.style.setProperty('--beam',String(rise*(1-.69*ease((t-1140)/455))))
   if(hadCanvas)scene.style.setProperty('--arrival',String(.07+.93*rise))
   wall.style.setProperty('--lamp',String(rise))
   floor.style.setProperty('--light-rise',String(rise))
   const p=path.getPointAtLength(travel*distance)
   spark.setAttribute('transform','translate('+p.x+' '+p.y+')')
   spark.setAttribute('opacity',String(ease((t-390)/180)*(1-ease((t-1040)/245))))
   accent=ease((t-910)/245)*(1-ease((t-1155)/415))
   if(t>=1610)settle()
   else wake()
  }
  if(quiet.matches||!fine.matches)x=y=goalX=goalY=0
  const k=1-Math.exp(-Math.min(60,now-last)/120)
  last=now
  x+=(goalX-x)*k;y+=(goalY-y)*k
  if(Math.abs(goalX-x)+Math.abs(goalY-y)>.002)wake()
  else{x=goalX;y=goalY}
  for(const el of targets){
   const strength=el===scene?7:3
   el.style.setProperty('--optic-x',x*weight*strength+'px')
   el.style.setProperty('--optic-y',y*weight*strength+'px')
  }
  return [weight,accent*weight,hit]
 }
 return {measure,draw}
}
