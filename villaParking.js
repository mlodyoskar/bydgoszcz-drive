import {vehicle} from './motors.js'
import {cafeFrame,stationFrame,healthFrame,marketFrame,retailFrame} from './villaParcels.js'
import {hash} from './util.js'

// Private forecourts. Their marked bays are independent of any road
// segment, so travelling lanes and pedestrian crossings remain clear.
const lots={
 39364:[cafeFrame,[
  [.561,9.069,-.042,1],[7.989,8.972,3.126,5]
 ]],
 64425:[stationFrame,[
  [14.589,2.411,-.061,0],[-14.429,-3.8,3.151,2]
 ]],
 25996:[healthFrame,[
  [-5.495,15.945,3.103,1],[15.73,6.949,1.561,3],[15.65,1.935,-1.553,0],
  [15.6,-.565,-1.59,2],[15.694,-5.66,1.556,1],[15.55,-10.711,-1.573,5]
 ]],
 61064:[marketFrame,[
  [-21.464,22.199,.045,1],[-18.871,22.156,3.146,3],[-13.769,22.115,3.111,2],
  [-3.675,22.095,-.057,4],[1.488,22.247,3.149,1],[4.038,22.159,3.063,0],[11.399,22.119,3.143,1],
  [-47.973,-.983,.009,2],[-42.824,-1.014,.078,5],[-40.282,4.632,3.117,1],[-35.117,4.754,.017,4]
 ]],
 68053:[retailFrame,[
  [-35.257,17.063,-.062,0],[-27.587,17.028,.027,3],[-19.727,17.025,3.184,2],
  [5.509,17.114,3.133,1],[8.108,17.028,3.141,4],[18.276,17.016,.031,0],[23.527,17.106,3.098,1],
  [-24.435,29.03,3.182,1],[-16.612,29.03,.024,5],[2.958,28.992,3.163,3],[21.097,29.063,3.181,2]
 ]]
}
export function parkingLot(g,shade,d,b){
 const [create,spaces]=lots[b.index]??[]
 if(!spaces)return
 let F=create(g),old=g.drape,base=g.base
 for(let [s,t,bearing,model] of spaces){
  let [x,,z]=F.P(s,0,t),phi=F.a+bearing,ux=-Math.sin(phi),uz=Math.cos(phi)
  const Y=d.drawY(x,z)+.078
  let dx=(d.drawY(x+1.23,z)-d.drawY(x-1.23,z))/2.46
  let dz=(d.drawY(x,z+1.23)-d.drawY(x,z-1.23))/2.46
  // Rigid body on the local tangent, instead of bending the bodywork
  // to follow each underlying terrain triangle.
  g.drape=(a,c)=>Y+(a-x)*dx+(c-z)*dz
  let {halfLength,halfWidth}=vehicle(g,x,z,ux,uz,hash(x*97,z*83),false,model)
  if(!b.bayContacts){
   const body={x,z,ux,uz,y:Y,halfLength,halfWidth}
   d.cover(x-4,z-4,x+4,z+4,cell=>cell.cars.push(body))
  }
  let P=(u,v)=>[x-u*uz+v*ux,.143,z+u*ux+v*uz]
  shade.quad(P(1.571,-2.98),P(-1.571,-2.98),P(-1.571,2.98),P(1.571,2.98))
 }
 g.drape=old;g.base=base;b.bayContacts=true
}
