import {bobola} from "./bobola.js"
import {kossakaUnits} from "./kossakaUnits.js"
import {arena} from "./arena.js"
import {gorzShops} from "./gorzShops.js"
import {localShop} from "./kossakaShop.js"
import {gorzFlats} from "./gorzFlats.js"
import {gorzHome} from "./gorzHome.js"
import {gorzHistory} from "./gorzHistory.js"
import {polonia} from "./polonia.js"
import {arkady} from "./arkady.js"
import {hospitals} from "./hospitals.js"
import {terminal} from "./airfield.js"
import {zawisza} from "./zawisza.js"
import {waterTower} from "./water-tower.js"
import {focusMall} from "./focus.js"
import {philharmonic} from "./philharmonic.js"
import {fordonBuilding} from "./fordon.js"
import {postOffice} from "./postoffice.js"
import {park} from "./park.js"
import {station} from "./station.js"
import {basilica} from "./basilica.js"
import {villa} from "./villa.js"
import {lloyd} from "./lloyd.js"
import {gdanska} from "./gdanska.js"
import {newGranaries} from "./quayside.js"
import {hall,library} from "./civic.js"
import {cathedral} from "./cathedral.js"
import {jaz} from "./canal.js"
import {marina} from "./marina.js"
import {mill} from "./mill.js"
import {parish,school} from "./niemcz.js"
import {opera,pavilions} from "./opera.js"
import {lobby} from "./portals.js"
import {theme,wall} from "./facade.js"
import {material,projectedRoof,face,plane,ridgeFrame} from "./shell.js"
import {hash,rng,clamp,contains,lerp} from "./util.js"
import {granary} from "./granaries.js"
function origin(d,b){
 if(b.origin!=null)return b.origin
 let a=b[3],list=[],stride=2*Math.ceil(a.length/24)
 for(let j=0;j<a.length;j+=stride)list.push(d.ground(a[j],a[j+1]))
 list.sort((a,b)=>a-b)
 const low=list[Math.floor(list.length*.24)],median=list[list.length>>1]
 let y=low
 if(b.datum&&b.datum>low-2.85&&b.datum<median+1.6){
    y=clamp(b.datum,low-.67,median+.16)
    if(Math.abs(b.datum-median)<.45)y=median-.053
 }
 if(b[0]===8)y=38.35
 if(b[0]===10)y=35.59
 if(b[0]===7)y=b.datum
 if(b.pass&&b.lights?.length){
  // The mapped arch might pass through the higher part of a building
  // on a slope. Maintain headroom without raising the entire eave line.
  let lowDeck=1e5,highDeck=-1e5
  for(let [x,z] of b.lights){
   let deck=d.ground(x,z)
   lowDeck=Math.min(lowDeck,deck);highDeck=Math.max(highDeck,deck)
  }
  let target=highDeck+(b.garage?2.89:2.99)
  let extra=Math.max(0,target-(y+b.pass))
  let raise=Math.max(0,Math.min(extra,highDeck-y,b.garage?.23:.58))
  y+=raise
  b.pass=Math.max(b.pass,Math.min(b[1]*.1-.04,target-y))
  y+=Math.max(0,target-y-b.pass)
 }
 return b.origin=y
}
function roofDetails(g,b,mesh,detail){
 let surf=material(b),highest=-1,top=null
 for(let rings of mesh.roof){
  let n=face(g,rings,surf.tile,surf.color,3.8,3.61)
  if(!detail)continue
  let ring=rings[0]
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   let a=ring[j],p=ring[i],len=Math.hypot(a[0]-p[0],a[2]-p[2])
   if(len<.52)continue
   if(Math.abs(p[1]-a[1])<.45&&a[1]>highest&&len>3.1){highest=a[1];top=[a,p]}
   if(Math.abs(n[1])<.979&&len>2.65&&Math.abs(a[1]-p[1])<.68)g.bar(a,p,.067,surf.trim,4)
  }
 }
 if(top&&[1,2,6].includes(b[0])&&b.index%5!==2){
   let u=.3+(b.index%6)*.056
   let x=lerp(top[0][0],top[1][0],u),z=lerp(top[0][2],top[1][2],u)
   let a=Math.atan2(top[1][2]-top[0][2],top[1][0]-top[0][0])
   g.block(x,highest-.55,z,.64,1.52,.46,0xd4b29e,56,a)
   g.block(x,highest+.94,z,.72,.084,.53,0x78726a,19,a)
   g.pole(x,z,highest+1,highest+1.24,.105,.105,0x444444,7)
 }
}
function measured(g,shade,d,b,skin,detail){
 let mesh=d.shape(b),filled=0
 roofDetails(g,b,mesh,detail)
 for(let rings of mesh.walls){
  const ring=rings[0];let n=plane(ring),top=-Infinity,eave=Infinity,low=Infinity
  let start=null,end=null,a=Infinity,c=-Infinity
  let ux=n[2],uz=-n[0]
  for(let pt of ring){
   if(pt[1]<.28){
    let u=pt[0]*ux+pt[2]*uz
    if(u<a){a=u;start=pt}
    if(u>c){c=u;end=pt}
   }else eave=Math.min(eave,pt[1])
   top=Math.max(top,pt[1]);low=Math.min(low,pt[1])
  }
  if(!start||!end||c-a<.08||eave<1.6||!Number.isFinite(eave)||rings.length>1){
   face(g,rings,skin.blank,skin.wall,3.25)
   continue
  }
  // Draw full storeys below the lowest roof vertex. The cap remains
  // an exact polygon, including the gable and internal roof wall.
  wall(g,shade,d,b,skin,start[0],start[2],end[0],end[2],eave,detail,filled===0)
  filled++
  // Rynek 15 has a real opening cut into the surveyed gable. Its jambs,
  // soffit and both spandrels are supplied together by renderEast().
  if(b.index===1881&&ring.some(([x,,z])=>Math.hypot(x-77.75,z-332.25)<.06))continue
  if(top>eave+.004){
   let cap=ring.map(p=>p[1]<eave?[p[0],eave,p[2]]:p)
   face(g,[cap],skin.blank,skin.wall,3.25)
  }
 }
}
export function building(g,shade,d,b,detail,f){
 g.drape=null
 g.base=origin(d,b)
 if(gdanska(g,shade,d,b,detail,f))return
 if(station(g,shade,d,b,detail,f))return
 if(park(g,shade,d,b,detail,f))return
 if(b.index===2782){bobola(g,d,b,detail);return}
 if(b.index===2571){postOffice(g,d,detail,f);return}
 if(b.index===60413){basilica(g,d,detail);return}
 if(b.index===1397)return
 if(b.index===2486){lloyd(g,d,detail,f);return}
 if(b.index===11276){newGranaries(g,d,detail);return}
 let k=b[0],p=b[3],h=b[1]*.1
 if(b.index===123){hall(g,d,detail,f);return}
 if(b.index===1883){library(g,d,detail,f);return}
 if(b.index===23850){cathedral(g,d,detail,f);return}
 if(b.index===10748){marina(g,d,detail,f);return}
 if(b.index===22136){jaz(g,d,detail,f);return}
 if(b.index===51071)return
 if(b.index===25){mill(g,d,detail);return}
 if(b.index===39531||b.index===39054||b.index===39649||b.index===39943||b.index===68157||b.index===41258){school(g,d,b,detail,f);return}
 if(b.index===22196){parish(g,d,detail,f);return}
 if(b.index===10490||b.index===10492){pavilions(g,b,d,detail);return}
 if(k===8){opera(g,d,b,detail);return}
 if(k===7){granary(g,b,detail,shade);return}
 if(villa(g,shade,d,b,detail,f))return
 if(fordonBuilding(g,shade,d,b,detail,f))return
 if(philharmonic(g,shade,d,b,detail,f))return
 if(focusMall(g,shade,d,b,detail,f))return
 if(waterTower(g,shade,d,b,detail,f))return
 if(zawisza(g,shade,d,b,detail,f))return
 if(terminal(g,shade,d,b,detail,f))return
 if(hospitals(g,shade,d,b,detail,f))return
 if(arkady(g,shade,d,b,detail,f))return
 if(polonia(g,shade,d,b,detail,f))return
 if(arena(g,shade,d,b,detail,f))return
 if(gorzHistory(g,shade,d,b,detail,f))return
 if(gorzShops(g,shade,d,b,detail,f))return
 if(gorzFlats(g,shade,d,b,detail,f))return
 if(gorzHome(g,shade,d,b,detail,f))return
 if(localShop(g,shade,d,b,detail,f))return
 if(kossakaUnits(g,shade,d,b,detail,f))return
 let skin=theme(b)
 if(b.pass)lobby(g,b,skin,d,detail)
 if(b.form===6){measured(g,shade,d,b,skin,detail);return}
 for(let ring of [p,...(b[4]||[])]){
  let sum=0
  for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2)sum+=ring[j]*ring[i+1]-ring[i]*ring[j+1]
  let rev=ring===p?sum>0:sum<0
  for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
    let a=rev?i:j,c=rev?j:i
    wall(g,shade,d,b,skin,ring[a],ring[a+1],ring[c],ring[c+1],h,detail,i===0)
  }
 }
 projectedRoof(g,b,h,skin,detail)
}
