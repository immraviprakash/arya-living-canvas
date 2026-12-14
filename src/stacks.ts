import {curve} from './environment'
// Scroll distances belong to the document. No wheel, keyboard or touch interception.
export function publishing(signal:AbortSignal){
 const sets=Array.from(document.querySelectorAll<HTMLElement>('.publishing')).map(section=>{
  const stage=section.querySelector<HTMLElement>('.edition')!
  const pieces=Array.from(stage.querySelectorAll<HTMLElement>('.piece'))
  const marks=Array.from(stage.querySelectorAll<HTMLButtonElement>('.folio-nav button'))
  const count=stage.querySelector<HTMLElement>('.folio-nav output')!
  const forest=section.id==='moral-stories'
  const state={stage,section,pieces,marks,count,forest,start:0,length:0,selected:-1,previous:NaN}
  marks.forEach((btn,k)=>btn.addEventListener('click',()=>{
   const target=state.start+state.length*(.055+.89*k/(pieces.length-1))
   if(state.length)scrollTo({top:target,behavior:'smooth'})
   else pieces[k].scrollIntoView({block:'center'})
  },{signal}))
  marks.forEach((btn,k)=>btn.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
   e.preventDefault()
   const next=e.key==='Home'?0:e.key==='End'?marks.length-1:Math.min(marks.length-1,Math.max(0,k+(e.key==='ArrowRight'?1:-1)))
   marks[next].focus({preventScroll:true})
   marks[next].click()
  },{signal}))
  return state
 })
 function measure(){
  for(const s of sets){
   s.start=s.section.offsetTop
   s.length=getComputedStyle(s.stage).position==='sticky'?s.section.offsetHeight-s.stage.offsetHeight:0
   s.selected=-1;s.previous=NaN
   if(!s.length)s.pieces.forEach(el=>{el.inert=false;el.removeAttribute('style')})
  }
 }
 function draw(y:number,h:number){
  for(const s of sets){
   if(!s.length||y<s.start-1.3*h||y>s.start+s.length+1.3*h)continue
   const t=curveIndex(((y-s.start)/s.length-.055)/.89*(s.pieces.length-1))
   if(t===s.previous)continue
   s.previous=t
   const current=Math.round(t)
   if(s.selected!==current){
    s.selected=current
    s.count.textContent='0'+(current+1)+' / 05'
    s.marks.forEach((m,k)=>m.setAttribute('aria-current',String(k===current)))
    s.pieces.forEach((el,k)=>{el.inert=k!==current})
   }
   const sign=s.forest?-1:1
   s.pieces.forEach((el,k)=>{
    const behind=Math.min(3,Math.max(0,t-k))
    const incoming=Math.max(0,k-t)
    const arrive=Math.min(1,incoming)
    const retreat=Math.min(1,behind)
    const x=sign*(arrive*62-behind*3)
    const vertical=arrive*(s.forest?34:19)-behind*(s.forest?5:3)
    const tilt=sign*(arrive*(s.forest?9:5)-behind*1.4)
    el.style.transform='translate3d('+x+'%,'+vertical+'%,'+(-behind*46+arrive*54)+'px) rotateY('+(-sign*arrive*34)+'deg) rotateZ('+tilt+'deg) scale('+(1-.042*retreat)+')'
    el.style.opacity=String(Math.max(0,1-curve((incoming-.48)/.52)-behind*.22))
    el.style.zIndex=String(k+1)
   })
  }
 }
 return {measure,draw}
}
function curveIndex(index:number){
 const x=Math.min(4,Math.max(0,index)),i=Math.floor(x)
 return i+curve((x-i-.12)/.76)
}
