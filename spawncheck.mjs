import {fixture,pois} from './fixture.mjs'
import {collisions,frame} from './contact.js'
import {rng,clamp} from './util.js'
import assert from 'node:assert/strict'
const d=fixture(),probe=collisions(d,null)
let ok=0,bad=0,unsafe=[],types={},blocked=0,missing=0
function state(p,x,z){
 let sf=d.surface(x,z,p.s.y==null?d.ground(x,z):d.deckY(p.s,x,z))
 return {x,z,a:p.a,y:sf.y,bridge:sf.bridge,approach:sf.approach}
}
function verify(point,poi=false){
 let p=poi&&d.destination?d.destination(point):d.safe(point.x,point.z)
 if(!p){missing++;return}
 const {x,z,a,s}=p,sf=state(p,x,z)
 probe.invalidate()
 let h=probe.hit(sf),wall=d.hazard(x,z)
 if(wall||h){
  bad++
  let type=wall||h.kind
  types[type]=(types[type]||0)+1
  if(unsafe.length<9)unsafe.push([type,x.toFixed(2),z.toFixed(2),s.name])
 }else ok++
 let ahead=0
 for(let k=1;k<=10;k++){
  let X=x+Math.sin(a)*k,Z=z-Math.cos(a)*k
  if(probe.hit(state(p,X,Z))||d.hazard(X,Z))break
  ahead++
 }
 if(ahead<4){blocked++;if(blocked<8)console.log("obstacle",x,z,a,s.name,s.cl,point.x,point.z,ahead)}
 if(poi)console.log([point.id,point.name,s.name||s.cl,x.toFixed(1),z.toFixed(1),a.toFixed(2),Math.round(Math.hypot(x-point.x,z-point.z)),sf.y.toFixed(2),ahead,h?.kind||wall||''].join(' '))
}
for(let p of pois)verify(p,true)
const count=+process.argv[2]||1600
let rand=rng(278102),t=performance.now()
for(let i=0;i<count;i++)verify({x:-9000+rand()*23200,z:-9900+rand()*18800})
console.log(JSON.stringify({ok,bad,missing,blocked,types,unsafe,ms:Math.round(performance.now()-t)}))
if(process.env.VERIFY){assert.equal(bad+missing,0)}
