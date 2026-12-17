import {white,zinc,steel,metal,glass,pale,graphite} from './arenaParts.js'
// Centreline sections sampled from the metre DSM. The intersection of
// the two barrel vaults is a groin, rising into a cross at the crown.
const skin=0xe2e6e5,rim=0x67a59f,cap=0xafc5c6
const radius=30.058,edge=16.971
const height=x=>23.931-6.57*(x/radius)**2-.39*(x/radius)**4
export function vault(g,F,detail){
 const {P,poly,box,tube}=F
 const n=detail?36:14
 // Each of the four slopes ends exactly on the two diagonal creases.
 // The faceted arch is glazed above the four low outward-rising roofs.
 for(let j=0;j<n;j++){
  const u=radius*(2*j/n-1),v=radius*(2*(j+1)/n-1)
  const U=height(u),V=height(v)
  g.quad(P(u,U,Math.abs(u)),P(v,V,Math.abs(v)),P(v,V,radius),P(u,U,radius),19,skin)
  const top=(x,y,d)=>P(x,y,d)
  g.quad(top(u,edge-.09,radius-.259),top(v,edge-.09,radius-.259),top(v,V-.184,radius-.259),top(u,U-.184,radius-.259),-22,glass)
  const tone=detail?cap:rim
  g.quad(P(u,U-.254,radius+.157),P(v,V-.254,radius+.157),P(v,V,radius+.157),P(u,U,radius+.157),19,tone)
  g.quad(P(u,U-.254,radius+.157),P(v,V-.254,radius+.157),P(v,V-.254,radius-.319),P(u,U-.254,radius-.319),19,metal)
  if(detail){
   if(j&&U-edge>.039)box(u,edge-.115,radius-.202,.079,U-edge,.176,metal)
   for(let h of [18.348,20.889,22.58])if(h<Math.min(U,V)-.13)box((u+v)/2,h,radius-.151,v-u,.066,.168,metal)
   tube([u,U+.018,radius+.086],[v,V+.018,radius+.086],.082,white,5)
   tube([u,U-.288,radius+.087],[v,V-.288,radius+.087],.058,rim,5)
   if(j%2===0&&Math.abs(u)<radius-.66)tube([u,U+.014,Math.abs(u)],[u,U+.014,radius-.108],.026,0xd7dbdb,4)
  }
 }
 for(let s of [-1,1]){
  const n=detail?18:6
  for(let j=0;j<n;j++){
   const a=radius*j/n,b=radius*(j+1)/n
   tube([s*a,height(a)+.025,a],[s*b,height(b)+.025,b],.067,cap,4)
  }
 }
 // The outer four roof plates have real upturned eaves.
 const y=d=>edge+(d-radius)*.0984
 const outline=[[-31.812,29.872],[31.812,29.872],[31.812,37.147],[18.442,51.271],[-18.442,51.271],[-31.812,37.147]]
 const pts=outline.map(([x,z])=>[x,y(z),z])
 poly(pts,skin)
 poly(pts.map(([x,h,z])=>[x,h-.374,z]),zinc)
 for(let j=0;j<outline.length;j++){
  const [a,Y,z]=pts[j],[b,H,t]=pts[(j+1)%pts.length]
  g.quad(P(a,Y,z),P(b,H,t),P(b,H-.39,t),P(a,Y-.39,z),19,rim)
  if(detail)tube([a,Y+.032,z],[b,H+.032,t],.073,cap,4)
 }
 if(detail)for(let j=-9;j<=9;j++){
  const x=j*3.13,z=Math.min(51.219,70.718-1.056*Math.abs(x))
  tube([x,y(radius)+.019,radius],[x,y(z)+.019,z],.024,0xcbd1d3,4)
 }
}
