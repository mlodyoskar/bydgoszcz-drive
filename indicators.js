import {clamp} from "./util.js"

// Brake lights and destination signs share a tile buffer. A vehicle
// outside the frustum can change both before its next GPU upload.
export function tileChanges(attr,indices){
 const patches=[]
 for(const i of indices){
   const last=patches[patches.length-1]
   // A few hundred extra bytes are cheaper than separate GL calls.
   if(last&&i-last.start-last.count<=128)last.count=i-last.start+1
   else patches.push({start:i,count:1})
 }
 return ()=>{
   if(!patches.length)return
   attr.clearUpdateRanges()
   for(const p of patches)attr.addUpdateRange(p.start,p.count)
   attr.needsUpdate=true
 }
}

// Add amber strips inside the existing running-light housings. The six
// car bodies already have the exact face and corner positions in their
// batch, including the taller lamps of the van and SUV.
export function lenses(g){
 const lights=[]
 const {idx,xyz}=g.buffer
 const point=i=>[xyz[5*i],xyz[5*i+1],xyz[5*i+2]]
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
 const end=g.count
 for(let i=6;i<end-17;i+=3){
  if(idx[i-1]===idx[i]||idx[i]!==-27&&idx[i]!==-28)continue
  if(idx[i-6]>-53||idx[i-6]<-55)continue
  const side=Math.sign(xyz[(i-5)*5]),front=Math.sign(xyz[(i-5)*5+2])
  const first=g.count
  function strip(k,lo,hi){
   const a=point(k),b=point(k+1),c=point(k+2),d=point(k+5)
   function pos(t,h){
    const p=mix(mix(a,d,h),mix(b,c,h),t)
    p[0]+=.004*side;p[2]+=.004*front
    return p
   }
   g.quad(pos(lo,.129),pos(hi,.16),pos(hi,.551),pos(lo,.498),-20,0x331906)
  }
  for(let n=0;n<4;n++)strip(i-6,.214+n*.194,.389+n*.194)
  strip(i+6,.017,.962)
  strip(i+12,.016,.944)
  lights.push({side,first,count:g.count-first})
 }
 return lights
}

export function indicator(car){
 const {leg,next}=car
 if(car.free||!leg)return 0
 // Maintain the signal through the exit arc before cancelling it.
 if(car.blinkExit===leg&&car.t<leg.reach+1.23)return car.indicator
 if(!next||next.turn<.39)return 0
 if(car.blinkExit!==next&&car.s.len-car.t>clamp(5.3+2.55*car.speed,11,38))return 0
 const node=leg.dir>0?leg.s.b:leg.s.a
 const exit=leg.s.circle&&!next.s.circle
 if(leg.s.circle&&next.s.circle)return 0
 if(!exit&&next.turn<.91&&next.s.name===leg.s.name&&
    !node.drives?.some(path=>path.s!==leg.s&&path.s!==next.s))return 0
 car.blinkExit=next
 return exit?1:Math.sign(leg.ux*next.uz-leg.uz*next.ux)
}

// Share the signal clock across clients. The 0.8 s cycle divides its
// wrap interval exactly. Upload only the changed lens colours.
export function blink(car,time,slot){
 const lit=car.indicator&&((1.25*time+slot*.173)%1)<.53?car.indicator:0
 if(lit===car.litSide)return
 car.litSide=lit
 const colors=car.lampColors
 colors.clearUpdateRanges()
 for(const {side,first,count} of car.lenses){
  const on=side===lit
  for(let i=first*3;i<3*(first+count);i+=3){
   colors.array[i]=on?65535:2170
   colors.array[i+1]=on?17320:638
   colors.array[i+2]=on?201:119
  }
  colors.addUpdateRange(first*3,count*3)
 }
 colors.needsUpdate=true
}

