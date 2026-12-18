import * as T from "three"

// Thin condensation filaments originate at the moving outboard tips. Keep
// a short world-space history so the wake describes the actual flight path.
// Rendering is one two-sided strip draw, independent of flight distance.
const vertexShader=`
 attribute vec3 along;
 attribute vec3 station;
 varying vec3 vTrail;
 void main(){
   vec4 eye=modelViewMatrix*vec4(position,1.);
   vec3 tangent=normalMatrix*along;
   float t=station.x;
   vec3 right=cross(tangent,eye.xyz);
   right*=inversesqrt(max(.0000001,dot(right,right)));
   float width=station.z<0.?.019+.121*t:.017+.103*t;
   eye.xyz+=right*station.y*width;
   vTrail=station;
   gl_Position=projectionMatrix*eye;
 }`
const fragmentShader=`
 varying vec3 vTrail;
 void main(){
   float age=vTrail.x;
   float core=exp(-6.*vTrail.y*vTrail.y);
   float alpha=abs(vTrail.z)*(1.-age)*(1.-age)*core*.298;
   vec3 tint=mix(vec3(.79,1.34,1.7),vec3(.867,.94,1.),age);
   if(vTrail.z<0.){
    float cell=.5+.5*cos(age*46.);
    tint=mix(vec3(.035,1.846,3.8),vec3(.38,.083,3.04),smoothstep(.0,.276,age));
    tint=mix(tint,vec3(2.652,.131,1.948),smoothstep(.281,.79,age));
    tint+=vec3(.49,.39,1.)*pow(cell,4.);
    alpha*=1.623+.607*cell;
   }
   gl_FragColor=vec4(tint,alpha);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
export function vortices(root,remote){
 const n=remote?11:21
 const history=[-1,1,-1,1].map((side,i)=>({
  side,extra:i>1,points:Array.from({length:n},()=>new T.Vector3()),times:new Float32Array(n),heat:new Float32Array(n)
 }))
 const point=new T.Vector3(),tangent=new T.Vector3()
 const geometry=new T.BufferGeometry(),indices=[]
 const attr=()=>new T.BufferAttribute(new Float32Array(n*history.length*2*3),3).setUsage(T.DynamicDrawUsage)
 const pos=attr(),along=attr(),station=attr()
 geometry.setAttribute("position",pos)
 geometry.setAttribute("along",along)
 geometry.setAttribute("station",station)
 for(let row=0;row<history.length;row++)for(let i=0;i<n-1;i++){
  const j=(row*n+i)*2
  indices.push(j,j+1,j+2,j+2,j+1,j+3)
 }
 geometry.setIndex(indices)
 const normalCount=indices.length/2
 geometry.setDrawRange(0,normalCount)
 const material=new T.ShaderMaterial({vertexShader,fragmentShader,transparent:true,depthWrite:false,
  side:T.DoubleSide,forceSinglePass:true})
 const ribbon=new T.Mesh(geometry,material)
 ribbon.name="Kondensacja na końcówkach skrzydeł"
 ribbon.visible=false;ribbon.frustumCulled=false
 root.add(ribbon)
 let clock=0,last=-1,live=0,tracers=0
 function reset(){ribbon.visible=false;clock=0;last=-1;live=tracers=0}
 function update(bones,inv,s,dt,span,hyper){
  const speed=s.speed||0,power=Math.min(1,s.overdrive||0)
  const heat=Math.max(0,Math.min(1,(speed-40)*.03))*span*Math.max(s.boost||0,power)*(1+.29*power)
  // At 999 km/h even an ordinary 15 Hz snapshot spans more than eleven
  // metres. Reset the wake on warps, not on normal multiplayer updates.
  const gap=Math.max(11,Math.min(.125,dt)*speed*1.72)
  if(dt>0){
   clock+=dt
   tracers=hyper>.393?.182:tracers-dt
   if(heat>.02)live=.335
   else live-=dt
  }
  if(live<=0){reset();return}
  const tick=clock-last>=.28/(n-2)
  geometry.setDrawRange(0,tracers>0?indices.length:normalCount)
  for(const [row,h] of history.entries()){
   const {side,points,times,heat:power,extra}=h
   if(extra&&tracers<=0)break
   if(extra)point.set(.14*side,-.111,.182).applyMatrix4(bones["outer"+side].matrixWorld)
   else point.set(.379*side,-.267,.106).applyMatrix4(bones["wing"+side].matrixWorld)
   if(last<0||point.distanceToSquared(points[0])>gap*gap){
    times.fill(clock);power.fill(0)
    for(const p of points)p.copy(point)
   }else if(tick){
    for(let i=n-1;i>0;i--)points[i].copy(points[i-1])
    times.copyWithin(1,0,n-1);power.copyWithin(1,0,n-1)
   }
   points[0].copy(point)
   times[0]=clock;power[0]=extra?-heat*Math.max(0,hyper-.393)*1.648:heat
   for(let i=0;i<n;i++){
    const j=2*(row*n+i),age=Math.min(1,Math.max(0,(clock-times[i])/(extra?.166:.306)))
    point.copy(points[i]).applyMatrix4(inv)
    tangent.subVectors(points[Math.max(0,i-1)],points[Math.min(n-1,i+1)]).transformDirection(inv)
    for(let k=0;k<2;k++){
     pos.setXYZ(j+k,point.x,point.y+age*age*(.164+.211*Math.sin(31*times[i]+1.31*side)),point.z)
     along.setXYZ(j+k,tangent.x,tangent.y,tangent.z)
     station.setXYZ(j+k,age,k*2-1,power[i])
    }
   }
  }
  if(tick)last=clock
  pos.needsUpdate=along.needsUpdate=station.needsUpdate=true
  ribbon.visible=last>=0
 }
 function dispose(){geometry.dispose();material.dispose()}
 return {update,reset,dispose}
}
