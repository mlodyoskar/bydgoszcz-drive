import {clamp,lerp} from './util.js'

// Measured in the axis of the historical bridge, from its southern expansion
// joint towards Grodzka. Crossfall, kerbs, stairs and the playable floor use
// this same frame. The raw elevation grid has samples only every two metres.
const L=Math.hypot(12.3,43),sx=-12.3/L,sz=43/L
const along=(x,z)=>(x-84.7)*sx+(z-197.8)*sz
const right=(x,z)=>(x-84.7)*sz-(z-197.8)*sx
const end=38
const y=t=>39.294-t*.0435
const rise=t=>.105*clamp((37.96-t)/2.52,0,1)
const curb=(t,j)=>j*(2.9+t*.0035)-t*.016
const edge=t=>-8.05-t*.016
function point(t,w,h=0){return [84.7+sx*t+sz*w,y(t)+h,197.8+sz*t-sx*w]}

// The staircase is skewed relative to the deck. Work out its exact landing
// line once and join both sides along those vertices, including the flared end.
const X=92.4,Z=200.29,tx=.927771,tz=.37315
const norm=tx*tx+tz*tz
export function quay(u,y,v){return [X+u*tx-v*tz,y,Z+u*tz+v*tx]}
export const toQuay=(x,z)=>[((x-X)*tx+(z-Z)*tz)/norm,((z-Z)*tx-(x-X)*tz)/norm]
export const first=v=>2.13+v*.104+Math.pow(Math.max(0,v-23)*.17,2)*.84
export const lip=v=>16.18+v*.032
const station=(u,v)=>along(X+u*tx-v*tz,Z+u*tz+v*tx)
export const upper=v=>y(station(first(v),v))+.105
const bank=[[0,8.05]]
for(let v=0;v<=32;v++){
 const [x,,z]=quay(first(v),0,v)
 bank.push([along(x,z),right(x,z)])
}
bank.push([end,9.43])
function east(t){
 let i=Math.min(32,Math.max(0,t|0))
 while(bank[i][0]>t&&i>0)i--
 while(bank[i+1][0]<t&&i<bank.length-2)i++
 const a=bank[i],b=bank[i+1]
 return lerp(a[1],b[1],(t-a[0])/(b[0]-a[0]))
}

// The mapped path to the park falls by almost three metres in ten.
// Two runs of granite treads join the upper pavement to the lower path.
const parkEdges=[0,.51]
for(let i=1;i<=9;i++)parkEdges.push(.51+.447*i)
parkEdges.push(5.912)
for(let i=1;i<=8;i++)parkEdges.push(5.912+.447*i)
parkEdges.push(10.03)
const parkL=5.91,parkR=9.14
const parkDrop=i=>.158*(i<=9?i:i-1)
function parkHeight(t,u,stepped){
 const limit=parkEdges.length-2
 let i=0
 while(i<limit&&u>=parkEdges[i+1])i++
 const a=parkEdges[i],b=parkEdges[i+1]
 const drop=stepped||i===limit?parkDrop(i):lerp(parkDrop(i),parkDrop(i+1),clamp((u-a)/(b-a),0,1))
 return y(t)+rise(t)-drop
}
function parkStairs(g,d,face){
 const P=(u,t,h=0)=>point(t,edge(t)-u,rise(t)+h)
 const trim=0xbcb2a5,iron=0x323837
 for(let i=0;i<parkEdges.length-1;i++){
  const a=parkEdges[i],b=parkEdges[i+1],h=-parkDrop(i)
  const A=P(a,parkL,h),B=P(a,parkR,h),C=P(b,parkR,h),D=P(b,parkL,h)
  g.quad(A,B,C,D,53,i===10?0xd4cabe:0xeee7db,1.116,(b-a)*.36,a*.36)
  face(D,C,i===parkEdges.length-2?.85:.22)
  g.quad(P(b-.054,parkL,h+.006),P(b-.054,parkR,h+.006),P(b,parkR,h+.006),P(b,parkL,h+.006),53,0xfff7e9,1.116,.019,a*.36)
  for(const s of [-1,1]){
    const t=s<0?parkL:parkR,T=t+s*.206
    const cap=(u,v)=>P(u,v,.113-parkDrop(i))
    g.quad(cap(a,t),cap(b,t),cap(b,T),cap(a,T),53,trim,(b-a)*.37,.09)
    face(cap(a,t),cap(b,t),.27)
    face(cap(a,T),cap(b,T),1.63)
    face(cap(b,t),cap(b,T),.24)
    const post=(u,index,extra)=>P(u,t+s*.105,extra-parkDrop(index))
    const next=Math.min(parkEdges.length-2,i+1)
    if(i%2===0||i===9||i===19)g.bar(post(a,i,.09),post(a,i,.994),.029,iron,6)
    for(const high of [.579,.997])g.bar(post(a,i,high),post(b,next,high),high<.9?.016:.044,iron,6)
    if(i===0){
     const [x,,z]=cap(a,t+s*.101),[X,,Z]=P(parkEdges.at(-1),t+s*.101)
     d.obstacle({x,z,X,Z,r:.1,kind:"mur"})
    }
  }
 }
}
// A narrow stone sill can meet a two-metre terrain triangle at an arbitrary
// angle. Recess just the substrate, never the positions of shoes or tyres.
export function underMostowa(x,z,base){
 const t=along(x,z),w=right(x,z)
 if(t>parkL-1.6&&t<parkR+1.81&&w<edge(t)+.36&&w>edge(t)-11.42)
  return Math.min(base,parkHeight(t,edge(t)-w,false)-.186)
 if(t< -1.35||t>end-.14||w<edge(t)-(t<7?.77:-.15)||w>east(Math.max(t,0))-.12)return base
 return Math.min(base,y(t)-.114)
}
export function approachHeight(x,z,stepped=true){
 const t=along(x,z)
 if(t<0||t>end)return
 const w=right(x,z)
 if(t>=parkL-.21&&t<=parkR+.21&&w<edge(t)&&w>=edge(t)-parkEdges.at(-1))
  return parkHeight(t,edge(t)-w,stepped)
 if(w<edge(t)||w>east(t))return
 return y(t)+(w<curb(t,-1)||w>curb(t,1)?rise(t):0)
}
export const replacesKerb=(x,z)=>Math.abs(x-77.2)<.01&&Math.abs(z-234.25)<.01||
 Math.abs(x-82.15)<.01&&Math.abs(z-196.1)<.01

