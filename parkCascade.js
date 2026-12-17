import * as T from 'three'
import {frame} from './masonry.js'
import {rng,TAU} from './util.js'
import {bush} from './wood.js'
import {fallPoint,monoliths} from './parkPlots.js'

// Irregular strata share vertices between bands. The lower ring is buried
// in the slope, so the angular limestone outcrop joins the terrain.
export function rock(g,d,F,x,z,w,h,t,R,detail,base=0,dark=false){
 let [u,,v]=F.P(x,0,z),y=d.drawY(u,v)+base
 const A=F.compose(x,z,R()*TAU),n=detail?Math.floor(6+R()*3):5
 let shell=[],offset=R(),shear=R()*.52-.261
 let tone=dark?[0x94897c,0xa39e92,0x9b9586,0x928873,0x89887c]:[0xfff8ef,0xfbf8f6,0xffebd8,0xe3d6c6,0xfffbea,0xe9e6d3]
 let color=tone[Math.floor(R()*tone.length)]
 for(let j=0;j<n;j++){
  const a=TAU*(j+R()*.276)/n
  shell.push([(1-R()*.269)*w*Math.cos(a),(1-R()*.273)*t*Math.sin(a),R()*.31])
 }
 let old=null,layers=detail?[[-.593,1.128],[.274,1.037],[.697,.806],[.962,.481]]:[[-.66,1.1],[.696,.911],[.988,.419]]
 for(let [b,s] of layers){
  let ring=shell.map(([u,v,f])=>A.P(u*s+shear*b*w,y+h*(b-f+R()*.098),v*s+(offset-.5)*t*b*.28))
  if(old)for(let k=0,j=n-1;k<n;j=k++){
   g.quad(old[j],old[k],ring[k],ring[j],53,color,w*.959,h*.956,.511*b,j/n)
  }
  old=ring
 }
 let cap=A.P(shear*w,y+h*.94,(offset-.5)*t*.224)
 for(let k=0,j=n-1;k<n;j=k++)g.tri(old[j],old[k],cap,53,color,w*.524,t*.617)
}
function fallingSheet(g,F,group,m){
 // Time is encoded in the second UV coordinate. The drop is sampled on
 // a ballistic arc, accelerating the filaments towards the plunge pool.
 const water=new g.constructor(),R=rng(384899187)
 const v=(p,u,t,c)=>water.v(F.P(...p),u,t,c,19)
 const tri=(a,b,c)=>{for(let p of [a,b,c])v(...p)}
 function curtain(cx,z0,y0,height,speed,r,offset){
  let n=14,prev=null
  for(let j=0;j<=16;j++){
   let l=j/16,t=Math.sqrt(height/4.905)*l
   let row=[]
   for(let i=0;i<=n;i++){
    let u=i/n,k=(u-.5)*2
    let x=cx+k*r*(1+.201*l)+Math.sin(k*11+l*1.52)*.026
    let z=z0+t*speed+.033*Math.sin(u*19+.42)+l*.112*Math.sin(6*u+5*l)
    let y=y0-4.905*t*t+.032*Math.sin(91*u+6*l)
    let color=j>13?0xebf9fc:j<4?0x9ac4ce:0xbcdeea
    row.push([[x,y,z],u,t+offset,color])
   }
   if(prev)for(let k=1;k<=n;k++){tri(prev[k-1],prev[k],row[k]);tri(prev[k-1],row[k],row[k-1])}
   prev=row
  }
 }
 for(let i=0;i<13;i++){
  const p=(j,t)=>[[.714*(j/13-.5)*2,84.036-.04*t,1.807-3.972*t],j/13,-t*.86,0x829fa6]
  tri(p(i,0),p(i+1,0),p(i,1));tri(p(i+1,0),p(i+1,1),p(i,1))
 }
 curtain(.033,1.807,84.036,3.814,2.964,.713,0)
 curtain(-.403,1.711,83.984,3.808,3.215,.197,1.014)
 curtain(.556,1.661,84.012,3.792,3.124,.244,1.307)
 for(let j=0;j<68;j++){
  let t=R(),x=(R()-.5)*1.853,h=.026+.174*R(),y=84.02-t*t*3.713,z=1.891+t*(2.198+.997*R())
  tri([[x-.012,y,z],.41,t,0xe2edef],[[x+.013,y,z],.55,t,0xeaf0f0],[[x+.004,y+h,z-.04],.52,t+.065,0xf7fbf9])
 }
 // A shallow reflective basin with a rippling, foamy centre.
 for(let j=0;j<93;j++){
  const a=TAU*R(),r=.063+R()*.676,x=.063+Math.cos(a)*r,z=4.475+Math.sin(a)*r,h=.083+.201*R()
  const t=R()
  tri([[x-.036,80.551,z],.41,t,0xf2f9fd],[[x+.032,80.551,z],.55,t,0xe8f5fb],[[x+.071*Math.cos(a),80.579+h,z+.067*Math.sin(a)],.52,t+.065,0xe9f9ff])
 }
 let C=F.P(.088,80.56,4.745)
 for(let i=0;i<36;i++){
  const pt=j=>[C[0]+1.432*Math.cos(j*TAU/36),C[1],C[2]+1.693*Math.sin(j*TAU/36)]
  for(let p of [C,pt(i),pt(i+1)])water.v(p,2+(p[0]-C[0])*.19,(p[2]-C[2])*.179,p===C?0xe7fbff:0x608480,19)
 }
 const mat=new T.MeshLambertMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.915})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.seconds=m.wind
  shader.vertexShader='uniform float seconds;varying vec2 drift;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   drift=uv;
   if(uv.x<1.25)transformed.z+=.027*sin(uv.y*42.-seconds*42.+uv.x*38.);
   else transformed.y+=.018*sin(uv.x*49.+uv.y*30.-seconds*8.);
  `)
  shader.fragmentShader='uniform float seconds;varying vec2 drift;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float phase=drift.y-seconds;
   float t=drift.x*175.+sin(phase*14.+drift.x*27.);
   if(drift.x<1.25){
    float strand=.21*sin(t)+.122*sin(t*2.7+phase*48.)+.17*sin(phase*111.+t*.73)+.16*sin(t*.17+phase*24.);
    outgoingLight*=.95+strand*.41;
    diffuseColor.a*=clamp(.839+strand,.28,1.)*smoothstep(.0,.083,min(drift.x,1.-drift.x));
   }else{
    float radius=length(vec2(drift.x-2.,drift.y+.211));
    float foam=1.-smoothstep(.072,.317,radius);
    float wave=.962+.135*sin(radius*108.-seconds*7.9+sin(t*.72)*.972);
    outgoingLight*=wave+foam*.619;
   }
   #include <opaque_fragment>
  `)
 }
 let mesh=water.build(mat,group,false,true)
 mesh.userData.cleanup=()=>mat.dispose()
}
export function cascade(g,d,f,detail,group,m){
 let F=frame(g,...fallPoint),R=rng(3851493)
 // Follow the surveyed line of the intermittent stream above the road.
 for(let side of [-1,1]){
  for(let j=0;j<14;j++){
   let x=side*(1.663+R()*2.41),z=3.382-j*.481
   rock(g,d,F,x,z,.719+R()*.889,.969+R()*1.006,.872+R()*.963,R,detail,0,j%4===0)
  }
  for(let j=0;j<6;j++){
   let x=side*(1.624+R()*.434),z=1.368-j*.674
   rock(g,d,F,x,z,.755+R()*.445,1.52+R()*.626,.801+R()*.647,R,detail)
  }
 }
 for(let z of [-2.557,-1.316,-.292,.724]){
  let y=84.046
  let [u,,v]=F.P(0,0,z)
  rock(g,d,F,0,z,1.556,(y-d.drawY(u,v))*1.029,1.185,R,detail,.011,true)
 }
 for(let j=0;j<15;j++){
  let a=j*TAU/15
  rock(g,d,F,1.497*Math.cos(a),4.725+1.815*Math.sin(a),.438+.33*R(),.632+R()*.267,.566,R,detail,.03,true)
 }
 for(let i=0;i<52;i++){
  let x=-5-R()*24.792,z=1.581+R()*3.442+(x+3)*-.24
  let s=.414+R()*1.192
  rock(g,d,F,x,z,s*1.146,s*(.541+R()*.519),s*.906,R,detail)
 }
 for(let i=0;i<16;i++){
  let x=5+R()*9.425,z=-1.928-(x-5)*.696+R()*2.213
  rock(g,d,F,x,z,.771+R(),.672+R()*.782,.787+R()*.518,R,detail)
 }
 const G=frame(g,0,0)
 for(let [x,z,r,h,t] of monoliths)rock(g,d,G,x,z,r,h,t,R,detail)
 if(!detail)return
 // Weathered scree, low plants and isolated boulders fill the gaps at
 // the foot of the rock face. No vegetation cards are used as masonry.
 for(let j=0;j<154;j++){
  let x=R()*28.84-24.571,z=R()*7.81+.994-x*.262
  if(x> -1.6&&z>2.214)continue
  let s=.118+R()*.412
  rock(g,d,F,x,z,s*1.342,s*(.725+R()*.609),s,R,false,.008,j%9===1)
  if(j%2===0&&f){
   let [u,,v]=F.P(x,0,z)
   bush(f,u,d.drawY(u,v)-.012,v,.447+R(),.32+R()*.56,j%19===0?5:4,0xd8d4a3)
  }
 }
 for(let j=0;j<122;j++){
  let x=R()*33.36-24.438,z=-6.692+R()*9.291-x*.212
  if(x>-.87&&x<.827)continue
  let [u,,v]=F.P(x,0,z)
  if(f)bush(f,u,d.drawY(u,v)-.077,v,.436+R()*1.605,.426+R()*1.369,4,0xd3dab1)
 }
 // The final broad lip overlaps the crest and hides the hollow below
 // it when the driver looks across the stream from the lower path.
 for(let j=0;j<6;j++){
  let z=1.431-j*.643,[u,,v]=F.P(0,0,z),h=84.102-d.drawY(u,v)
  rock(g,d,F,0,z,1.009,h,.793,R,true,.065,true)
 }
 if(m&&group)fallingSheet(g,F,group,m)
}
