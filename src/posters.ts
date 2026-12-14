const speed=35 // CSS pixels per second

export function posterWall(signal:AbortSignal){
 const wall=document.getElementById('poster-wall')!
 const track=wall.querySelector<HTMLElement>('.poster-track')!
 const original=track.querySelector<HTMLElement>('.poster-set')!
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // Each group restarts the odd/even pattern and includes one trailing gap.
 // A copy on each side also covers the stage gutters when dragging backwards.
 function repeat(){
  const copy=original.cloneNode(true) as HTMLElement
  copy.setAttribute('aria-hidden','true')
  return copy
 }
 const before=repeat(),after=repeat()
 track.prepend(before)
 track.append(after)

 let motion:Animation|undefined
 let duration=0,step=0
 let paused=reduced.matches,visible=false
 let hover:HTMLElement|null=null
 let pointer:number|null=null,lastX=0
 function sync(){
  if(paused||hover||pointer!==null||!visible||document.hidden)motion?.pause()
  else motion?.play()
 }
 function measure(){
  const width=original.getBoundingClientRect().width
  if(!width||1000*width/speed===duration)return
  const fraction=duration?(Number(motion?.currentTime)%duration)/duration:0
  motion?.cancel()
  duration=1000*width/speed
  step=width/original.childElementCount
  motion=track.animate([
   {transform:'translate3d(0,0,0)'},
   {transform:'translate3d(-100%,0,0)'}
  ],{duration,iterations:Infinity,easing:'linear'})
  motion.currentTime=fraction*duration
  sync()
 }
 function move(pixels:number){
  if(!motion)return
  const time=Number(motion.currentTime)+1000*pixels/speed
  motion.currentTime=((time%duration)+duration)%duration
 }
 const resize=new ResizeObserver(measure)
 resize.observe(original,{box:'border-box'})
 const visibility=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  track.toggleAttribute('data-visible',visible)
  if(visible){
   for(const image of track.querySelectorAll('img'))image.loading='eager'
  }
  sync()
 })
 visibility.observe(wall)
 measure()

 reduced.addEventListener('change',()=>{paused=reduced.matches;sync()},{signal})
 document.addEventListener('visibilitychange',sync,{signal})
 // Test the actual contained artwork against the stationary frame. The
 // image itself moves on lift, so its edges must not retrigger the hover.
 function inspect(piece:HTMLElement|null){
  if(hover===piece)return
  hover?.removeAttribute('data-lift')
  hover=piece
  hover?.setAttribute('data-lift','')
  sync()
 }
 function release(){inspect(null)}
 wall.addEventListener('pointerleave',release,{signal})
 window.addEventListener('scroll',release,{passive:true,signal})
 window.addEventListener('blur',release,{signal})
 window.addEventListener('resize',release,{signal})
 wall.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  pointer=e.pointerId
  release()
  lastX=e.clientX
  wall.setPointerCapture(pointer)
  sync()
 },{signal})
 wall.addEventListener('pointermove',e=>{
  if(pointer===null&&e.pointerType==='mouse'){
   // Only deliberate mouse movement can pause a passing print.
   if(!e.movementX&&!e.movementY)return
   const piece=(e.target as Element).closest<HTMLElement>('.piece')
   const img=piece?.querySelector('img')
   if(!piece||!img?.naturalWidth)return release()
   const box=piece.getBoundingClientRect()
   const scale=Math.min(box.width/img.naturalWidth,box.height/img.naturalHeight)
   const inside=Math.abs(e.clientX-box.left-box.width/2)<=img.naturalWidth*scale/2
    &&Math.abs(e.clientY-box.top-box.height/2)<=img.naturalHeight*scale/2
   inspect(inside?piece:null)
   return
  }
  if(pointer!==e.pointerId)return
  move(lastX-e.clientX)
  lastX=e.clientX
 },{signal})
 wall.addEventListener('lostpointercapture',e=>{
  if(pointer===e.pointerId){pointer=null;sync()}
 },{signal})
 wall.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault()
   paused=true
   sync()
   move(e.key==='ArrowRight'?step:-step)
  }else if(e.key===' '){
   e.preventDefault()
   if(!e.repeat){paused=!paused;sync()}
  }
 },{signal})
 signal.addEventListener('abort',()=>{
  hover?.removeAttribute('data-lift')
  resize.disconnect()
  visibility.disconnect()
  motion?.cancel()
  track.removeAttribute('data-visible')
  before.remove()
  after.remove()
 },{once:true})
}
