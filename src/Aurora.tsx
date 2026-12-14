import {Canvas,useStore,useThree} from '@react-three/fiber'
import {useEffect,useLayoutEffect,useMemo,useRef,type RefObject} from 'react'
import {DoubleSide,PlaneGeometry,RawShaderMaterial,Vector3,Vector4} from 'three'
import {vertex,fragment,pose,finish} from './metal'
export type Frame={
 sample:{p:number,light:number,studio:number[]}|null
 listeners:Set<()=>void>
}
type Props={frame:RefObject<Frame>}
function Ribbon({frame}:Props){
 const store=useStore()
 const low=useThree(state=>state.size.width<760)
 const material=useRef<RawShaderMaterial>(null)
 const geometry=useMemo(()=>new PlaneGeometry(1,1,low?180:360,low?52:96).translate(.5,.5,0),[low])
 const uniforms=useMemo(()=>({studio:{value:new Vector3()},identityLight:{value:0},aspect:{value:1},satin:{value:0},pose:{value:new Vector4()}}),[])
 useLayoutEffect(()=>{
  const host=document.getElementById('scene')!
  const {gl,invalidate}=store.getState()
  const canvas=gl.domElement
  const channel=frame.current
  const lost=()=>{
   host.classList.remove('ready')
   host.setAttribute('data-lost','')
  }
  const wake=()=>invalidate()
  channel.listeners.add(wake)
  canvas.addEventListener('webglcontextlost',lost)
  canvas.addEventListener('webglcontextrestored',wake)
  // Fiber's size subscription resets the drawing buffer synchronously.
  // Repaint in the same task, before Chrome can composite an empty canvas.
  const unsubscribe=store.subscribe((state,prev)=>{
   if(state.size.width===prev.size.width&&state.size.height===prev.size.height&&state.viewport.dpr===prev.viewport.dpr)return
   if(channel.sample&&!gl.getContext().isContextLost())gl.render(state.scene,state.camera)
  })
  wake()
  return ()=>{
   unsubscribe()
   channel.listeners.delete(wake)
   canvas.removeEventListener('webglcontextlost',lost)
   canvas.removeEventListener('webglcontextrestored',wake)
   host.classList.remove('ready')
   host.removeAttribute('data-lost')
  }
 },[frame,store])
 function sync(){
  const sample=frame.current.sample
  const active=material.current?.uniforms
  if(!sample||!active)return
  const {size}=store.getState()
  const aspect=size.width/Math.max(size.height,1)
  const {p,light,studio}=sample
  const nextPose=pose(p,aspect)
  for(const target of active===uniforms?[active]:[uniforms,active]){
   target.studio.value.fromArray(studio)
   target.identityLight.value=light
   target.satin.value=finish(p)
   target.aspect.value=aspect
   target.pose.value.fromArray(nextPose)
  }
 }
 function reveal(){
  const {gl}=store.getState()
  const host=document.getElementById('scene')
  if(!host||!frame.current.sample||gl.getContext().isContextLost())return
  if(!host.classList.contains('ready')){
   host.removeAttribute('data-lost')
   host.classList.add('ready')
  }
 }
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <mesh geometry={geometry} frustumCulled={false} onBeforeRender={sync} onAfterRender={reveal}>
  <rawShaderMaterial ref={material} side={DoubleSide} uniforms={uniforms} vertexShader={vertex.replace('attribute vec3 position;','in vec3 position;').replaceAll('varying ','out ')} fragmentShader={fragment.replaceAll('varying ','in ').replace('void main()', 'out vec4 result; void main()').replace('gl_FragColor','result')} glslVersion={'300 es'}/>
 </mesh>
}
export default function Aurora({frame}:Props){
 return <Canvas frameloop="demand" resize={{scroll:false}} style={{position:'absolute',inset:-12,width:'calc(100% + 24px)',height:'calc(100% + 24px)',overflow:'visible'}} dpr={[1,window.innerWidth<760?1.2:1.6]} gl={{alpha:true,antialias:true}}><Ribbon frame={frame}/></Canvas>
}
