import * as T from 'three'
import {profile,span,tools,group,batch} from './coach.js'
import {TAU,lerp,clamp} from './util.js'
import {stencil} from './jetPaint.js'

// Annular housings are open from the rounded intake lip to the rear nozzle.
// Both the high-bypass front fans and the warm tail cones have moving rotors.
const station=profile([
 [-1.052,1.399,.711,.459],[-1.007,1.391,.711,.51],[-.752,1.398,.708,.569],
 [-.197,1.407,.702,.596],[.852,1.434,.686,.597],[1.592,1.457,.674,.569],
 [2.351,1.467,.661,.526],[2.872,1.469,.642,.469],[3.214,1.469,.637,.439]
])
function shellPoint(sign,z,angle,d=0){
 let [x,y,r]=station(z)
 return [sign*(x+Math.cos(angle)*(r+d)),y+Math.sin(angle)*(r+d),z]
}
function blades(o,m,x,y,z,rad,outside,s){
 const rotor=group(o,x,y,z),{shell,mesh,disc,ring}=tools(rotor)
 let count=outside?22:14
 for(let j=0;j<count;j++){
  const phi=j*TAU/count
  shell(outside?m.alloy:m.gun,5,3,(u,v)=>{
   let r=rad*(.243+.737*v)
   let a=phi+s*(u*.326+.4*v-.134*v*v)
   return [r*Math.cos(a),r*Math.sin(a),s*((u-.5)*.136+Math.sin(v*Math.PI)*.052)]
  })
 }
 let cone=mesh(outside?m.gun:m.alloy,new T.ConeGeometry(rad*.269,.289,22),0,0,outside?-.108:.104)
 cone.rotation.x=outside?-Math.PI*.5:Math.PI*.5
 ring(m.silver,0,0,0,rad*.264,.013,rotor,'z',28)
 disc(m.black,0,0,outside?.108:-.118,rad,.104,rotor,'z',26)
 batch(rotor,false)
 return rotor
}
function nacelle(parent,m,s,label){
 const {tube,shell,ring,disc,ellipsoid}=tools(parent)
 let point=(z,a,d)=>shellPoint(s,z,a,d)
 let ls=[[-1.052,-.986,m.silver],[-.986,-.846,m.navy],[-.846,-.786,m.coral],[-.786,2.489,m.pearl],[2.489,2.664,m.navy],[2.664,2.741,m.coral],[2.741,2.81,m.pearl],[2.81,3.214,m.alloy]]
 for(let [l,r,paint] of ls){
  shell(paint,39,Math.max(3,Math.floor((r-l)*9)),(u,v)=>point(lerp(l,r,v),TAU*u),parent,s<0)
 }
 for(let z of [-.462,1.398,2.321,2.998])tube(m.gun,span(37,t=>point(z,t*TAU,.004)),.006,parent,4,43)
 for(let [low,high,tint] of [[-.761,-.371,m.navy],[-.316,-.184,m.coral]]){
  shell(tint,7,32,(u,v)=>point(lerp(-.741,2.469,v),lerp(low,high,u)+.824*v-.536*v*v,.011))
 }
 shell(label,19,7,(u,v)=>point(lerp(-.291,1.482,s<0?u:1-u),.115+.409*v,.011),parent,s>0)
 for(let j=0;j<7;j++){
  let a=.641+j*.113
  tube(m.trim,[point(1.934,a,.015),point(2.169,a+.063,.014)],.012,parent,4)
 }
 // Curved nacelle pylon and a thermal break separate the inlet and the
 // pressure hull. Keep a clear circular flow path forward of the rotor.
 for(let k of [-1,1]){
  const saddle=(u,v)=>{
   let z=lerp(-.356,2.794,u),[x,y,r]=station(z)
   const arc=Math.sin(Math.PI*u)**.577
   return [s*(x+k*(.244-.089*v)*arc),lerp(.013-.111*u,y-r+.163,v),z]
  }
  shell(m.navy,25,5,saddle)
  tube(m.brushed,span(20,t=>saddle(t,.75)),.008,parent,5)
 }
 const frontX=s*1.399,frontY=.711,backX=s*1.469,backY=.637
 ring(m.silver,frontX,frontY,-1.045,.464,.033,parent,'z',43,8)
 disc(m.gun,frontX,frontY,-.836,.434,.438,parent,'z',39,true)
 ring(m.seal,frontX,frontY,-.829,.437,.013,parent,'z',38)
 let front=blades(parent,m,frontX,frontY,-.637,.427,true,s)
 // Concentric exhaust mixer's fluted shroud, dark inner bore, turbine and
 // emissive annulus. Colour varies continuously with the spool speed.
 disc(m.gun,backX,backY,3.083,.419,.43,parent,'z',39,true)
 for(let j=0;j<22;j++){
  let a=TAU*j/22,b=TAU*(j+.973)/22
  shell(j%2?m.gun:m.alloy,3,3,(u,v)=>{
   const rad=.436-.043*v
   let t=lerp(a,b,u)+.105*v
   return [backX+Math.cos(t)*rad,backY+Math.sin(t)*rad,3.071+v*(.368+.013*(j%2))]
  })
 }
 let rotor=blades(parent,m,backX,backY,3.039,.369,false,s)
 ring(m.hot,backX,backY,3.153,.298,.035,parent,'z',36)
 ring(m.trim,backX,backY,3.281,.359,.017,parent,'z',36)
 for(let k=0;k<8;k++){
  let a=k*TAU/8
  const p=t=>[backX+t*Math.cos(a),backY+t*Math.sin(a),3.207-.143*t]
  tube(m.gun,[p(.131),p(.35)],.009,parent,4)
 }
 ellipsoid(m.gun,backX,backY,3.177,.131,.131,.189,parent,15)
 ellipsoid(m.hot,backX,backY,3.356,.056,.056,.042,parent,10)
 return {front,rotor}
}
function plume(parent,s,uniforms){
 const {shell}=tools(parent)
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  blending:T.AdditiveBlending,uniforms,
  vertexShader:`
    varying vec2 uv0;
    varying float facing;
    uniform float drive;
    void main(){
      vec3 p=position;
      uv0=uv;
      p.z*=.13+drive*drive*1.87;
      vec4 view=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*view;
      facing=abs(normalize(view.xyz).z);
    }
  `,
  fragmentShader:`
    varying vec2 uv0;
    varying float facing;
    uniform float phase,drive;
    void main(){
      float phi=6.283185*uv0.x;
      float v=uv0.y;
      float feather=1.-smoothstep(.0,.97,v);
      float noise=.81+.11*sin(phi*6.+phase*47.-v*37.)+.11*sin(phi*3.-v*29.+phase*76.);
      float intensity=drive*feather*noise;
      vec3 tint=mix(vec3(.33,.51,1.5),vec3(.39,.84,1.72),v);
      tint+=pow(1.-v,8.)*vec3(.793,.22,.08);
      gl_FragColor=vec4(tint,intensity*(.052+.224*drive));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
 })
 const o=shell(mat,21,5,(u,v)=>{
  let w=.347*(1-v*.869),angle=TAU*u
  return [Math.sin(angle)*w,Math.cos(angle)*w,v*1.138]
 })
 o.position.set(s*1.469,.637,3.407)
 o.userData.unique=true;o.castShadow=false;o.receiveShadow=false;o.renderOrder=5
 return o
}
export function engines(parent,m){
 const reg=stencil('BA-08','#0c2442',6.9)
 const units=[-1,1].map(s=>nacelle(parent,m,s,reg))
 const uniforms={phase:{value:0},drive:{value:0}}
 const exhaust=[-1,1].map(s=>plume(parent,s,uniforms))
 let rotor=0
 return (p,time,dt)=>{
  const t=p.flight.thrust,b=p.boost
  m.hot.emissiveIntensity=.08+.72*t+1.81*t*t+2.012*b
  uniforms.phase.value=time
  uniforms.drive.value=p.flight.crashed?0:.044+t*.361+b*.615
  rotor=(rotor+dt*(6.33+t*64.2))%TAU
  for(let i=0;i<2;i++){
   let k=units[i]
   k.rotor.rotation.z=(2*i-1)*rotor
   k.front.rotation.z=(2*i-1)*rotor*.619
   exhaust[i].visible=uniforms.drive.value>.057
  }
 }
}
