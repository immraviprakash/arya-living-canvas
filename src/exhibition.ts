import chapters from './chapters.json' with {type:'json'}
import letters from './letters.json' with {type:'json'}
import assets from '../manifest.json' with {type:'json'}

const links='cover about bakbak farmlicious mythology moral-stories merchandise promotional posters digital-art cinema sketches contact'.split(' ')
const order:Record<number,number[]>={2:[104,77,109,100,87,82],3:[123,131,135,127],4:[148,146,150,152,154],5:[169,167,171,173,175],6:[182,189,186],7:[206,202,210],8:[225,238,229,242,234],10:[268,260,264,266]}
const num=(i:number)=>String(i+1).padStart(2,'0')
const escapeText=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')

// Place the PDF's actual Anton outlines, keeping the heading text accessible.
function heading(lines:string[]){
 const shapes=lines.map(line=>{
  let x=0
  const paths=Array.from(line.toUpperCase()).map(c=>{
   const glyph=c==="'"?[.19,"M.023 .859H.168V.700L.094 .570H.021L.06 .700H.023Z"]:letters[c as keyof typeof letters]
   if(!glyph){x+=.19;return ''}
   const offset=x
   x+=Number(glyph[0])
   return '<path transform="translate('+offset+' 0)" d="'+glyph[1]+'"/>'
  }).join('')
  return {paths,x}
 })
 const width=Math.max(...shapes.map(s=>s.x))
 return '<span class="sr">'+escapeText(lines.join(' '))+'</span><svg aria-hidden="true" fill="currentColor" viewBox="0 0 '+width+' '+(shapes.length*.96-.061)+'">'+shapes.map((s,i)=>'<g transform="translate(0 '+(.875+i*.96)+') scale(1 -1)">'+s.paths+'</g>').join('')+'</svg>'
}
function identityTitle(original:string){
 // A single mask references the same moving paths, including piano transforms.
 const defs=`<defs><linearGradient id="silver-plane" gradientUnits="userSpaceOnUse" x1="-.32" y1="-.32" x2=".32" y2=".32">
 <stop stop-color="#b7c9de" stop-opacity="0"/><stop offset=".23" stop-color="#b0c2d2" stop-opacity=".38"/>
 <stop offset=".39" stop-color="#8194ab" stop-opacity=".7"/><stop offset=".465" stop-color="#cdf6ff"/>
 <stop offset=".515" stop-color="white"/><stop offset=".59" stop-color="#daeaff"/>
 <stop offset=".73" stop-color="#9aaec0" stop-opacity=".58"/><stop offset="1" stop-color="#b5cad9" stop-opacity="0"/>
 </linearGradient><mask id="identity-mask" mask-type="alpha"><use href="#name-ink"/></mask></defs>`
 return original.replace('<g transform',defs+'<g id="name-ink"><g transform').replace('</svg>','</g><rect class="silver" x="-15%" y="-15%" width="130%" height="130%" visibility="hidden" fill="url(#silver-plane)" mask="url(#identity-mask)"/></svg>')
}
function artwork(id:number,i:number){
 const a=assets[String(id) as keyof typeof assets]
 const [w,h]=a.original
 const detail='displayCopy' in a?a.displayCopy.web:'restored' in a?a.restored.web:null
 return `<div class="piece" data-id="${id}"><img draggable="false" width="${w}" height="${h}" src="${detail||a.web}" ${!detail&&w>480?'srcset="/art/'+id+'-sm.webp 480w, '+a.web+' '+w+'w" sizes="(max-width:760px) 92vw, 60vw"':''} alt="${escapeText(a.alt)}" loading="${id===68?'eager':'lazy'}"  decoding="async"><span aria-hidden="true">${num(i)}</span></div>`
}
const lineBreaks=['Creative|Portfolio','Arya|Kambli','BakBak|Noodles','Farmlicious','An E-Commerce|and Marketing|Asset Design','Moral Stories|Collection','Merchandising','Promotional|Posters','Poster Designs','Digital Art','Movie Poster|Designs','Character|Sketches',"Let's|Connect"]
function openingPanel(title:string){
 return `
 <svg class="thread" aria-hidden="true" preserveAspectRatio="none">
 <defs><linearGradient id="fibre"><stop stop-color="#b8efff" stop-opacity=".08"/><stop offset=".45" stop-color="#79dcff"/><stop offset=".88" stop-color="#b4f4ff"/><stop offset="1" stop-color="white" stop-opacity=".2"/></linearGradient>
 <radialGradient id="pinpoint"><stop stop-color="#fff"/><stop offset=".12" stop-color="#c8fcff" stop-opacity=".86"/><stop offset=".43" stop-color="#3cc8ff" stop-opacity=".31"/><stop offset="1" stop-color="#00bfff" stop-opacity="0"/></radialGradient></defs>
 <path fill="none" stroke="url(#fibre)" stroke-width="1" vector-effect="non-scaling-stroke"/>
 <g class="spark" opacity="0"><ellipse rx="42" ry="4" fill="url(#pinpoint)"/><circle r="12" fill="url(#pinpoint)"/><circle r="1.65" fill="#fff"/></g></svg>
 <div class="lead"><small><i></i>SELECTED WORKS / 2026</small>
 <h1>${title}</h1>
 <div class="credit-block"><div class="artist">Arya Kambli <b aria-hidden="true">|</b> Multimedia Artist</div>
 <div class="disciplines"><span>BRANDING &middot; VISUAL DESIGN &middot; DIGITAL ART</span></div></div></div>
 <a class="scroll" href="#about" draggable="false"><em>SCROLL TO EXPLORE</em><span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v17m-6-6 6 6 6-6"/></svg></span></a>`
}

