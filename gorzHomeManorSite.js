import {bush,tuft} from './wood.js'
import {rng,TAU,lerp} from './util.js'

// A long bank below the street. The two desire lines bypass the lime
// tree. The gravel flares at the blocked entries, with patchy vegetation
// below the retaining masonry and taller reeds across the park path.
export function manorGround({g,d,f,F}){
 if(!f)return
 const {P,poly}=F,R=rng(7692)
 function h(x,z){
  const [u,,v]=P(x,0,z)
  return d.drawY(u,v)-g.base
 }
 function plant(x,z,w,H,k,c,off=-.061){
  const [u,,v]=P(x,0,z),y=d.drawY(u,v)+off
  bush(f,u,y,v,w,H,k,c,R()*813)
 }
 function gravel(points,width){
  let row
  for(let i=1;i<points.length;i++){
   let [x,z]=points[i-1],[u,v]=points[i]
   let l=Math.hypot(u-x,v-z),n=Math.ceil(l/.641)
   let dx=-(v-z)/l,dz=(u-x)/l
   for(let j=0;j<=n;j++){
    if(i>1&&!j)continue
    let a=lerp(x,u,j/n),b=lerp(z,v,j/n)
    let w=width*(.337+R()*.212)
    let line=[-w,0,w].map(t=>{
     let q=a+t*dx,r=b+t*dz
     return P(q,h(q,r)+(Math.abs(t)>.01?.019:.031),r)
    })
    if(row)for(let k=0;k<2;k++){
     g.floor(row[k],row[k+1],line[k+1],16,0xeae3d9,2.127)
     g.floor(row[k],line[k+1],line[k],16,0xece1d8,2.127)
    }
    if(R()>.327){
     let s=(R()<.41?-1:1)*w
     plant(a+s*dx,b+s*dz,.574+R()*.681,.081+R()*.16,4,0xa5ad78)
    }
    row=line
   }
  }
 }
 gravel([[-5.009,7.764],[-5.128,9.319],[-4.641,11.148],[-4.215,12.181]],1.712)
 gravel([[9.137,7.416],[9.226,9.125],[9.604,11.441],[9.162,13.841]],1.726)
 gravel([[18.034,.292],[19.17,.399],[20.273,2.104],[20.391,4.114],[21.32,6.016],[21.99,7.783]],1.204)
 for(let j=0;j<68;j++){
  const t=R(),a=R()*TAU
  let x=(R()-.5)*35.61,z=6.463+t*.797
  if(j<26){x=-17.527-R()*.412;z=(R()-.5)*11.334}
  if(Math.abs(x+5.057)<1.238||Math.abs(x-9.219)<1.213)continue
  let y=h(x,z),w=.062+R()*.176
  if(R()>.46)plant(x,z,.227+.521*R(),.219+.288*R(),j%11===0?5:7,j%3===0?0xcebc77:0x9ca965)
  if(R()>.56){
   let c=j%3===1?0x966347:j%3===2?0xa38f79:0xb0a38b
   F.box(x,y-.054,z,w,w*.583,w*.429,c,-37,a)
  }
 }
 for(let [x,z] of [[-6.443,6.784],[-4.019,6.76],[10.601,6.646],[18.069,4.313],[-17.77,-4.737]]){
  plant(x,z,.974,.653,4,0xb6b46e)
  plant(x+.146,z+.218,.481,.473,5,0xe5cf88)
 }
 for(let j=0;j<26;j++){
  const z=-10.743-1.621*Math.sin(j*.493)
  let x=4.781+.601*(j-13)
  plant(x,z,.862+R()*1.459,1.206+R()*1.261,j%3?4:7,j%2?0x997b56:0xb2a16f)
 }
 for(let k=0;k<10;k++){
  const x=-7.971-.452*k
  let z=-6.863-R()*.527
  plant(x,z,.953+R()*.993,1.637+R()*2.174,k%2?7:4,0x829e76)
 }
 // Saplings and a shorter layer under the sunlit edge of the canopy.
 for(let [x,z,w,H] of [[-15.91,18.113,3.8,2.671],[-5.78,21.918,3.17,1.249],[1.07,19.531,2.139,1.463],[12.511,8.916,2.111,2.324],[11.527,13.212,1.952,2.974],[21.794,20.28,3.53,1.851]]){
  for(let j=0;j<4;j++){
   let t=R()*TAU
   plant(x+w*.293*Math.cos(t),z+w*.211*Math.sin(t),w*(.57+.229*R()),H*(.711+.371*R()),j%2?4:7,j%2?0x94a274:0x829661)
  }
 }
 for(let i=0;i<85;i++){
  const x=-30.241+56.673*R(),z=38.905+.941*(x+30.241)/56.673
  plant(x,z-.279*R(),.597+R()*.991,.486+R()*.66,4,i%2?0x768c5d:0x81935d)
 }
 const shore=[[-43,-6.9],[-39.2,-6.9],[-35.5,-9],[-32.1,-12.2],[-26.9,-16.1],[-22.2,-19.4],[-16.9,-23.5],[-11.4,-28.4],[-6.2,-32.3]]
 for(let k=1;k<shore.length;k++){
  let [x,z]=shore[k-1],[u,v]=shore[k]
  const n=Math.ceil(Math.hypot(u-x,v-z)*1.57)
  for(let j=0;j<n;j++){
   let t=(j+R())/n-.029
   let a=lerp(x,u,t)+(R()-.51)*1.334,b=lerp(z,v,t)+(R()-.574)*1.211
   let y=h(a,b),H=1.162+R()*.911
   let [X,,Z]=P(a,0,b)
   tuft(f,X,g.base+y-.181,Z,1.693,H,7,R()*TAU,0xa7a55c,.209,.179)
   tuft(f,X,g.base+y-.144,Z,1.264,H*.95,7,R()*TAU,0x98a163,-.154,.077)
   for(let q=0;q<7;q++){
    let u=a+(R()-.461)*.607,v=b+(R()-.469)*.637,w=.021+R()*.032
    let X=u+(R()-.5)*.473,Z=v+(R()-.5)*.659,Y=y+H*(.648+R()*.403)
    poly([[u-w,y-.21,v],[u+w,y-.211,v],[X+w*.379,Y-.2,Z],[X,Y,Z]],q%2?0x869248:0x6e7d3b)
    if(q===0){
     F.tube([u,y-.169,v],[X,Y+.182,Z],.015,0x9f984e,4)
     F.tube([X,Y-.069,Z],[X,Y+.201,Z],.039,0x624125,5)
    }
   }
  }
 }
}
