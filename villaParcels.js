import {fittedFence} from './fittedFence.js'
import {frame} from './masonry.js'
import {cafePart,roundSet} from './cafeFurniture.js'

// Local frames of the surveyed addresses. +z faces the public side.
export const stationFrame=g=>frame(g,2571.35,-6831.9,Math.PI-.945)
export const cafeFrame=g=>frame(g,2248.79,-6411.08,1.83)
export const healthFrame=g=>frame(g,2757.3,-6370.1,.071)
export const retailFrame=g=>frame(g,2744,-7742,Math.PI*.5+.324)
export const marketFrame=g=>frame(g,2567.1,-7338.6,Math.PI-.037)

export const cafeDeck=F=>F.compose(9.806,-.018,-1.709)
export const deckPots=[[-3.035,2.822],[3.035,2.822]]
export const clinicPots=[[2.088,12.784],[8.875,6.553]]
export const cartShelter=F=>F.compose(-30.562,-7.76)
export const marketPots=[[15.9,14.4],[-25.641,14.327],[-27.812,1.779]]
export const retailPots=[[-13.484,14.756],[12.592,14.633],[32.747,18.432]]
export const retailTables=[-5.214,-2.925]
function pots(d,F,list,width,height){
 for(const [x,z] of list)cafePart(d,F.compose(x,z),"planter",.298,height,width*.5-.26,"donica")
}
function rail(d,F,x,z,X,Z,r,kind){
 const [a,,b]=F.P(x,0,z),[c,,e]=F.P(X,0,Z)
 d.obstacle({x:a,z:b,X:c,Z:e,r,kind})
}
function post(d,F,x,z,r,kind){
 let [a,,b]=F.P(x,0,z)
 d.obstacle({x:a,z:b,r,kind})
}
function openFrontage(d,F,test){
 const [x,,z]=F.P(0,0,0),u=Math.cos(F.a),v=Math.sin(F.a)
 const keep=o=>{
  if(o.flags==null||o.X==null||o.kind!=="ogrodzenie"&&o.kind!=="żywopłot")return true
  const X=(o.x+o.X)*.5-x,Z=(o.z+o.Z)*.5-z
  return !test(X*u+Z*v,Z*u-X*v)
 }
 d.cover(x-50,z-50,x+50,z+50,c=>{
  if(c.edges)c.edges=c.edges.filter(keep)
  c.solid=c.solid.filter(keep)
 })
}
export function stationPanels(g,d,F,draw){
 return fittedFence(g,d,F,-11.78,6.72,-11.78,15.04,4,1.82,draw,{radius:.08,strength:.95})
}
export function attachVillas(d){
 const R=retailFrame(null),M=marketFrame(null)
 const bay=cartShelter(M)
 for(const s of [-1,1]){
   for(const j of [-1,0,1])post(d,bay,s*1.632,j*2.37,.056,"filar")
   for(const j of [-1,1])cafePart(d,bay.compose(s*1.632,j*1.185,Math.PI*.5),"rack",.054,.973,1.155,"barierka",.616)
 }
 for(const i of [-1,0,1])cafePart(d,bay.compose(i*.886,-.431,Math.PI*.5),"rack",.278,.925,1.035,"wózki",.623)
 post(d,M,-38.711,23.914,.329,'tablica')
 pots(d,M,marketPots,1.926,1.30)
 pots(d,R,retailPots,1.692,1.57)
 for(const x of retailTables)roundSet(d,R.compose(x,16.316))
 let H=healthFrame(null)
 openFrontage(d,H,(x,z)=>x> -1&&x<20&&z> -21&&z<23)
 pots(d,H,clinicPots,1.387,1.45)
 let C=cafeFrame(null)
 openFrontage(d,C,(x,z)=>x> -16&&x<15&&z> -6&&z<12)
 // Only the three real canopy posts are rigid. Spaces between them
 // are wide enough for a car to pass through the loose furniture.
 const deck=cafeDeck(C)
 for(const j of [-1,0,1]){
   post(d,deck,j*3.747,2.912,.071,'filar')
   roundSet(d,deck.compose(j*2.45,1.439))
 }
 pots(d,deck,deckPots,1.195,1.27)
 pots(d,C.compose(.541,4.441),[[1.349,.682]],.903,1.27)
 let F=stationFrame(null)
 // The new station and accessible forecourt supersede the former parcel
 // fence. Remove both the rendered segments and their collision proxies.
 let keep=o=>!(o.flags!=null&&o.X!=null&&Math.abs(o.z+6836.3)<.03&&Math.abs(o.x-2554.9)<.03&&Math.abs(o.X-2565.3)<.03)
  &&!(o.flags!=null&&o.X!=null&&Math.abs(o.x-2544.5)<.03&&Math.abs(o.X-2554.9)<.03&&Math.abs(o.Z+6836.3)<.03)
  &&!(o.flags!=null&&o.X!=null&&Math.abs(o.x-2565.3)<.03&&Math.abs(o.X-2583.6)<.03&&Math.abs(o.Z+6848.1)<.03)
 d.cover(2531,-6866,2585,-6809,c=>{
  if(c.edges)c.edges=c.edges.filter(keep)
  c.solid=c.solid.filter(keep)
 })
 rail(d,F,-10.51,8.35,2.25,8.35,.67,'podjazd')
 stationPanels(null,d,F)
 rail(d,F,-4.31,13.09,-2.61,13.09,.18,'tablica')
 for(let z of [1.71,3.83,5.95])post(d,F,-13.21,z,.1,'maszt')
}
