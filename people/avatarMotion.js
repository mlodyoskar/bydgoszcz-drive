import {Vector3,Quaternion,Euler} from "three"
import {TAU,clamp,lerp} from "../util.js"
import {skeleton,stand,stride} from "./body.js"
import {board} from "./avatarAccess.js"

const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t))
const ramp=(t,a,b)=>ease((t-a)/(b-a))
const parent=[0,0,1,1,1,3,4,5,6,0,0,9,10,11,12,13,14]
const right=new Vector3(),up=new Vector3(),front=new Vector3()
const q=new Quaternion(),euler=new Euler(),target=new Vector3(),pole=new Vector3(),dir=new Vector3()
const saved=skeleton(),work=skeleton(),airPose=skeleton()
const v=new Vector3(),old=new Vector3(),axis=new Vector3()

// Blend rotations along the joint tree. A straight interpolation of world
// points collapses a limb on the way from hanging to a horizontal dive.
export function blendPose(p,source,t,offset){
 const j=p.joints
 for(let i=0;i<j.length;i++)saved[i].copy(j[i])
 j[0].copy(source[0]).add(offset).lerp(saved[0],t)
 for(let i=1;i<j.length;i++){
  const k=parent[i]
  v.subVectors(saved[i],saved[k])
  old.subVectors(source[i],source[k])
  const a=old.length(),b=v.length()
  if(a<.001||b<.001){j[i].copy(old).lerp(v,t).add(j[k]);continue}
  old.multiplyScalar(1/a);v.multiplyScalar(1/b)
  const dot=old.dot(v)
  if(dot<-.69){
   axis.crossVectors(old,v)
   if(axis.lengthSq()<.0001)axis.set(Math.cos(p.a),0,Math.sin(p.a))
   old.applyAxisAngle(axis.normalize(),Math.acos(clamp(dot,-1,1))*t)
  }else old.lerp(v,t).normalize()
  j[i].copy(j[k]).addScaledVector(old,lerp(a,b,t))
 }
}
export function stepSpan(speed){
 return stride(speed)+Math.max(0,speed-3.3)*.417
}
function orientation(p,pitch=0,bank=0,yaw=0){
 q.setFromEuler(euler.set(-pitch,-p.a-yaw,-bank,"YZX"))
 right.set(1,0,0).applyQuaternion(q)
 up.set(0,1,0).applyQuaternion(q)
 front.set(0,0,-1).applyQuaternion(q)
}
function local(out,x,y,f){
 return out.copy(right).multiplyScalar(x).addScaledVector(up,y).addScaledVector(front,f)
}
function point(p,out,x,y,f){
 const c=Math.cos(p.a),s=Math.sin(p.a)
 return out.set(p.x+c*x+s*f,p.y+y,p.z+s*x-c*f)
}
function bone(p,index,x,y,f){
 return local(p.joints[index],x,y,f).add(p.joints[0])
}
function torso(p,x,y,f,pitch,bank=0,twist=0,nod=.035,neck=.197){
 orientation(p,pitch,bank,twist)
 point(p,p.joints[0],x,y,f)
 bone(p,1,0,.518,0)
 bone(p,2,0,.518+neck,nod)
 for(let i=0;i<2;i++){
  const s=i*2-1
  bone(p,3+i,s*.186,.51,0)
  bone(p,9+i,s*.095,0,0)
 }
}
function solve(j,a,b,c,l,r){
 const length=clamp(dir.subVectors(target,j[a]).length(),.115,l+r-.002)
 dir.normalize()
 pole.addScaledVector(dir,-pole.dot(dir))
 if(pole.lengthSq()<.0001)pole.copy(up).addScaledVector(dir,-up.dot(dir))
 const u=(l*l+length*length-r*r)/(2*length)
 j[b].copy(j[a]).addScaledVector(dir,u).addScaledVector(pole.normalize(),Math.sqrt(Math.max(0,l*l-u*u)))
 j[c].copy(j[a]).addScaledVector(dir,length)
}
function arm(p,i,x,y,f,dx,dy,df){
 local(target,x,y,f).add(p.joints[0])
 local(pole,dx,dy,df)
 solve(p.joints,3+i,5+i,7+i,.318,.296)
}
function toe(p,i,pitch,spread=0){
 const co=Math.cos(pitch),si=Math.sin(pitch)
 local(p.joints[15+i],spread,.177*si-.049*co,.177*co+.049*si).add(p.joints[13+i])
}
function leg(p,i,x,y,f,pitch,out=.123){
 const side=2*i-1
 local(target,x,y,f).add(p.joints[0])
 local(pole,side*out,0,1)
 solve(p.joints,9+i,11+i,13+i,.433,.433)
 toe(p,i,pitch,.012*side)
}
function placedLeg(p,i,x,y,f,pitch,out=.123){
 const side=2*i-1
 point(p,target,x,y,f)
 local(pole,side*out,0,1)
 solve(p.joints,9+i,11+i,13+i,.433,.433)
 toe(p,i,pitch,.013*side)
}
function ground(p,x,f){
 if(!p.sole)return 0
 point(p,target,x,0,f)
 const h=p.sole(target.x,target.z,p.deck)-p.y
 return Math.abs(h)<.237?h:0
}

