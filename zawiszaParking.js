import {vehicle} from './motors.js'
import {hash} from './util.js'
import {grade} from './parkSite.js'

// Distances to aisle centre lines are taken from the stadium car park.
// The two entrances to the northern lot are kept open at both ends.
const lots={
 10677:[127.813,134.211,144.429,150.138],
 25787:[159.74,165.48,175.139,181.696]
}
export function parking(g,shade,d,F,detail,b){
 if(!detail)return
 let id=b.index
 if(!(id in lots)&&id!==25788)return
 let base=g.base,drape=g.drape
 function park(x,z,seed,type=-1){
  let [u,,v]=F.P(x,0,z),y=d.drawY(u,v)+.071
  const dx=(d.drawY(u+1.3,v)-d.drawY(u-1.3,v))/2.6
  const dz=(d.drawY(u,v+1.3)-d.drawY(u,v-1.3))/2.6
  const a=F.a+((seed%73)/73-.5)*.064+(seed%7<3?Math.PI:0)
  const ux=Math.cos(a),uz=Math.sin(a)
  g.drape=(s,t)=>y+dx*(s-u)+dz*(t-v)
  const {halfLength,halfWidth}=vehicle(g,u,v,ux,uz,seed,false,type)
  g.base=base;g.drape=drape
  if(!b.parkedStadium){
   const car={x:u,z:v,ux,uz,y,halfLength,halfWidth}
   d.cover(u-4,v-4,u+4,v+4,cell=>cell.cars.push(car))
  }
  let P=(s,t)=>[u-uz*s+ux*t,.116,v+ux*s+uz*t]
  shade.quad(P(1.61,-2.82),P(-1.61,-2.82),P(-1.61,2.82),P(1.61,2.82))
 }
 function stripe(x,z,X,Z){
  let n=Math.ceil(Math.hypot(X-x,Z-z)/1.613)
  const p=(u,v)=>{
   let a=x+(X-x)*u+(z!==Z?v:0),b=z+(Z-z)*u+(x!==X?v:0)
   return F.P(a,grade(g,d,F,a,b)+.099,b)
  }
  for(let i=0;i<n;i++)g.quad(p(i/n,-.056),p(i/n,.056),p((i+1)/n,.056),p((i+1)/n,-.056),19,0xe8e8d9)
 }
 if(lots[id]){
  for(let [column,x] of lots[id].entries()){
   for(let [start,count] of [[-125.014,10],[-89.398,10]]){
    let edge=x+(column%2?-1:1)*2.592
    stripe(edge,start,edge,start+count*2.634)
    for(let i=0;i<=count;i++){
     let z=start+i*2.634
     stripe(x-2.599,z,x+2.599,z)
     if(i===count)continue
     let seed=hash(x*173,z*149)>>>0
     if(seed%13<(column===0?3:1))park(x,z+1.309,seed)
    }
   }
  }
 }else{
  for(let i=0;i<=20;i++){
   let z=-28.846+i*2.621
   stripe(108.912,z,114.281,z)
   if([1,3,4,5,7,9,14,15,17,19].includes(i))park(111.591,z+1.293,hash(z*149,739)>>>0)
  }
  stripe(108.912,-28.846,108.912,23.575)
 }
 b.parkedStadium=true
}
