import {Vector3} from "three"
import {pads,padAt} from "./helipads.js"
import {aerodrome} from "./flightField.js"
import {TAU,clamp} from "./util.js"

export const hang=1.285
// Sparse rigid fuselage, tail fan and two concentric tracks of the swept
// rotor. A spinning blade must never be able to tunnel through a mast.
const hull=[
 [0,-.256,-2.14,.36],[0,-.024,-1.62,.65],[0,.057,-.678,.812],[0,.171,.413,.816],
 [0,.376,1.56,.54],[0,.522,2.52,.38],[0,.527,3.54,.26],[0,.54,4.49,.212],
 [0,.46,5.87,.82],[0,1.34,6.055,.227],[0,.531,6.549,.189],[0,1.197,.072,.428]
]
for(const side of [-1,1]){
 for(const z of [-1.4,-.64,.06,.734,1.38])hull.push([side*1.028,-1.023,z,.092])
 for(const z of [-1,-.114,.786])hull.push([side*.77,.047,z,.285])
 hull.push([side*.957,.587,4.265,.263])
}
for(let [n,r,extent] of [[35,5.066,.173],[24,3.802,.242],[16,2.291,.295],[8,1.14,.323]]){
 for(let i=0;i<n;i++)hull.push([r*Math.sin(i*TAU/n),1.926,r*Math.cos(i*TAU/n),extent])
}
const probes=[[-1.028,-1.403],[1.028,-1.403],[-1.028,1.394],[1.028,1.394],
              [-1.028,-.746],[1.028,-.746],[-1.028,.666],[1.028,.666]]
export function heliField(d){
 const space=aerodrome(d),leg=new Vector3()
 function floor(x,z,includeRoof=true,altitude=Infinity){
   const landing=padAt(x,z)
   if(landing)return landing.y(d,x,z)
   let h=space.ground(x,z)
   if(includeRoof)h=Math.max(h,space.roof(x,z,altitude))
   const deck=d.surface?.(x,z)
   if(deck?.bridge||deck?.ramp)h=Math.max(h,deck.y+.052)
   return h
 }
 function contact(p,q){
   let pad=padAt(p.x,p.z),base=floor(p.x,p.z,true,p.y)
   const height=p.y-hang-base
   let result={height,base,pad,required:base+hang,range:0,liquid:false,steep:false,tiltX:0,tiltZ:0}
   if(height>9)return result
   let min=Infinity,max=-Infinity,lift=-Infinity,roll=0,pitch=0
   for(let i=0;i<probes.length;i++){
    let [x,z]=probes[i]
    leg.set(x,-hang,z).applyQuaternion(q)
    const X=p.x+leg.x,Z=p.z+leg.z
    let level=floor(X,Z,true,p.y)
    lift=Math.max(lift,level-leg.y)
    min=Math.min(level,min);max=Math.max(level,max)
    if(i<4){roll+=(i%2?1:-1)*level;pitch+=(i<2?1:-1)*level}
    if(!pad&&d.submerged?.(X,Z)&&!d.onCrossing?.(X,Z))result.liquid=true
   }
   result.required=lift
   result.range=Math.max(max,base)-Math.min(min,base)
   result.steep=result.range>.49
   result.tiltX=Math.atan(clamp(pitch/5.594,-.142,.142))
   result.tiltZ=-Math.atan(clamp(roll/4.112,-.142,.142))
   return result
 }
 function obstacle(p,q,agl){
   return space.sweep(p,q,agl)||space.hazard(p,q,agl,hull)
 }
 function airStart(x,z,offset){
   let h=space.ground(x,z)+offset
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const X=x+i*5.25,Z=z+j*5.25
    h=Math.max(h,floor(X,Z)+24)
   }
   return h+hang
 }
 function choose(p,reach=32){
   let best=null,step=reach
   for(const pad of pads){
    let delta=Math.hypot(pad.x-p.x,pad.z-p.z)
    if(delta>=step||p.y<pad.y(d)+.5)continue
    if(!pad.inside(p.x,p.z)&&p.y<pad.y(d)+6.52)continue
    step=delta;best=pad
   }
   return best
 }
 return {space,obstacle,contact,airStart,floor,choose}
}
export {hull as rotorFootprint}
