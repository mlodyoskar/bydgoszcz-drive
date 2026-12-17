import {localTrain,attachTrain} from "./station-train.js"
import {island} from "./station-island.js"
import {attachPlatforms,platforms} from "./station-platforms.js"
import {hall,stationFrame} from "./station-hall.js"
export {stationLabels} from "./station-graphics.js"
export function station(g,shade,d,b,detail,f){
 if(b.index!==19722&&b.index!==950)return false
 let base=g.base,saved=g.panes?.base
 g.base=b.index===950?49.553:49.19
 if(g.panes)g.panes.base=g.base
 if(b.index===950){
   island(g,d,detail)
   platforms(g,d,detail)
   localTrain(g,d,detail,shade)
 }else hall(g,d,detail)
 g.base=base
 if(g.panes)g.panes.base=saved
 return true
}
export function attachStation(d){
 attachPlatforms(d)
 attachTrain(d)
 let F=stationFrame(null)
 function edge(a,b,c,e,r,kind="schody"){
   let [x,,z]=F.P(a,0,b),[X,,Z]=F.P(c,0,e)
   d.obstacle({x,z,X,Z,r,kind})
 }
 edge(-21.232,17.347,21.232,17.347,.119)
 edge(21.202,13.751,21.202,17.381,.118)
 edge(-21.23,15.872,-21.23,17.381,.116)
 edge(-34.886,15.894,-21.22,15.893,.072,"barierka")
}