// In a sprint the support interval shrinks, the heel comes up behind
// the pelvis and the knee leads the returning foot. Arm drive opposes
// the leading knee, with an independent bend at the elbow.

const steps=[{},{}]
function sprint(p,state){
 const wave=TAU*p.phase,speed=p.speed,span=stepSpan(speed)
 const power=ramp(speed,2.4,6.6),stance=clamp(.758/span,.205,.405)
 const bank=clamp((state.bank||0)+p.turn*.049,-.235,.235)
 const sway=-.026*Math.sin(wave)+.08*bank
 const bounce=.5-.5*Math.cos(2*wave-1.42)
 let h=.836+.092*bounce+.018*power
 for(let i=0;i<2;i++){
  const k=steps[i],s=2*i-1,t=(p.phase+i*.5)%1
  const lift=clamp((t-stance)/(1-stance),0,1)
  const mid=Math.sin(Math.PI*lift)
  const push=.292-span*Math.min(t,stance)
  // Heel contact, flat midfoot, then push-off from the ball of the foot.
  // The airborne Hermite arc meets both contacts at road speed.
  const roll=.116*(1-ramp(t,0,.076))-1.02*ramp(t,.095,stance+.065)
   +1.02*ramp(lift,.413,.964)+.116*ramp(lift,.78,1)
  const pivot=roll>0?-.081:.194,si=Math.sin(roll),co=Math.cos(roll)
  const travel=pivot*(1-co)-.094*si
  const recovery=span*lift*(1-lift)*(1-stance)*(2*lift-1)
   -mid*mid*(.171+.104*Math.sin(TAU*lift))
  k.x=s*(.088+.021*mid)+sway*.56
  k.f=push+span*stance*ease(lift)+recovery+travel
  k.roll=roll;k.hip=-s*.052*Math.cos(wave-.27)
  k.y=ground(p,k.x,k.f-travel)+.094*co-pivot*si+mid*mid*(.346+.126*power)*(1.36-.98*lift)
  const gap=(s*.095+sway-k.x)**2+(k.hip-k.f)**2
  // Retain a little flex in the knee. In the swing phase carry the shoe
  // higher instead of dropping the whole body prematurely for ground contact.
  const reach=Math.sqrt(Math.max(.04,.859**2-gap))
  const excess=Math.max(0,h-reach-k.y)
  const amount=excess+Math.max(0,.026-Math.abs(h-reach-k.y))**2/.104
  const flex=ramp(lift,.012,.16)*(1-ramp(lift,.971,1))
  k.y+=flex*amount
  h-=(1-flex)*amount
 }
 torso(p,sway,h,0,.154+.119*power+.03*bounce,bank,-.124*Math.cos(wave-.62))
 p.headPitch=.112+.084*power
 const j=p.joints
 orientation(p)
 for(let i=0;i<2;i++){
  const s=i*2-1,k=steps[i]
  point(p,j[9+i],s*.095+sway,h,k.hip)
  placedLeg(p,i,k.x,k.y,k.f,k.roll)
  // The ground solver treats toe height as measured from the sole.
  local(j[15+i],0,.177*Math.sin(k.roll)-.049,.177*Math.cos(k.roll)).add(j[13+i])
  const a=s*Math.cos(wave-.56),swing=.89*a-.29
  const b=swing+1.12+.55*Math.max(a,0)
  const elbow=j[5+i]
  local(elbow,s*.066,-.307*Math.cos(swing),.307*Math.sin(swing)).add(j[3+i])
  local(j[7+i],-s*.077,-.284*Math.cos(b),.284*Math.sin(b)).add(elbow)
 }
}

