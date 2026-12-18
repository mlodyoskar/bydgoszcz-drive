import * as T from "three"
import {clamp,rng,TAU} from "./util.js"

// Ballistic spray uses one dynamic draw for all swimmers. A short-lived,
// expanding liquid sheet breaks apart near the top of larger impacts.
export function spray(scene,bright,waves){
 const MAX=592,rand=rng(317)
 const geometry=new T.BufferGeometry()
 const attribute=(name,n)=>{
   const a=new T.BufferAttribute(new Float32Array(MAX*n),n)
   geometry.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
   return a
 }
 const pos=attribute("position",3),vel=attribute("speed",3),drop=attribute("drop",3)
 const size=new T.Vector2()
 const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   uniforms:{bright,pixels:{value:1}},
   vertexShader:`
     attribute vec3 speed;
     attribute vec3 drop;
     uniform float pixels;
     varying float density,stretch,mist;
     varying vec2 axis;
     void main(){
       vec3 v=(viewMatrix*vec4(speed,0.)).xyz;
       axis=normalize(v.xy+vec2(.0001));
       mist=drop.z;
       stretch=1.+min(2.6,.416*length(v.xy))*(1.-mist*.86);
       density=drop.y;
       vec4 q=modelViewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*q;
       gl_PointSize=clamp(drop.x*stretch*pixels*projectionMatrix[1][1]/max(.1,-q.z),1.,56.);
     }`,
   fragmentShader:`
     uniform float bright;
     varying float density,stretch,mist;
     varying vec2 axis;
     void main(){
       vec2 p=gl_PointCoord*2.-1.;
       p.y=-p.y;
       vec2 q=vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x))*stretch);
       float r=dot(q,q);
       if(r>=1.)discard;
       float glint=smoothstep(.04,.65,p.y+.13*p.x);
       vec3 light=mix(vec3(.244,.386,.421),vec3(.959,1.13,1.21),.55*r+.76*glint);
       float fade=mix(1.-smoothstep(.75,1.,r),(1.-r)*(1.-r),mist);
       light=mix(light,vec3(.69,.814,.85),mist);
       gl_FragColor=vec4(light*(.47+.74*bright),density*fade);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
 const points=new T.Points(geometry,material)
 points.name="Bryzgi wody"
 points.frustumCulled=points.visible=false
 points.renderOrder=3
 points.onBeforeRender=r=>{material.uniforms.pixels.value=r.getDrawingBufferSize(size).y}
 scene.add(points)
 const drops=Array.from({length:MAX},()=>({alive:false}))
 let idx=0
 function fly(x,y,z,vx,vy,vz,r,alpha,mist=false){
   const b=drops[idx]
   idx=(idx+1)%MAX
   b.x=x;b.y=b.base=y;b.z=z;b.vx=vx;b.vy=vy;b.vz=vz
   b.r=r;b.alpha=alpha;b.alive=true;b.mist=mist;b.age=0
 }
 function stroke(x,y,z,vx,vz,force){
   const count=7+Math.floor(force*15)
   for(let i=0;i<count;i++){
     fly(x+rand()*.082-.041,y+.009,z+rand()*.082-.041,
       vx*.37+1.53*rand()-.765,.62+rand()*(.79+1.12*force),vz*.37+1.53*rand()-.765,.003+rand()*.008,.33+.5*rand())
   }
 }
 // A jet sends drops out sideways from the pressure rim. Fine mist
 // loses speed rapidly and fades before falling back into the water.
 function jet(x,y,z,dx,dz,r,power,kick,count){
   for(let i=0;i<count;i++){
     const angle=rand()*TAU,u=Math.cos(angle),v=Math.sin(angle)
     const spread=r*(.37+.448*rand()),mist=rand()<.215
     const horizontal=(.71+3.26*rand())*(.37+.9*power+.24*kick)
     const lift=(.33+1.79*rand())*(.37+.76*power+.69*kick)*(mist?.67:1)
     const size=mist?.026+.043*rand():.003+.0064*rand()
     const opacity=mist?.08+.132*rand():.305+.535*rand()
     fly(x+u*spread,y+.016,z+v*spread,(u+.48*dx)*horizontal,lift,
       (v+.48*dz)*horizontal,size,opacity*(.42+.58*power),mist)
   }
 }
 const crowns=[],sheet=new T.PlaneGeometry(1,1,192,12)
 function crown(){
   const surface=new T.ShaderMaterial({
     uniforms:{bright,waves,seed:{value:0},elapsed:{value:0},force:{value:0}},
     transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
     vertexShader:`
       uniform float elapsed,force,seed;
       varying vec3 crest,sheetP;
       varying vec2 sheetUV;
       void main(){
         float angle=uv.x*6.28318530718,t=elapsed;
         vec2 dir=vec2(cos(angle),sin(angle));
         float ripple=.53*sin(angle*7.+seed)+.25*sin(angle*12.-seed*3.)+.165*sin(angle*23.+seed);
         float speed=(1.26+1.93*force)*(.887+.294*ripple+.047*sin(39.*angle+seed));
         float h=max(.0,t*(speed-5.8*t));
         float r=.196+(1.19+.57*force)*t+.095*ripple+.084*sin(angle*3.);
         float k=uv.y*uv.y;
         vec2 p=dir*(r+(.121+.27*t)*k+.041*uv.y*sin(17.*angle+4.*uv.y)+.178*pow(1.-uv.y,3.));
         sheetUV=uv;
         vec3 q=vec3(p.x,-.012+h*uv.y,p.y);
         gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
         crest=vec3(uv.y,ripple,h);
         sheetP=q;
       }`,
     fragmentShader:`
       uniform float bright,elapsed,force,seed;
       uniform sampler2D waves;
       varying vec3 crest,sheetP;
       varying vec2 sheetUV;
       void main(){
         // Sample in the plane of the sheet instead of stretching noise
         // all the way up a narrow spike as it rises out of the river.
         vec2 p=vec2(5.*sheetUV.x,sheetP.y-.42*elapsed);
         vec4 water=texture2D(waves,p*vec2(.6,.81)+vec2(seed,.16*elapsed));
         vec4 fizz=texture2D(waves,p*2.+water.rg*.08);
         float lace=.49*water.b+.28*fizz.r+.26*fizz.a+.14*water.a;
         float air=smoothstep(.393,.912,lace+.164*fizz.b);
         vec3 c=mix(vec3(.143,.238,.246),vec3(.822,.926,.953),air)*(.39+.61*bright);
         float ebb=smoothstep(.112+.035*force,.239+.18*force,elapsed);
         float tear=lace+.035*crest.y-.52*crest.x-.291*ebb;
         float alpha=(.188+.446*air)*smoothstep(.191,.579,tear)*smoothstep(.0,.073,crest.z)*(1.-ebb);
         alpha*=smoothstep(.01,.25,crest.x+.112*water.b)*(1.-smoothstep(.64,.976,crest.x));
         gl_FragColor=vec4(c,alpha);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
       }`
   })
   const mesh=new T.Mesh(sheet,surface)
   mesh.name="Korona rozbryzgu"
   mesh.renderOrder=2
   mesh.frustumCulled=mesh.visible=false
   scene.add(mesh);crowns.push(mesh)
   return mesh
 }
 function entry(x,y,z,vx,vz,force){
   if(force>.21){
     const m=crowns.find(o=>!o.visible)||(crowns.length<3?crown():crowns[0])
     m.position.set(x,y,z)
     m.visible=true
     const u=m.material.uniforms
     u.seed.value=rand()*TAU;u.force.value=force;u.elapsed.value=0
   }
   for(let i=0;i<53+357*force;i++){
     let a=rand()*TAU,dx=Math.cos(a),dz=Math.sin(a)
     const speed=.37+(.48+rand()*1.43)*force
     const lift=(.59+Math.pow(rand(),1.42)*3.31)*(.34+.736*force)
     const spread=.078+.238*rand()
     fly(x+dx*spread,y+.009,z+dz*spread,vx*.14+dx*speed,lift,vz*.14+dz*speed,
       .0018+.007*rand()*(.38+.66*force),.24+.52*rand())
   }
 }
 function update(dt,ring){
   let count=0
   for(const b of drops){
     if(!b.alive)continue
     b.x+=b.vx*dt;b.z+=b.vz*dt
     const g=b.mist?3.9:9.81
     b.y+=(b.vy-.5*g*dt)*dt;b.vy-=g*dt
     if(b.mist){
       b.age+=dt;b.vx*=1-2.63*dt;b.vz*=1-2.63*dt
       b.alpha*=1-3.52*dt
     }
     if(b.y<b.base-.015){
       b.alive=false
       if(!b.mist&&b.r>.008)ring(b.x,b.z,.177,.002,.023)
       continue
     }
     pos.setXYZ(count,b.x,b.y,b.z)
     vel.setXYZ(count,b.vx,b.vy,b.vz)
     drop.setXYZ(count,b.r*(1+b.age*2.52),b.alpha,b.mist?1:0)
     count++
   }
   geometry.setDrawRange(0,count)
   points.visible=count>0
   if(count)pos.needsUpdate=vel.needsUpdate=drop.needsUpdate=true
   for(const m of crowns)if(m.visible){
     const u=m.material.uniforms
     u.elapsed.value+=dt
     const t=u.elapsed.value,f=u.force.value
     m.visible=t<.245+.23*f
     // The collapsing sheet deposits a ring of aerated water. Its motion
     // continues in the wave field after the last visible droplets land.
     if(!m.visible||!dt)continue
     const power=f*dt*34*clamp(1.11-t*2.15,0,1)
     for(let i=0;i<19;i++){
       const a=TAU*i/19,pattern=Math.sin(7*a+u.seed.value)+.68*Math.sin(3*a)
       const r=.203+(1.18+.57*f)*t+.068*pattern
       ring(m.position.x+r*Math.cos(a),m.position.z+r*Math.sin(a),.265+.116*t,
         .00073*power,power*(.071+.021*pattern))
     }
   }
 }
 function clear(){
   points.visible=false
   for(const b of drops)b.alive=false
   for(const m of crowns)m.visible=false
 }
 return {entry,stroke,jet,update,clear}
}