// Cut stone courses. The paving is in world metres even when the path
// widens, so the individual slabs stay rectangular along the full walk.
export function mostowa(g,d){
 const cuts=[...bank.map(r=>r[0]),35.44,36.7].sort((a,b)=>a-b)
 const face=(A,B,h=1.1)=>{
  const [x,a,z]=A,[X,b,Z]=B,l=Math.hypot(x-X,z-Z)
  g.quad(A,B,[X,b-h,Z],[x,a-h,z],53,0xbfb8ab,l/2,h/2)
 }
 const pave=(a,b,u,v,U,V,h,H,k,m,size)=>{
  const A=point(a,u,h),B=point(b,U,H),C=point(b,V,H),D=point(a,v,h)
  for(const p of [A,B,C,A,C,D])
   g.v(p,-along(p[0],p[2])/size,(right(p[0],p[2])+8.05)/size,m,k)
 }
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i],h=rise(a),H=rise(b)
  pave(a,b,curb(a,-1),curb(a,1),curb(b,-1),curb(b,1),0,0,-64,0xfffaf3,2.54)
  for(let j of [-1,1]){
   const u=curb(a,j),U=curb(b,j)
   const f=j<0?edge(a):east(a),F=j<0?edge(b):east(b)
   const band=(l,r,dh,k,m,size=2)=>pave(a,b,u+j*l,u+j*r,U+j*l,U+j*r,h+dh,H+dh,k,m,size)
   // Setts in the shallow gutter, a chamfered granite kerb and a narrow
   // bedding course either side of the uninterrupted flagstone pavement.
   pave(a,b,u-.242*j,u,U-.242*j,U,.003,.003,49,0xb8b3ab,2.52)
   pave(a,b,u-.047*j,u,U-.047*j,U,.006,.006,19,0x514b45,2)
   face(point(a,u,h-.011),point(b,U,H-.011),.181)
   g.quad(point(a,u,h-.011),point(b,U,H-.011),point(b,U+j*.023,H+.003),point(a,u+j*.023,h+.003),53,0xfff3dd,(b-a)*.64,.016)
   band(.023,.247,.003,53,i%4?0xf9eee1:0xeee3d7,1.58)
   band(.247,.527,0,49,0xccc6bc,2.34)
   pave(a,b,u+.527*j,f,U+.527*j,F,h,H,-63,0xfefdfa,2.796)
   if(i>1&&i%3===0){
    const t=a+.015,R=j<0?edge(t):east(t),q=curb(t,j)
    pave(a,t,u,f,q,R,h+.005,rise(t)+.005,19,0x78736d,1)
   }
   if(j<0||i===1||i===cuts.length-1||a>=bank[33][0])face(point(a,f,h),point(b,F,H))
   if(i%11===7&&b-a>.68){
    const t=(a+b)*.5
    function grate(l,r,dh,m){
      const x=curb(l,j),X=curb(r,j)
      pave(l,r,x-.233*j,x-.018*j,X-.233*j,X-.018*j,dh,dh,19,m,1)
    }
    grate(t-.253,t+.253,.008,0x3f3c38)
    for(let o=-5;o<=5;o++)grate(t+o*.045-.01,t+o*.045+.01,.011,0x79746e)
   }
  }
 }
 face(point(end,edge(end)),point(end,east(end)))
 parkStairs(g,d,face)
}

