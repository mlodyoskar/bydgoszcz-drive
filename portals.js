import {parking} from "./parking.js"
import apertures from './entries.json' with {type:'json'}
import {face} from './shell.js'
import {near,contains,clamp} from './util.js'
export function groundFloors(d){
  for(const [id,[cm,open,a,lights]] of Object.entries(apertures)){
   const b=d.buildings[+id]
   b.pass=+id===8957?4.28:cm*.01;b.garage=!!open;b.parking=open===2
   b.lights=lights.map(q=>q.map(v=>v*.1))
   b.supports=a.map(p=>p.map(r=>r.map(v=>v*.1)))
  }
}
function inRing(x,z,poly){
 if(!contains(x,z,poly[0]))return false
 for(let j=1;j<poly.length;j++)if(contains(x,z,poly[j]))return false
 return true
}
export function filled(b,x,z){
 if(b.pass>1.8)return b.supports?.some(r=>inRing(x,z,r))||false
 return contains(x,z,b[3])&&!b[4]?.some(v=>contains(x,z,v))
}
export function ceiling(d,x,z,y=d.ground(x,z),pad=0){
 let bore=d.bore?.(x,z)
 let h=bore&&d.ground(x,z)+bore.head>y+1.6?d.ground(x,z)+bore.head:Infinity
 for(let s of d.at(x,z).r){
  if(s.y==null||s.cl===9&&!s.tram)continue
  let dx=x-s.x,dz=z-s.z
  const forward=dx*s.ux+dz*s.uz,side=Math.abs(dz*s.ux-dx*s.uz)
  let over=Math.max(-forward,forward-s.len,0),outside=Math.max(0,side-s.radius)
  if(over+outside>pad+.283)continue
  const mid=d.deckY(s,x,z)
  if(mid<=y+2.42)continue
  // Leave room for the bottom of the structure. A parallel road above
  // the camera must not affect a camera already driving on its deck.
  const space=mid-(s.cl===9?.42:s.cl<5?1.2:.88)
  h=Math.min(h,space+Math.max(0,over+outside-.19)*.36)
 }
 for(let b of d.at(x,z).houses){
  if(!b.pass)continue
  let [l,t,r,q]=b.bounds
  if(x>=l&&x<=r&&z>=t&&z<=q&&contains(x,z,b[3])&&!b[4]?.some(v=>contains(x,z,v))){
   h=Math.min(h,(b.origin??(b.datum||d.ground(x,z)))+b.pass)
  }
 }
 return h
}
export function lobby(g,b,skin,d,detail){
 parking(g,d,b,detail)
 let h=b.pass, p=b[3],garage=b.garage
 const roof=[p,...(b[4]||[])].map(ring=>{
  let q=[]
  for(let i=0;i<ring.length;i+=2)q.push([ring[i],h,ring[i+1]])
  return q
 })
 face(g,roof,53,garage?0x878888:0xafa99a,4)
 for(let poly of b.supports||[])for(let ring of poly){
  let sum=0
  for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2)sum+=ring[j]*ring[i+1]-ring[i]*ring[j+1]
  let rev=ring===poly[0]?sum>0:sum<0
  for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
   let a=rev?i:j,c=rev?j:i,x=ring[a],z=ring[a+1],X=ring[c],Z=ring[c+1]
   let len=Math.hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len
   if(len<.02)continue
   let mid=(X+x)*.5,v=(Z+z)*.5,edge=false
   for(let ii=0,jj=p.length-2;ii<p.length;jj=ii,ii+=2){
    if(near(mid,v,p[jj],p[jj+1],p[ii],p[ii+1]).d<.024){edge=true;break}
   }
   const band=(l,u,k,m,o=0,n=1,mv=1)=>{
    g.quad([x-dz*o,l,z+dx*o],[X-dz*o,l,Z+dx*o],[X-dz*o,u,Z+dx*o],[x-dz*o,u,z+dx*o],k,m,n,mv)
   }
   let exterior=edge&&!garage
   let base=Math.min(-.46,Math.min(d.ground(x,z),d.ground(X,Z),d.ground(mid,v))-g.base-1.6)
   band(base,.05,53,0x92877a,0,len/3.2,1)
   let windows=exterior&&len>2.65
   band(.035,h,windows?skin.tile:exterior?skin.blank:53,exterior?skin.wall:garage?0xa9a8a2:0xbdb6a8,0,windows?Math.max(1,Math.round(len/3.77)):len/4.4)
   if(detail){
    band(-.13,.37,53,0x696768,.034,len/4,.34)
    if(!exterior&&garage){
     band(1.09,1.3,19,0xcc863c,.023)
     band(.37,1.1,19,0x888781,.01)
    }
    band(h-.15,h+.01,19,exterior?skin.sash:0x525152,.053)
   }
  }
 }
 if(!detail)return
 for(let point of b.lights||[]){
  let [x,z]=point
  g.block(x,h-.115,z,1.13,.126,.31,0x343432)
  g.block(x,h-.133,z,1.06,.023,.24,0xfff1b1,-20)
 }
}
