import * as T from 'three'
import {angle,sx,sz,base} from './poloniaGrade.js'
import {lerp} from './util.js'

const sectors=[]
const colors=[0xc12535,0xdb3944,0xa12a32,0xd7d9d4,0xe3e3da,0xb5b7bc,0x45736a,0x286453,0x176060,0x6885a5,0xa65358].map(m=>new T.Color(m))
const step=0xb3ada1,cement=0xc4c4bf,iron=0x5c6363,steel=0x9ca5a6
function segment(kind,id,a,b,n,width,offset,h0,rise,position,length,aisle){
 let rows=[]
 for(let i=0;i<n;i++){
  let s=(i+.55)*width,w=length(s),access=kind===1&&i>7?2.061:0
  let cut=kind===1&&id<4&&i<7?3.249:0
  let left=cut&&id%2?cut:aisle*.5,right=cut&&id%2===0?cut:aisle*.5
  let useful=w-left-right-access
  rows.push({y:h0+rise*i,s,w,access,useful,left,right})
 }
 sectors.push({kind,id,a,b,rows,width,offset,h0,rise,position,length,aisle})
}
for(let s of [-1,1]){
 // The old first and second bends are not continuous. A service road
 // cuts across the southeast sector, between the two red banks.
 for(let k=0;k<17;k++){
  if(s>0&&k===13)continue
  let a=(k/17-.5)*Math.PI,b=((k+1)/17-.5)*Math.PI
  let loc=(t,r)=>{
   let q=lerp(a,b,t),u=Math.sin(q),v=s*Math.cos(q)
   return [-1.299+(58.297+r)*u,s*47.273+(56.893+r)*v,u,v]
  }
  segment(0,s*(k+1),a,b,14,.87,0,.616,.271,loc,r=>(57.91+r)*(b-a),.983)
 }
 let a=s===1?27.913:-47.273,b=s===1?47.273:-27.344
 segment(0,s*21,a,b,14,.87,0,.616,.271,(t,r)=>[-59.596-r,lerp(a,b,t),-1,0],()=>b-a,1.116)
}
for(let k=0;k<6;k++){
 let a=-52.249+17.411*k,b=a+17.411
 segment(1,k,a,b,17,.735,0,2.139,.387,(t,r)=>[56.893+r,lerp(a,b,t),1,0],()=>b-a,1.392)
}
for(let k=0;k<4;k++){
 let a=-27.173+13.776*k,b=a+13.776
 segment(2,k,a,b,13,.862,0,2.629,.419,(t,r)=>[-61.94-r,lerp(a,b,t),-1,0],()=>b-a,1.611)
}
// Published overall capacity with a separate allocation to stand B.
// Per-row placement and the repeating seat mosaic are reconstructed.
for(let kind of [0,1,2]){
 let rows=sectors.filter(q=>q.kind===kind).flatMap(q=>q.rows)
 let total=rows.reduce((s,r)=>s+r.useful,0),used=0,n=0
 for(let r of rows){
  used+=r.useful
  let end=Math.round(used/total*[9700,2500,1300][kind])
  r.count=end-n;n=end
 }
}
function seatColor(q,j,i,z){
 let hash=((i*637+j*311+q.id*47+2401)*(j*191+524))%113
 let red=hash%3,white=3+hash%3
 if(q.kind===1)return hash<Math.max(4,108-j*7.26)?red:white
 if(q.kind===2)return 6+hash%3
 let k=Math.abs(q.id)
 if(k===21&&q.id>0)return hash%3?white:red
 if(k===21)return j<3?10:6+hash%3
 if(q.id<0)return (k===5||k===16)&&j>9?9:hash%4?white:5
 return k===16?9:k%3===1&&j>5?10:j<4&&hash%7===1?red:white
}
function chairs(list,group){
 const geometry=new T.BufferGeometry(),pts=[]
 const profile=[[-.194,.338],[-.184,.395],[.132,.359],[.181,.461],[.208,.753],[.251,.777]]
 for(let j=1;j<profile.length;j++){
  let P=(k,x)=>[x,profile[k][1],profile[k][0]]
  let a=P(j-1,-.201),b=P(j-1,.201),c=P(j,.201),d=P(j,-.201)
  pts.push(...a,...b,...c,...a,...c,...d)
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geometry.computeVertexNormals()
 let count=0
 for(let q of list)for(let r of q.rows)count+=r.count
 let mat=new T.MeshLambertMaterial({side:T.DoubleSide}),mesh=new T.InstancedMesh(geometry,mat,count)
 let M=mesh.instanceMatrix.array,C=new Float32Array(count*3),u=Math.cos(angle),v=Math.sin(angle)
 let m=0
 for(let q of list)for(let [j,r] of q.rows.entries()){
  let spacing=r.useful/r.count
  for(let i=0;i<r.count;i++,m++){
   let t=(r.left+spacing*(i+.5)+(i>=r.count*.5?r.access:0))/r.w
   let [x,z,nx,nz]=q.position(t,r.s)
   let dx=nx*u-nz*v,dz=nx*v+nz*u,k=16*m
   M[k]=dz;M[k+2]=-dx;M[k+5]=1;M[k+8]=dx;M[k+10]=dz;M[k+15]=1
   M[k+12]=sx+x*u-z*v;M[k+13]=base+r.y;M[k+14]=sz+x*v+z*u
   colors[seatColor(q,j,i,z)].toArray(C,m*3)
  }
 }
 mesh.name='Krzesełka Polonii'
 mesh.instanceColor=new T.InstancedBufferAttribute(C,3)
 mesh.receiveShadow=true
 mesh.userData.cleanup=()=>{mesh.dispose();mat.dispose()}
 group.add(mesh)
}
export function stands(g,F,detail,kind,s=0){
 let deck=sectors.filter(q=>q.kind===kind&&(!s||Math.sign(q.id)===s))
 if(detail){
  if(!g.poloniaList){g.poloniaList=[];g.poloniaSeats=group=>chairs(g.poloniaList,group)}
  g.poloniaList.push(...deck)
 }
 for(let q of deck){
  let {rows,width,h0,rise,aisle,position,length}=q
  let n=rows.length,D=n*width,H=h0+(n-1)*rise,round=kind===0&&Math.abs(q.id)<21
  let access=kind===1&&(q.id<4)
  const p=(t,r,y)=>{let [x,z]=position(t,r);return F.P(x,y,z)}
  function band(a,b,r,R,y,Y,m,k=19){
   let A=p(a,r,y),B=p(a,R,Y),steps=round&&b-a>.48?2:1
   for(let j=1;j<=steps;j++){
    let t=lerp(a,b,j/steps),C=p(t,r,y),E=p(t,R,Y)
    g.quad(A,C,E,B,k,m,(b-a)*length(r)/steps/3.69,Math.hypot(y-Y,r-R)/3.62)
    A=C;B=E
   }
  }
  function section(a,b,r,R,y,Y,m,radius=.042){
   g.bar(p(a,r,y),p(b,R,Y),radius,m,4)
  }
  let front=kind===2&&q.id>=2?0xa63736:0xc2c5bd
  if(access){
   let a=q.id===1||q.id===3?.194:0,b=q.id===0||q.id===2?.806:1
   band(a,b,0,0,-.183,h0,front,53)
  }else band(0,1,0,0,-.309,h0,front,53)
  if(kind===0)band(0,1,D,D,-.262,H,0x9f9e99,53)
  if(!detail){
   band(0,1,0,D,h0+.066,H+.276,kind===1?0xc47776:kind===2?0x3d695b:0xbdb9b4)
   continue
  }
  for(let j=0;j<n;j++){
   let {w,y,access,left,right}=rows[j],r=j*width,R=r+width,e=left/w,E=right/w
   const tread=(a,b)=>{
    band(a,b,r,R,y,y,kind?0x999a98:0x88877e)
    band(a,b,r,r,y-rise,y,kind?0x9c9b96:0x85817d)
   }
   if(access){
    let h=access*.5/w
    tread(e,.5-h);tread(.5+h,1-E)
    for(let t of [.5-h,.5+h]){
     g.quad(p(t,r,4.804),p(t,R,4.804),p(t,R,y+.693),p(t,r,y+.311),53,cement)
     // Handrail brackets rise from the cheek wall. Turn the rail
     // back into the top landing, never up into the skyline.
     const finish=j===n-1?y+.91:y+rise+.91
     section(t,t,r,R,y+.91,finish,steel)
     if(j%2===0)section(t,t,r,r,y+.25,y+.91,steel,.037)
     if(j===n-1)section(t,t,R,R,y+.914,H,steel,.039)
    }
    band(.5-h,.5+h,r,R,4.778,4.778,0x3f454a)
   }else tread(e,1-E)
   for(let [a,b] of [[0,e],[1-E,1]]){
    if((b-a)*w>1.441)continue
    let d=(r+R)*.5
    band(a,b,r,d,y,y,step);band(a,b,d,R,y+.5*rise,y+.5*rise,step)
    band(a,b,r,r,y-rise*.5,y,cement);band(a,b,d,d,y,y+.5*rise,cement)
   }
  }
  let segments=Math.ceil(length(D)/2.221)
  for(let i=0;i<segments;i++){
   let a=i/segments,b=(i+1)/segments
   for(let [r,y] of [[0,h0],[D,H]]){
    if(r&&kind===1&&Math.min(Math.abs(a-.5),Math.abs(b-.5))<.021)continue
    if(!r&&kind===1&&q.id<4&&(q.id%2===0?b>.812:a<.188))continue
    section(a,a,r,r,y,y+.913,steel)
    for(let h of [.459,.912])section(a,b,r,r,y+h,y+h,kind?steel:iron,.033)
   }
  }
  if(kind===1||kind===2){
   for(let t of [0,1])if(!(kind===1&&q.id<4&&q.id%2!==t))g.quad(p(t,0,h0-.313),p(t,0,h0),p(t,D,H),p(t,D,H-.576),53,cement)
  }
 }
}
