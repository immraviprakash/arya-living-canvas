'use client'
import {Component,useEffect,useRef,useState,type ReactNode} from 'react'
import dynamic from 'next/dynamic'
import {connect} from './interaction'
import type {Frame} from './Aurora'
const Aurora=dynamic(()=>import('./Aurora'),{ssr:false})
class Guard extends Component<{children:ReactNode}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<span className="still"/>:this.props.children}
}
export default function Experience(){
 const [enabled,setEnabled]=useState(false)
 const frame=useRef<Frame>({sample:null,listeners:new Set()})
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const scene=document.getElementById('scene')!
  const update=()=>{
   const live=!media.matches&&!!window.WebGL2RenderingContext
   scene.toggleAttribute('data-still',!live)
   setEnabled(live)
  }
  update()
  media.addEventListener('change',update)
  // Scroll restoration can precede the dynamic import. Retain the measured
  // sample even when there is no renderer listening yet.
  const disconnect=connect((p,light,studio=[0,0,0])=>{
   frame.current.sample={p,light,studio}
   frame.current.listeners.forEach(wake=>wake())
  })
  return ()=>{disconnect();media.removeEventListener('change',update)}
 },[])
 return <div id="scene" aria-hidden="true">{enabled&&<Guard><Aurora frame={frame}/></Guard>}</div>
}