// A feet-first entry. Gather both knees after clearing a ledge, open
// the arms to balance, then draw them in and point the toes on descent.
// Use time to the surface so the pose also works from lower banks.
function waterJump(p,state){
 const vy=state.vy||0,h=Math.max(0,state.agl??0)
 const seconds=state.agl==null?Math.max(0,.84+.065*vy):
  (Math.sqrt(vy*vy+23.66*h)+vy)/11.83
 const spread=ramp(seconds,.09,.625)
 const tuck=ramp(seconds,.313,.851)*ramp(vy,-8,-3.4)
 const twist=p.lead*spread
 torso(p,0,.998-.084*spread-.137*tuck,0,
  .012+.136*spread+.197*tuck,p.turn*.037*spread,twist*.077)
 p.headPitch=-.053-.105*spread+.065*tuck
 for(let i=0;i<2;i++){
  const side=i*2-1,offset=side*twist
  arm(p,i,side*(.237+.419*spread),-.064+.442*spread-.125*offset,
   .054+.199*spread-.193*offset,side*.53,-.42,-.88)
 }
 orientation(p)
 for(let i=0;i<2;i++){
  const side=i*2-1,offset=side*twist
  leg(p,i,side*(.073+.057*spread),-.86+.121*spread+.285*tuck+.052*offset,
   .047+.064*spread+.138*offset,-.71+.245*spread+.103*offset,.071+.137*spread)
 }
}

function jump(p,state){
 const water=ease(p.waterBlend)
 if(water===1)return waterJump(p,state)
 const ascent=ramp(state.vy||0,-2.8,3.8)
 const tuck=ramp(p.age,0,.22)*(.46+.54*(1-ramp(-(state.vy||0),1.25,4.7)))
 const lead=p.lead
 torso(p,0,.91-.092*tuck,0,.14+.144*tuck,p.turn*.042,lead*.125*tuck)
 p.headPitch=.086+.08*tuck
 for(let i=0;i<2;i++){
  const side=2*i-1,front=side===lead
  leg(p,i,side*(.124+.044*tuck),-.783+tuck*(front?.39:.24),
   front?.057+.249*tuck:-.041-.286*tuck,front?-.11-.189*tuck:-.36-.31*tuck)
  if(front){
   // The trailing arm swings back from the shoulder. Keep its elbow
   // behind the palm even when the arm opens for balance on descent.
   const swing=-1.173+.506*(1-ascent),elbow=p.joints[5+i]
   local(elbow,side*.094,-.304*Math.cos(swing),.304*Math.sin(swing)).add(p.joints[3+i])
   local(p.joints[7+i],side*(.039+.089*(1-ascent)),-.249,.108+.053*ascent).add(elbow)
  }else arm(p,i,side*(.264+.194*(1-ascent)),.451+.27*ascent,.362,side*.62,-.91,-.62)
 }
 if(water>0){
  const head=p.headPitch
  for(let i=0;i<17;i++)airPose[i].copy(p.joints[i])
  waterJump(p,state)
  p.headPitch=lerp(head,p.headPitch,water)
  blendPose(p,airPose,water,v.set(0,0,0))
  return
 }
 // Match the touchdown foot and its backwards speed before landing.
 // This keeps a running jump on stride instead of putting both feet
 // flat on the ground while the root is still travelling at sprint pace.
 const vy=state.vy||0
 if(vy<-.51&&state.agl!=null){
  const seconds=2*state.agl/(Math.sqrt(vy*vy+23.66*state.agl)-vy)
  const contact=1-ramp(seconds,.011,.217)
  if(contact>0){
   const head=p.headPitch,phase=p.phase
   for(let i=0;i<17;i++)airPose[i].copy(p.joints[i])
   p.phase=(2+(p.lead<0?0:.5)-seconds*p.speed/stepSpan(p.speed))%1
   p.freeFeet=false
   if(p.speed>2.55)sprint(p,state)
   else {stand(p);p.headPitch=.035}
   p.headPitch=lerp(head,p.headPitch,contact)
   blendPose(p,airPose,contact,v.set(0,0,0))
   p.phase=phase
  }
 }
}