function closing(title:string){
 const icon=(body:string)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>'
 const mail=icon('<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>')
 const phone=icon('<path d="M5 2.5c1-.6 1.8-.2 2.3.7l2 4c.4.8.3 1.5-.4 2.2L7.5 11c1.3 2.7 3.1 4.3 5.6 5.6l1.8-1.5c.6-.6 1.4-.7 2.2-.3l4 2c.8.4 1.1 1.2.6 2.2l-1 1.7c-.8 1.3-2.4 1.6-4.2 1C9.2 19.6 4.4 14.7 2.3 7.5c-.6-1.8-.2-3.2 1.1-4Z"/>')
 const insta=icon('<rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.6" cy="6.5" r=".48" fill="currentColor"/>')
 const copy=icon('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>')
 const pin=icon('<path d="M20 10q0 4-8 12Q4 14 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>')
 const channel=(label:string,value:string,url:string,mark:string,plain='')=>
  `<div class="channel"><a href="${url}" draggable="false" ${plain?'':'target="_blank" rel="noopener noreferrer"'}>${mark}<span><strong>${label}</strong><span class="detail">${value}</span></span></a>${plain?`<button type="button" data-copy="${plain}" aria-label="Copy ${label.toLowerCase()}">${copy}</button><span class="confirmation" role="status"></span>`:''}</div>`
 return `<div class="end"><h2>${title}</h2><p>Arya Kambli &mdash; Multimedia Artist</p>
 <div class="reach"><div class="channels">
 ${channel('Email','aryakambli2020@gmail.com','mailto:aryakambli2020@gmail.com',mail,'aryakambli2020@gmail.com')}
 ${channel('Phone','+91 93250 09499','tel:+919325009499',phone,'+919325009499')}
 ${channel('Instagram','@who_is_arya._','https://www.instagram.com/who_is_arya._/',insta)}
 </div>
 <svg class="wave" aria-hidden="true" viewBox="0 0 900 46" preserveAspectRatio="none">
 <defs><linearGradient id="thread"><stop stop-color="#88ffff" stop-opacity="0"/><stop offset=".36" stop-color="#81ecf2" stop-opacity=".65"/><stop offset=".51" stop-color="white"/><stop offset=".61" stop-color="#8dfaff" stop-opacity=".84"/><stop offset="1" stop-color="#83ddff" stop-opacity="0"/></linearGradient>
 <radialGradient id="flare"><stop stop-color="white"/><stop offset=".14" stop-color="#81eaff" stop-opacity=".65"/><stop offset="1" stop-color="#52bcff" stop-opacity="0"/></radialGradient>
 <path id="filament" d="M0 20 C180 21 302 11 454 23 S750 16 900 20"/></defs>
 <g fill="none" stroke="url(#thread)"><use href="#filament" stroke-width="6" style="filter:blur(6px)"/><use href="#filament" stroke-width="1.5"/></g>
 <ellipse cx="454" cy="23" rx="65" ry="8" fill="url(#flare)"/><ellipse class="light" rx="79" ry="11" fill="url(#flare)" opacity="0"/></svg>
 <div class="city">${pin}Mumbai, India</div></div></div>
 <div class="signoff"><span>Thank You</span><a href="#cover" draggable="false">Back to top &#8593;</a></div>`
}

