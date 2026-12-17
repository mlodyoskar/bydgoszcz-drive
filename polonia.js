import {sx,sz,angle,base} from './poloniaGrade.js'
import {frame} from './masonry.js'
import {trackStops,speedway} from './poloniaSpeedway.js'
import {stands} from './poloniaSeats.js'
import {mainStand} from './poloniaWest.js'
import {poles,lights,newStand,tunnel} from './poloniaEast.js'
import {tennis,tennisStops} from './poloniaTennis.js'
import {entry,gateStops} from './poloniaGate.js'
export const poloniaFrame=g=>frame(g,sx,sz,angle)
export function attachPolonia(d){
 let F=poloniaFrame(null)
 const pts=(x,z)=>{let [u,,v]=F.P(x,0,z);return [u,v]}
 const stop=(x,z,X,Z,r,kind)=>{
  let [u,v]=pts(x,z),[U,V]=pts(X,Z)
  if(x===X&&z===Z)d.obstacle({x:u,z:v,r,kind})
  else d.obstacle({x:u,z:v,X:U,Z:V,r,kind})
 }
 for(let [x,z] of poles)stop(x,z,x,z,.59,'maszt')
 trackStops(stop)
 gateStops(stop)
 tennisStops(stop)
 // The mapped raceway and pit road end a few metres short of one
 // another. Link the two genuine lane ends across the open gates for
 // route-finding. This is a technical access, excluded from city traffic.
 const lane=d.nearest(...pts(43.183,-35.692)).s
 const pit=d.nearest(...pts(60.02,-34.817)).s
 const apron=d.nearest(...pts(77.889,-35.59)).s
 if(lane.track&&pit.cl===5&&apron.cl===5&&apron.a.main){
  let join=(a,b)=>{
   let length=Math.hypot(a.x-b.x,a.z-b.z)
   if(length<.1||length>11)return
   a.e.push([b,length*2.7]);b.e.push([a,length*2.7])
  }
  join(lane.b,pit.a)
  join(pit.b,apron.a)
  let reached=[apron.a]
  for(let i=0;i<reached.length;i++)for(let [n] of reached[i].e)if(!n.main){n.main=true;reached.push(n)}
  d.cover(sx-90,sz-96,sx+90,sz+96,cell=>{
   for(let q of cell.r)if(q.r===lane.r){
    q.name='Tor żużlowy Polonii'
    const v=((q.x+q.X)*.5-sx)*-Math.sin(angle)+((q.z+q.Z)*.5-sz)*Math.cos(angle)
    q.w=12+2.7*Math.min(1,Math.max(0,(Math.abs(v+1.491)-32.652)/37.4))**2
   }
  })
 }
 // OSM joins both halves of the east structure by a 2.4 m wide
 // strip of roof above the access lane. Separate the actual supports
 // for the mapped pit tunnel. Keep the original overall footprint.
 let b=d.buildings[1298],P=b[3],list=[]
 let c=Math.cos(angle),s=Math.sin(angle)
 for(let i=0;i<P.length;i+=2){
  let x=P[i],z=P[i+1],u=c*(x-sx)+s*(z-sz),v=c*(z-sz)-s*(x-sx)
  list.push([u,v])
 }
 const a=list.findIndex(([u,v])=>u>65&&v>-39&&v< -37)
 const b0=list.findIndex(([u,v])=>u>65&&v>-33&&v< -31)
 const c0=list.findIndex(([u,v])=>u>68&&v< -48)
 if(a>=0&&b0>a&&c0>b0){
  let west=[...list.slice(0,a),[69.417,-38.101],...list.slice(c0)]
  let east=[[69.411,-31.574],...list.slice(b0+1,c0)]
  b.supports=[west,east].map(loop=>[loop.flatMap(q=>pts(...q))])
  b.pass=3.941
 }
}
export function polonia(g,shade,d,b,detail,f){
 const i=b.index
 if(i!==1298&&i!==1392&&i!==1393&&i!==1544&&i!==1507&&i!==1508)return false
 g.base=base;g.drape=null
 let F=poloniaFrame(g)
 if(i===1298){stands(g,F,detail,0,-1);stands(g,F,detail,1);newStand(g,F,detail);lights(g,F,detail,-1)}
 if(i===1392){stands(g,F,detail,0,1);tunnel(g,F,detail);lights(g,F,detail,1);speedway(g,F,detail)}
 if(i===1393){stands(g,F,detail,2);mainStand(g,F,detail)}
 if(i===1507||i===1508)tennis(g,d,F,detail,i)
 if(i===1544)entry(g,d,F,detail)
 return true
}