function walk(p,state){
 p.freeFeet=false
 const fast=p.mode==="run"||p.mode==="land"&&p.speed>2.55
 // The sprint solver owns both feet. Keeping the walking contacts alive
 // here pins an unseen shoe to the pavement metres behind the runner.
 // Start a fresh plant when we return to the walking speed range.
 if(fast&&p.speed>=2.77){
  p.gait=null
  sprint(p,state)
  return
 }
 stand(p)
 const j=p.joints
 if(p.mode==="idle"){
  const t=p.life,weight=.5+.5*Math.sin(t*1.07+p.appearance)
  const breath=Math.sin(t*2.7+p.appearance)
  orientation(p)
  for(let i=0;i<2;i++){
   const k=i===0?weight:1-weight,side=i*2-1
   const drop=.009*k+.009*(i?1:0)
   j[3+i].y-=drop
   local(v,side*(.014+.011*k),-.5*drop,.013*side+.009*breath)
   j[5+i].add(v)
   local(v,side*(.013+.018*k),.005*k-.9*drop+.006*Math.sin(t*1.93+i),side*.023+.012*breath)
   j[7+i].add(v)
  }
  j[2].y-=.011+.005*weight
  p.headPitch=.025*Math.sin(t*1.73)-.046*weight
  return
 }
 if(fast){
  const mix=ramp(p.speed,1.81,2.77)
  if(!mix)return
  if(mix<1)for(let i=0;i<17;i++)work[i].copy(j[i])
  sprint(p,state)
  if(mix<1)blendPose(p,work,mix,v.set(0,0,0))
 }
 if(p.mode==="wade"){
  const wave=TAU*p.phase
  const depth=clamp(state.depth??(state.waterY!=null?state.waterY-p.y:.46),0,1.3)
  const effort=ramp(depth,.042,1.067)
  const walking=ramp(p.speed,.02,.78)
  orientation(p)
  for(let i=0;i<2;i++){
   const side=2*i-1,lift=Math.max(0,side*Math.sin(wave))*walking
   target.copy(j[13+i]);v.copy(target)
   target.y+=(.037+.174*depth)*lift*lift
   local(pole,side*.17,0,1)
   solve(j,9+i,11+i,13+i,.433,.433)
   j[15+i].add(j[13+i]).sub(v)
   const rear=side*Math.cos(wave)*walking
   // Leave the hands low near the shallows; open the arms for balance
   // once the thighs start meeting the resistance of the current.
   const breadth=.247+.305*effort+.021*Math.sin(p.life*3.13+i)
   arm(p,i,side*breadth,-.045+.354*effort+.071*rear,.112+.194*rear,
    side*.41,-1,-.63)
  }
  p.headPitch=-.089-.09*effort
 }
}

// Preserve the two-foot stance at line release. Let the knees absorb
// the weight, then transfer to the player's walking or running stride.
function release(p,t,sink){
 const weight=1-ramp(t,.119,.916)
 if(!weight)return
 const head=p.headPitch
 for(let i=0;i<17;i++)airPose[i].copy(p.joints[i])
 torso(p,0,.917-sink,-.384*sink,.03+1.61*sink)
 p.headPitch=lerp(head,.022+sink*.87,weight)
 orientation(p)
 for(let i=0;i<2;i++){
  const side=2*i-1,x=side*.129,f=.078-.079*side
  placedLeg(p,i,x,.094+ground(p,x,f),f,0,.16)
  if(p.jetLanding)arm(p,i,side*(.355+.293*sink),.22-.138*t,.277+.165*sink,side,-.93,-.62)
  else arm(p,i,side*(.424+.293*sink),.656-.178*t,.298+.383*sink,side,-.57,-.66)
 }
 blendPose(p,airPose,weight,v.set(0,0,0))
}

function land(p,state){
 const t=state.progress??p.age/.36
 const absorb=ramp(t,0,.26)*(1-ramp(t,.28,1))
 const brace=1-ramp(t,.42,1),sink=absorb*(.154+.079*clamp((state.landing||state.impact||4)/8,0,1))
 if(p.landingStride){
  walk(p,state)
  const j=p.joints
  const settle=sink*lerp(.85,.51,ramp(p.speed,1.5,6.6))
  for(let i=0;i<=10;i++)j[i].y-=settle
  orientation(p)
  for(let i=0;i<2;i++){
   const side=2*i-1
   const air=ramp(j[13+i].y-p.y,.224,.348)
   j[13+i].y-=air*settle
   j[15+i].y-=air*settle
   if(air===1)j[11+i].y-=settle
   else{
    target.copy(j[13+i])
    local(pole,side*.13,0,1)
    solve(j,9+i,11+i,13+i,.433,.433)
   }
   j[5+i].addScaledVector(right,side*settle*.51)
   j[7+i].addScaledVector(right,side*settle)
  }
  p.headPitch+=settle*.61
  if(p.flared)release(p,t,sink)
  return
 }
 torso(p,0,.923-sink,0,.035+1.49*sink+.061*brace,0,0)
 p.headPitch=.054+sink*.72
 for(let i=0;i<2;i++){
  const side=i*2-1,x=side*(.102+.076*brace),f=side*p.lead*(.056+.07*brace)
  orientation(p)
  placedLeg(p,i,x,.094+ground(p,x,f),f,0,.19)
  arm(p,i,side*(.213+.294*brace),-.076+.267*brace,.027+.21*absorb,
    side*.95,-.63,-.83)
 }
 if(p.flared)release(p,t,sink)
}

