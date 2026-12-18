// Additional city-wide flight check. Run from the project root using
// node foot/clearancecheck.mjs. The regular suite covers the original turn.
import assert from "node:assert/strict"
import {fixture} from "../fixture.mjs"
import {populate} from "../decoration.mjs"
import {footWorld} from "./ground.js"

const d=fixture()
populate(d)
const world=footWorld(d)
let buildings=0,corners=0,street=0,blocked=0,high=0
for(const b of d.buildings){
 if(!b||b.pass>1.85||!b[3]?.length)continue
 buildings++
 const ceiling=world.field.profile(b).max
 // Vary the approach angle without changing the route between runs.
 for(const ring of [b[3],...(b[4]||[])]){
  for(let i=0;i<ring.length;i+=2){
   if(ring[i]<=-8994||ring[i]>=14194||ring[i+1]<=-9894||ring[i+1]>=8894)continue
   const dir=corners++*2.39996323
   const x=ring[i]+.24*Math.cos(dir),z=ring[i+1]+.24*Math.sin(dir)
   const base=d.ground(x,z),y=base+128
   const hit=world.contact(x,y,z,.398).best
   if(hit){
    // A real tower is allowed to obstruct the pilot up to its roof.
    assert(Number.isFinite(hit.top)&&hit.top>=y-.03,"Unbounded corner near building "+b.index+" at "+x+", "+z)
    high++
   }
   if(i===0&&ceiling>base+4){
    street++
    if(world.contact(x,base+1,z,.398).best)blocked++
   }
  }
 }
}
assert(corners>100000&&street>10000&&blocked>street*.99,"Unexpected city coverage")
console.log({buildings,corners,high,street,blocked})
