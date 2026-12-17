import {clamp,lerp,near} from "./util.js"
// Reintroduce the street profile through a temporary work site. Blend into
// the measured banks, preserving survey heights at the two junctions.
export function portStreet(grid,N){
  for(let z=-92;z<=-8;z+=4)for(let x=-168;x<=-124;x+=4){
    const q=near(x,z,-137.7,-80.5,-152.1,-17.5)
    let w=clamp((11.68-Math.sqrt(q.d))/6.9,0,1)
    if(!w)continue
    const index=((z+10080)>>2)*N+((x+9120)>>2)
    const height=38.595-1.11*q.t+1.692*q.t*q.t
    grid[index]=Math.round(lerp(grid[index],height*25,w*w*(3-2*w)))
  }
}
// Karmelicka ends in a lower service bay below the courtyard.
// The upper plaza must stop at the retaining edge, not rise across it.
export function lowerBay(x,z,height){
  if(x<=-38||x>=6||z<=54||z>129)return height
  const dx=x+4.8+.1995*(z-58.4)
  const reach=clamp((z-54)/8,0,1)
  const overlap=clamp((8.4-Math.abs(dx))/4.3,0,1)
  const apron=clamp((8.72-Math.abs(z-113.22))/4.94,0,1)*clamp((x+38)/6,0,1)*clamp((-7-x)/5.5,0,1)
  const w=Math.max(overlap,apron)*reach*clamp((129-z)/6.7,0,1)
  if(!w)return height
  let along=Math.min(z,113.22)-58.4
  let target=37.596-.0668*along+.000257*along*along
  if(z>113.22)target-=.0394*(z-113.22)
  return lerp(height,target,w*w*(3-2*w))
}
