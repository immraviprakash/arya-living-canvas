import {vertex,fragment,pose,finish} from './metal'
import {connect} from './interaction'
function renderer(){
 const canvas=document.querySelector('canvas')!
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return ()=>{}
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl)return ()=>{}
 const program=gl.createProgram()!
 for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
  const shader=gl.createShader(kind)!
  gl.shaderSource(shader,source);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)||'shader')
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program);gl.useProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Aurora linking failed')
 const mobile=innerWidth<760,n=mobile?180:360,m=mobile?52:96
 const data=[],triangles=[]
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
  data.push(i/n,j/m,0)
  const a=i*(m+1)+j,b=a+m+1
  if(i<n&&j<m)triangles.push(a,b,a+1,b,b+1,a+1)
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW)
 const loc=gl.getAttribLocation(program,'position')
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0)
 gl.enable(gl.DEPTH_TEST)
 const shape=gl.getUniformLocation(program,'pose'),ratio=gl.getUniformLocation(program,'aspect')
 const studioLocation=gl.getUniformLocation(program,'studio')
 const identityLight=gl.getUniformLocation(program,'identityLight')
 const satin=gl.getUniformLocation(program,'satin')
 return (p:number,light:number,studio:number[]=[0,0,0])=>{
  if(gl.isContextLost()||!canvas.clientHeight)return
  const d=Math.min(devicePixelRatio,innerWidth<760?1.2:1.6),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d)
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform3fv(studioLocation,studio)
  gl.uniform1f(identityLight,light)
  gl.uniform1f(satin,finish(p))
  gl.uniform4fv(shape,pose(p,w/h));gl.uniform1f(ratio,w/h)
  gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0)
  if(!canvas.parentElement!.classList.contains('ready'))canvas.parentElement!.classList.add('ready')
 }
}
let draw:(p:number,light:number,studio?:number[])=>void=()=>{}
const host=document.querySelector('canvas')!
function restore(){
 try{draw=renderer()}catch(error){console.warn(error)}
 window.dispatchEvent(new Event('scroll'))
}
host.addEventListener('webglcontextlost',e=>{
 e.preventDefault()
 host.parentElement!.classList.remove('ready')
 draw=()=>{}
})
host.addEventListener('webglcontextrestored',restore)
restore()
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{
 if(!e.matches&&!host.parentElement!.classList.contains('ready'))restore()
})
connect((p,light,studio)=>draw(p,light,studio))
