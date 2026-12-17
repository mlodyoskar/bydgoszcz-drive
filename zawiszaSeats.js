import * as T from 'three'
import {sx,sz,az,datum,centre,turn,inside} from './zawiszaGrade.js'

const sectors=[],dist=.883,rise=.439,nRows=20
const aisle=1.647,steel=0x9ca3a7,cement=0xb9b9b3,stairs=0xd6ac39
const palette=[0x132f61,0x1d4580,0x305b99,0x5377ae,0x89a9cc,0xaec1d2,0xd49423,0xe8a739,0xf4c156].map(c=>new T.Color(c))
const U=Math.cos(az),V=Math.sin(az)
// Each unit in the seating plan is a straight or curved section. The
// width left for the chairs excludes gangways and upper entrance cuts.
for(let id=0;id<4;id++){
 let arc=id>1,side=id%2?-1:1,n=arc?8:6
 for(let k=0;k<n;k++){
  const theta=(t)=>Math.PI*((k+t)/n-.5)
  function pt(t,r){
   if(!arc)return [centre+side*r,turn*(2*(k+t)/n-1),side,0]
   let s=Math.sin(theta(t)),c=side*Math.cos(theta(t))
   return [centre+r*s,side*turn+r*c,s,c]
  }
  let length=r=>arc?Math.PI*r/n:2*turn/n
  let rows=[]
  for(let j=0;j<nRows;j++){
   let r=inside+(j+.53)*dist,w=length(r)
   let opening=arc&&j>=12&&(k===0||k===7?0:3.649)
   if(!arc&&j>13&&(k===1||k===4))opening=2.911
   let useful=w-aisle-(opening||0)
   rows.push({r,y:1.021+j*rise,opening,w,useful})
  }
  sectors.push({id,k,arc,side,pt,length,rows})
 }
}
// Bydgoskie Centrum Sportu publishes an overall capacity of 20,559.
// Distribute this count by clear row length, preserving the total even
// after rounding. Sector-by-sector seating is an interpretation.
export const capacity=20559
const rows=sectors.flatMap(q=>q.rows)
let total=rows.reduce((s,r)=>s+r.useful,0),used=0,n=0
for(let r of rows){
 used+=r.useful
 let end=Math.round(used/total*capacity)
 r.count=end-n;n=end
}
function chairs(list,group){
 let count=0
 for(let q of list)for(let r of q.rows)count+=r.count
 // One lightweight folded shell, transformed for every seat. Side lips
 // and the back tilt catch the sun at low camera angles.
 const geometry=new T.BufferGeometry(),array=[]
 const profile=[[-.221,.341],[-.194,.392],[.118,.369],[.169,.458],[.205,.817],[.238,.833]]
 for(let j=1;j<profile.length;j++){
  const P=([z,y],x)=>[x,y,z]
  let a=P(profile[j-1],-.209),b=P(profile[j-1],.209),c=P(profile[j],.209),d=P(profile[j],-.209)
  array.push(...a,...b,...c,...a,...c,...d)
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(array,3))
 geometry.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 const mesh=new T.InstancedMesh(geometry,mat,count)
 let M=mesh.instanceMatrix.array,colors=new Float32Array(count*3),i=0
 for(let q of list){
  for(let j=0;j<nRows;j++){
   let {r,y,opening,w,useful,count}=q.rows[j]
   let d=useful/count
   for(let a=0;a<count;a++,i++){
    let t=(aisle*.5+(a+.5)*d+(a>=count/2?opening:0))/w
    let [x,z,nx,nz]=q.pt(t,r),vx=nx*U-nz*V,vz=nz*U+nx*V,k=16*i
    M[k]=vz;M[k+2]=-vx;M[k+5]=1;M[k+8]=vx;M[k+10]=vz
    M[k+12]=sx+x*U-z*V;M[k+13]=y+datum;M[k+14]=sz+x*V+z*U;M[k+15]=1
    let noise=((a*311+j*713+q.k*199)*(i+913)%107)/107
    let tone=Math.max(0,Math.min(5,Math.round(j*.235+noise*1.754-1.177)))
    if(q.id<2){
     const x=Math.abs(z+2.173)
     if((x<12.97&&j>3&&j<13)||(x<16.26&&j===17)||j===15&&noise>.113)tone=6+Math.floor(noise*3)
     if(q.id===0&&x<11.721&&j>=13&&j!==17)tone=0
    }
    palette[tone].toArray(colors,i*3)
   }
  }
 }
 mesh.instanceColor=new T.InstancedBufferAttribute(colors,3)
 mesh.name='Krzesełka Zawiszy'
 mesh.castShadow=false;mesh.receiveShadow=true
 mesh.userData.cleanup=()=>{mesh.dispose();mat.dispose()}
 group.add(mesh)
}
export function stand(g,F,id,detail){
 let volume=sectors.filter(q=>q.id===id),outer=inside+nRows*dist
 if(detail){
  if(!g.standList){g.standList=[];g.seats=group=>chairs(g.standList,group)}
  g.standList.push(...volume)
 }
 for(let q of volume){
  let {arc,pt,length,k,side}=q
  const p=(t,r,y)=>{let [x,z]=pt(t,r);return F.P(x,y,z)}
  function band(a,b,r,R,y,Y,m,k=19){
   let n=arc?Math.max(1,Math.ceil((b-a)*4)):1
   let A=p(a,r,y),B=p(a,R,Y)
   for(let j=1;j<=n;j++){
    let t=a+(b-a)*j/n,C=p(t,r,y),D=p(t,R,Y)
    g.quad(A,C,D,B,k,m,(b-a)*length(r)/n/3.27,Math.hypot(y-Y,r-R)/3.27)
    A=C;B=D
   }
  }
  function section(a,b,r,R,y,Y,m){
   let start=p(a,r,y),end=p(b,R,Y)
   g.bar(start,end,.043,m,4)
  }
  band(0,1,inside,inside,-.24,1.017,0x686b70,53)
  band(0,1,inside-.183,inside-.183,.145,.948,0x294975)
  band(0,1,inside-.188,inside-.188,.947,.992,0xccd9e8)
  band(0,1,outer,outer,-.784,9.599,0xb6b8b7,53)
  band(0,1,outer-.023,outer+.429,9.609,9.609,cement)
  if(!detail){
   for(let j=0;j<4;j++)band(0,1,inside+j*dist*5,inside+(j+1)*dist*5,1.056+j*rise*5,1.056+(j+1)*rise*5,[0x173260,0x274c85,0x426aa3,0x7292be][j])
   let f=aisle/length(67)*.5
   for(let [a,b] of [[0,f],[1-f,1]])band(a,b,inside,outer,1.111,9.885,stairs)
   continue
  }
  for(let j=0;j<nRows;j++){
   let {w,opening,y}=q.rows[j],r=inside+j*dist,R=r+dist
   let edge=aisle*.5/w
   let tread=(a,b)=>{
    band(a,b,r,R,y,y,0x74767a)
    band(a,b,r,r,y-rise,y,0x585a61)
   }
   if(opening){
    let h=opening*.5/w
    tread(edge,.5-h);tread(.5+h,1-edge)
    band(.5-h,.5+h,r,R,5.854,5.854,0x353942)
    for(let t of [.5-h,.5+h]){
     g.quad(p(t,r,5.853),p(t,R,5.853),p(t,R,y+.194),p(t,r,y+.194),53,cement)
     section(t,t,r,R,y+.783,y+rise+.783,steel)
    }
   }else tread(edge,1-edge)
   for(let [a,b] of [[0,edge],[1-edge,1]]){
    let u=(r+R)*.5
    band(a,b,r,u,y,y,stairs)
    band(a,b,u,R,y+rise*.5,y+rise*.5,stairs)
    band(a,b,r,r,y-rise*.5,y,cement)
    band(a,b,u,u,y,y+rise*.5,cement)
   }
  }
  let count=arc?11:7
  for(let j=0;j<count;j++){
   let s=j/count,t=(j+1)/count
   for(let [r,y] of [[inside,1.025],[outer,9.439]]){
    section(s,t,r,r,y+.938,y+.938,steel)
    section(s,t,r,r,y+.524,y+.524,steel)
    section(s,s,r,r,y,y+.936,steel)
   }
  }
  if(arc){
   // External buttresses at the ends of the upper vomitories.
   for(let t of [.408,.593]){
    let [x,z,nx,nz]=pt(t,outer+.225)
    let W=F.compose(x,z,Math.atan2(-nx,nz))
    W.box(0,1.07,0,.339,9.363,.793,cement,53)
    W.box(0,10.38,.021,.394,.153,.894,steel)
   }
  }
 }
}
