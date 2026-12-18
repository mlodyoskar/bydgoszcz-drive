import * as T from "three"
import {vec,clamp,lerp,rng,canvas} from "./util.js"
// Dynamic quads. Each pair of tyre prints follows the same road height
// sampler as the suspension, including sloping bridge decks.
export function effects(scene,d,p) {
 const N=1350, M=188, S=80
 let rand=rng(6523),count=0,now=0,last=[null,null],spawn=0
 const particles=[],sparks=[],marks=new T.BufferGeometry()
 let markPts=new T.BufferAttribute(new Float32Array(N*18),3).setUsage(T.DynamicDrawUsage)
 let born=new T.BufferAttribute(new Float32Array(N*6),1).setUsage(T.DynamicDrawUsage)
 let power=new T.BufferAttribute(new Float32Array(N*6),1).setUsage(T.DynamicDrawUsage)
 let uv=new T.BufferAttribute(new Float32Array(N*12),2)
 for(let i=0;i<N;i++)uv.array.set([0,0,1,0,1,1,0,0,1,1,0,1],i*12)
 marks.setAttribute("position",markPts); marks.setAttribute("uv",uv)
 marks.setAttribute("born",born); marks.setAttribute("power",power)
 const clock={value:0}
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
  side:T.DoubleSide,uniforms:{clock},
  vertexShader:`
    attribute float born,power;uniform float clock;
    varying float alpha;varying vec2 vUV;varying vec2 wp;
    void main(){
      alpha=power*(1.-smoothstep(20.,36.,clock-born));vUV=uv;wp=position.xz;
      gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying float alpha;varying vec2 vUV;varying vec2 wp;
    void main(){
      float a=alpha*smoothstep(0.,.07,min(vUV.x,1.-vUV.x));
      a*=.82+.18*cos(vUV.x*32.);
      a*=.9+.1*fract(52.982*fract(dot(floor(wp*50.),vec2(.067,.00584))));
      gl_FragColor=vec4(.008,.006,.005,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 })
 let tires=new T.Mesh(marks,material)
 tires.frustumCulled=false;tires.renderOrder=2;scene.add(tires)
 const clouds=new T.BufferGeometry()
 const centers=new T.BufferAttribute(new Float32Array(M*3),3).setUsage(T.DynamicDrawUsage)
 const col=new T.BufferAttribute(new Float32Array(M*4),4).setUsage(T.DynamicDrawUsage)
 const params=new T.BufferAttribute(new Float32Array(M*2),2).setUsage(T.DynamicDrawUsage)
 clouds.setAttribute("position",centers); clouds.setAttribute("tint",col);clouds.setAttribute("params",params)
 const smokeTex=canvas(128,128,(ctx,w,h)=>{
  for(let i=0;i<101;i++){
   let x=w*(.5+(rand()-.5)*.49),y=h*(.5+(rand()-.5)*.49),r=8+rand()*25
   let grad=ctx.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,"#ffffff24");grad.addColorStop(.63,"#ffffff09");grad.addColorStop(1,"#fff0")
   ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
  }
 })
 const mist=new T.Points(clouds,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{sprite:{value:smokeTex},scale:{value:720}},
    vertexShader:`
     attribute vec4 tint;attribute vec2 params;uniform float scale;
     varying vec4 vColor;varying vec2 axis;
     void main(){
      vColor=tint;axis=vec2(cos(params.y),sin(params.y));
      vec4 mv=viewMatrix*vec4(position,1.);
      gl_PointSize=clamp(scale*params.x*projectionMatrix[1][1]*.5/max(.1,-mv.z),1.,420.);
      gl_Position=projectionMatrix*mv;
     }`,
    fragmentShader:`
     varying vec4 vColor;varying vec2 axis;uniform sampler2D sprite;
     void main(){
      vec2 uv=mat2(axis.x,axis.y,-axis.y,axis.x)*(gl_PointCoord-.5)+.5;
      float c=texture2D(sprite,uv).a;
      gl_FragColor=vec4(vColor.rgb,vColor.a*c);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
     }`
 }))
 mist.frustumCulled=false; mist.renderOrder=4; scene.add(mist)
 const bits=new T.BufferGeometry()
 let ends=new T.BufferAttribute(new Float32Array(S*6),3).setUsage(T.DynamicDrawUsage)
 let tint=new T.BufferAttribute(new Float32Array(S*6),3).setUsage(T.DynamicDrawUsage)
 bits.setAttribute("position",ends);bits.setAttribute("color",tint)
 const scatter=new T.LineSegments(bits,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 scatter.frustumCulled=false;scatter.renderOrder=5;scene.add(scatter)
 function emit(x,y,z,dx,dz,force,dirt,boom=false){
  if(particles.length>=M)particles.shift()
  particles.push({x,y,z,dx:dx*.06+rand()-.5,dz:dz*.06+rand()-.5,dy:.4+rand()*.65,life:1,max:boom?.3+rand()*.31:.6+rand()*.8,angle:rand()*6.28,force,dirt,boom})
 }
 function impact(h){
  if(h.kind==="pieszy")return
  // Falling vegetation has its own leaf fragments. Don't let it produce
  // a metal flare or a plume of exhaust in the path of a hedge.
  if(h.prop==="bush"||h.prop==="hedge"||h.prop==="parasol"||h.prop==="chair"||h.prop==="table")return
  const dirt=h.prop==="tree"||h.prop==="planter"||h.prop==="fence"
  const n=Math.min(40,Math.floor(h.speed*1.6))
  const y=h.online?h.y-.12:p.y+.36
  const floor=h.online?Math.min(h.y-.18,d.ground(h.x,h.z))+.045:p.y+.05
  for(let i=0;i<n;i++){
   let s=rand()*6+1
   if(!dirt){
   if(sparks.length>=S)sparks.shift()
   sparks.push({x:h.x,y:y+rand()*.35,z:h.z,floor,dx:(h.nx+rand()*1.8-.9)*s,dz:(h.nz+rand()*1.8-.9)*s,dy:rand()*5.5-2,life:.17+rand()*.43})
   }
   if(i%4===0)emit(h.x,y+.18,h.z,h.nx*20,h.nz*20,clamp(h.speed/10,.35,1.3),dirt,true)
  }
 }
 function strip(i,x,z,vx,vz,force){
  let a=last[i],y=d.height(x,z,p.y,p.bridge)+.027
  if(a){
   let dist=Math.hypot(a.x-x,a.z-z)
   if(dist<.092)return
   if(dist>5)a=null
  }
  let u=(a?x-a.x:vx),v=(a?z-a.z:vz),w=.117/Math.max(.001,Math.hypot(u,v))
  let left=[x-v*w,y,z+u*w],right=[x+v*w,y,z-u*w]
  if(a){
   let j=(count++%N)*6
   markPts.array.set([...a.left,...a.right,...right,...a.left,...right,...left],3*j)
   born.array.fill(now,j,j+6);power.array.fill(Math.min(.84,force),j,j+6)
   markPts.needsUpdate=born.needsUpdate=power.needsUpdate=true
  }
  last[i]={x,z,left,right}
 }
 function update(delta,height){
  clock.value=now+=delta
  let fx=Math.sin(p.a),fz=-Math.cos(p.a),off=p.surface===2||p.surface===3
  let spray=d.wet*clamp((Math.abs(p.v)-3.4)*.03,0,.81)||0
  let intensity=Math.max(p.skid,spray,off?clamp((Math.abs(p.v)-3)*.075,0,.7):0)
  spawn-=delta
  if(!p.onFoot&&!p.air&&!p.flying&&intensity>.12&&Math.abs(p.v)>1.8){
   for(let i=0;i<2;i++){
    let dir=i?1:-1,x=p.x-fx*1.405-fz*.849*dir,z=p.z-fz*1.405+fx*.849*dir
    if(p.skid>.15||off)strip(i,x,z,p.vx,p.vz,intensity*(off?.36:.75)*(1-(d.wet||0)*.62));else last[i]=null
    if(spawn<=0&&intensity>.27)emit(x,p.y+.145,z,p.vx,p.vz,intensity,off,spray>.21)
   }
   if(spawn<=0)spawn=.017+(.89-intensity)*.049
  }else last[0]=last[1]=null
  tires.visible=count>0
  marks.setDrawRange(0,Math.min(N,count)*6)
  mist.material.uniforms.scale.value=height
  let j=0
  for(let i=particles.length-1;i>=0;i--){
   let q=particles[i];q.life-=delta/q.max
   if(q.life<=0){particles.splice(i,1);continue}
   q.x+=q.dx*delta;q.y+=q.dy*delta;q.z+=q.dz*delta
   q.angle+=.45*delta
   centers.setXYZ(j,q.x,q.y,q.z)
   const f=q.life*q.force*(q.boom?.226:q.dirt?.41:.39)
   col.setXYZW(j,q.dirt?.37:.64,q.dirt?.285:.67,q.dirt?.16:.69,f)
   params.setXY(j,(q.boom?.47:.8)+(1-q.life)*(q.boom?1.88:3.47),q.angle)
   j++
  }
  clouds.setDrawRange(0,j);mist.visible=j>0
  if(j)centers.needsUpdate=col.needsUpdate=params.needsUpdate=true
  j=0
  for(let i=sparks.length-1;i>=0;i--){
   let q=sparks[i];q.life-=delta
   if(q.life<=0){sparks.splice(i,1);continue}
   ends.setXYZ(j,q.x,q.y,q.z)
   q.x+=q.dx*delta;q.z+=q.dz*delta;q.dy-=delta*14;q.y+=q.dy*delta
   if(q.y<q.floor){q.y=q.floor;q.dy*=-.39}
   ends.setXYZ(j+1,q.x,q.y,q.z)
   let e=q.life*3
   tint.setXYZ(j,.92*e,.21*e,.011*e);tint.setXYZ(j+1,4.2*e,1.81*e,.56*e)
   j+=2
  }
  bits.setDrawRange(0,j);scatter.visible=j>0
  if(j)ends.needsUpdate=tint.needsUpdate=true
 }
 function reset(){last[0]=last[1]=null;particles.length=0;sparks.length=0;count=0;update(0,1)}
 reset()
 return {update,reset,impact}
}
