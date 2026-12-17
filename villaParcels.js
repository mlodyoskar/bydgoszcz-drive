import {frame} from './masonry.js'

// Local frames of the surveyed addresses. +z faces the public side.
export const stationFrame=g=>frame(g,2571.35,-6831.9,Math.PI-.945)
export const cafeFrame=g=>frame(g,2248.79,-6411.08,1.83)
export const healthFrame=g=>frame(g,2757.3,-6370.1,.071)
export const retailFrame=g=>frame(g,2744,-7742,Math.PI*.5+.324)
export const marketFrame=g=>frame(g,2567.1,-7338.6,Math.PI-.037)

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
export function attachVillas(d){
 const R=retailFrame(null),M=marketFrame(null)
 rail(d,M,-30.562,-10.137,-30.562,-5.398,1.562,'wiata')
 post(d,M,-38.711,23.914,.329,'tablica')
 for(let [x,z] of [[15.9,14.4],[-25.641,14.327],[-27.812,1.779]])rail(d,M,x-.783,z,x+.783,z,.293,'donica')
 for(let [x,z] of [[-13.484,14.756],[12.592,14.633],[32.747,18.432]])rail(d,R,x-.654,z,x+.654,z,.277,'donica')
 rail(d,R,-5.684,16.316,-2.523,16.316,.556,'stoliki')
 let H=healthFrame(null)
 openFrontage(d,H,(x,z)=>x> -1&&x<20&&z> -21&&z<23)
 let C=cafeFrame(null)
 openFrontage(d,C,(x,z)=>x> -16&&x<15&&z> -6&&z<12)
 rail(d,C,11.599,-3.882,12.678,3.493,.915,'taras')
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
 rail(d,F,-11.78,6.65,-11.78,15.02,.08,'ogrodzenie')
 rail(d,F,-4.31,13.09,-2.61,13.09,.18,'tablica')
 for(let z of [1.71,3.83,5.95])post(d,F,-13.21,z,.1,'maszt')
}
