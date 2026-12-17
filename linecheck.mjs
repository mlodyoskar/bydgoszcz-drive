import {fixture,pois} from "./fixture.mjs"
import {itineraries} from "./itinerary.js"
const d=fixture()
const t=performance.now(),lines=itineraries(d)
console.log("lines built",Math.round(performance.now()-t), "ms",lines.length, lines.reduce((s,r)=>s+r.legs.length,0),'legs')
let errors=0,shots=[],issues=[[],[]],bad=[],i=0,n=0,over=0
for(let r of lines){
 let last,sharp=0,grade=0,shift=0,lastTrack=0,outside=0,total=0
 for(let a=0;a<r.length;a+=2.11){
   const b=r.at(a)
   const {x,z,y,s}=b
   const {ux,uz,slope}=r.position(a,r.rail?5.131:6.14)
   if(!Number.isFinite(x+z+y+ux+uz+slope))errors++
   if(last){
    let delta=Math.atan2(ux*last.uz-uz*last.ux,ux*last.ux+uz*last.uz)
    let k=Math.abs(delta)
    let h=Math.abs(y-last.y)/2.11
    if(h>.2||k>.45||Math.abs(slope)>.18)issues[+r.rail].push([r.number,r.id,+a.toFixed(1),Math.round(x),Math.round(z),+h.toFixed(2),+k.toFixed(2),+slope.toFixed(2)])
    let step=Math.abs(Math.hypot(x-last.x,z-last.z)-2.11)
    if(step>1.3)bad.push([r.number,r.id,Math.round(a),Math.round(x),Math.round(z),+step.toFixed(2)])
    sharp=Math.max(sharp,k);grade=Math.max(h,grade);shift=Math.max(step,shift)
   }
   if((r.rail&&!s.tram)||(!r.rail&&s.cl>7))outside++
   if(!r.rail&&d.blocking(x,z))bad.push([r.number,r.id,Math.round(a),Math.round(x),Math.round(z),"building"])
   if(d.ceiling(x,z,y)<y+3.45){over++;console.log('over',r.id,Math.round(a),Math.round(x),Math.round(z),y.toFixed(1),d.ceiling(x,z,y).toFixed(1))}
   last={x,z,y,ux,uz};n++
 }
 console.log(r.id,r.number,Math.round(r.length),r.gap.toFixed(1),outside,sharp.toFixed(2),grade.toFixed(2),shift.toFixed(2))
}
for(let id of [0,1,7,9,10,17,18,24,29,30,31,37]){
 let p=pois[id]
 let l=lines.map(r=>[r.number,r.id,r.closest(p.x,p.z)]).sort((a,b)=>a[2].d-b[2].d)
 console.log(p.name,l.slice(0,4).map(([v,id,k])=>v+' '+id+' '+Math.round(k.t)+' ('+Math.round(k.d)+')').join(" "))
}
console.log("samples",n,"nonfinite",errors,"ceil",over,"grade or bend",issues.map(r=>r.length),"moves",bad.length)
for(let list of [bad,...issues])console.log(list.map(r=>r.join(" ")).join("\n"))
