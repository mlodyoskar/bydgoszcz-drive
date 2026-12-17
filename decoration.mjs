import {road,lamp} from './street.js'
import {streetscape} from './signs.js'
import {signals} from './regulations.js'
// Collision registration is shared by the test and the live world builder.
// Omit vertex recording (and WebGL) when checking all streets in Node.
function scratch(){
 const empty=()=>{}
 return Object.fromEntries(["tri","path","floor","bar","block","wall","circle","pole","quad","v","smooth"].map(n=>[n,empty]))
}
export function populate(d){
 const g=scratch(),props=scratch(),f=scratch(),shade=scratch()
 d.legend=new Map()
 d.stationLabels=new Map()
 for(let c of d.grid.values()){
   props.base=0;g.base=0
   for(let s of c.s)road(g,props,shade,s,true,d,f)
   signals(d,c,props)
   streetscape(d,c,props,f,true,lamp)
 }
 console.log("decoration",props.curves?.length,props.bulbs?.length,g.curves?.length)
}