function water(p,state){
 const t=p.phase*TAU
 const stroke=ramp(p.speed,.17,1.08)
 const water=(state.waterY??p.y+1.4)-p.y
 const pulse=.027*Math.sin(t+.63)+.012*Math.sin(2*t)
 const pitch=lerp(.27,1.286,stroke)+.072*Math.cos(t)
 const hips=water-lerp(.535,.165,stroke)+pulse
 torso(p,0,hips,-.218*stroke,pitch,.052*Math.sin(t),0,
   lerp(.018,-.133,stroke),lerp(.197,.148,stroke))
 p.headPitch=.115+.735*stroke+.052*Math.sin(t)
 for(let i=0;i<2;i++){
  const side=i*2-1
  // Symmetric breaststroke, with a shorter in-sweep and a glide after
  // the kick. At rest transition to sculling and alternating knee lifts.
  const catchHand=ramp(p.phase,.032,.31)
  const press=ramp(p.phase,.236,.493),returning=ramp(p.phase,.54,.886)
  const reach=1-press+returning
  const spread=catchHand*(1-ramp(p.phase,.353,.557))
  const depth=.075+.279*press-.286*returning
  const x=lerp(.52+.087*Math.sin(t*2),.083+.478*spread,stroke)
  const y=lerp(.526+.103*Math.cos(t*2+side*.37),.515+.557*reach,stroke)
  const f=lerp(.173+.145*Math.cos(t*2),depth,stroke)
  arm(p,i,side*x,y,f,side,-.462,.221)
  const fold=ramp(p.phase,.13,.462)*(1-ramp(p.phase,.499,.763))
  const push=ramp(p.phase,.396,.628)*(1-ramp(p.phase,.635,.86))
  const lift=.5+.5*side*Math.sin(t)
  leg(p,i,side*lerp(.201,.098+.261*push,stroke),
   lerp(-.802+.23*lift,-.846+.378*fold+.078*push,stroke),
   lerp(.328*lift-.108,-.052-.128*fold,stroke),-.97-.414*stroke+.87*fold,.59+.72*fold)
 }
}

// A raised rail needs a second pull after reaching the dock. Work in
// rail space so both hands can stay planted while the root rises. Lead
// with one knee, swing the trailing shoe clear, then absorb the drop.
function vault(p,state){
 const t=clamp(state.progress??p.age/1.95,0,1),lip=state.lip
 const z=(lip.x-p.x)*Math.sin(p.a)-(lip.z-p.z)*Math.cos(p.a)
 const y=lip.y-p.y
 const reach=ramp(t,.023,.278),pull=ramp(t,.257,.508)
 const tuck=ramp(t,.426,.656),over=ramp(t,.544,.78)
 const land=ramp(t,.75,.913),settle=ramp(t,.935,1)
 const spring=ramp(t,.855,.94)*(1-settle),balance=ramp(t,.775,.935)
 // The root is still easing down when the feet touch. Project the last
 // part of the drop to keep each shoe planted as the knees compress.
 const descent=ramp(t,.63,1)
 const deck=descent>.4?(descent-1)*clamp((y+.09)/descent,1.02,1.38):0
 const pitch=.256+.826*pull-.829*over+.177*spring-.21*settle
 const gap=lerp(Math.max(.552,z+.147),.517,reach)-.287*pull-.596*over
 const f=lerp(z-gap,0,ramp(t,.682,.905))
 const lift=Math.min(1.233,y-.465+.663*pull+.367*tuck)
 const brace=.556+.323*land-.216*spring+.043*ramp(t,.87,.94)
 const height=lerp(lift,brace,ramp(t,.594,.729))
 torso(p,.062*tuck*(1-land),height,f,pitch,.092*tuck*(1-land),
  -.122*Math.sin(Math.PI*over),-.013+.036*over,.192)
 p.headPitch=.357*pull*(1-land)+.112*spring
 p.plant=ramp(t,.118,.218)*(1-ramp(t,.528,.667))
 orientation(p)
 for(let i=0;i<2;i++){
  const side=i*2-1,early=i===0
  const release=ramp(t,early?.516:.573,early?.695:.773)
  // Brace one hand on the middle rail as the other reaches the top.
  const lower=early?0:ramp(p.joints[3+i].y-lip.y,-1.074,-.893)*(1-ramp(t,.216,.263))
  const transfer=ramp(t,early?.124:.226,early?.252:.315)
  const grasp=ramp(t,early?.273:.309,early?.327:.348)
  const grip=lerp(-.468,.16,transfer)-.043*grasp
  point(p,target,side*.318,y+grip,z-.053-.184*(1-grasp-lower))
  local(v,side*(.452-.204*settle),.114-.188*settle,
   -.227+.516*balance-.178*settle).add(p.joints[0])
  target.lerp(v,release)
  local(pole,side*(.7+.57*release),-.362-.42*release,-1+.456*release)
  solve(p.joints,3+i,5+i,7+i,.318,.296)
  const fold=ramp(t,early?.284:.342,early?.564:.658)
  const swing=ramp(t,early?.519:.573,early?.708:.782)
  const drop=ramp(t,early?.674:.751,early?.866:.926)
  const step=lerp(f-.296,z-.366,fold)
  const forward=lerp(step,z+.611-side*.081,swing)
  const raised=lerp(height-.728,Math.min(y+.273,height-.223),fold)
  const plant=ramp(t,early?.835:.878,early?.919:.946)
  const ankle=lerp(raised,.094+deck*plant,drop)
  const flare=Math.sin(Math.PI*fold)+.63*fold*(1-drop)
  placedLeg(p,i,side*(.122+.115*flare),ankle,forward,
   lerp(-.917,-.078,fold)+.078*drop,.185+1.861*flare)
 }
}

