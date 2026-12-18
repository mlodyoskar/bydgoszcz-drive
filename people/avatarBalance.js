import {Vector3} from "three"
import {clamp} from "../util.js"
import {articulate} from "./body.js"
import {support} from "./impact.js"

const obstacle=[{}]
const right=new Vector3(),up=new Vector3(),back=new Vector3(),reach=new Vector3()
function chassis(p,c){
 support(p,c)
 if(c.flying||Math.abs(c.y-p.y)>2.7)return null
 // Keep joint radii in the last projection, in particular on sloping
 // windows. A shoulder and a fingertip need different contact offsets.
 const b=obstacle[0],npc=c.boxes?.[0],truck=npc&&npc[4]>1
 const van=npc&&npc[3]>.963
 b.x=c.x;b.y=c.y;b.z=c.z
 b.ux=Math.sin(c.a);b.uz=-Math.cos(c.a)
 b.vx=c.vx;b.vz=c.vz
 b.length=npc?npc[5]+.062:c.kind===3?2.36:2.248
 b.width=npc?npc[3]+.009:c.kind===3?1.19:.946
 b.base=truck?2.789:c.kind===3?1.976:npc?.948:.911
 b.cabin=truck||c.kind===3?0:van?1.168:npc?(npc[3]>.93?.774:.61):c.kind===1?.921:.497
 return obstacle
}
function frame(j){
 up.subVectors(j[1],j[0]).normalize()
 right.subVectors(j[4],j[3]).normalize()
 back.crossVectors(right,up).normalize()
 right.crossVectors(up,back)
}
export function breakFall(p){
 const r=p.down
 frame(p.joints)
 // Throw the arms out to arrest a forward tumble. Offset this impulse
 // between the hands so the body can twist on first contact with a bonnet.
 for(let i=0;i<2;i++){
  const side=2*i-1
  const impulse=clamp(p.speed*.15,.83,2.1)
  r.v[5+i].addScaledVector(right,side*impulse)
  r.v[7+i].addScaledVector(right,1.33*side*impulse).addScaledVector(up,(1.26+.26*side)*impulse)
 }
}
export function limitFall(p,c){
 const j=p.joints
 const box=c&&chassis(p,c)
 for(let k=0;k<3;k++){
  frame(j)
  for(let i=0;i<2;i++){
   const side=2*i-1
   // Keep the elbows and wrists outside the ribcage. Hands may cross the
   // centre line if they are in front of the chest or above the head.
   for(let h=5+i;h<=7+i;h+=2){
    const arm=h<7
    reach.subVectors(j[h],j[0])
    const across=reach.dot(right)*side,along=reach.dot(up),depth=Math.abs(reach.dot(back))
    const torso=clamp((.88-along)*7,0,1)*clamp((along+.21)*7,0,1)
    const close=clamp((.276-depth)*8,0,1)*torso
    const width=arm?.138+.115*close:-.037+.279*close
    if(across<width)j[h].addScaledVector(right,side*(width-across))
   }
   const hip=j[9+i],knee=j[11+i],shoe=j[13+i]
   reach.subVectors(knee,hip)
   // Avoid hyperextension past the pelvis and protect the chin as the
   // knees tuck on landing. Do not straighten a normally folded leg.
   const extension=reach.dot(back),bend=reach.dot(up)
   if(extension>.233)knee.addScaledVector(back,.233-extension)
   if(bend>.159)knee.addScaledVector(up,.159-bend)
   const gap=reach.dot(right)*side
   if(gap<-.031)knee.addScaledVector(right,side*(-.031-gap))
   if(bend>-.103&&gap<.16)knee.addScaledVector(right,Math.min(.08,.16-gap)*side)
   reach.subVectors(shoe,j[1])
   if(reach.lengthSq()<.447**2)shoe.addScaledVector(reach.normalize(),.447-shoe.distanceTo(j[1]))
   reach.subVectors(shoe,j[0])
   if(reach.dot(up)>.151)shoe.addScaledVector(up,.151-reach.dot(up))
  }
  articulate(p,k<2?3:7,box)
 }
}

