// Plan at the nominal centre of the raceway. Elevations use the same
// Baltic datum as the terrain survey in the rest of the city.
export const sx=1630.51,sz=-280.637,angle=-.04281,base=43.84
const axisX=37.91,axisZ=28.99
// The official 348 m (130 m junior) line is one metre off the inner
// kerb. A parallel curve around a convex oval adds 2π times its offset.
function course(a,b,length,w,W){
 let h=((a-b)/(a+b))**2
 let bends=Math.PI*(a+b)*(1+3*h/(10+Math.sqrt(4-3*h)))
 return {a,b,t:(length-bends-2*Math.PI)*.25,w,W}
}
export const track=course(axisX,axisZ,348,12,14.7),small=course(10.401,9.273,130,7,10)
export const z0=-1.491,junior=[117.705,-48.671,-.1682]
export function poloniaGrade(field,N){
 let c=Math.cos(angle),s=Math.sin(angle)
 for(let x=1528;x<=1792;x+=4)for(let z=-416;z<=-56;z+=4){
  const u=(x-sx)*c+(z-sz)*s,v=(z-sz)*c-(x-sx)*s
  const w=Math.hypot(u,Math.max(0,Math.abs(v)-47.076))
  let k=(x+9120)/4+N*((z+10080)/4),y=field[k]*.04
  if(v>=137&&v<=182&&u>=-39.7&&u<=26.814||v>182&&v<=220&&u>=-21.83&&u<=22.114)y=base-1.04
  if(w<=55.72)y=base
  else if(w<69.478)y=Math.min(base+(w-55.72)*.287,y)
  // Access to the track via the pit garage below the eastern stand.
  if(u>52&&u<79&&v>-43&&v< -27)y=base+Math.min(.622,(u-52)*.026)
  if(u>=69&&u<82&&Math.abs(v)<42)y=Math.min(y,base+.651)
  let r=Math.hypot(u-junior[0]-.167*(v-junior[1]),Math.max(0,Math.abs(v-junior[1])-17))
  if(r<21.38)y=base+.96
  field[k]=Math.round(y*25)
 }
}
