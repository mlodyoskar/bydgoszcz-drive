import {fixture,pois} from "./fixture.mjs"
import {populate} from "./decoration.mjs"
import assert from "node:assert/strict"
const city=fixture()
populate(city)
const start=city.destination(pois[0])
const seen=new Set()
for(const site of pois){
 const p=city.destination(site)
 assert(p&&city.clearPose(p),"Cannot arrive at "+site.name)
 assert(!seen.has(site.name),"Duplicate site "+site.name)
 seen.add(site.name)
 const route=city.route(start.x,start.z,site,city.ground(start.x,start.z))
 assert(route?.length>0,"No route to "+site.name)
 assert(route.every(pt=>Number.isFinite(pt.x+pt.z)),"Invalid route to "+site.name)
 const end=route.at(-1)
 assert(Math.hypot(p.x-end.x,p.z-end.z)<.2,"Arrival mismatch at "+site.name)
}
console.log("Passed",seen.size,"destinations, departure clearance and routes")
