import {curve} from './environment'

type PrintState='pending'|'entering'|'travelling'|'settling'|'settled'
type Target={x:number,y:number,width:number}
// Entry order follows the PDF-based V2.6 gallery. Targets are print centers.
// Overlap the three flights so all prints move within the first 340 ms.
const intervals=[[0,.66],[.16,.83],[.32,1]]
function layout(w:number,h:number):Target[]{
 if(w/h<.88){
  const a=Math.min(w*.89,h*.54),top=(h-a*1.34)*.46
  return [
   {x:w/2-a*.215,y:top+a*.365,width:a*.54},
   {x:w/2+a*.295,y:top+a*.365,width:a*.30},
   {x:w/2,y:top+a*1.075,width:a*.49}
  ]
 }
 const a=Math.min(w*.87,h*1.45)
 return [
  {x:w/2-a*.339,y:h*.515,width:a*.318},
  {x:w/2+a*.391,y:h*.462,width:a*.202},
  {x:w/2+a*.052,y:h*.47,width:a*.36}
 ]
}
function cubic(a:number,b:number,c:number,d:number,t:number){
 const u=1-t
 return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d
}
export function diagonal(progress:number,index:number,to:Target,w:number,h:number){
 const [start,end]=intervals[index]
 const t=Math.max(0,Math.min(1,(progress-start)/(end-start)))
 const state:PrintState=t===0?'pending':t<.2?'entering':t<.73?'travelling':t<1?'settling':'settled'
 const lift=1-curve(t)
 const x0=1.035*w,y0=-.035*h
 const x=cubic(x0,x0-(x0-to.x)*[.38,.32,.86][index],to.x,to.x,t)
 const y=cubic(y0,y0+(to.y-y0)*[.52,.44,.14][index],to.y,to.y,t)
 const z=-lift*(170+index*23)
 // Perspective compensation keeps the authored path in viewport coordinates.
 const dx=(x-w/2)*(1-z/1500),dy=(y-h/2)*(1-z/1500)
 const transform='translate(-50%,-50%) translate3d('+dx+'px,'+dy+'px,'+z+'px) rotateY('+(-18*lift)+'deg) rotateZ('+(5*lift)+'deg) scale('+(1-.12*lift)+')'
 return {state,transform,opacity:curve(t/.22),lift}
}

export function farmPath(signal:AbortSignal,wake:()=>void){
 const track=document.querySelector<HTMLElement>('#farmlicious .blue')!
 const stage=track.querySelector<HTMLElement>('.belt')!
 const works=Array.from(stage.querySelectorAll<HTMLElement>('.piece'))
 const links=Array.from(stage.querySelectorAll<HTMLButtonElement>('.route button'))
 let start=0,length=0,height=0,width=0,targets:Target[]=[]
 const duration=1050
 let requested=false
 let began:number|null=null
 function seek(progress:number){
  began=performance.now()-duration*progress
  wake()
 }
 links.forEach((link,i)=>link.addEventListener('click',()=>{
  if(length)seek(intervals[i][1])
 },{signal}))
 function measure(){
  prior=NaN
  start=track.getBoundingClientRect().top+scrollY
  height=stage.offsetHeight
  width=stage.clientWidth
  length=getComputedStyle(stage).position==='sticky'?track.offsetHeight-height:0
  if(!length)began=null
  targets=layout(width,height)
  links[0].parentElement!.inert=true
  works.forEach((el,i)=>{
   el.inert=length>0
   el.removeAttribute('style')
   delete el.dataset.phase
   if(length)el.style.width=targets[i].width+'px'
  })
 }
 let prior=NaN
 function draw(y:number){
  if(!length)return
  const offset=y-start
  const now=performance.now()
  // Prepare just these three images as the beverage introduction approaches.
  if(!requested&&offset>=-2.25*height&&offset<length+height){
   requested=true
   for(const work of works){
    const image=work.querySelector('img')!
    image.loading='eager'
    image.decode().catch(()=>{})
   }
  }
  // Start in the space opening below the intro. Only skip to the end
  // after the entire gallery has left the viewport, never on a second wheel.
  if(offset<=-height)began=null
  else if(offset>=length+height)began=now-duration
  else if(began===null&&offset>=-.82*height)began=now
  const q=began===null?0:Math.min(1,(now-began)/duration)
  if(began!==null&&q<1)wake()
  if(q===prior)return
  prior=q
  const guide=curve(q/.32)
  stage.style.setProperty('--guide',String(guide))
  links[0].parentElement!.inert=guide<.1
  const active=q<intervals[1][1]?0:q<intervals[2][1]?1:2
  links.forEach((el,i)=>el.setAttribute('aria-current',String(i===active)))
  works.forEach((el,i)=>{
   const [a,b]=intervals[i]
   if((q>=b&&el.dataset.phase==='settled')||(q<=a&&el.dataset.phase==='pending'))return
   const m=diagonal(q,i,targets[i],width,height)
   el.style.transform=m.transform
   el.style.opacity=String(m.opacity)
   el.style.zIndex=String(width/height<.88&&i===2?5:4-i)
   el.style.setProperty('--lift',String(m.lift))
   el.dataset.phase=m.state
   el.inert=m.state!=='settled'&&m.state!=='settling'
  })
 }
 return {draw,measure}
}
