import {batch,palette,flatten} from './helicopterModelParts.js'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {tools,group,span,ease,profile} from './coach.js'
import {TAU,lerp,clamp} from './util.js'
import {climate} from './weather.js'

// A short angular exposure behind each rotating blade. The tapered trace
// follows the actual rotor plane and inherits shaft tilt. The hub, bearings,
// pitch links and leading edges stay as separate three-dimensional objects.
function exposure(parent,n,inner,outer,tail=false){
 const u={speed:{value:0},night:climate.cityNight}
 const m=new T.ShaderMaterial({
  uniforms:u,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
  vertexShader:`
    varying vec2 v;
    uniform float speed;
    void main(){
      v=uv;
      float r=position.x;
      float t=position.y-speed*uv.y*${tail?'.544':'.938'};
      vec3 p=${tail?'vec3(-.055,r*sin(t),r*cos(t))':'vec3(r*sin(t),position.z,r*cos(t))'};
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
  fragmentShader:`
   varying vec2 v;
   uniform float speed,night;
   void main(){
    float t=v.y,r=v.x;
    float a=speed*exp(-2.87*t)*(.382+.121*(1.-r))*(1.-smoothstep(.76,1.,t));
    float l=smoothstep(.031,.731,speed);
    vec3 rgb=mix(vec3(.091,.123,.134),vec3(.236,.252,.269),t);
    rgb=mix(rgb,vec3(.817,.867,.844),smoothstep(.868,.881,r));
    rgb=mix(rgb,vec3(.93,.169,.04),smoothstep(.917,.928,r));
    rgb=mix(rgb,vec3(.084,.152,.176),smoothstep(.972,.98,r));
    rgb*=1.-night*.693;
    gl_FragColor=vec4(rgb,a*l);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const {shell,mesh}=tools(parent),items=[]
 for(let k=0;k<n;k++){
  const o=shell(m,14,18,(a,v)=>[lerp(inner,outer,a),k*TAU/n-.041*a*a,.088*a*a,a,v])
  parent.remove(o);items.push(o.geometry)
 }
 const ghost=mesh(m,mergeGeometries(items))
 ghost.userData.unique=true;ghost.castShadow=ghost.receiveShadow=false;ghost.frustumCulled=false
 return speed=>{
  u.speed.value=speed
  ghost.visible=speed>.058
 }
}
function rotorPaint(m){
 const colors=[m.carbon,m.pearl,m.spice,m.brushed,m.teal].map(source=>{
  const q=source.clone()
  q.transparent=true;q.depthWrite=false;q.forceSinglePass=true
  return q
 })
 const enamel=palette(colors[1],[colors[1],colors[2],colors[4]])
 return {colors,set:alpha=>{enamel.opacity=colors[0].opacity=colors[3].opacity=alpha}}
}
const station=profile([[.514,.221,.026,.008],[.828,.316,.003,.001],[1.271,.338,0,.003],
 [3.686,.294,-.017,.017],[4.514,.286,-.038,.052],[4.981,.273,-.13,.076],[5.22,.177,-.238,.096]])
function mainBlade(parent,m,colors,k){
 const shoulder=group(parent),blade=group(shoulder,0,0,.514)
 shoulder.rotation.y=k*TAU/4
 const a=tools(shoulder)
 a.disc(m.gun,0,0,.302,.072,.479,shoulder,'z',13)
 a.disc(m.silver,0,0,.351,.084,.144,shoulder,'z',13)
 a.disc(m.alloy,0,0,.48,.089,.073,shoulder,'z',15)
 a.box(m.carbon,.073,.006,.374,.186,.054,.106,.017)
 a.tube(m.brushed,[[.139,-.016,.366],[.094,-.252,.207]],.014)
 for(let x of [-.091,.091]){
  a.box(m.alloy,x,0,.538,.036,.088,.166,.012)
  a.disc(m.gun,x,.012,.536,.034,.054,shoulder,'x',11)
 }
 const {shell}=tools(blade)
 const at=(z,t,s)=>{
  let [w,x,y]=station(z)
  const camber=(.023+.312/(1+z*3))*t
  return [x+(.5-t)*w,y+camber*w+s*.022*Math.sqrt(Math.max(0,Math.sin(t*Math.PI))),z-.514]
 }
 for(let s of [-1,1]){
  for(let [a,b,j] of [[.514,.839,4],[.839,4.567,0],[4.567,4.824,1],[4.824,5.103,2],[5.103,5.22,4]]){
   let count=a===.839?14:4
   shell(colors[j],count,6,(u,v)=>at(lerp(a,b,u),.087+.913*v,s),blade,s>0)
   shell(colors[3],count,2,(u,v)=>at(lerp(a,b,u),.087*v,s),blade,s>0)
  }
 }
 flatten(shoulder);batch(blade,false)
 return (rpm,collective,phase)=>{
  blade.rotation.order='XYZ'
  blade.rotation.x=.021*(1-rpm)-.013*rpm*collective
  blade.rotation.z=.014+.171*collective+.061*phase
 }
}
function swash(fixed,m){
 const {disc,ring,tube,box}=tools(fixed)
 disc(m.gun,0,1.594,0,.157,.359,fixed,'y',23)
 disc(m.brushed,0,1.697,0,.087,.46,fixed,'y',24)
 for(let [y,r] of [[1.483,.219],[1.592,.194],[1.677,.249],[1.718,.212],[1.819,.117]]){
  disc(y===1.677?m.alloy:m.trim,0,y,0,r,.051,fixed,'y',28)
  ring(m.silver,0,y+.016,0,r*.991,.013,fixed,'y',28)
 }
 for(let j=0;j<4;j++){
  const t=(j+.316)*TAU/4,u=Math.sin(t),v=Math.cos(t)
  tube(m.gun,[[u*.261,1.368,v*.261],[u*.225,1.602,v*.224]],.036)
  tube(m.brushed,[[u*.227,1.58,v*.227],[u*.204,1.693,v*.204]],.021)
 }
}
export function rotors(parent,m,shape,hull){
 swash(hull,m)
 const rotor=group(parent,...shape.hub.toArray()),head=group(rotor)
 const a=tools(head)
 a.disc(m.gun,0,0,0,.229,.127,head,'y',25)
 a.ring(m.alloy,0,.073,0,.177,.026,head,'y',20)
 a.ellipsoid(m.teal,0,.106,0,.195,.089,.195)
 a.ellipsoid(m.spice,0,.163,0,.136,.046,.136)
 for(let j=0;j<8;j++){
  let t=j*TAU/8
  a.disc(m.silver,Math.cos(t)*.196,.08,Math.sin(t)*.196,.021,.054,head,'y',8)
 }
 const main=rotorPaint(m),tip=rotorPaint(m)
 const spokes=[0,1,2,3].map(k=>mainBlade(head,m,main.colors,k))
 const ghost=exposure(head,4,.611,shape.rotorRadius)
 batch(head)
 const tail=group(parent,...shape.tail.toArray())
 const b=tools(tail)
 b.disc(m.gun,-.066,0,0,.143,.117,tail,'x',24)
 b.disc(m.silver,-.126,0,0,.111,.037,tail,'x',24)
 b.ellipsoid(m.teal,-.154,0,0,.056,.106,.106)
 for(let j=0;j<10;j++){
  const phase=-j*TAU/10
  for(let [lo,hi,id] of [[.109,.522,0],[.522,.564,1],[.564,.613,2]]){
   b.shell(tip.colors[id],4,6,(u,v)=>{
    let r=lerp(lo,hi,u),a=phase+.232*r-.098*v/r+.129*r*r
    return [-.054+.068*(v-.5)+.02*u,r*Math.sin(a),r*Math.cos(a)]
   })
  }
 }
 const fan=exposure(tail,10,.126,.611,true)
 batch(tail)
 let phase=0
 return (p,dt,time)=>{
  const f=p.flight||{},rpm=clamp(p.rotor??0,0,1),pitch=clamp(f.collective??.47,0,1)
  let x=clamp(f.cyclicX||0,-1,1),z=clamp(f.cyclicZ||0,-1,1)
  phase=(phase+dt*rpm*TAU*(392/60))%(TAU*25)
  head.rotation.y=phase
  rotor.rotation.x=-z*.071*rpm
  rotor.rotation.z=-x*.063*rpm
  tail.rotation.x=-phase*4.92
  for(let i=0;i<4;i++){
   let t=phase+i*TAU/4
   spokes[i](rpm,pitch,x*Math.cos(t)+z*Math.sin(t))
  }
  const fade=ease(.17,.79,rpm),high=ease(.041,.411,rpm)
  main.set(1-fade*.738);tip.set(1-high*.779)
  ghost(rpm);fan(clamp(3.21*rpm,0,1))
 }
}
