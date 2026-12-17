import {frame} from "./masonry.js"
import {hall} from "./philharmonic-hall.js"
import {fountain,attachPool} from "./philharmonic-fountain.js"
import {grounds,attachGrounds} from "./philharmonic-park.js"
// Aligned to the middle bay of the entrance façade. Positive z points
// along plac Krzysztofa Pendereckiego to the AquaNutka basin.
export const musicFrame=(g)=>frame(g,700.75,-456.75,2.1175)
export function philharmonic(g,shade,d,b,detail,f){
 if(b.index!==196)return false
 let base=g.base,saved=g.panes?.base,F=musicFrame(g)
 g.base=46.08
 if(g.panes)g.panes.base=g.base
 hall(g,F,d.concertTitles||{},detail)
 grounds(g,F,d,detail,f)
 fountain(g,F,d,detail)
 g.base=base
 if(g.panes)g.panes.base=saved
 return true
}
export function attachPhilharmonic(d){
 attachPool(d)
 attachGrounds(musicFrame(null),d)
}
export function philharmonicLabels(d,rows){
 d.concertTitles={}
 const info={
   list:["REPERTUAR","#614428","#e9dbc6"],
   symfonia:["SYMFONIA","#ecce89","#24465f"],
   chopin:["CHOPIN","#ffdeaa","#793123"],
   placard:["GMACH FILHARMONII POMORSKIEJ","#625043","#d5c4a8"],
   program:["FILHARMONIA POMORSKA","#f7dfb4","#4a2824"]
 }
 for(let key in info){
    d.concertTitles[key]=rows.length+64
    rows.push([...info[key],"Georgia"])
 }
}
