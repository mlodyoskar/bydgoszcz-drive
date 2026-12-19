import * as T from "three"
import {rng,hash,clamp} from "./util.js"

// Small irregular chips cut from the actual plane of each shelter window.
// The intact sheet remains in the normal city glazing batch until impact.
// All broken windows share one short-lived triangle buffer.
const limit=2048
export function safetyGlass(scene,d){
 const chips=[]
 let mesh,points,tints
 function allocate(){
  const g=new T.BufferGeometry()
  points=new T.BufferAttribute(new Float32Array(limit*9),3).setUsage(T.DynamicDrawUsage)
  tints=new T.BufferAttribute(new Uint8Array(limit*12),4,true).setUsage(T.DynamicDrawUsage)
  g.setAttribute("position",points)
  g.setAttribute("color",tints)
  g.setDrawRange(0,0)
  mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,vertexColors:true,depthWrite:false}))
  mesh.material.forceSinglePass=true
  mesh.name="Odłamki szyb"
  mesh.visible=false
  mesh.frustumCulled=false
  scene.add(mesh)
 }
 function breakPane(part,h){
  if(!mesh)allocate()
  const raw=part.mesh.geometry.attributes.position.data.array
  const get=j=>[raw[j*5],raw[j*5+1],raw[j*5+2]]
  const random=rng(hash(part.x*811,part.z*119))
  for(let i=part.first;i+5<part.last;i+=6){
   const [x,y,z]=get(i),[X,,Z]=get(i+1),top=get(i+5)[1]
   const width=Math.hypot(X-x,Z-z),height=top-y
   if(width<.01||height<.01)continue
   const ux=(X-x)/width,uz=(Z-z)/width,yaw=Math.atan2(uz,ux)
   const columns=clamp(Math.round(width*8),3,18),rows=clamp(Math.round(height*8),4,20)
   const normal=Math.abs(h.ix*uz-h.iz*ux)
   function triangle(a,b,c){
    const u=(a[0]+b[0]+c[0])/3,v=(a[1]+b[1]+c[1])/3
    const px=x+ux*u,pz=z+uz*u
    const span=Math.hypot(px-h.x,pz-h.z,(v-.68)*.69)
    const kick=Math.min(11.7,.74+h.incident*.42)*(.21+.74*random())/(1+span*.43)
    const speed=kick*(.75+.25*normal),fan=(random()-.5)*(1.28+kick*.61)
    chips.push({x:px,y:y+v,z:pz,dx:h.ix*speed+fan*ux,dz:h.iz*speed+fan*uz,
       dy:(random()-.37)*(.93+1.23*kick),yaw,tilt:0,turn:random()*19-9,spin:random()*30-15,
       local:[a[0]-u,a[1]-v,b[0]-u,b[1]-v,c[0]-u,c[1]-v],base:y-.21,
       bounces:0,age:-.01*span,life:2.56+random()*2.9,tint:.51+random()*.46})
   }
   let last
   for(let r=0;r<=rows;r++){
    const row=[]
    for(let j=0;j<=columns;j++){
     const u=j>0&&j<columns?j+.68*(random()-.5):j
     const v=r>0&&r<rows?r+.64*(random()-.5):r
     row.push([u*width/columns,v*height/rows])
     if(j&&r){
       const a=last[j-1],b=last[j],c=row[j],e=row[j-1]
       if(random()>.5){triangle(a,b,c);triangle(a,c,e)}
       else{triangle(a,b,e);triangle(b,c,e)}
     }
    }
    last=row
   }
  }
  if(chips.length>limit)chips.splice(0,chips.length-limit)
 }
 function update(dt){
  if(!chips.length){if(mesh)mesh.visible=false;return}
  let count=0,x=0,k=0
  const a=points.array,col=tints.array
  for(const p of chips){
   p.age+=dt
   if(p.age>p.life)continue
   chips[count++]=p
   if(p.age>0&&p.bounces<2){
    const t=Math.min(p.age,dt)
    p.dy-=t*9.81
    p.dx*=1-.76*t;p.dz*=1-.76*t
    p.x+=p.dx*t;p.y+=p.dy*t;p.z+=p.dz*t
    p.yaw+=p.turn*t;p.tilt+=p.spin*t
    if(p.dy<0&&p.y<p.base+.42){
     const surface=Math.max(d.ground(p.x,p.z)+.037,p.base-.16)
     if(p.y<surface){
      p.bounces++
      p.y=surface+.006*p.tint;p.dy*=-.23;p.dx*=.52;p.dz*=.52
      p.turn*=.45;p.spin*=.53
      if(p.bounces===2)p.tilt=Math.PI*.5
     }
    }
   }
   const u=Math.cos(p.yaw),v=Math.sin(p.yaw),s=Math.sin(p.tilt),c=Math.cos(p.tilt)
   const fade=clamp((p.life-p.age)/.86,0,1)
   const glint=p.bounces===2?0:Math.pow(Math.abs(s*.52+c*(.71*u-.47*v)),18)
   const light=clamp(.27+.6*p.tint+.62*glint,0,1)
   for(let i=0;i<6;i+=2){
    const xx=p.local[i]*.958,yy=p.local[i+1]*.958
    a[x++]=p.x+u*xx-v*yy*s
    a[x++]=p.y+yy*c
    a[x++]=p.z+v*xx+u*yy*s
    col[k++]=light*188;col[k++]=light*223;col[k++]=light*250
    col[k++]=Math.min(245,(p.bounces===2?77:122+glint*98)*fade)
   }
  }
  chips.length=count
  mesh.visible=!!count
  mesh.geometry.setDrawRange(0,count*3)
  for(const [attr,n] of [[points,x],[tints,k]]){
    attr.clearUpdateRanges()
    if(n){attr.addUpdateRange(0,n);attr.needsUpdate=true}
  }
 }
 return {breakPane,update,count:()=>chips.length,clear(){chips.length=0;if(mesh)mesh.visible=false}}
}

