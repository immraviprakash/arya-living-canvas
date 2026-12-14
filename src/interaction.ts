import {posterWall} from './posters'
import {atmosphere} from './environment'
import {publishing} from './stacks'
import {farmPath} from './path'
import {direction} from './direction'
import {resonance} from './resonance'
import {identity} from './identity'
import {opening} from './opening'
type Paint=(p:number,light:number,studio?:number[])=>void
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
export function connect(output:Paint){
 // Wait for the post-load layout pass before publishing any lighting samples.
 let restored=false
 const paint:Paint=(p,light,studio)=>{if(restored)output(p,light,studio)}
 const by=<T extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<T>(s)!
 const all=(s:string)=>Array.from(document.querySelectorAll<HTMLElement>(s))
 const abort=new AbortController(),signal=abort.signal
 const artDirection=direction(),farm=farmPath(signal,queueFrame)
 const category:Record<string,string>={farmlicious:'bakbak','moral-stories':'mythology',posters:'promotional',cinema:'promotional',sketches:'digital-art'}
 let pulse=0,position=0
 // Lighting-only frames do not need a full gallery layout pass.
 let dirty=true
 const entrance=opening(signal,queueFrame)
 let studio:number[]=[0,0,0]
 const biography=identity(signal,value=>{
  if(value===pulse)return
  pulse=value
  if(position<=1.6&&!document.hidden)paint(position,pulse,studio)
 })
 let shine=0
 const contact=resonance(signal,value=>{
  if(shine===value)return
  shine=value
  if(position>11&&!document.hidden&&!reduced.matches)paint(position,shine)
 })
 const sections=all('main section'),posters=by('#posters')
 posterWall(signal)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const lighting=atmosphere(),editions=publishing(signal)
 let frame=0,stops:number[]=[],previous=-1
 function render(){
  frame=0
  if(document.hidden)return
  const y=scrollY,h=innerHeight
  farm.draw(y)
  if(!dirty&&y!==lastScroll)dirty=true
  lastScroll=y
  if(!dirty){
   studio=entrance.draw(y,stops[1])
   if(!reduced.matches&&y<stops[1])paint(position,pulse,studio)
   return
  }
  dirty=false
  let i=0
  while(i<11&&stops[i+1]<=y)i++
  const p=i+clamp((y-stops[i])/Math.max(1,stops[i+1]-stops[i]))
  const active=i===8&&y<posters.offsetTop+posters.offsetHeight-h*.45?8:(stops[i+1]-y<h*.45?i+1:i)
  if(previous!==active){
   all('#index nav a').forEach((a,k)=>{
    a.toggleAttribute('data-here',k===active)
    if(k===active)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
   })
   const chapter=sections[active].id
   const group=category[chapter]||chapter
   all('header a').forEach(a=>{
    if(a.getAttribute('href')==='#'+group)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
   })
   previous=active
  }
  lighting.update(y,h)
  editions.draw(y,h)
  sections.forEach((el,j)=>{
   if((j!==8&&j!==12)||Math.abs(j-i)>2)return
   const d=reduced.matches?0:Math.max(-1,Math.min(1,(stops[j]-y)/h))
   el.style.setProperty('--clip',Math.max(0,d-.48)*150+'%')
  })
  studio=entrance.draw(y,stops[1])
  biography(stops[1]-y,stops[2]-y,h,returning)
  contact(stops[12]-y,h)
  restored=document.readyState==='complete'
  if(artDirection.draw(y,h,stops,reduced.matches)){
   const final=clamp((y-stops[12]+h)/h)
   position=y>stops[11]?11.58+.42*final:Math.min(1.6,p)
   paint(position,position>11?shine:pulse,studio)
  }
 }
 function schedule(){dirty=true;queueFrame()}
 function queueFrame(){if(!frame)frame=requestAnimationFrame(render)}
 function measure(){
  stops=sections.map(el=>el.offsetTop)
  lighting.measure(stops,innerHeight)
  entrance.measure()
  editions.measure()
  farm.measure()
  schedule()
 }

 let lastScroll=-1
 window.addEventListener('scroll',schedule,{passive:true,signal})
 window.addEventListener('pageshow',measure,{signal})
 window.addEventListener('load',measure,{signal})
 window.addEventListener('resize',measure,{signal})
 document.addEventListener('visibilitychange',schedule,{signal})
 reduced.addEventListener('change',measure,{signal})
 const observer=new ResizeObserver(measure)
 observer.observe(by('main'))
 const initialHash=location.hash
 const cleanUrl=()=>location.pathname+location.search
 const normalizeUrl=()=>{if(location.hash)history.replaceState(history.state,'',cleanUrl())}
 measure()
 if(initialHash){
  const initialTarget=sections.find(s=>'#'+s.id===initialHash)
  if(initialTarget){
   if(initialTarget.id!=='cover'){
    scrollTo({top:initialTarget.offsetTop,behavior:'instant'})
    initialTarget.focus({preventScroll:true})
   }
   normalizeUrl()
   schedule()
  }
 }
 const index=by<HTMLDialogElement>('#index')
 const menu=by('#menu')
 menu.addEventListener('click',()=>{
  stopReturn()
  index.showModal()
  menu.setAttribute('aria-expanded','true')
  const current=index.querySelector<HTMLElement>('[data-here]')||by('#index nav a')
  current.focus({preventScroll:true})
  current.scrollIntoView({block:'center',behavior:'instant'})
 },{signal})
 index.addEventListener('close',()=>menu.setAttribute('aria-expanded','false'),{signal})
 by('#index .close').addEventListener('click',()=>index.close(),{signal})
 all('.pager button').forEach((btn,i)=>btn.addEventListener('click',()=>artDirection.focusFilm(i),{signal}))
 let flight=0,landing:Animation|undefined,returning=false
 const main=by('main'),scene=by('#scene'),wall=by('#wall')
 function clearTravel(){
  main.style.removeProperty('opacity')
  wall.style.removeProperty('opacity')
  scene.style.removeProperty('--jump')
  delete main.dataset.travel
 }
 function stopReturn(){
  cancelAnimationFrame(flight)
  if(flight){clearTravel();schedule()}
  flight=0
  returning=false
  landing?.cancel()
 }
 function navigate(target:HTMLElement){
  const origin=scrollY,dest=target.offsetTop,h=innerHeight
  const distance=Math.abs(dest-origin),dir=Math.sign(dest-origin)
  const top=target.id==='cover',far=distance>2.8*h
  if(reduced.matches||distance<2){scrollTo({top:dest,behavior:'instant'});schedule();return}
  const duration=far?(top?1040:810):Math.min(720,320+distance/h*175)
  const start=performance.now()
  const depart=origin+dir*Math.min(distance*.42,h*(top ? 2.05 : .34))
  const arrive=dest-dir*Math.min(distance*.22,h*(top ? .79 : .23))
  returning=top
  main.dataset.travel=far?'compressed':'near'
  function tick(now:number){
   const t=clamp((now-start)/duration)
   let y=origin+(dest-origin)*t*t*(3-2*t)
   if(far){
    const split=top ? .46 : .4
    const leaving=t<split
    const u=leaving?t/split:(t-split)/(1-split)
    y=leaving?origin+(depart-origin)*u*u:dest+(arrive-dest)*(1-u)**3
    const visibility=leaving?1-clamp((u-.25)/.7):clamp(u/.68)
    const fade=visibility*visibility*(3-2*visibility)
    main.style.opacity=String(fade)
    wall.style.opacity=String(fade)
    scene.style.setProperty('--jump',String(fade))
   }
   scrollTo({top:y,behavior:'instant'})
   if(t<1){flight=requestAnimationFrame(tick);return}
   flight=0;returning=false
   clearTravel()
   schedule()
   if(top)landing=by('#cover .lead').animate([{translate:'0 0'},{translate:'0 4px',offset:.32},{translate:'0 -1px',offset:.72},{translate:'0 0'}],{duration:260,easing:'ease-in-out'})
  }
  flight=requestAnimationFrame(tick)
 }


 for(const name of ['wheel','touchstart','pointerdown','keydown','popstate'])window.addEventListener(name,stopReturn,{passive:true,signal})
 window.addEventListener('resize',stopReturn,{signal})
 reduced.addEventListener('change',stopReturn,{signal})
 window.addEventListener('hashchange',()=>{
  const target=sections.find(s=>'#'+s.id===location.hash)
  if(!target)return
  stopReturn()
  if(index.open)index.close()
  normalizeUrl()
  target.focus({preventScroll:true})
  navigate(target)
 },{signal})
 for(const host of [by('header'),main,index]){
  host.addEventListener('dragstart',e=>{
   if(!(e.target instanceof Element))return
   if(e.target.closest('img,svg,.piece,header a,#index nav a,.scroll,.folio-nav a,.signoff a,.channel a'))e.preventDefault()
  },{signal})
 }
 all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  const hash=a.getAttribute('href')!
  const target=by(hash)
  e.preventDefault()
  stopReturn()
  if(index.open)index.close()
  normalizeUrl()
  target.focus({preventScroll:true})
  navigate(target)
 },{signal}))
 return ()=>{stopReturn();abort.abort();observer.disconnect();cancelAnimationFrame(frame)}
}


