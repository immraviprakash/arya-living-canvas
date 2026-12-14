// Same normalized parametric surface for Three and the standalone viewer.
export const vertex=`
precision highp float;
attribute vec3 position;
uniform vec4 pose;
uniform float aspect;
varying vec3 vNormal,vEye;
varying float phase, heightOnScreen;
vec3 spine(float t){
 float p=pose.x;
 float s=3.65*t+p;
 return vec3(pose.y*aspect+(.43+.09*cos(1.7*p))*sin(s-.38)+.13*sin(t*6.+p),
 t+.112*sin(4.2*t+p+.9),.45*cos(s+.52)+.11*sin(6.*t-p));
}
vec3 surface(float t,float a){
 float p=pose.x;
 vec3 tangent=normalize(spine(t+.001)-spine(t-.001));
 vec3 side=normalize(cross(tangent,vec3(0.,0.,1.)));
 vec3 front=cross(side,tangent);
 float r=t*2.42+p*.81+.53*sin(t*4.-p);
 float w=pose.z*(.335+.094*cos(t*4.+p)+.034*sin(8.*t+p));
 float x=w*cos(a);
 float z=w*(.49*sin(a)+.115*sin(3.*a+t*3.+p)+.065*cos(5.*a-t*2.));
 return spine(t)+side*(x*cos(r)-z*sin(r))+front*(z*cos(r)+x*sin(r));
}
void main(){
 float t=position.x*4.8-2.4;
 float a=position.y*6.2831853;
 vec3 v=surface(t,a);
 vec3 dt=surface(t+.001,a)-surface(t-.001,a);
 vec3 da=surface(t,a+.002)-surface(t,a-.002);
 vNormal=normalize(cross(dt,da));
 phase=t*2.+pose.x;
 vEye=vec3(.12*sin(pose.x),0.,pose.w)-v;
 float depth=pose.w-v.z;
 heightOnScreen=v.y*pose.w/depth;
 float heroFull=aspect>1.0?1.0-smoothstep(0.0,0.93,pose.x):0.0;
 float contactFull=aspect>1.0?smoothstep(15.5,16.3,pose.x):0.0;
 float sx=mix(1.0,min(aspect,1.66),max(heroFull,contactFull));
 gl_Position=vec4((pose.y*aspect+(v.x-pose.y*aspect)*sx)*pose.w/aspect,v.y*pose.w,depth*1.05-2.05,depth);
}`
export const fragment=`
precision highp float;
varying vec3 vNormal,vEye;
varying float phase, heightOnScreen;
uniform float satin,identityLight;
uniform vec3 studio;
float band(float x,float m,float w){float a=(x-m)/w;return exp(-a*a);}
void main(){
 vec3 n=normalize(vNormal),eye=normalize(vEye);
 vec3 r=reflect(-eye,n);
 float f=pow(1.-abs(dot(n,eye)),4.);
 float y=.69*r.y+.38*r.x+.29*r.z+.13*sin(phase+3.*r.x);
 float k=.78*r.x-.56*r.z+.25*r.y;
 vec3 ice=vec3(.64,.85,1.);
 vec3 blue=vec3(.018,.16,.94);
 vec3 aqua=vec3(.02,.85,.88);
 vec3 c=vec3(.018,.032,.067)+blue*band(y,-.32,.33)*.68;
 c+=mix(blue,aqua,smoothstep(-.6,.6,k))*band(y,.26,.18)*.95;
 c+=mix(vec3(.21,.27,.4),ice,smoothstep(-.85,.45,r.x))*band(y,.66,.32);
 c+=ice*band(y,.49,.045)+vec3(.7)*band(y,.45,.012);
 c+=mix(vec3(.95,.54,.18),ice,smoothstep(-.4,.6,r.z))*band(y,-.62,.105);
 c+=aqua*band(y,-.79,.085)+blue*band(y,-.95,.12);
 c*=.37+.63*smoothstep(-.83,.4,k);
 c+=vec3(.71,.81,.92)*(band(k,-.54,.057)+.43*band(k,-.43,.024)+.93*band(k,.85,.16));
 c+=vec3(.33,.47,.75)*band(k,.03,.02);
 c+=f*mix(vec3(.1,.42,.94),vec3(.99,.75,.45),smoothstep(-.35,.38,r.y));
 // Limit diffusion to bright reflection bands near the top and bottom.
 float edge=band(heightOnScreen,.74,.24)+.85*band(heightOnScreen,-.78,.20);
 float lum=dot(c,vec3(.2126,.7152,.0722));
 float highlight=smoothstep(.21,.84,lum+f*.28);
 float spread=(band(y,.47,.15)+.6*band(k,-.54,.19)+.48*band(y,-.63,.14));
 c+=.17*ice*edge*highlight*spread*(1.-satin);
 // Approximate a rougher lobe with broad lighting and lower chroma.
 float key=.5+.5*dot(n,normalize(vec3(-.44,.8,.42)));
 vec3 soft=mix(vec3(.055,.08,.13),vec3(.44,.51,.57),key)+ice*band(y,.39,.46)*.16;
 c=mix(c,soft,satin);
 if(studio.x>0.){
  float rim=clamp(.44*f+.64*spread+.17*band(y,.24,.21),0.,1.);
  float strike=band(heightOnScreen,studio.z,.13)*studio.y;
  float energy=clamp(.13*edge+.17*strike,0.,.20);
  c+=studio.x*energy*highlight*rim*mix(ice,vec3(.62,.97,1.),f);
 }
 if(identityLight>0.&&phase<9.){
  float accents=edge*highlight*clamp(spread+.35*f,0.,1.);
  c+=.17*identityLight*accents*mix(ice,vec3(.54,.96,1.),f);
 }
 if(phase>9.){
  float mask=edge*highlight*clamp(spread+.42*f,0.,1.);
  c+=(.16+.18*identityLight)*ice*mask*(.72+.28*f);
 }
 gl_FragColor=vec4(pow(c/(1.+.22*c),vec3(.91)),1.);
}`
const sides=[.69,-.68,.93,-.92,.95,-.98,.98,-.93,.99,-1.03,.95,-.99,.56]
export function finish(p:number){
 if(p>10)return Math.min(1,.24+.76*(12-p)/.42)
 return Math.min(.96,.26*Math.min(1,p)+.7*Math.max(0,p-1)*1.95)
}
export function pose(p:number,aspect:number){
 const i=Math.min(11,Math.floor(p)),u=p-i,s=u*u*(3-2*u)
 const x=p>1&&p<2?-.68-.16*u:sides[i]+(sides[i+1]-sides[i])*s
 const mobile=aspect<.85
 const phase=p<2?p*.93:12*1.41+(p-12)*.94
 return [phase,x*(mobile?1.58:Math.max(1,1.35/aspect)),(mobile ? .66 : 1)*(.73+.27*Math.cos(p*.91)),4.2+.44*Math.sin(p*1.2)]
}

