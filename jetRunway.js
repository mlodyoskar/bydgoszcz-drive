import * as T from 'three'
import {climate} from './weather.js'
import {canvas,clamp,rng} from './util.js'
import {gearPoints} from './flightField.js'

// Terrain-conforming landing lights. Their cut-off, spread, intensity and
// reach follow nose attitude and ground clearance, independent of chase view.
function lamps(root,d){
 const grid=new T.PlaneGeometry(1,1,16,34),pos=grid.attributes.position,uv=grid.attributes.uv
 const mat=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  uniforms:{power:{value:0},range:{value:0}},
  vertexShader:`
    varying vec2 v;
    void main(){
      v=vec2((uv.x-.5)*36.,4.+uv.y*68.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform float power,range;
    varying vec2 v;
    void main(){
      float t=v.y-range;
      float w=abs(v.x);
      float sigma=.814+v.y*.137;
      float f=(w-.95)/sigma;
      float hot=exp(-f*f)*smoothstep(3.,16.,t)*(1.-smoothstep(16.,61.,v.y));
      float g=(w-2.46)/sigma;
      float side=exp(-.791*g*g)*smoothstep(3.,8.,t)*(1.-smoothstep(8.,32.,v.y));
      float a=power*(.838*hot+.429*side)*(1.-smoothstep(12.,17.9,w));
      gl_FragColor=vec4(vec3(.89,.926,1.),a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 })
 const o=new T.Mesh(grid,mat)
 o.frustumCulled=false;o.renderOrder=2;root.add(o)
 return p=>{
  const s=p.flight
  let power=climate.cityNight.value*clamp((11-s.agl)*.157,0,1)*clamp(s.gear*3-1.91,0,1)
  o.visible=power>.022&&!s.crashed&&Math.abs(p.bank)<.34
  if(!o.visible)return
  let dx=Math.sin(p.a),dz=-Math.cos(p.a)
  mat.uniforms.power.value=power*.153*clamp(1.11-p.pitch*6.86,.24,1)
  mat.uniforms.range.value=Math.max(0,s.agl*3.1+p.pitch*31)
  for(let i=0;i<pos.count;i++){
   let x=(uv.getX(i)-.5)*36,z=4+68*uv.getY(i)
   const u=p.x+x*(-dz)+z*dx,v=p.z+x*dx+z*dz
   pos.setXYZ(i,u,d.drawY(u,v)+.115,v)
  }
  pos.needsUpdate=true
 }
}
function beacons(parent){
 const map=canvas(96,96,(ctx,w,h)=>{
  const grad=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  for(let [t,color] of [[0,'#ffffffff'],[.057,'#ffffffe2'],[.126,'#ffffff8e'],[.25,'#ffffff42'],[.6,'#ffffff0d'],[1,'#ffffff00']])grad.addColorStop(t,color)
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
 })
 const lights=[
  [-5.98,.28,1.411,1,.084,.013],[5.98,.28,1.411,.08,1,.301],
  [-6.051,.844,2.959,.913,.954,1],[6.051,.844,2.959,.913,.954,1],
  [0,.942,1.925,1,.104,.037],[0,.44,5.709,.886,.941,1]
 ]
 const geo=new T.BufferGeometry(),rgba=new T.BufferAttribute(new Float32Array(lights.length*4),4)
 geo.setAttribute('position',new T.Float32BufferAttribute(lights.flatMap(a=>a.slice(0,3)),3))
 geo.setAttribute('color',rgba)
 const pulse=new T.Points(geo,new T.PointsMaterial({map,size:1.757,vertexColors:true,
   transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 pulse.renderOrder=6;parent.add(pulse)
 return (p,time)=>{
  let night=climate.cityNight.value,phase=time%1.318
  const strobe=phase<.078||Math.abs(phase-.154)<.04
  const beacon=.5+.5*Math.cos(time*5.74)
  pulse.visible=!p.flight.crashed
  if(!pulse.visible)return
  for(let j=0;j<lights.length;j++){
   let l=lights[j],a=j<2?.36+night*.44:j<4?strobe?.761+night*.231:0:j===4?beacon**4*(.54+night*.46):.119+night*.39
   rgba.setXYZW(j,l[3],l[4],l[5],a)
  }
  rgba.needsUpdate=true
 }
}
// Brief tire spin-up at the main gear. Traces are attached to the surveyed
// surface at touchdown while the mist drifts independently behind the jet.
function contact(root,d){
 const random=rng(62178),count=84
 const map=canvas(96,96,(ctx,w,h)=>{
  for(let i=0;i<80;i++){
   let x=w*(.5+(random()-.5)*.443),y=h*(.5+(random()-.5)*.443),r=7+random()*17
   let grad=ctx.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,'#ffffff36');grad.addColorStop(.49,'#ffffff13');grad.addColorStop(1,'#ffffff00')
   ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
  }
 })
 const geo=new T.BufferGeometry(),rgb=new T.BufferAttribute(new Float32Array(count*4),4)
 const points=new T.BufferAttribute(new Float32Array(count*3),3)
 geo.setAttribute('position',points);geo.setAttribute('color',rgb)
 const mist=new T.Points(geo,new T.PointsMaterial({map,size:3.64,vertexColors:true,transparent:true,depthWrite:false}))
 mist.frustumCulled=mist.visible=false;mist.renderOrder=5;root.add(mist)
 const traces=[]
 const tread=canvas(64,256,(c,w,h)=>{
  for(let x=0;x<w;x++){
   const k=Math.min(1,x/6,(w-x)/6)*(.41+.47*random())*(Math.abs(x%16-8)<2?.43:1)
   for(let j=0;j<h;j+=4){
    c.globalAlpha=k*Math.min(1,j/(h*.73),(h-j)/11)*(.694+random()*.306)
    c.fillStyle='#0a0c12';c.fillRect(x,j,1,4)
   }
  }
 })
 const smudge=new T.MeshBasicMaterial({map:tread,transparent:true,depthWrite:false,opacity:.681,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:T.DoubleSide,forceSinglePass:true})
 for(let i=0;i<2;i++){
  const m=new T.Mesh(new T.PlaneGeometry(1,1,1,19),smudge)
  m.frustumCulled=m.visible=false;m.renderOrder=3;root.add(m)
  traces.push(m)
 }
 const smoke=Array.from({length:count},()=>({}))
 let done=0,age=10,seed=0
 function touch(p){
  let dx=Math.sin(p.a),dz=-Math.cos(p.a)
  const span=clamp(p.v*.344,5,27)
  for(let j=0;j<2;j++){
   const track=traces[j],pos=track.geometry.attributes.position,uv=track.geometry.attributes.uv
   let l=gearPoints[j+1][0],trail=gearPoints[j+1][2]
   for(let i=0;i<pos.count;i++){
    let x=l+.206*(uv.getX(i)-.5),z=uv.getY(i)*span-trail
    const u=p.x-x*dz+z*dx,v=p.z+x*dx+z*dz
    pos.setXYZ(i,u,d.drawY(u,v)+.103,v)
   }
   pos.needsUpdate=track.visible=true
  }
  age=seed=0
  for(let particle of smoke)particle.live=false
 }
 return {
  reset(){
   age=10;done=seed=0;mist.visible=false
   for(let mesh of traces)mesh.visible=false
  },
  step(p,dt){
   const f=p.flight
   if(f.landings>done){
    done=f.landings
    if(f.landingSpeed>38&&Math.abs(f.crossTrack)<28)touch(p)
   }
   mist.visible=age<1.53
   if(!mist.visible)return
   const target=Math.min(count,2*Math.ceil((age+dt)*120))
   while(seed<target){
    const sign=seed%2===0?-1:1
    let l=sign*(1.404+.341*(random()-.5))
    const dx=Math.sin(p.a),dz=-Math.cos(p.a),v=clamp(f.landingSpeed/78,.52,1.13)
    const t=clamp(age+dt-(Math.floor(seed/2)+random()*.762)/120,0,dt)
    const x=p.x-l*dz-dx*.926-p.vx*t,z=p.z+l*dx-dz*.926-p.vz*t
    Object.assign(smoke[seed++],{x,y:d.drawY(x,z)+.248,z,vx:p.vx*.085+random()-.5,vy:1.19+random()*.963,
     vz:p.vz*.085+random()-.5,power:(.037+.069*random())*clamp(1-age*2.761,0,1)*v,t:0,live:true})
   }
   for(let j=0;j<count;j++){
    const q=smoke[j]
    if(!q.live){rgb.setW(j,0);continue}
    q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt
    q.t+=dt
    points.setXYZ(j,q.x,q.y,q.z)
    rgb.setXYZW(j,.747,.807,.843,q.power*Math.max(0,1-q.t)**2)
   }
   points.needsUpdate=rgb.needsUpdate=true
   age+=dt
  }
 }
}
export function approachLights(root,aircraft,d){
 const lead=lamps(root,d),flash=beacons(aircraft),tire=contact(root,d)
 return {reset:tire.reset,step(p,time,dt){lead(p);flash(p,time);tire.step(p,dt)}}
}
