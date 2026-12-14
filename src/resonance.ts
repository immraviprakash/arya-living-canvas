export function resonance(signal:AbortSignal,light:(value:number)=>void){
 const panel=document.querySelector<HTMLElement>('#contact .reach')!
 const beam=panel.querySelector<SVGEllipseElement>('.light')!
 const path=panel.querySelector<SVGPathElement>('#filament')!
 const length=path.getTotalLength()
 let start=0,raf=0,inside=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const timers=new Map<HTMLElement,number>()
 for(const button of panel.querySelectorAll<HTMLButtonElement>('[data-copy]')){
  const status=button.nextElementSibling as HTMLElement
  button.addEventListener('click',async()=>{
   const text=button.dataset.copy!
   let done=false
   try{await navigator.clipboard.writeText(text);done=true}catch{
    const field=document.createElement('textarea')
    field.value=text
    field.style.cssText='position:fixed;top:0;left:0;opacity:0;pointer-events:none'
    document.body.append(field)
    field.select()
    try{done=document.execCommand('copy')}catch{}
    field.remove()
    button.focus({preventScroll:true})
   }
   if(signal.aborted)return
   if(!done){
    const range=document.createRange()
    range.selectNodeContents(button.parentElement!.querySelector('.detail')!)
    const selection=getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
   }
   status.textContent=done?'Copied':'Select and copy'
   clearTimeout(timers.get(button))
   timers.set(button,window.setTimeout(()=>{status.textContent=''},1650))
  },{signal})
 }
 function reset(){
  cancelAnimationFrame(raf)
  raf=0
  beam.setAttribute('opacity','0')
  panel.removeAttribute('style')
  light(0)
 }
 function draw(now:number){
  const t=Math.min(1,Math.max(0,(now-start)/1180))
  if(t===1||reduced.matches){reset();return}
  const a=Math.pow(1-Math.min(1,t*2.2),3)
  panel.style.opacity=String(1-a)
  panel.style.translate='0 '+10*a+'px'
  const p=path.getPointAtLength(length*(1-t*t*(3-2*t)))
  const power=Math.sin(t*Math.PI)**2
  beam.setAttribute('cx',String(p.x));beam.setAttribute('cy',String(p.y))
  beam.setAttribute('opacity',String(power))
  light(power)
  raf=requestAnimationFrame(draw)
 }
 signal.addEventListener('abort',()=>{reset();timers.forEach(id=>clearTimeout(id))},{once:true})
 return (distance:number,h:number)=>{
  if(reduced.matches||distance>=h){
   if(inside)reset()
   inside=false
  }else if(!inside&&distance<h*.47){
   inside=true
   start=performance.now()
   draw(start)
  }
 }
}
