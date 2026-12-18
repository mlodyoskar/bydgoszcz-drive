import * as T from "three"
import {clamp,TAU} from "./util.js"
import {waterAt} from "./riverFlow.js"
import {spray} from "./riverSpray.js"
import {jetContact,downwash} from "./riverJet.js"

// A local wave equation in a frame drifting with the water. Displaced
// volume propagates into the surrounding cells instead of staying stuck
// to the character. The last channel retains the height for geometry.
const N=176,spacing=.1024,step=1/34,side=N*spacing
function pond(origin,uniforms){
 const area=N*N,rgba=new Uint8Array(4*area)
 let h=new Float32Array(area),p=new Float32Array(area)
 const foam=new Float32Array(area),fade=new Float32Array(area),scratch=new Float32Array(area)
 const tex=new T.DataTexture(rgba,N,N,T.RGBAFormat)
 tex.magFilter=tex.minFilter=T.LinearFilter
 uniforms.wake.value=tex
 for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
   const margin=Math.min(i,j,N-1-i,N-1-j)
   fade[k]=1-.42*Math.max(0,1-margin/18)**2
 }
 function move(x,z){
   const u=Math.round((x-origin.x-side*.5)/spacing),v=Math.round((z-origin.y-side*.5)/spacing)
   if(Math.abs(u)<16&&Math.abs(v)<16)return
   if(Math.abs(u)>=N||Math.abs(v)>=N||!isFinite(u+v)){
     h.fill(0);p.fill(0);foam.fill(0)
     origin.set(x-side*.5,z-side*.5)
     return
   }
   origin.x+=u*spacing;origin.y+=v*spacing
   const x0=Math.max(1,1-u),x1=Math.min(N-1,N-1-u)
   const z0=Math.max(1,1-v),z1=Math.min(N-1,N-1-v)
   for(const a of [h,p,foam]){
     scratch.fill(0)
     for(let j=z0;j<z1;j++){
       const i=(j+v)*N+u
       scratch.set(a.subarray(i+x0,i+x1),N*j+x0)
     }
     a.set(scratch)
   }
 }
 function stamp(x,z,radius,amplitude,air,rim=false){
   const u=(x-origin.x)/spacing-.5,v=(z-origin.y)/spacing-.5,r=radius/spacing
   const left=Math.max(1,Math.ceil(u-r)),right=Math.min(N-2,Math.floor(u+r))
   const top=Math.max(1,Math.ceil(v-r)),bottom=Math.min(N-2,Math.floor(v+r))
   for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
     const k=i+j*N,q=((u-i)**2+(v-j)**2)/(r*r)
     if(q>=1)continue
     const f=(1-q)*(1-q)
     // A pressure pulse with zero net displacement avoids raising the
     // entire surface when a player treads water in one spot.
     h[k]+=amplitude*f*(1-4*q)
     foam[k]=Math.min(1.34,foam[k]+air*f*(rim?.13+9.2*q:1))
   }
 }
 function integrate(vx,vz){
   origin.x+=vx*step;origin.y+=vz*step
   for(let j=1;j<N-1;j++)for(let k=N*j+1,end=N*(j+1)-1;k<end;k++){
     const a=h[k],lap=h[k-1]+h[k+1]+h[k-N]+h[k+N]-4*a
     p[k]=(a+.962*(a-p[k])+.277*lap)*fade[k]
     foam[k]*=.926*fade[k]
   }
   const temp=p;p=h;h=temp
 }
 function pack(){
   for(let k=N+1,j=k*4;k<area-N-1;k++,j+=4){
     rgba[j]=clamp(128+(h[k-1]-h[k+1])*1089,0,255)
     rgba[j+1]=clamp(128+(h[k-N]-h[k+N])*1089,0,255)
     rgba[j+2]=Math.min(255,foam[k]*255)
     rgba[j+3]=clamp(128+h[k]*750,0,255)
   }
   tex.needsUpdate=true
 }
 return {move,stamp,integrate,pack}
}
export function wakes(uniforms){
 const origin=uniforms.wakeOrigin.value
 let field,drops,elapsed=0,last=-Infinity,until=-Infinity,vx=0,vz=0
 const states=new Map(),swimmers=[],jets=[]
 function stop(){
   states.clear()
   swimmers.length=0
   until=-Infinity
   uniforms.wakeScale.value=0
   drops?.clear()
 }
 function limb(s,p,key,side,dt,u,v,force){
   const q=p.anchors?.[key],a=TAU*s.phase
   const ahead=.31+.327*Math.cos(a),apart=side*(.455+.246*Math.sin(a))
   const x=q?.x??(p.x+u*ahead-v*apart),z=q?.z??(p.z+v*ahead+u*apart)
   const y=q?q.y-s.y:.071*Math.cos(a)-.041
   let prev=s[key]
   if(!prev)prev=s[key]={x,z,y,next:0}
   const dx=(x-prev.x)/dt,dz=(z-prev.z)/dt
   const power=Math.min(1,Math.hypot(dx-vx,dz-vz)/2.69)
   const contact=clamp(1-Math.max(0,Math.abs(y)-.075)/.33,0,1)
   const spread=clamp((Math.abs(v*(x-p.x)-u*(z-p.z))-.085)*2.5,0,1)
   if((y<=.022&&prev.y>.022||power>.39&&contact>.31&&spread>.43)&&s.age>prev.next){
     drops.stroke(x,s.y,z,clamp(dx,-3,3)-side*v*.76,clamp(dz,-3,3)+side*u*.76,power*(.64+.36*spread))
     prev.next=s.age+.087
   }
   if(contact>.0&&power>.025){
     const f=dt/step*power*contact
     field.stamp(x,z,.314,-.009*f,(.074+.206*force)*f*(.16+.84*spread))
   }
   prev.x=x;prev.z=z;prev.y=y
 }
 function swim(s,p,dt){
   const dx=(p.vx||0)-vx,dz=(p.vz||0)-vz,speed=Math.hypot(dx,dz)
   const u=speed>.32?dx/speed:Math.sin(p.a||0),v=speed>.32?dz/speed:-Math.cos(p.a||0)
   const force=Math.min(1,speed*.46)
   s.age+=dt;s.phase=(s.phase+dt*(.56+.17*Math.min(speed,3.8)))%1
   const pulse=Math.sin(s.phase*TAU)
   limb(s,p,"leftHand",-1,dt,u,v,force)
   limb(s,p,"rightHand",1,dt,u,v,force)
   const gain=dt/step
   field.stamp(p.x+u*.212,p.z+v*.212,.625,(.0028*force+.00086*pulse)*gain,.003*gain*force)
   if(force>.21){
     const kick=force*gain*(.46-.42*pulse)
     for(const sign of [-1,1]){
       const apart=sign*(.16+.083*pulse)
       field.stamp(p.x-u*.59-v*apart,p.z-v*.59+u*apart,.326,-.0029*kick,.013*kick)
     }
   }
 }
 // Intersect the actual leg bones with the surface. The source of a wake
 // moves from the ankle to the knee and thigh as the bank gets deeper.
 function wade(s,p,dt){
   const speed=Math.hypot(p.vx||0,p.vz||0)
   const depth=p.depth??Math.max(0,s.y-p.y)
   const j=p.anchors?.joints,angle=p.a||0,u=Math.sin(angle),v=-Math.cos(angle)
   const force=Math.min(1,speed*.54)
   s.age+=dt;s.phase=(s.phase+dt*speed*.67)%1
   for(let i=0;i<2;i++){
     const side=2*i-1,key=i?"rightLeg":"leftLeg"
     let x,z,low
     if(j){
       const hip=j[9+i],knee=j[11+i],ankle=j[13+i],toe=j[15+i]
       const from=knee.y>s.y?(ankle.y>s.y?toe:ankle):knee
       const to=knee.y>s.y?(ankle.y>s.y?ankle:knee):hip
       const a=clamp((s.y-from.y)/(to.y-from.y||1),0,1)
       x=from.x+(to.x-from.x)*a;z=from.z+(to.z-from.z)*a
       low=Math.min(ankle.y,toe.y)-.04
     }else{
       const offset=.255*side*Math.sin(s.phase*TAU)
       x=p.x+u*offset-v*.146*side;z=p.z+v*offset+u*.146*side
       low=p.y+.14*Math.max(0,side*Math.cos(s.phase*TAU))
     }
     let prev=s[key]
     if(!prev)prev=s[key]={x,z,low,next:0}
     const dx=(x-prev.x)/dt,dz=(z-prev.z)/dt
     const power=clamp(Math.hypot(dx,dz)*.378,0,1)*force
     const entering=prev.low>s.y&&low<=s.y
     const contact=clamp(1-(low-s.y)*12,0,1)
     if((entering||power*contact>.439)&&s.age>prev.next){
       drops.stroke(x,s.y,z,clamp(dx,-2.5,2.5),clamp(dz,-2.5,2.5),power*(depth<.435?.93:.57))
       prev.next=s.age+.168
     }
     const f=(dt/step)*power*contact
     if(f>.001)field.stamp(x,z,.319+.115*depth,-.0093*f,.137*f)
     prev.x=x;prev.z=z;prev.low=low
   }
   if(depth>.79){
     field.stamp(p.x,p.z,.493,.0021*force*dt/step,.008*force*dt/step)
     limb(s,p,"leftHand",-1,dt,u,v,force)
     limb(s,p,"rightHand",1,dt,u,v,force)
   }
 }
 function add(d,contact,t,dt,id){
   const pilot=contact.pilot,p=pilot||contact
   const q=pilot?contact.water:waterAt(d,p.x,p.z)
   if(!q)return
   let s=states.get(id)
   const first=!s||t-s.seen>.35||Math.abs(s.y-q.y)>1||(s.x-p.x)**2+(s.z-p.z)**2>(pilot?25:5)
   const change=first||!!pilot!==s.jet
   if(change){
     const lift=!!pilot&&(p.y-q.y<.27&&p.vy>1||!first&&s.wet&&p.y-q.y<.65)
     s={age:0,phase:0,impact:false,jet:!!pilot,trigger:lift}
     states.set(id,s)
   }
   s.x=p.x;s.z=p.z;s.y=q.y;s.seen=t;s.wet=!pilot&&p.wet
   if(pilot){
     const launch=s.trigger&&!contact.submerged
     if(launch)s.trigger=false
     downwash(field,drops,s,contact,t,dt,launch)
     return
   }
   if(change||p.impact>0&&!s.impact){
     const force=clamp((p.impact||1.7)/10,.125,1.3)*(p.mode==="wade"?.64:1)
     field.stamp(p.x,p.z,.632+.44*force,-.049*force,.829*force)
     drops.entry(p.x,q.y,p.z,clamp(p.vx||0,-5,5),clamp(p.vz||0,-5,5),force)
   }
   s.impact=p.impact>0
   if(p.wet&&dt>0){
     if(p.mode==="wade")wade(s,p,dt)
     else if(p.mode!=="climb")swim(s,p,dt)
   }
 }
 return function swimmer(scene,d,t,person,viewer){
   if(t<last&&field)stop()
   swimmers.length=0
   // The local player always owns the wave field. On the bank, follow the
   // nearest swimmer instead and skip distant multiplayer traffic.
   let focus,lens,best=54*54,nearest=best,count=0
   const many=Array.isArray(person)
   for(let i=0;i<(many?person.length:1);i++){
     const p=many?person[i]:person,jet=p?.mode==="jetpack"
     if(!jet&&!p?.wet&&!(p?.impact>0))continue
     const dist=p.id===0?-1:viewer?(viewer.x-p.x)**2+(viewer.z-p.z)**2:0
     if(dist>54*54)continue
     let hit=p
     if(jet){
       hit=jetContact(d,p,jets[count]??={jets:[{},{}]})
       if(!hit)continue
       count++
       // The flight controller starts while the legs are still below
       // the waterline. Refract only the portion that remains submerged.
       if(p.y<hit.water.y&&p.anchors?.body&&(!lens||dist<nearest)){
         lens={wet:true,anchors:p.anchors,x:p.x,z:p.z}
         nearest=dist
       }
     }else if(p.wet&&(!lens||dist<nearest)){
       nearest=dist;lens=p
     }
     swimmers.push(hit)
     if(!focus||dist<best){best=dist;focus=hit}
   }
   if(!swimmers.length&&t>until){
     if(uniforms.wakeScale.value)stop()
     last=t
     return
   }
   if(!field){
     field=pond(origin,uniforms)
     drops=spray(scene,uniforms.bright,uniforms.waves)
   }
   let dt=clamp(t-last,0,.08)
   last=t
   if(focus){
     if(!uniforms.wakeScale.value){
       origin.set(Infinity,Infinity)
       elapsed=0;dt=0
     }
     field.move(focus.x,focus.z)
     const flow=focus.water||waterAt(d,focus.x,focus.z)
     vx=flow?.vx||0;vz=flow?.vz||0
     uniforms.wakeScale.value=1/side
     until=t+3.68
   }
   elapsed+=dt
   let dirty=false
   while(elapsed>=step){
     field.integrate(vx,vz)
     elapsed-=step;dirty=true
   }
   for(let i=0;i<swimmers.length;i++){
     const p=swimmers[i]
     add(d,p,t,dt,p.id??i)
   }
   // Keep the projection buffers, release references to player models.
   for(let i=0;i<count;i++)jets[i].pilot=null
   for(const [id,s] of states)if(t-s.seen>.34)states.delete(id)
   drops.update(dt,field.stamp)
   if(dirty||swimmers.length)field.pack()
   return lens
 }
}
