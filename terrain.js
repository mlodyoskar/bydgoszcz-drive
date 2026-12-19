import {districtBays} from "./districtBays.js"
import {readGroundCover} from "./districtGarden.js"
import {arenaGrade} from "./arenaGrade.js"
import {districtParking} from "./districtCars.js"
import {attachKossaka} from "./kossakaStreet.js"
import {portStreet,lowerBay} from "./regrade.js"
import {ride,gradeSkate} from "./gorzSlope.js"
import {onTaxiway,stripHeight} from "./taxiways.js"
import {poloniaGrade} from "./poloniaGrade.js"
import {zawiszaGrade} from "./zawiszaGrade.js"
import {attachParking} from "./parking.js"
import {attachRails} from "./railway.js"
import {foundations} from "./viaduct.js"
import {attachUniversity} from "./university.js"
import {marinaGrade} from "./marina.js"
import {passages} from "./underpasses.js"
import {stopSpeed} from "./signs.js"
import {operaGround} from "./opera.js"
import {landing,oldTownFloor} from "./embankment.js"
import {near,clamp,lerp,contains} from "./util.js"
import decks from "./decks.json" with {type:"json"}

const N=5881,H=4801,total=N*H
export function decodeRelief(bytes){
 const h=new Int16Array(total),encoded=new Int8Array(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const pairs=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 let extra=total
 for(let k=0;k<total;k++){
  let diff=encoded[k]
  if(diff===-128){diff=pairs.getInt16(extra,true);extra+=2}
  const up=k>=N?h[k-N]:0
  h[k]=k%N===0?diff+up:diff+h[k-1]+up-(k>N?h[k-N-1]:0)
 }
 if(extra!==bytes.length)throw Error('Niekompletna siatka terenu')
 return h
}
function spline(a,b,c,d,x){
 return b+.5*x*(c-a+x*(2*a-5*b+4*c-d+x*(3*(b-c)+d-a)))
}
export function terrain(d,tiles){
 const field=decodeRelief(tiles.relief),cover=tiles.cover
 d.districtField=tiles.district
 d.airCodes=tiles.panorama
 d.groundCodes=cover
 d.airStride=tiles.panorama?.length===3675*3000?2:1
 d.districtStride=tiles.district?.length===1200*1085*2?2:1
 zawiszaGrade(field,N)
 poloniaGrade(field,N)
 arenaGrade(field,N)
 portStreet(field,N)
 d.gradeFordon?.(field,N)
 function row(k,t){return spline(field[k-1],field[k],field[k+1],field[k+2],t)}
 function sample(x,z){
  const u=clamp((x+9120)*.25,1,N-2.001),v=clamp((z+10080)*.25,1,H-2.001)
  const i=u|0,j=v|0,t=u-i,k=i+j*N
  if(v===j&&t===0)return field[k]*.04
  return .04*spline(row(k-N,t),row(k,t),row(k+N,t),row(k+2*N,t),v-j)
 }
 function ground(x,z){
  let h=gradeSkate(x,z,marinaGrade(x,z,sample(x,z)))
  if(x<-15&&x>-173&&z>32&&z<129)h=operaGround(x,z,h)
  if(x>-38&&x<6&&z>54&&z<129)return lowerBay(x,z,h)
  return x>64&&x<115&&z>193&&z<244?landing(x,z,h):h
 }
 function terrainY(x,z){if(x< -1639&&x> -1687&&z>1591&&z<1655)return gradeSkate(x,z,sample(x,z));let h=x<-15&&x>-173&&z>32&&z<129?operaGround(x,z,sample(x,z),true):landing(x,z,marinaGrade(x,z,sample(x,z)),true);return x>-38&&x<6&&z>54&&z<129?lowerBay(x,z,h):h}
 // Heights at the 2 m grid nodes are static. Facades and parked cars
 // sample the same triangle repeatedly when draped onto this surface.
 // This 64 KiB direct-mapped cache stores exact doubles. Check BOTH
 // coordinates, including when returning from a teleport or a flight.
 const gridX=new Int32Array(4096).fill(1),gridZ=new Int32Array(4096),gridY=new Float64Array(4096)
 function corner(x,z){
   const slot=((z>>1)&63)*64+((x>>1)&63)
   if(gridX[slot]===x&&gridZ[slot]===z)return gridY[slot]
   gridX[slot]=x;gridZ[slot]=z
   return gridY[slot]=terrainY(x,z)
 }
 function drawY(x,z){
   if(x>64&&x<115&&z>193&&z<244){
    const floor=oldTownFloor(x,z)
    if(floor!=null)return floor
   }
   const u=Math.floor(x/2)*2,v=Math.floor(z/2)*2,a=(x-u)*.5,b=(z-v)*.5
   let h00=corner(u,v),h11=corner(u+2,v+2)
   return a>b?h00*(1-a)+h11*b+corner(u+2,v)*(a-b):h00*(1-b)+h11*a+corner(u,v+2)*(b-a)
 }
 function biome(x,z){
   const i=clamp(Math.round((x+9120)*.25),0,N-1),j=clamp(Math.round((z+10080)*.25),0,H-1)
   if(d.districtField&&x>=-2730&&x< -330&&z>=470&&z<2640){
    const k=d.districtStride
    const confidence=d.districtField[(Math.floor((x+2730)/k)+Math.floor((z-470)/k)*(2400/k))*2]
    if(confidence<60)return 2
    if(confidence>174)return 7
   }
   return cover[i+j*N]
 }
 for(let [i,r] of d.roads.entries()){
  const profile=decks[i]
  if(profile)r.deck=profile
  // The footway along Wiadukt Niepodległości shares its carriageway
  // deck. The raw sidewalk heights picked up the street below.
  if(i===7001)r.deck=[4511,4557,4586,4588,4589,4595,4589,4584,4571,4565,4532,4516,4499]
  if(i===35333)r.deck=[5699,5747,5777,5792,5798,5793,5779,5761,5741,5712,5685,5643]
 }
 for(let a of d.areas)if(a[0]===1)a.y=a[4]*.01
 d.pool=(a,i)=>{
   let x=a[1][i*2],z=a[1][i*2+1]
   if(a[5]===1)return lerp(36.06,33.05,clamp(((x+364.7)*.4+(z-160.8))*.0284,0,1))
   if(a[5]===2)return lerp(33.05,35.48,clamp((z-177)/101,0,1))
   return a[6]?.[i]!=null?a[6][i]*.01:a.y
 }
 const roofed=s=>s.name==="Tamka"||s.name==="Młyńska"||s.name==="Ku Młynom"||s.name==="Toruńska"||s.x>12450&&s.x<12700&&s.z<-5700&&s.z>-5900||s.x>11196&&s.x<11675&&s.z<-2130&&s.z>-2480||s.x>10559&&s.x<10587&&s.z>6784&&s.z<6816||s.x>8824&&s.x<8851&&s.z< -123&&s.z> -149
 for(let s of d.segments)if(s.cl<6&&!(s.flags&2)&&roofed(s))s.culvert=true
 for(let s of d.segments){
  if(!(s.flags&2)||!s.r.deck)continue
  let k=s.index
  s.y=s.r.deck[k]*.01;s.Y=s.r.deck[k+1]*.01
  s.radius=s.w/2+(s.cl>=8?.12:s.name==='Most Staromiejski'?5.15:s.cl===6?.47:1.55)
  s.crown=s.name==="Most Staromiejski"?.43:0
  if(s.fordonSpan&&s.cl===1)s.crown=.174
  // The arched pedestrian crossing beside the rail bridge over
  // Grunwaldzka keeps the surveyed end elevations.
  if(s.r===d.roads[17582])s.crown=3.73
  if(s.cl===8&&s.x===-120.8&&s.z===156.1){s.crown=.78;s.radius=1.7;s.opera=true}
 }
 // The old-town bridge is rendered as one arched slab with raised
 // pavements. Its separate mapped footpaths have no independent mesh.
 for(const s of d.at(91,176).r)if(s.y!=null&&s.name==="Most Staromiejski"&&s.cl<8){
  for(const foot of d.at(91,176).r){
   if(foot.cl!==8||foot.y==null||Math.abs(foot.ux*s.ux+foot.uz*s.uz)<.95)continue
   const middle=near((foot.x+foot.X)*.5,(foot.z+foot.Z)*.5,s.x,s.z,s.X,s.Z)
   if(middle.d<s.radius**2&&middle.t>0&&middle.t<1)foot.sharedDeck=s
  }
 }
 function deckY(s,x,z){
  if(s.y==null)return ground(x,z)
  if(s.sharedDeck)return deckY(s.sharedDeck,x,z)+.109
  let t=clamp(((x-s.x)*s.ux+(z-s.z)*s.uz)/s.len,0,1)
  return lerp(s.y,s.Y,t)+4*t*(1-t)*s.crown
 }
 const raisedWays=new WeakMap()
 function surface(x,z,y=Infinity,heightOnly=false){
  const local=ride(d,x,z)
  if(local)return local
  const strip=stripHeight(d,x,z)
  if(strip!==undefined)return {y:strip,bridge:null,approach:false,kind:0,s:null,runway:true}
  let c=d.at(x,z),score=Infinity,kind=3,bridge=null,approach=false,seg=null,roadY=ground(x,z),costDeck=Infinity
  let below=Infinity,ways=c.r
  // Traffic supplies the expected altitude (null = road level). It
  // needs deck and approach metadata, but not the pavement type. Keep
  // all ways when resolving a location from above (unknown altitude).
  if(heightOnly&&y!==Infinity){
    if(y===null)y=roadY
    ways=raisedWays.get(c)
    if(!ways){
      ways=c.r.filter(s=>s.cl!==9&&s.y!=null)
      raisedWays.set(c,ways)
    }
  }
  for(let s of ways){
   if(s.cl===9)continue
   let dx=x-s.x,dz=z-s.z,along=dx*s.ux+dz*s.uz
   if(along< -15||along>s.len+15)continue
   let edge=Math.abs(dx*s.uz-dz*s.ux)
   if(edge>s.w*.5+4&&!(edge<=s.radius))continue
   let over=Math.max(0,-along,along-s.len)
   let r=over>0?Math.sqrt(edge*edge+over*over):edge
   let dist=r-s.w*.5,deck=s.y!=null
   if(dist>4&&!(deck&&r<=s.radius))continue
   if(deck){
    if(s.cl>=8&&r>s.radius)continue
    let dy=deckY(s,x,z),heightDiff=Math.abs(y-dy)
    if(heightDiff>1.82&&y!==Infinity)continue
    if(over<3.6&&r<s.radius+1)approach=true
    if(over>.44||edge>s.radius+.14)continue
    let cost=(y===Infinity?0:heightDiff*.61)+edge*.1+over+(s.cl===8?.84:0)
    if(cost<costDeck){bridge=s;costDeck=cost}
   }else if(y!==Infinity&&Math.abs(roadY-y)>2.35)continue
   if(!deck&&s.cl<6&&dist<1.6){
    below=Math.min(below,r)

   }
   let cost=dist+(s.cl===8?1.44:0)
   if(cost>=score)continue
   score=cost;seg=s
   kind=dist>0?(s.cl<=5&&dist<1.95?4:3):s.flags&8?2:s.flags&256?4:s.flags&4?1:s.cl===8?4:0
  }
  if(bridge&&y===Infinity&&below*.1+.01<costDeck)bridge=null
  if(heightOnly)return {y:bridge?deckY(bridge,x,z):roadY,bridge,approach}
  if(bridge){seg=bridge;kind=bridge.flags&8?2:bridge.flags&4?1:bridge.cl===8?4:0}
  if(!bridge&&onTaxiway(x,z))kind=0
  if(kind===3){
   for(let a of c.land)if(a[0]===6&&contains(x,z,a[1])){kind=4;break}
   if(kind===3&&biome(x,z)<4)kind=4
  }
  return {y:bridge?deckY(bridge,x,z):roadY,bridge,approach,kind,s:seg}
 }
 function height(x,z,y,bridge){
  if(bridge){
   let a=(x-bridge.x)*bridge.ux+(z-bridge.z)*bridge.uz
   if(a>=0&&a<=bridge.len)return deckY(bridge,x,z)
   const q=surface(x,z,y)
   if(q.bridge)return q.y
   const dy=deckY(bridge,x,z)
   return Math.abs(dy-q.y)<.8?q.y:dy
  }
  const park=ride(d,x,z)
  if(park)return park.y
  const strip=stripHeight(d,x,z)
  if(strip!==undefined)return strip
  return ground(x,z)+d.kerb(x,z)+stopSpeed(d,x,z)
 }
 function onCrossing(x,z,y){
  for(let s of d.at(x,z).r){
   if(s.cl===9)continue
   if(s.y!=null){
    if(y!=null&&Math.abs(deckY(s,x,z)-y)>2.5)continue
    if(near(x,z,s.x,s.z,s.X,s.Z).d<(s.radius+.22)**2)return true
   }else if(s.cl<6){
    // Short, mapped culverts and bank approaches with no deck tag.
    if(s.culvert){
     if(near(x,z,s.x,s.z,s.X,s.Z).d<(s.w*.5+.35)**2)return true
    }
   }
  }
  return false
 }
 passages(d)
 Object.assign(d,{ground,terrainY,drawY,deckY,height,surface,onCrossing,biome})
 attachUniversity(d)
 foundations(d)
 attachRails(d)
 attachParking(d)
 attachKossaka(d)
 districtParking(d)
 districtBays(d)
 readGroundCover(d,tiles.undergrowth)
}