function bankEdge(p,state){
 const t=clamp(state.progress??p.age,0,1),edge=state.lip
 const c=Math.cos(p.a),s=Math.sin(p.a)
 const distance=edge?(edge.x-p.x)*s-(edge.z-p.z)*c:.79-1.11*t
 const floor=edge?edge.y-p.y:1.55*(1-t)
 const haul=ramp(t,.135,.501),rise=ramp(t,.605,1)
 // First pull the chest up the vertical face. Leave space below the
 // hips for a tucked knee, then transfer weight onto the leading shoe.
 const y=-.407+.523*haul+.256*ramp(t,.437,.693)+.549*rise
 const height=Math.min(1.259+.09*Math.sin(Math.PI*t),floor+y)
 const reach=lerp(Math.max(.47,distance+.171),.377,ramp(t,0,.25))
 const gap=reach-.206*ramp(t,.171,.484)-.128*ramp(t,.468,.674)-.433*rise
 const f=clamp(distance-gap,-.458,.617)
 const pitch=.452+.707*ramp(t,.138,.511)-1.119*rise
 torso(p,0,height,f,pitch,-.064*Math.sin(t*Math.PI),0,-.076+.108*rise,.183)
 p.headPitch=.357*(1-rise)
 p.plant=ramp(t,.056,.17)*(1-ramp(t,.558,.695))
 orientation(p)
 for(let i=0;i<2;i++){
  const side=2*i-1,early=i===0
  const free=ramp(t,early?.462:.609,early?.762:.864)
  point(p,target,side*.326,floor+.092,distance+.106)
  local(v,side*(.239+.174*(1-rise)),-.061+.22*(1-rise),.118).add(p.joints[0])
  target.lerp(v,free)
  local(pole,side*.919,.038,-1)
  // The hand bends at the wrist and lies flat on the lip under load.
  solve(p.joints,3+i,5+i,7+i,.318,.296)
  const tuck=ramp(t,early?.273:.472,early?.581:.755)
  const plant=ramp(t,early?.506:.687,early?.733:.939)
  const toeDown=lerp(-1.046,.01,tuck)
  const high=Math.min(floor+.163,height-.148)
  const ankle=lerp(lerp(height-.744,high,tuck),floor+.094,plant)
  const back=lerp(f-.289,distance-.253,tuck)
  const step=lerp(back,distance+.391-side*.09,plant)
  const splay=ramp(t,early?.17:.442,early?.44:.636)*(1-plant)
  placedLeg(p,i,side*(.114+.121*splay),ankle,step,toeDown,.18+3.16*splay)
 }
}

function jetpack(p,state){
 const agl=state.grounded?0:state.agl??Infinity,vy=state.vy||0
 const air=ramp(agl,.034,.93+clamp(-vy,0,9)*.117)
 const bank=clamp(state.bank||0,-.62,.62)*air
 const thrust=clamp(state.thrust??.48,0,1),boost=clamp(state.boost||0,0,1)
 const pitch=lerp(.03,clamp(state.pitch||0,-.46,.46),air)
 const climb=clamp(vy*.083,-1,1),speed=ramp(p.speed,1.3,25)
 const load=air*(.43*thrust+.34*boost+.23*climb)
 const float=.01*Math.sin(2.57*p.life)+.004*Math.sin(4.05*p.life)
 const h=.917+.035*load+float*air
 torso(p,0,h,0,pitch,bank,0,.026-.049*speed)
 p.headPitch=.76*pitch+.036*air+.041*boost-.088*Math.max(0,-climb)
 p.item=3
 for(let i=0;i<2;i++){
  const side=i*2-1
  // The grips are at (+/- .355, -.07, -.536) relative to the pack.
  // Solve to the middle of the closed palm and back out the wrist.
  local(target,side*.355,.22,.33).add(p.joints[0])
  local(pole,side*(.587+.104*thrust),-.94,-.44-.13*boost)
  solve(p.joints,3+i,5+i,7+i,.318,.349)
  p.joints[7+i].lerp(p.joints[5+i],.053/.349)
  // Keep the legs inside the exhaust streams. Let the inside knee
  // rise in a turn and lift the heels slightly when accelerating.
  const trail=side*(.051+.067*bank+.021*Math.sin(p.life*2.88))
  const ankle=-.751-.079*load+.054*speed+.105*side*bank+trail*.58
  const swing=-.036-.118*speed-.12*pitch-.049*climb+trail
  const forward=lerp(swing,-.039-.15*pitch,ramp(-side*bank,.052,.548))
  const foot=lerp(0,-.42-.27*thrust-.148*boost+trail,air)
  if(air===1)leg(p,i,side*.098,ankle,forward,foot,.085)
  else{
   const x=side*.129,f=.078-.079*side
   const bottom=.094+ground(p,x,f)
   point(p,v,x,bottom,f)
   local(target,side*.098,ankle,forward).add(p.joints[0]).lerp(v,1-air)
   local(pole,side*lerp(.131,.085,air),0,1)
   solve(p.joints,9+i,11+i,13+i,.433,.433)
   toe(p,i,foot,.012*side)
  }
 }
}

