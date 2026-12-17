import * as T from 'three'
import {canvas} from './util.js'
import {climate} from './weather.js'
import {group,tools} from './coach.js'
import {batch} from './helicopterModelParts.js'

// The deployed optical centre coincides with the beam in rotorEffects.
// The pod tucks forward into a guard when switched off.
function spotlight(parent,hull,m){
 const {disc,box,ellipsoid}=tools(hull)
 ellipsoid(m.belly,.03,-.824,-1.297,.214,.091,.204,hull,17)
 for(let s of [-1,1]){
  const x=.03+s*.125
  box(m.gun,x,-.894,-1.297,.021,.153,.102,.018)
  disc(m.silver,x,-.917,-1.297,.037,.039,hull,'x',13)
  disc(m.gun,x+s*.023,-.917,-1.297,.021,.019,hull,'x',7)
 }
 const pod=group(parent,.03,-.917,-1.297),a=tools(pod)
 a.ellipsoid(m.teal,0,-.013,0,.108,.107,.115,pod,18)
 a.disc(m.teal,0,-.066,0,.108,.091,pod,'y',24)
 a.ring(m.silver,0,-.103,0,.105,.009,pod,'y',24,6)
 const lens=new T.MeshBasicMaterial({color:0x49606a})
 a.disc(lens,0,-.115,0,.092,.012,pod,'y',24)
 a.ring(m.gun,0,-.116,0,.077,.005,pod,'y',24,5)
 a.ring(m.silver,0,-.124,0,.041,.002,pod,'y',21,4)
 batch(pod)
 const target=Math.atan(.563)
 let angle=1.27
 return on=>{
  angle=on?target:angle+(1.27-angle)*.143
  pod.rotation.x=angle
  lens.color.setRGB(...(on?[3.09,2.88,2.54]:[.093,.138,.152]))
 }
}
export function beacons(parent,m,hull){
 const search=spotlight(parent,hull,m)
 const map=canvas(96,96,(ctx,w,h)=>{
  const grad=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  for(let [t,color] of [[0,'#ffffffff'],[.065,'#ffffffe2'],[.136,'#ffffff8e'],[.26,'#ffffff42'],[.6,'#ffffff0d'],[1,'#ffffff00']])grad.addColorStop(t,color)
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
 })
 const lights=[
  [-1.302,.59,4.023,1,.084,.013],[1.302,.59,4.023,.08,1,.301],
  [0,1.663,6.124,1,.099,.063],[0,-.695,-2.496,.866,.951,1],[.03,-1.063,-1.38,1,.938,.801]
 ]
 const geo=new T.BufferGeometry(),rgba=new T.BufferAttribute(new Float32Array(lights.length*4),4)
 geo.setAttribute('position',new T.Float32BufferAttribute(lights.flatMap(a=>a.slice(0,3)),3))
 geo.setAttribute('color',rgba)
 const pulse=new T.Points(geo,new T.PointsMaterial({map,size:1.482,vertexColors:true,
   transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 pulse.renderOrder=6;parent.add(pulse)
 return (p,time)=>{
  let night=climate.cityNight.value,phase=time%1.234
  const strobe=phase<.078||Math.abs(phase-.154)<.04
  const on=p.flight?.light&&!p.flight?.crashed
  search(on)
  pulse.visible=!p.flight?.crashed
  if(!pulse.visible)return
  for(let j=0;j<lights.length;j++){
   let l=lights[j],a=j<2?.357+night*.44:j===2?strobe?.881+night*.131:.009:j===3?.121+night*.563:on?1.388:0
   rgba.setXYZW(j,l[3],l[4],l[5],a)
  }
  rgba.needsUpdate=true
 }
}
