// Each light is anchored to the viewport. Hold a palette through long sequences,
// then blend around the next boundary with zero slope at both ends.
const palettes:[string,string,string,number,number][]=[
 ['#606264','#373737','#00000000',95,38],
 ['#39485b','#212327','#172335',22,40],
 ['#73160d','#240f11','#62311a',74,39],
 ['#164c95','#081635','#142e58',30,47],
 ['#66401b','#211911','#483115',74,47],
 ['#234b39','#0c201b','#303c21',29,45],
 ['#45382c','#1d1816','#231d1a',72,48],
 ['#324353','#18222b','#18242b',72,45],
 ['#49494b','#373737','#151515',95,38],
 ['#493319','#181519','#222027',24,48],
 ['#372430','#121217','#161519',62,35],
 ['#343434','#171718','#292826',64,46],
 ['#626367','#373737','#121212',88,38]
]
export const curve=(t:number)=>Math.max(0,Math.min(1,t))**2*(3-2*Math.max(0,Math.min(1,t)))
export function atmosphere(){
 const wall=document.getElementById('wall')!
 const spots=['.duo','.cosmos','.blue','.campaign'].map(s=>document.querySelector<HTMLElement>(s)!)
 let keys:{y:number,p:typeof palettes[number]}[]=[]
 function measure(stops:number[],h:number){
  keys=stops.flatMap((y,i)=>{
   const a=[{y,p:palettes[i]}]
   const extra=(el:HTMLElement,p:typeof palettes[number])=>a.push({y:y+el.offsetTop,p})
   if(i===2)extra(spots[3],['#621812','#200d0d','#633514',32,48])
   if(i===3)extra(spots[2],['#214c86','#0d172e','#12274d',65,41])
   if(i===7)extra(spots[0],['#593619','#22191e','#48323d',21,43])
   if(i===9)extra(spots[1],['#263656','#171823','#142331',75,46])
   if(i===10&&getComputedStyle(document.querySelector('.theatre')!).position==='sticky'){
    const duration=(stops[11]-y-h)/3
    ;['#273b43','#48231c','#103724'].forEach((c,k)=>a.push({y:y+h*.5+duration*(k+.5),p:[c,'#111115','#18161a',63,42]}))
   }
   return a
  }).sort((a,b)=>a.y-b.y)
 }
 function update(y:number,h:number){
  const center=y+.5*h
  let previous=keys[0].p
  for(let i=1;i<keys.length;i++){
   const key=keys[i]
   const range=Math.min(h*.54,(key.y-keys[i-1].y)*.5,((keys[i+1]?.y??Infinity)-key.y)*.5)
   if(center>=key.y+range){previous=key.p;continue}
   const t=curve((center-key.y+range)/(2*range||1))
   return blend(previous,key.p,t)
  }
  blend(previous,previous,0)
 }
 function blend(a:typeof palettes[number],b:typeof palettes[number],t:number){
  const s=wall.style
  for(let k=0;k<3;k++){
   const color=t===0||a[k]===b[k]?String(a[k]):'color-mix(in oklab,'+a[k]+' '+((1-t)*100).toFixed(3)+'%,'+b[k]+')'
   s.setProperty('--c'+k,color)
  }
  s.setProperty('--lx',a[3]+(b[3]-a[3])*t+'%')
  s.setProperty('--ly',a[4]+(b[4]-a[4])*t+'%')
 }
 return {measure,update}
}
