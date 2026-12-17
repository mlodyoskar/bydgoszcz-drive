import * as T from "three"
import {canvas,rng,clamp,TAU} from "./util.js"
import {climate} from "./weather.js"
import {padAt} from "./helipads.js"
function addShadow(root,d){
 const tex=canvas(256,256,(c,w,h)=>{
   c.translate(128,128);c.scale(20,20);c.fillStyle="#10121b";c.filter="blur(11px)"
   c.beginPath();c.ellipse(0,-.195,1.336,2.54,0,0,TAU);c.fill()
   c.filter="blur(5px)";c.fillRect(-.263,1.61,.526,4.29)
   c.filter="blur(1.7px)";for(let i of [-1,1])c.fillRect(i*1.028-.092,-1.4,.184,2.794)
 })
 const geo=new T.PlaneGeometry(12.8,12.8,14,14),a=geo.attributes.position,rest=a.array.slice()
 const m=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.366,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
 const mesh=new T.Mesh(geo,m);root.add(mesh);mesh.frustumCulled=false
 return (p)=>{
   const h=p.flight.clearance
   mesh.visible=h<10.1
   if(!mesh.visible)return
   const c=Math.cos(p.a),s=Math.sin(p.a),l=1+h*.081,base=p.flight.deck
   m.opacity=.395*Math.exp(-h*.329)
   for(let i=0;i<a.count;i++){
    const u=rest[i*3]*l,v=rest[i*3+1]*l,x=p.x+c*u+s*v,z=p.z+s*u-c*v
    let pad=padAt(x,z),g=d.drawY(x,z)
    let y=pad?pad.y(d,x,z):base-g>2.1?base:g+.091
    a.setXYZ(i,x,y+.017,z)
   }
   a.needsUpdate=true
 }
}
function downwash(root,d){
 const r=rng(7969),n=269,g=new T.BufferGeometry()
 const positions=new T.BufferAttribute(new Float32Array(3*n),3)
 const seeds=new T.BufferAttribute(new Float32Array(4*n),4)
 let particles=Array.from({length:n},(_,i)=>{
   const chip=i<71
   seeds.setXYZW(i,r(),r(),r(),chip?1:0)
   return {t:1,x:0,y:0,z:0,l:0,dx:0,dz:0,chip}
 })
 g.setAttribute("position",positions);g.setAttribute("seed",seeds)
 const u={life:{value:0},wet:{value:0},grass:{value:0},force:{value:0}}
 const m=new T.ShaderMaterial({
  transparent:true,depthTest:true,depthWrite:false,uniforms:u,vertexShader:`
   attribute vec4 seed;
   uniform float life;
   varying vec4 v;
   void main(){
    vec4 pos=modelViewMatrix*vec4(position,1.);
    float d=max(.06,-pos.z);
    float size=mix(.96+.672*seed.x,.047+seed.z*.092,seed.w);
    gl_PointSize=clamp(size*736./d,1.,164.);
    gl_Position=projectionMatrix*pos;
    v=vec4(seed.x,seed.y,seed.w,seed.z);
   }`,
  fragmentShader:`
   varying vec4 v;
   uniform float life,wet,force,grass;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float s=sin(life*6.+v.y*51.),c=cos(life*6.+v.y*51.);
    p=mat2(c,s,-s,c)*p;
    p.y*=mix(1.,1.4+abs(c)*1.3,v.z);
    float d=dot(p,p);
    float ring=mix(.011,.62,v.z);
    float fade=smoothstep(.0,.163,v.w)*(1.-smoothstep(.451,1.,v.w));
    float a=fade*force*(1.-smoothstep(ring,1.,d));
    vec3 dust=mix(vec3(.528,.467,.366),vec3(.692,.765,.813),wet);
    vec3 leaf=mix(vec3(.29,.176,.065),vec3(.168,.29,.076),v.x);
    vec3 color=mix(dust,leaf,v.z);
    a*=mix(.131,.842*grass,v.z);
    if(a<.003)discard;
    gl_FragColor=vec4(color,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const mist=new T.Points(g,m);mist.frustumCulled=false;root.add(mist)
 const waterTex=canvas(256,256,c=>{
    c.translate(128,128)
    for(let i=0;i<120;i++){
     let a=r()*TAU
     c.strokeStyle="rgba(226,245,249,"+(.2+r()*.59)+")"
     c.lineWidth=.6+r()*1.32
     c.beginPath();c.arc(0,0,67+r()*60,a,a+.153+r()*.693);c.stroke()
    }
 })
 const rings=Array.from({length:3},()=>{
   const q=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:waterTex,transparent:true,depthWrite:false}))
   root.add(q);q.rotation.x=-Math.PI*.5;q.visible=false;return q
 })
 let elapsed=0,was=false
 function reset(){elapsed=0;was=false;mist.visible=false;for(let q of rings)q.visible=false}
 function step(p,dt,time){
   let s=p.flight,h=s.clearance
   const force=clamp((16.04-h)/12.1,0,1)*clamp((p.rotor-.48)*2.09,0,1)*clamp((27-p.v)/21,0,1)
   if(force<.016||s.crashed){if(was)reset();return}
   const floor=s.deck,water=!s.pad&&d.submerged(p.x,p.z)&&!d.onCrossing(p.x,p.z)
   const grass=!water&&!s.pad&&d.surface(p.x,p.z).kind===3&&floor-d.ground(p.x,p.z)<1.17
   const wet=water?1:climate.wetness.value
   elapsed+=dt;mist.visible=true
   u.force.value=force*(water?1.32:grass?.96:.357)
   u.life.value=time;u.wet.value=wet;u.grass.value=+grass
   for(let i=0;i<n;i++){
    let q=particles[i]
    if(q.t>=1||!was){
      let a=r()*TAU,radius=1.433+r()*3.37
      q.dx=Math.cos(a);q.dz=Math.sin(a)
      q.x=p.x+radius*q.dx;q.z=p.z+radius*q.dz
      q.y=floor+.082;q.t=was?0:r();q.speed=.611+r()*.733
      q.radius=4.88+r()*6.024
      q.l=(.217+r()*1.879)*(q.chip?1.32:.688)*force
    }
    const t=q.t+=dt*q.speed
    const l=q.radius*(1-(1-t)*(1-t)),v=Math.cos(5.2*t+q.dx)*.74*t
    const x=q.x+q.dx*l-q.dz*v,z=q.z+q.dz*l+q.dx*v
    const y=q.y+Math.sin(Math.PI*t)*q.l+.186*t
    positions.setXYZ(i,x,y,z);seeds.setZ(i,t)
   }
   positions.needsUpdate=seeds.needsUpdate=true
   rings.forEach((q,j)=>{
     q.visible=water
     if(!water)return
     const t=(elapsed*.691+j/3)%1
     q.position.set(p.x,floor+.158,p.z)
     q.scale.setScalar(5.74+t*23.11)
     q.rotation.z=j+time*.141
     q.material.opacity=Math.sin(t*Math.PI)*force*.513
   })
   was=true
 }
 return {reset,step}
}
function searchlight(root){
 const lamp=new T.SpotLight(0xfff8e6,0,287,.186,.47,1.83)
 root.add(lamp,lamp.target)
 const geo=new T.ConeGeometry(1,1,44,1,true)
 geo.translate(0,-.5,0)
 const mat=new T.ShaderMaterial({
    uniforms:{intensity:{value:0}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    side:T.BackSide,vertexShader:`
      varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,fragmentShader:`
      uniform float intensity;
      varying vec2 v;
      void main(){
       float d=1.-v.y;
       float a=intensity*pow(v.y,1.6)/(1.+d*d*12.);
       gl_FragColor=vec4(.726,.814,.933,a);
      }
    `
 })
 const beam=new T.Mesh(geo,mat)
 root.add(beam)
 const down=new T.Vector3(0,-1,0),dir=new T.Vector3()
 return (p,sim,cam,photo)=>{
   const s=p.flight,active=s.light&&!s.crashed
   const night=climate.cityNight.value
   lamp.intensity=active?7812*(1.125-night*.53):0
   beam.visible=active&&(photo||cam!==3)
   if(!active)return
   lamp.position.set(.03,-1.024,-1.357).applyQuaternion(sim.q)
   lamp.position.x+=p.x;lamp.position.y+=p.y;lamp.position.z+=p.z
   dir.set(0,-1,-.563).normalize().applyQuaternion(sim.q)
   lamp.target.position.copy(lamp.position).addScaledVector(dir,8)
   beam.position.copy(lamp.position)
   const length=clamp((s.clearance+.29)/Math.max(.219,-dir.y),.1,185)
   const r=length*Math.tan(.16)
   beam.scale.set(r,length,r)
   beam.quaternion.setFromUnitVectors(down,dir)
   mat.uniforms.intensity.value=.061+night*.109
 }
}
export function rotorEffects(root,d){
 const shade=addShadow(root,d),dust=downwash(root,d),light=searchlight(root)
 return {reset:dust.reset,step(p,sim,dt,time,cam,photo){
  shade(p);dust.step(p,dt,time);light(p,sim,cam,photo)
 }}
}