function section(ch:typeof chapters[number],i:number){
 const title=heading(lineBreaks[i].split('|'))
 const text=ch.copy.map(x=>'<p>'+escapeText(x)+'</p>').join('')
 if(i>0&&i<12&&i!==8)return project(i,ch,i===1?identityTitle(title):title)
 let body=''
 if(i===0)body=openingPanel(title)
 else if(i===12)body=closing(title)
 else body=`<div class="story"><small><i></i>09 &nbsp; / &nbsp; Poster Designs</small><h2>${title}</h2>${text}</div>
  <div class="gallery" id="poster-wall" role="group" tabindex="0" aria-label="Poster artworks. Use left and right arrow keys to browse. Press Space to pause or resume.">
   <div class="poster-track"><div class="poster-set">${order[8].map(artwork).join('')}</div></div>
  </div>`
 return `<section id="${links[i]}" tabindex="-1"><div class="stage">${body}</div></section>`
}
export function exhibition(){
 return `<a class="skip" href="#bakbak" draggable="false">Skip to work</a>
 <header><a class="mark" aria-label="Arya Kambli, top" href="#cover" draggable="false">${heading(['AK'])}</a><nav aria-label="Primary"><a href="#about" draggable="false">About</a><a href="#bakbak" draggable="false">Branding</a><a href="#mythology" draggable="false">Publishing</a><a href="#merchandise" draggable="false">Merchandising</a><a href="#promotional" draggable="false">Poster</a><a href="#digital-art" draggable="false">Art</a><a href="#contact" draggable="false">Contact</a></nav><button id="menu" aria-expanded="false" aria-controls="index" aria-haspopup="dialog">Index <b></b></button></header>
 <div id="wall" aria-hidden="true"></div><div class="floor-light" aria-hidden="true"></div><main>${chapters.map(section).join('')}</main>
 <dialog id="index" aria-label="Chapter index"><button class="close" aria-label="Close index">Close ×</button><div class="tabs"><span>Chapters</span></div><nav aria-label="Chapters">${chapters.map((c,i)=>'<a href="#'+links[i]+'" draggable="false"><small>'+num(i)+'</small>'+escapeText(i===12?"Let's Connect":c.title)+'</a>').join('')}</nav></dialog>`
}
function project(i:number,ch:typeof chapters[number],title:string){
 const ids=order[i]||ch.ids
 const art=(j:number)=>artwork(ids[j],j)
 const intro=(label:string,copy=ch.copy)=>`<div class="notes"><small><i></i>${num(i)} &nbsp; / &nbsp; ${label}</small><h2>${title}</h2>${copy.map(x=>'<p>'+escapeText(x)+'</p>').join('')}</div>`
 const annotations:Record<string,string>={blue:'Farmlicious',plates:'Indian Mythology Starter',leaf:'Moral Stories Collection',duo:'Promotional Posters',spread:'Character Sketches &nbsp; / &nbsp; 02 + 03',folio:'Character Sketches &nbsp; / &nbsp; 04 + 05'}
 const room=(name:string,content:string)=>`<article class="room ${name}">${annotations[name]?'<small class="plate-title">'+annotations[name]+'</small>':''}${content}</article>`
 const label=(text:string)=>`<small class="caption">${text}</small>`
 const pager=(names:string[])=>`<div class="pager">${names.map((name,k)=>'<button data-to="'+k+'"><small>'+num(k)+'</small>'+name+'</button>').join('')}</div>`
 const stack=(start:number,end:number)=>ids.slice(start,end).map((_,k)=>art(start+k)).join('')
 const edition=(label:string)=>`<article class="edition">${intro(label)}
  <div class="leaves">${stack(0,5)}</div>
  <div class="folio-nav"><output aria-label="Artwork position">01 / 05</output>
  <div>${ids.map((id,k)=>'<button aria-label="Show '+escapeText(assets[String(id) as keyof typeof assets].alt)+'">'+num(k)+'</button>').join('')}</div>
  <a href="#${links[i+1]}" draggable="false">Skip ↓</a></div>
 </article>`
 const chapter:Record<number,()=>string>={
  1:()=>room('bio',art(0)+intro('About')),
  2:()=>room('launch',intro('Brand identity &amp; packaging design')+art(0))+
   room('campaign','<div class="collateral">'+label('Visual identity &nbsp; / &nbsp; Packaging')+stack(1,6)+'</div>'),
  3:()=>room('drink',art(0)+intro('Blueberry beverage'))+
   `<article class="blue" aria-label="Farmlicious campaign"><div class="belt">
    <div class="route"><small>Farmlicious</small>${ids.slice(1).map((id,k)=>'<button aria-label="Show '+escapeText(assets[String(id) as keyof typeof assets].alt)+'">'+num(k)+'</button>').join('')}</div>
    ${stack(1,4)}</div></article>`,
  4:()=>edition('Indian Mythology Starter'),
  5:()=>edition('Amar Chitra Katha'),
  6:()=>room('fashion',intro('Lana Del Rey · Billie Eilish · Operation: True Love')+'<div class="runway">'+['Lana Del Rey','Billie Eilish','Operation: True Love'].map((name,k)=>'<figure>'+art(k)+'<figcaption>'+num(k)+' &nbsp; / &nbsp; '+name+'</figcaption></figure>').join('')+'</div>'),
  7:()=>room('cream',intro('Advertising')+art(0))+room('duo',art(1)+art(2)),
  9:()=>room('museum',art(0)+intro('Dwarkadhish',[ch.copy[0],ch.copy[1]]))+room('cosmos','<div class="notes">'+label('Vishnu')+'<p>'+escapeText(ch.copy[2])+'</p></div>'+art(1)),
  10:()=>room('theatre',intro('Cinema')+'<div class="screen">'+stack(0,4)+'</div>'+pager(['Operation: True Love','Jurassic World','The Conjuring','Loki'])),
  11:()=>room('paper',intro('Sketchbook')+art(0))+room('spread',stack(1,3))+room('folio',stack(3,5))
 }
 return `<section tabindex="-1" id="${links[i]}" class="show${i===4||i===5?' publishing':''}">${chapter[i]()}</section>`
}