function fly(p,state){
 const amount=clamp(state.open??(p.mode==="chute"?1:0),0,1)
 const support=ramp(amount,.137,.706),hands=ramp(amount,.261,.75)
 const bank=clamp(state.bank||0,-.66,.66)
 const flare=clamp(state.flare||0,0,1)
 const age=p.life,flutter=.034*Math.sin(4.4*age)
 const load=Math.sin(Math.PI*support),lift=clamp((state.vy||0)*.021,-1,1)
 // Keep the continuous pitch as the first folds unroll. The arms sweep
 // out beside the shoulders on their way from tracking to a narrow dive.
 const dive=clamp(state.dive||0,0,1)*(1-ramp(amount,.061,.295))
 const close=ease(dive),sweep=Math.sin(close*Math.PI)
 // The toggles stay in the hands through the flare. Bring both feet
 // under the harness before release instead of dropping a seated
 // figure half a metre in the first few frames on the ground.
 const seconds=(state.agl??Infinity)/Math.max(1.51,-(state.vy||0))
 const brace=ramp(amount,.72,.96)*(1-ramp(seconds,.047,.59))
 const seat=lerp(-.133-.127*flare+.042*Math.sin(2.2*age),.026,brace)
 const track=lerp(1.445+flutter+.057*lift,2.965+.53*flutter,dive)
 const pitch=lerp(track,seat,support)
 torso(p,0,.903-.047*support+.077*load+.06*brace+.069*dive,0,pitch,
  bank*(.92-.43*support)*(1-.91*brace),0,
  lerp(-.087+.031*dive,.031,support),lerp(.181,.197,support))
 p.headPitch=lerp(.562+.06*Math.sin(1.61*age)+.157*dive,-.106-.054*flare,support)
 p.item=hands>.56?3:0
 for(let i=0;i<2;i++){
  const side=2*i-1
  const pull=Math.max(flare,clamp(side*bank/.6,0,1))
  const wind=.032*Math.sin(11*age+side*2.6)+.015*Math.sin(18*age+i)
  const x=lerp(.606+.041*side*bank,.381+.043*pull,hands)
  const y=lerp(.819+wind,.983-.327*pull,hands)
  const f=lerp(-.073+wind+.13*side*bank,.235+.046*pull,hands)
  arm(p,i,side*(lerp(x,.289+.037*side*bank,close)+.307*sweep),
   lerp(y,-.057+wind*.31,close),lerp(f,.038+wind*.44,close),side,-.572,-.44-.23*hands)
  const knees=.068*side*Math.sin(3.47*age)+.079*load
  const h=lerp(-.655+.064*side+.153*flare+.43*knees,-.815+.005*side,brace)
  const reach=lerp(.365+.068*side+.21*flare,.078-.079*side,brace)
  const toe=lerp(-.39-.107*side+.126*flare,0,brace)
  const width=lerp(.353+.028*side,.127+.044*side*bank,dive)
  const stretch=lerp(-.721+knees,-.851+.085*knees,dive)
  const trail=lerp(-.235+.062*side-.049*bank,.017+.047*side,dive)
  leg(p,i,side*lerp(width,.152-.023*brace,support),
   lerp(stretch,h,support),lerp(trail,reach,support),
   lerp(-1.07+.15*side-.106*dive,toe,support),.31-.148*brace-.194*dive)
 }
}


