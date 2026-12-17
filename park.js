import {attachGarden} from './parkPlots.js'
import {glasshouse} from './parkNursery.js'
import {frame} from './masonry.js'
import {lake,grucha} from './parkLake.js'
import {zoo} from './parkZoo.js'

// Local metres based on the outer corners of the measured pier and the
// principal axes of the two educational buildings, respectively.
const quay=g=>frame(g,2462.22,-4275.65,.534)
const parkAxis=g=>frame(g,2440,-4084,.347)
function stop(d,F,x,z,X,Z,r,kind){
 const [a,,b]=F.P(x,0,z),[u,,v]=F.P(X,0,Z)
 if(x===X&&z===Z)d.obstacle({x:a,z:b,r,kind})
 else d.obstacle({x:a,z:b,X:u,Z:v,r,kind})
}
function replaceFence(d,F,test){
 const [x,,z]=F.P(0,0,0),u=Math.cos(F.a),v=Math.sin(F.a)
 const keep=o=>{
  if(o.flags==null||o.X==null||o.kind!=="ogrodzenie")return true
  const X=(o.x+o.X)*.5-x,Z=(o.z+o.Z)*.5-z
  return !test(X*u+Z*v,Z*u-X*v)
 }
 d.cover(x-60,z-60,x+60,z+60,c=>{
  if(c.edges)c.edges=c.edges.filter(keep)
  c.solid=c.solid.filter(keep)
 })
}
export function attachPark(d){
 attachGarden(d)
 const M=quay(null),F=parkAxis(null)
 replaceFence(d,M,(x,z)=>x>26&&x<50&&z>-6&&z<26)
 // The public promenade remains open. Only the bollards physically
 // separate vehicles from the timber boardwalk and its railings.
 for(let z of [-6.79,-5.19,-3.59,-1.99,-.39])stop(d,M,22.17,z,22.17,z,.075,'słupek')
 stop(d,M,18.75,-7.2,21.98,-7.2,.063,'barierka')
 stop(d,M,18.83,0,21.98,0,.063,'barierka')
 stop(d,M,26.8,25.27,47.41,25.27,.086,'ogrodzenie')
 stop(d,M,26.8,13.43,26.8,25.27,.086,'ogrodzenie')
 stop(d,M,26.8,4.35,26.8,10.81,.086,'ogrodzenie')
 stop(d,M,26.8,4.35,34.8,4.35,.086,'ogrodzenie')
 stop(d,M,21.08,4.62,21.08,20.36,1.08,'stoliki')
 stop(d,M,23.73,-8.29,26.21,-8.29,.306,'ławka')
 stop(d,M,28.27,-8.29,30.75,-8.29,.306,'ławka')
 stop(d,M,23.08,1.428,23.08,1.428,.236,'tablica')
 stop(d,M,27.7,6.1,36.98,6.1,.239,'taras')
 stop(d,M,35.63,22.56,44.23,22.56,.81,'stoliki')
 replaceFence(d,F,(x,z)=>x>-1&&x<19&&z> -16&&z<1)
 stop(d,F,-7.55,-28.87,-7.55,-26.85,.075,'ogrodzenie')
 stop(d,F,-7.55,-28.87,-4.24,-28.87,.075,'ogrodzenie')
 stop(d,F,-7.81,-14.64,-5.75,-11.24,.075,'ogrodzenie')
 stop(d,F,18.05,2.1,21.3,2,.075,'ogrodzenie')
 stop(d,F,5.08,-12.85,5.08,-12.85,.12,'drogowskaz')
 stop(d,F,8.95,-7.84,8.12,-8.67,.483,'donica')
 stop(d,F,-5.95,-12.762,-2.14,-12.762,.631,'wózki')
 stop(d,F,-4.15,-33.5,5.32,-33.5,.12,'wiata')
 stop(d,F,-4.15,-27.5,-4.15,-33.5,.12,'wiata')
 stop(d,F,5.32,-27.5,5.32,-33.5,.12,'wiata')
 stop(d,F,7.14,-22.3,12.27,-22.3,.746,'rowery')
}
export function park(g,shade,d,b,detail,f){
 const i=b.index
 if(i===41001||i===41256||i===54816){glasshouse(g,d,i,detail,f);return true}
 if(i===8718||i===26267){
  g.base=58.361
  if(i===8718)lake(g,d,quay(g),detail,f)
  else grucha(g,d,quay(g),detail,f)
  return true
 }
 if(i===22202||i===26791||i===22203||i===22204){
  g.base=55.448
  zoo(g,d,parkAxis(g),i,detail,f)
  return true
 }
 return false
}
