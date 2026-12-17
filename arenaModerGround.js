import {bush} from './wood.js'

import {concrete,doors,pale,steel,metal,graphite} from './arenaParts.js'

const treeSites=[[84.4,29.3],[95,25.3],[115.1,18.6]]

function bed(g,F,d,f,x,z,w){
 const {P}=F
 const spot=(t,r,h)=>{
  let A=P(x+w*r*Math.cos(t),0,z+w*.841*r*Math.sin(t))
  A[1]=d.drawY(A[0],A[2])-g.base+h
  return A
 }
 const n=25,centre=spot(0,0,.109)
 for(let i=0;i<n;i++){
  const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n
  let p=spot(a,1,.144),q=spot(b,1,.144)
  g.quad(p,q,spot(b,1,.022),spot(a,1,.022),53,concrete)
  g.quad(p,q,spot(b,.932,.154),spot(a,.932,.154),53,pale)
  g.tri(spot(a,.936,.12),spot(b,.936,.12),centre,53,0x775746)
  if(i%2===0){
   const [u,y,v]=spot(a,.68,.069)
   bush(f,u,g.base+y,v,w*.61,.35+.132*Math.sin(i),5)
  }
 }
}
function seat(g,F,d,x,z){
 const {box}=F,[u,,v]=F.P(x,0,z)
 let y=d.drawY(u,v)-g.base
 for(let j of [-1,1]){
  const a=x+j*.76
  box(a,y-.122,z,.102,.573,.476,graphite)
  box(a,y+.401,z+.207,.081,.48,.082,graphite)
 }
 for(let i=-1;i<=1;i++)box(x,y+.448,z+i*.148,2.033,.056,.129,0x916046)
 for(let j=0;j<2;j++)box(x,y+.626+j*.158,z+.161,2.033,.137,.071,0xa47751)
}
function bank(g,F,d,f){
 // Long diagonal planting strip parallel to the path from the park.
 const A=F.compose(104.648,27.875,-.312)
 function pt(x,z,level){
  let p=A.P(x,0,z)
  p[1]=d.drawY(p[0],p[2])-g.base+level
  return p
 }
 for(let i=-10;i<10;i++){
  const a=i*1.91,b=a+1.91
  g.quad(pt(a,-.994,.119),pt(b,-.994,.119),pt(b,2.16,.116),pt(a,2.16,.116),15,i%4===0?0x9c6a5d:0x82934e)
  if(i%4!==0)continue
  for(let k=0;k<8;k++){
   let [u,y,v]=pt(a+.422+.951*(k%2),-.597+.784*Math.floor(k/2),.058)
   bush(f,u,y+g.base,v,1.123,.526,5)
  }
 }
 for(let x of [-14.951,-5.631,6.651,14.471])seat(g,A,d,x,-1.47)
}
export function moderateStops(stop){
 stop(78.94,15.463,125.325,15.463,1.415,'schody')
 stop(79.533,8.941,79.533,15.507,.761,'schody')
 stop(125.184,8.913,125.184,15.513,.719,'schody')
 stop(76.643,-51.424,76.643,1.39,1.637,'skarpa')
 stop(130.019,-51.393,130.019,1.37,1.782,'skarpa')
 for(let [x,z] of treeSites)stop(x,z,x,z,1.321,'kwietnik')
 stop(87.19,33.94,120.398,22.94,.229,'skarpa')
}
export function forecourt(g,F,d,f,detail){
 const {box,panel}=F
 // Five spreading flights descend towards the west. The terrace then
 // follows the surveyed fall along the garden, with paving draped on it.
 const z=12.542
 for(let i=0;i<8;i++){
  const y=4.019-i*.164,D=.341*i
  const l=81.176-D,r=125.677
  let X=Math.max(l+1.5,Math.min(r,111.347-i*3.745))
  if(i===0)X=r
  const w=X-l
  box((X+l)*.5,1.627,z+D-2.833,w,y-1.627,6.378,0xb7b9b6,53)
  if(detail)box((X+l)*.5,y-.046,z+D+.329,w+.004,.058,.081,pale)
 }
 if(!detail)return
 for(let [x,z] of treeSites)bed(g,F,d,f,x,z,1.867)
 bank(g,F,d,f)
}
