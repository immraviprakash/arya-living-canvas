// One light plane in the original Anton outline coordinate system.
export function identity(signal:AbortSignal,illuminate:(value:number)=>void){
 const root=document.querySelector<HTMLElement>('#about')!
 const print=root.querySelector<HTMLElement>('.piece')!
 const photo=print.querySelector<HTMLElement>('img')!
 const title=root.querySelector<HTMLElement>('h2')!
 const copy=root.querySelector<HTMLElement>('p')!
 const svg=title.querySelector('svg')!
 const letters=Array.from(svg.querySelectorAll<SVGPathElement>('#name-ink path'))
 const light=svg.querySelector('linearGradient')!
 const overlay=svg.querySelector<SVGRectElement>('.silver')!
 const sensitive=matchMedia('(hover:hover) and (pointer:fine)')
 const quiet=matchMedia('(prefers-reduced-motion:reduce)')
 const size=svg.viewBox.baseVal
 const diagonal=(size.width+size.height)/2
 const point=letters.map(e=>{
  const r=e.getBBox()
  const m=e.transform.baseVal.getItem(0).matrix
  return {original:e.getAttribute("transform")!,x:m.e+r.x+r.width/2,y:e.parentElement!.previousElementSibling?1.405:.445}
 })
 const springs=Array.from({length:letters.length+2},()=>({v:0,x:0,goal:0}))
 let id=0,last=0,start=-1,played=false,active=false,ready=false
 let sweepStart=-1
 const limit=(t:number)=>Math.max(0,Math.min(1,t))
 const ramp=(t:number)=>1-(1-limit(t))**3
 function request(){if(!id)id=requestAnimationFrame(frame)}
 function reset(){
  cancelAnimationFrame(id);id=0;start=-1;sweepStart=-1;last=0
  for(const s of springs)s.x=s.v=s.goal=0
  letters.forEach((el,i)=>el.setAttribute('transform',point[i].original))
  for(const el of [photo,title,copy])el.removeAttribute('style')
  print.style.removeProperty('--edge-light')
  print.style.removeProperty('--print-pose')
  overlay.setAttribute('visibility','hidden')
  illuminate(0)
  title.removeAttribute("data-playing")
  delete root.dataset.identity
 }
 function frame(now:number){
  id=0
  if(!active||quiet.matches||document.hidden)return
  let busy=false
  if(start>=0){
   const t=now-start
   const arrival=ramp(t/880),name=ramp((t-155)/660)
   const words=ramp((t-330)/570)
   photo.style.opacity=String(arrival)
   photo.style.clipPath='inset(0 0 '+(100*(1-arrival))+'% 0)'
   photo.style.transform='perspective(1100px) translateY('+(1-arrival)*28+'px) rotateX('+(1-arrival)*-3+'deg)'
   if(name<1){
    title.style.opacity=String(name)
    title.style.translate='0 '+(1-name)*15+'px'
   }else if(title.style.translate){
    title.style.removeProperty('opacity')
    title.style.removeProperty('translate')
   }
   copy.style.opacity=String(words)
   copy.style.translate='0 '+(1-words)*9+'px'
   if(t>=850)ready=true
   if(t<900)busy=true
   else{
    start=-1
    photo.style.removeProperty('opacity')
    photo.style.removeProperty('clip-path')
    title.removeAttribute('style')
    copy.removeAttribute('style')
   }
  }
  if(sweepStart>=0&&now>=sweepStart&&root.dataset.identity!=='settled'){
   const sweep=limit((now-sweepStart)/1480)
   const power=sweep===1?0:Math.sin(Math.PI*sweep)**2
   const pos=(diagonal+.76)*sweep-.38
   light.setAttribute('gradientTransform','translate('+pos+' '+pos+')')
   overlay.setAttribute('visibility',sweep>0&&sweep<1?'visible':'hidden')
   print.style.setProperty('--edge-light',String(.36*power))
   illuminate(power)
   const phase=sweep===1?'settled':'reflecting'
   if(root.dataset.identity!==phase)root.dataset.identity=phase
   if(sweep<1)busy=true
  }
  if(ready){
   const dt=Math.min(.04,(now-last)/1000||.016)
   for(const s of springs){
    for(let k=0;k<4;k++){
     s.v+=((s.goal-s.x)*270-30*s.v)*dt/4
     s.x+=s.v*dt/4
    }
    if(Math.abs(s.goal-s.x)+Math.abs(s.v)<.0008){s.v=0;s.x=s.goal}
    else busy=true
   }
   title.toggleAttribute("data-playing",letters.some((_,i)=>!!springs[i].x))
   letters.forEach((el,i)=>{
    const strength=springs[i].x
    const a=point[i].y>1 ? .86 : 0
    const next=point[i].original+(strength?' translate(0 '+a+') scale(1 '+(1+.095*strength)+') translate(0 '+(-a)+')':'')
    if(el.getAttribute('transform')!==next)el.setAttribute('transform',next)
   })
   const x=springs[letters.length].x,y=springs[letters.length+1].x
   if(x||y){
    photo.style.transform='perspective(1150px) translate3d('+4*x+'px,'+4*y+'px,0) rotateX('+(-2.4*y)+'deg) rotateY('+2.8*x+'deg)'
    print.style.setProperty('--print-pose',photo.style.transform)
    if(root.dataset.identity!=='reflecting')print.style.setProperty('--edge-light',String(.13*Math.hypot(x,y)))
   }else{
    photo.style.removeProperty('transform')
    print.style.removeProperty('--print-pose')
    if(root.dataset.identity!=='reflecting')print.style.removeProperty('--edge-light')
   }
  }
  last=now
  if(busy)request()
 }
 function release(){
  if(!ready||!active)return
  for(const s of springs)s.goal=0
  request()
 }
 // Scroll can move the hit target beneath a stationary pointer. Release only
 // the letter springs, leaving portrait motion and the entrance clock alone.
 let lastX=NaN,lastY=NaN
 let blockedUntil=0,scrollPosition=scrollY
 function suspendKeys(){
  scrollPosition=scrollY
  blockedUntil=performance.now()+140
  if(!active||!ready)return
  let changed=false
  for(let i=0;i<letters.length;i++){
   if(springs[i].goal!==0){springs[i].goal=0;changed=true}
  }
  if(changed)request()
 }
 for(const type of ['scroll','resize']){
  window.addEventListener(type,suspendKeys,{signal,passive:true})
  window.visualViewport?.addEventListener(type,suspendKeys,{signal,passive:true})
 }
 for(const el of [svg,print]){
  el.addEventListener('pointermove',(event:Event)=>{
   const e=event as PointerEvent
   if(!ready||!active||!sensitive.matches||quiet.matches||e.pointerType==='touch')return
   if(el===svg){
    if(scrollY!==scrollPosition)suspendKeys()
    // A first pointer sample may have zero movement even on a real crossing.
    const stationary=e.clientX===lastX&&e.clientY===lastY
    lastX=e.clientX;lastY=e.clientY
    if(performance.now()<blockedUntil||stationary)return
   }
   const r=el.getBoundingClientRect()
   const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
   if(el===svg){
    point.forEach((p,i)=>{
     const dx=(x*size.width-p.x)/.47,dy=(y*size.height-p.y)/.49
     springs[i].goal=Math.exp(-.76*dx*dx-1.8*dy*dy)
    })
   }else{
    springs[letters.length].goal=2*limit(x)-1
    springs[letters.length+1].goal=2*limit(y)-1
   }
   request()
  },{signal})
  el.addEventListener('pointerleave',release,{signal})
  el.addEventListener('pointercancel',release,{signal})
 }
 window.addEventListener('blur',release,{signal})
 sensitive.addEventListener('change',release,{signal})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active)request()},{signal})
 signal.addEventListener('abort',reset,{once:true})
 return (top:number,bottom:number,h:number,returning:boolean)=>{
  // Subsequent visits keep the typography settled and the piano keys live.
  const outside=top>=h||bottom<=0
  if(outside||quiet.matches||returning){
   if(active)reset()
   delete root.dataset.identity
   active=false;ready=false;
   return
  }
  if(!played&&(top>h*.68||bottom<h*.43)){
   root.dataset.identity='waiting'
   return
  }
  if(!active){
   active=true
   if(!played){
    played=true
    start=performance.now()
    root.dataset.identity='arriving'
    frame(start)
   }else ready=true
  }
  // The portrait may enter long before the name is readable. Arm the
  // reflection once per section visit, independently of the entrance.
  if(sweepStart<0){
   const rect=title.getBoundingClientRect()
   const visible=Math.min(h,rect.bottom)-Math.max(0,rect.top)
   if(visible>=.95*Math.min(rect.height,h)){
    sweepStart=Math.max(performance.now(),start+650)
    request()
   }
  }
 }
}
