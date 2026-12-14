const unit=(n:number)=>Math.min(1,Math.max(0,n))
const ease=(n:number)=>unit(n)**2*(3-2*unit(n))
type Motion={x?:number,y?:number,a?:number,b?:number,z?:number,cut?:number}
type Shot=(d:number,k:number,entry:number,exit:number)=>Motion
// d is signed distance to the focus plane, in viewports. The original images stay flat.
const shots:Record<string,Shot>={
 symbols:(d,k,e)=>({x:(k-1)*e*6,y:d*(k+2),a:(k-1)*e*18,cut:e,z:1-.08*e}),
 flat:(d,k,e,o)=>({y:-2*d,z:1-.12*e-.045*o,a:-10*e,cut:.6*e}),
 campaign:(d,k)=>{
  const entry=unit((d-.07)*1.48)
  const reveal=ease(entry+[.02,.09,0,.04,0][k]*entry)
  const leave=ease(-d-.05)
  const sticker=k<2
  return {x:[6,-6,-5,4,-3][k]*reveal,y:reveal*[13,20,6,14,4][k]-leave*(k===4?2:6),
   b:sticker?(k===0?-5:4)*(1+reveal*.8):0,a:sticker?(k===0?3:-3)+reveal*12:(k===4?-8:10)*reveal,
   z:1-reveal*(sticker ? .19:.06)-leave*.05,cut:sticker?0:reveal*(k===4 ? .38:.73)}
 },
 bio:(d,k,e)=>({y:-6*d,z:1-.07*e,cut:e}),
 launch:(d,k,e,o)=>({x:9*e,y:4*d,a:-17*e+5*o,z:1-.08*e,cut:e*.65}),
 identity:(d,k,e)=>({x:(k%2?1:-1)*e*5,y:d*(4+k),a:e*(k%2?-19:13),b:1.8*d,cut:e}),
 drink:(d,k,e,o)=>({y:-4*d,a:18*e-7*o,z:1-.18*e-.05*o}),
 blue:(d,k,e)=>({y:d*[4,11,6][k],z:1-.08*e,a:(1-k)*10*d,cut:e}),
 catalogue:(d,k,e)=>({y:d*(k?8:-4),a:-9*e,cut:e}),
 plates:(d,k,e)=>({x:3*d*(1-k),y:[7,-2,5][k]*d,a:8*e*(1-k),cut:e}),
 books:(d,k,e)=>({y:d*(k?9:-3),a:11*e,z:1-e*.06}),
 leaf:(d,k,e)=>({x:-3*e,y:3*d,a:-(30-5*k)*e,cut:e*.48}),
 fashion:(d,k,e)=>({x:(k===1?-6:4)*e,y:4*d,a:10*d,z:1-.11*Math.abs(d)}),
 cream:(d,k,e)=>({y:-3*d,z:1-.14*e,cut:e}),
 duo:(d,k,e)=>({x:e*(k?6:-6),y:d*(k?6:2),cut:e,z:1-.08*Math.abs(d)}),
 museum:(d,k,e,o)=>({y:-3*d,cut:.6*e,z:1-.04*(e+o)}),
 cosmos:(d,k,e)=>({y:3*d,cut:.7*e,z:1-.05*e}),
 paper:(d,k,e)=>({a:18*e,b:-2+3*d,cut:e*.35}),
 spread:(d,k,e)=>({a:19*e,b:(k?3:-3)+d,y:d*5,cut:e*.45}),
 folio:(d,k,e)=>({x:4*e,a:-23*e,b:(k?2:-2)-d,y:d*3})
}
function applyMotion(el:HTMLElement,m:Motion){
 for(const [key,value] of Object.entries(m))el.style.setProperty('--'+key,String(value))
}
export function direction(){
 const scene=document.getElementById('scene')!
 const fashion=document.querySelector<HTMLElement>('.fashion')!
 const title= fashion.querySelector<HTMLElement>('h2')!
 const passing=Array.from(fashion.querySelectorAll<HTMLElement>('.notes p,.runway'))
 const compact=matchMedia('(max-width:960px),(max-aspect-ratio:4/5)')
 const cinema=document.getElementById('cinema')!
 const theatre=cinema.querySelector<HTMLElement>('.theatre')!
 const films=Array.from(theatre.querySelectorAll<HTMLElement>('.piece'))
 const buttons=Array.from(theatre.querySelectorAll<HTMLButtonElement>('.pager button'))
 const rooms=Array.from(document.querySelectorAll<HTMLElement>('.room:not(.theatre)')).map(room=>({
  room,shot:shots[room.classList[1]],items:Array.from(room.querySelectorAll<HTMLElement>('.piece')),notes:room.querySelector<HTMLElement>('.notes')
 }))
 const tones=['148 82 114','79 106 119','154 66 44','28 123 75']
 const pinned=()=>getComputedStyle(theatre).position==='sticky'
 function focusFilm(k:number){
  if(pinned())scrollTo({top:cinema.offsetTop+(cinema.offsetHeight-theatre.offsetHeight)*k/3,behavior:'instant'})
 }
 function draw(y:number,h:number,stops:number[],still:boolean){
  const about=ease(y/stops[1])
  const exit=ease((y-stops[1])/(stops[2]-stops[1]))
  const vanish=ease((y-stops[2])/(.53*h))
  const end=ease((y-stops[12]+h)/(h))
  const opacity=(1-.15*about-.77*exit)*(1-vanish)+end
  scene.toggleAttribute('data-cover',y<stops[1]*.5)
  scene.style.visibility=opacity<.001?'hidden':'visible'
  scene.style.opacity=String(opacity)
  if(end>0)scene.style.setProperty('--periphery',String(end))
  else scene.style.removeProperty('--periphery')
  scene.style.transform=still?'none':'translate3d('+(-18*exit-20*vanish+38*end)+'vw,0,0)'
  scene.style.filter=still||opacity>.8||opacity<.001?'none':'blur('+((.8-opacity)*4)+'px)'
  // Keep the original title in flow. Only its visual offset changes on narrow
  // screens, so the existing runway's dimensions and inputs never shift.
  if(compact.matches&&!still){
   const floor=Math.max(68,h*.094)
   const parent=title.offsetParent as HTMLElement
   const origin=parent.getBoundingClientRect().top+y-stops[6]+title.offsetTop-parseFloat(title.style.getPropertyValue('--lock')||'0')
   const dy=Math.max(0,Math.min(y-stops[6],stops[7]-stops[6]-h)-origin+floor)
   const held=ease(dy/64)
   title.style.setProperty('--lock',Math.round(dy)+'px')
   title.style.setProperty('--size',String(1-held*.47))
   const edge=title.getBoundingClientRect().top+title.offsetHeight*(1-held*.47)+5
   for(const node of passing){
    const until=edge-node.getBoundingClientRect().top
    node.style.maskImage=dy>0&&until>-24?'linear-gradient(transparent '+until+'px,black '+(until+24)+'px)':''
   }
  }else if(title.hasAttribute('style')){
   title.removeAttribute('style')
   for(const node of passing)node.style.maskImage=''
  }
  for(const {room,notes,items,shot} of rooms){
   const r=room.getBoundingClientRect()
   if(r.top>=h*1.25||r.bottom<=-h*.25)continue
   const d=still?0:Math.max(-1,Math.min(1,(r.top+r.height/2)/h-.5))
   const top=notes?notes.getBoundingClientRect().top:r.top
   // About owns its entire entrance. Project offsets expire with the reveal.
   if(notes&&shot!==shots.bio&&shot!==shots.fashion){
    const entry=still?0:ease((top/h-.53)/.43)
    if(entry>0){
     const minor=shot===shots.symbols||shot===shots.flat||shot===shots.campaign
     notes.style.setProperty('--heading-clip','inset(0 0 '+entry*(minor?100:96)+'% 0)')
     notes.style.setProperty('--heading-rise','translateY('+d*(minor?4:3)*entry+'vh)')
    }else if(notes.style.getPropertyValue('--heading-rise')){
     notes.style.removeProperty('--heading-rise')
     notes.style.removeProperty('--heading-clip')
    }
   }
   room.style.setProperty('--out',String(still?0:ease(-r.bottom/h+1)))
   if(room.classList.contains('duo'))room.style.setProperty('--focus',String(ease(.5-d*1.7)))
   if(room.classList.contains('drink')||room.classList.contains('cosmos'))
    room.style.setProperty('--light',((room.classList.contains('drink')?32:72)+d*24)+'%')
   items.forEach((el,k)=>{
    
    // offsetTop and offsetHeight exclude the current plane transform.
    const parent=el.offsetParent as HTMLElement
    const t=parent.getBoundingClientRect().top+el.offsetTop
    const local=Math.max(-1,Math.min(1,(t+el.offsetHeight*.5)/h-.5))
    const entry=ease((t/h-.66+k*.014)/.39)
    const leave=ease((.4-(t+el.offsetHeight)/h)/.45)
    const distance=room.classList.contains('campaign')?d:local
    applyMotion(el,shot(still?0:distance,k,still?0:entry,still?0:leave))
   })
  }
  const fixed=pinned()
  if(fixed&&y>stops[10]-h*1.5&&y<stops[11]+h){
   const q=3*unit((y-stops[10])/(cinema.offsetHeight-theatre.offsetHeight))
   const nearest=Math.round(q)
   const i=Math.min(2,Math.floor(q))
   theatre.style.setProperty('--ink',tones[i].split(' ').map((a,k)=>Math.round(+a*(1-q+i)+Number(tones[i+1].split(' ')[k])*(q-i))).join(' '))
   films.forEach((el,k)=>{
    const dist=k-q,v=Math.min(1,Math.abs(dist))
    applyMotion(el,{x:dist*37,a:-dist*33})
    el.style.setProperty('--depth',String(-v*470))
    el.style.setProperty('--blur',String(v*2.5))
    el.style.setProperty('--alpha',String((1-.58*v)*unit(2-Math.abs(dist))))
    el.style.zIndex=String(10-Math.round(5*v))

    el.style.pointerEvents=Math.abs(dist)>1.05?'none':'auto'
    buttons[k].setAttribute('aria-current',String(k===nearest))
   })
  }else if(!fixed)films.forEach(el=>{el.style.pointerEvents=''})
  return opacity>.001&&!still
 }
 return {draw,focusFilm}
}

