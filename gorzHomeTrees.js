import {rng,lerp,TAU} from './util.js'
import {tuft} from './wood.js'

// The two solitary trees are also part of the ordinary grove. The measured
// stem is the origin for the trunk, roots, branch surfaces and leaf sprays.
// This keeps all four draw ranges in sync with the vehicle contact index.
const bark=[0xbfb5ac,0xccc1b3,0xabbaad,0xd3c2ac,0xa9a39d,0xc0ad9d,0x9d958e]
const foliage=[
 [0xdeecae,0xf6f0c2,0xd0e7b6,0xcbd8a2,0xe3e9ba,0xdae2a2],
 [0xcad4b2,0xf1edc6,0xdbe0cb,0xc4dec5,0xe1e7c2,0xcbd2af]
]
const mix=(a,b,t)=>a.slice(0,3).map((v,i)=>lerp(v,b[i],t))
const unit=p=>{let h=Math.hypot(...p)||1;return p.map(v=>v/h)}
function axis(p,v){
 return [p[1]*v[2]-p[2]*v[1],p[2]*v[0]-p[0]*v[2],p[0]*v[1]-p[1]*v[0]]
}
function botanical(oak,g,leaf,f,shade,d,x,z,height){
 const y0=d.ground(x,z),phi=oak?0:-.47138,s=Math.sin(phi),c=Math.cos(phi)
 const P=([u,h,v])=>[x+u*c-v*s,h,z+u*s+v*c]
 const R=rng(oak?2785:1155),spray=foliage[+oak]
 g.base=y0;g.drape=null
 function barkStrip(points,sides,main=false){
  let last=null,v=0
  let phase=R()*TAU
  let reference=Math.abs(points[1][1]-points[0][1])>.13?[1,0,0]:[0,1,0]
  let shade=Array.from({length:sides},()=>bark[Math.floor(R()*bark.length)])
  for(let i=0;i<points.length;i++){
   let [u,h,w,r]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)]
   let dir=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]])
   let tangent=unit(axis(dir,reference)),right=unit(axis(tangent,dir))
   reference=right
   let ring=[]
   for(let j=0;j<sides;j++){
    const t=j*TAU/sides+phase
    let un=main?1+.047*Math.sin(5*t+i*.29)+.046*Math.sin(8*t+i*.391):1+.058*(R()-.5)
    let l=Math.cos(t)*r*un,k=Math.sin(t)*r*un
    ring.push(P([u+l*right[0]+k*tangent[0],h+l*right[1]+k*tangent[1],w+l*right[2]+k*tangent[2]]))
   }
   if(last){
    let delta=Math.hypot(a[0]-u,a[1]-h,a[2]-w)
    for(let j=0,k=sides-1;j<sides;k=j++){
     let du=(r+a[3])*3.142/(sides*1.18)
     g.quad(last[k],last[j],ring[j],ring[k],30,shade[k],du,delta/1.36,v/1.36,k*du)
    }
    v+=delta
   }
   last=ring
  }
 }
 const radius=(oak?3.66:4.30)/TAU,root=(oak?4.30:4.75)/TAU
 const arch=oak?[
  [0,-.193,0,root*1.33],[0,.05,0,root],[-.053,.613,-.092,radius*1.048],
  [-.077,1.3,-.127,radius],[-.105,2.218,-.131,radius*1.017],[-.361,3.911,-.146,.453],
  [-.418,6.828,-.175,.339],[-.305,10.155,-.028,.187],[.526,13.687,-.415,.102],[.97,16.524,-.32,.047]
 ]:[
  [0,-.271,0,root*1.418],[0,.05,0,root],[.04,.706,-.076,radius*.987],
  [.018,1.3,-.142,radius],[.061,2.087,-.416,radius*.896],[.111,3.533,-.618,.478],
  [.09,6.167,-.807,.371],[.289,9.951,-1.543,.302],[.231,13.278,-2.208,.187],[.534,16.98,-2.04,.055]
 ]
 barkStrip(arch,16,true)
 for(let j=0;j<11;j++){
  const t=(j+R()*.513)*TAU/11,l=Math.cos(t),v=Math.sin(t),n=1.171+.643*R()
  barkStrip([[l*radius*.39,.726+R()*.347,v*radius*.39,.346],[l*root,.196,v*root,.219],[l*n*.829,.015,v*n*.829,.13],[l*n,-.113,v*n,.052]],6)
 }
 // Endpoints follow local maxima and the actual asymmetry of the crown.
 const limbs=oak?[
  [4,-9.6,9.6,1.5],[5,-7.2,12.9,-4.7],[5,-5.8,11.7,6.1],[4,-1.1,9.8,8.4],
  [5,4.2,12.2,5.9],[4,7.4,8.4,3.3],[6,7.3,12.4,-3.3],[7,4.5,15.2,-4.8],
  [6,-.3,15.2,-6.8],[5,-5.5,13.6,-7.6],[6,-4.9,14.4,2.9],[7,2.9,14.8,1.7],
  [7,-.9,15.8,1.9],[6,-1.8,12.6,6.1],[5,4.81,10.63,-.69],[6,1.97,11.18,-5.31]
 ]:[
  [4,-5.27,8.9,.8],[5,-4.76,10.7,-3.48],[6,-2.83,12.7,-5.7],[6,1.43,14.4,-8.51],
  [7,3.7,13.85,-9.11],[6,5.67,11.84,-5.67],[5,6.42,10.62,-2.52],[5,4.74,9.9,.978],
  [4,2.63,9.37,3.35],[4,-1.29,9.17,4.05],[5,-4.37,11.51,2.41],[6,-2.42,13.1,.61],
  [6,1.13,13.81,.36],[7,2.41,15.6,-3.226],[7,-.74,15.6,-2.474],[6,1.35,12.89,2.37]
 ]
 function cover(p,w,h,top=false){
  const [u,k,v]=P(p)
  for(let i=0;i<3;i++){
   const j=i*1.051+R()*.62
   let H=h*(.913+.154*R())
   let color=spray[Math.floor(R()*spray.length)]
   if(!top&&k<8.5)color=oak?0x9caf94:0xa1ad82
   tuft(f,u,y0+k-H*.281,v,w*(.871+.246*R()),H,i===1?(oak?2:1):0,j,color,.21*(R()-.5),(i-1)*.52)
  }
  tuft(f,u,y0+k-h*.129,v,w*.912,h*.574,4,R()*TAU,spray[Math.floor(R()*4)],-.12,1.52)
 }
 limbs.forEach(([j,x,h,z],i)=>{
  let A=arch[j],B=[x,h,z]
  const J=mix(A,B,.313),K=mix(A,B,.743)
  J[1]+=(i%2?.867:-.412);J[0]+=.241-.513*R();J[2]+=.35-.7*R()
  K[1]+=.642-R()*1.34;K[0]+=.58-1.11*R();K[2]+=.73-1.44*R()
  let r=(j<6?.231:.181)*(.832+.238*R())
  const elbow=mix(A,J,.497),bend=mix(J,K,.542)
  elbow[0]+=(R()-.573)*.522;elbow[1]-=.242;elbow[2]-=.365*R()
  bend[0]+=(R()-.513)*.694;bend[1]+=.303; bend[2]+=.468*R()
  barkStrip([[A[0],A[1]-.298,A[2],r*1.176],[...elbow,r*1.063],[...J,r],[...bend,r*.797],[...K,r*.614],[...B,.038]],6)
  for(let a of [-1,1]){
   const t=Math.atan2(z,x)+a*(.566+R()*.731)
   let reach=1.02+R()*1.61
   let Q=[K[0]+Math.cos(t)*reach,K[1]+.681+R()*2.13,K[2]+Math.sin(t)*reach]
   let M=mix(K,Q,.486)
   M[0]+=.28*(a+R()-.3);M[1]+=.213;M[2]+=.26*(R()-.337)
   barkStrip([[...K.slice(0,3),r*.474],[...M,.071],[...Q,.026]],4)
   cover(Q,3.414+R()*1.14,3.982+R()*1.484)
   let e=Q[1]-.743
   cover([Q[0]*1.106,e,Q[2]*1.136],3.748,3.339)
  }
  cover(B,4.132+R()*1.88,4.29+R()*1.36)
  cover(K,4.128+R()*1.171,4.684)
  if(i<11||i===14){
   let t=Math.atan2(z,x)+(i%2?.62:-.783)
   let v=[J[0]+Math.cos(t)*3.156,J[1]+1.573+1.316*R(),J[2]+Math.sin(t)*3.342]
   if(oak||v[2]>-4.61||v[1]>10){
    barkStrip([[...J,r*.51],[...mix(J,v,.473),r*.384],[...v,.028]],5)
    cover(v,3.142+R()*1.147,3.469+R()*.715)
   }
  }
  if(i<11)cover([x*.79,h*.76,z*.819],4.761,5.373)
 })
 for(let t=0;t<4;t++)cover([arch[9][0]+Math.sin(t*1.582)*1.28,height-3.343,arch[9][2]+Math.cos(t*1.582)*1.252],4.372,4.211,true)
 const w=oak?9.731:7.232
 shade.quad([x-w,.033,z-w],[x+w,.033,z-w],[x+w,.033,z+w],[x-w,.033,z+w])
 shade.quad([x-2.243,.046,z-2.362],[x+2.243,.046,z-2.362],[x+2.243,.046,z+2.362],[x-2.243,.046,z+2.362])
 g.base=0
}
export function attachNotableTrees(d){
 for(let [x,z,r,oak] of [[-1041.5625,978.75,7.619,false],[-1012.8125,1947.96875,10.149,true]]){
  const c=d.at(x,z),t=c.trees
  for(let j=0;j<t.length;j+=3)if(Math.hypot(t[j]-x,t[j+1]-z)<.21){
   ;(c.botanical??=new Map()).set(j,botanical.bind(null,oak))
   ;(c.radii??=new Float32Array(t.length/3))[j/3]=r
   if(c.kinds)c.kinds[j/3]=oak?2:0
   break
  }
 }
 // The second return beside the lime is part of the same leaning crown.
 // Anchor the younger central stem on the group to its south instead.
 const x=-1046.5625,z=978.75,X=-1036.941,Z=981.437
 const c=d.at(x,z),t=c.trees
 if(c===d.at(X,Z))for(let j=0;j<t.length;j+=3)if(Math.hypot(x-t[j],z-t[j+1])<.09){
  t[j]=X;t[j+1]=Z;t[j+2]=4.9
  break
 }
}