// Hinge, travel, outer latch, inner pull, then release recess, measured
// from the three cabin meshes in the parked car's local coordinates.
const doors=[
 [.893,-.895,1.237,.933,.752,.37,.681,.628,.134,.725,.639,-.424],
 [.978,-.832,1.285,.970,.762,.1,.713,.629,-.137,.758,.646,-.515],
 [.902,-.882,1.264,.917,.721,.381,.677,.625,.067,.722,.636,-.443]
]
function handhold(p,state,i,t,side,door,inside){
 const car=p.car,shape=doors[car?.vehicle??car?.kind??0]
 if(!car||car.flying||!shape)return
 const trail=car.vehicle===1
 const wheel=door<0&&inside?ramp(t,.216,.479):door<0?ramp(t,.814,.96):0
 const active=inside?ramp(t,.003,.088)*(1-ramp(t,.182,.332)):
   ramp(t,.254,.369)*(1-ramp(t,.839,.971))
 const mix=Math.max(active,wheel)
 if(!mix)return
 const j=p.joints
 const u=state.door??ramp(Math.min(t,1-t),0,.26)
 const co=Math.cos(u*shape[2]),si=Math.sin(u*shape[2])
 const shift=ramp(t,.342,.65)
 const latch=(n)=>inside?shape[n+3]:lerp(shape[n+6],shape[n+9],shift)
 const off=latch(0)-shape[0],along=latch(2)-shape[1]
 const x=lerp(door*(shape[0]+co*off+si*along),-.376+side*.157,wheel)
 const y=lerp(latch(1),.819,wheel)+(trail?.36:0)
 const z=lerp(shape[1]-si*off+co*along,-.363,wheel)
 const c=Math.cos(car.a),s=Math.sin(car.a)
 target.set(car.x+c*x-s*z,car.y+y,car.z+s*x+c*z)
 v.subVectors(j[7+i],j[5+i]).setLength(.053).add(j[7+i])
 target.lerp(v,1-mix)
 local(pole,side*.44,-1,-.45)
 solve(j,3+i,5+i,7+i,.318,.349)
 j[7+i].lerp(j[5+i],.053/.349)
 if(mix>.7)p.item|=i+1
}
const rig={torso,solve,pole,target}
function vehicle(p,state){
 const progress=clamp(state.progress??p.age,0,1)
 const entering=p.mode==="enter",t=entering?progress:1-progress
 if(p.car&&board(p,state,t,rig))return
 const door=state.side===1?1:-1,seat=state.seat||.48
 const sit=entering?ramp(t,.14,.78):ramp(t,.17,.81)
 const settle=ramp(t,.674,.945)
 const bend=ramp(t,.025,.338)*(1-ramp(t,.644,.914))
 const turn=door*(.589*ramp(t,.268,.469)*(1-ramp(t,.545,.926))
  -.514*ramp(t,.016,.155)*(1-ramp(t,.175,.369)))
 // Duck under the door rail before moving into the seat. The collar,
 // chin and crown travel as an arc; only then face the wheel again.
 const tall=seat>1.16,reach=clamp((seat-.48)/1.02,0,1)
 const low=tall?sit:ramp(sit,.015,.698)
 const ride=seat-.48
 const height=lerp(.923,seat+.018,low)-.073*bend*(1-reach)
  -.111*ramp(t,.009,.121)*(1-ramp(t,.131,.262))
 const pitch=.047+.49*bend+.318*settle
 const head=.037+.069*low
 const f=.149*bend+.016*settle
 torso(p,-door*(.06*bend+.024*settle),height,f,pitch,-.397*door*bend,turn,head,.196-.034*low)
 p.headPitch=.271*low+.103*bend
 p.look=-door*.54*bend
 for(let i=0;i<2;i++){
  const s=i*2-1,inside=s!==door
  const swing=inside?ramp(t,.047,.555):ramp(t,.473,.943)
  const raised=Math.sin(Math.PI*swing)
  const x=s*(.096+.045*sit)+s*(inside?.388:.292)*raised-door*.028*sit
  const y=lerp(.094,.398+ride,swing)+raised*(.236+.183*reach)
  orientation(p)
  placedLeg(p,i,x,y,lerp(.064*s,.609+.039*s,swing)+.114*raised,
   -.136*raised+.21*swing,.198+.38*raised)
  // Outer hand braces against the door; the other reaches into the
  // cabin. The settled grip matches the two points on the steering rim.
  const shift=ramp(t,.053,.346)*(1-settle)
  const pull=inside?.065:.252
  const lateral=s*(.218+pull*shift-.074*settle)
  const grip=inside?.219:.319
  arm(p,i,lateral,-.068+grip*shift+.352*settle+.124*reach*bend,
   .067+.332*settle+(inside?.398:.247)*shift,s*.41,-.911,-.456)
  handhold(p,state,i,t,s,door,inside)
 }
 if(!p.car&&settle>.7)p.item=3
}

export function animate(p,state){
 p.headPitch=0;p.freeFeet=true;p.item=0;p.plant=0
 switch(p.mode){
  case "jump":return jump(p,state)
  case "land":return land(p,state)
  case "swim":return water(p,state)
  case "climb":return state.vault&&state.lip?vault(p,state):bankEdge(p,state)
  case "jetpack":return jetpack(p,state)
  case "freefall":case "chute":return fly(p,state)
  case "enter":case "exit":return vehicle(p,state)
  default:return walk(p,state)
 }
}

