import {healthFrame} from './villaParcels.js'
import {along} from './masonry.js'
import {face} from './shell.js'
import {aperture,glass} from './villaWindows.js'
import {lettering} from './villaText.js'
import {pavers,parking,planter,iron,steel,white} from './villaShop.js'
import {bush} from './wood.js'

const brick=0xa35039,cap=0x87513d,blue=0x256178,paint=0xfffaf0

// The clinic sits on a nine-sided parcel. Its rounded corner is made
// of the five short surveyed walls, each retaining its own roof height.
function bay(g,rings,index,detail,all){
 let [loop]=rings,[x,,z]=loop[0],[X,,Z]=loop[1],width=Math.hypot(X-x,Z-z)
 let F=along(g,x,z,X,Z),{P,panel,box,tube}=F
 const halfSlope=j=>{
  let [a,b]=all[j][0]
  return Math.atan2(b[2]-a[2],b[0]-a[0])
 }
 const strip=(first,last,depth)=>{
  let A=index===first?0:Math.tan((F.a-halfSlope(index-1))*.5)
  let B=index===last?0:Math.tan((halfSlope(index+1)-F.a)*.5)
  return [-width*.5+A*depth,width*.5-B*depth]
 }
 let corner=index>=1&&index<=5,windows=[]
 let n=corner?1:Math.round(width/3.227),slot=width/n
 let sill=1.181,transom=2.819
 for(let level=0;level<3;level++)for(let i=0;i<n;i++){
  let door=level===0&&index===2
  let c=slot*(i-(n-1)*.5)
  let w=corner?width-.288:Math.min(slot-.698,1.729)
  let y=door?.217:sill+level*3.04,H=door?2.492:level===2?1.102:transom-sill
  if(index===7&&level===0&&i===0)continue
  if(detail){
   windows.push(aperture(g,F,c,y,w,H,.137,corner?blue:0xd9d8d1,.075,0xbfb5ac))
   glass(g,F,c,y+.069,-.164,w-.137,H-.134,corner?0x4e6574:0x5c6366,index*17+level*6+i,-21,door?3:1)
   box(c,y+.067,-.104,.068,H-.128,.058,corner?blue:0xe5e2dc)
   box(c,y+H-.427,-.096,w-.089,.068,.053,corner?blue:0xe5e2dc)
   box(c,y-.046,-.024,w+.075,.048,.253,blue)
   if(door){
    for(let s of [-1,1])box(s*.093,y+.771,-.031,.036,.558,.043,steel)
    box(0,y-.317,.615,width,.317,1.287,0xb0aaa2,53)
   }
  }else panel(c,y,.076,w,H,blue,-22)
 }
 face(g,[...rings,...windows],-37,paint,3.575)
 let w=width+.021
 if(index!==2)panel(0,-.988,.021,w,1.644,0xc0ad9b,-34,width/2.83,.64)
 if(corner){
  for(let y of [2.905,5.963])panel(0,y,.031,w,.997,0xdbe2de,-37)
  for(let j of [-1,1])box(j*(width*.5-.061),.647,.015,.129,7.798,.105,white)
 }else panel(0,5.958,.013,w,.893,0xf8ebd9,-37)
 if(index>0&&index<7){
  // The deep tile overhang follows the segmented southeast frontage.
  let capY=8.652
  let l=-width*.5,r=-l,[a,b]=strip(1,6,1.038)
  g.quad(P(l,capY,.03),P(r,capY,.03),P(b,capY-.594,1.038),P(a,capY-.594,1.038),54,0xffd9c9,w/3.85,.339)
  g.quad(P(l,capY-.668,.03),P(r,capY-.668,.03),P(b,capY-.668,1.038),P(a,capY-.668,1.038),19,white)
  box((a+b)*.5,capY-.709,1.038,b-a+.036,.128,.132,cap)
  if(index===1||index===6){
   let c=index===1?l:r
   g.tri(P(c,capY,.03),P(c,capY-.667,.03),P(c,capY-.667,1.038),19,white)
  }
 }
 for(let k=2;k<loop.length-1;k++)g.bar(loop[k],loop[k+1],.083,iron,4)
 if(!detail)return
 if(corner){
  let [a,b]=strip(1,5,1.421)
  g.quad(P(-w/2,3.303,.003),P(w/2,3.303,.003),P(b,3.29,1.421),P(a,3.29,1.421),19,white)
  g.quad(P(a,3.29,1.421),P(b,3.29,1.421),P(b,3.119,1.421),P(a,3.119,1.421),19,white)
  if(index!==2)tube([0,2.822,.122],[0,3.152,1.298],.038,steel,5)
  if(index===2)box(0,3.077,.793,1.117,.067,.141,0xffe6bb,-20)
 }
 if(index===0||index===6){
  lettering(g,F,'KLINIKA',-1.955,3.264,.063,.355,blue,.059,steel,19,1.879)
  lettering(g,F,'ZDRÓWKO',1.125,3.219,.071,.481,blue,.078,steel,19,3.516)
  let a=-w*.5+.17
  tube([a,-.096,.125],[a,8.823,.125],.056,cap,5)
 }
}
function panels(g,F){
 const P=(u,v,l)=>F.P(u,8.903+(u+6.473)*.096+l,v)
 for(let [z,n] of [[-8.151,6],[-3.977,5],[.393,5],[4.882,6],[8.741,2]]){
  for(let i=0;i<n;i++){
   let c=1.589-i*1.193
   const frame=(w,h,up,m,k=19)=>g.quad(P(c-w,z-h,up+.422),P(c+w,z-h,up+.422),P(c+w,z+h,up),P(c-w,z+h,up),k,m)
   frame(.578,1.038,.169,steel)
   frame(.553,1.016,.181,0x263344,-22)
   frame(.009,1.016,.19,0x5b6b78)
   F.box(c,8.92+(c+6.473)*.096,z-.831,.046,.541,.052,iron)
  }
 }
}
export function clinic(g,d,b,detail,f){
 let F=healthFrame(g),mesh=d.shape(b)
 for(let roof of mesh.roof)face(g,roof,53,0xa59f98,4.76)
 for(let [i,rings] of mesh.walls.entries())bay(g,rings,i,detail,mesh.walls)
 if(!detail)return
 panels(g,F)
 pavers(g,d,F,13.23,-21.03,13.23,13.18,13.89,.047)
 pavers(g,d,F,-7.03,15.711,11.38,15.711,7.936,.051)
 pavers(g,d,F,5.871,10.36,8.211,25.79,2.376,.093,50,0xe9b3a5)
 pavers(g,d,F,4.973,8.624,8.621,13.328,2.11,.075,50,0xe5b7a3)
 pavers(g,d,F,-6.997,-16.344,9.094,-16.344,8.964,.066)
 let east=F.compose(0,0,-Math.PI*.5)
 parking(g,d,east,-8.179,13.271,8,2.503,4.77)
 parking(g,d,F,-6.754,13.713,3,2.497,4.598)
 for(let [x,z] of [[2.088,12.784],[8.875,6.553]])planter(g,d,F,f,x,z,1.387,1.051)
 if(f)for(let i=0;i<9;i++){
  let [x,,z]=F.P(10.809+i*.91,0,14.168-i*.418)
  bush(f,x,d.drawY(x,z)-.103,z,1.28,.732,i%3===0?5:4)
 }
}
