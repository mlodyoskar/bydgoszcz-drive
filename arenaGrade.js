// Plan, alignment and levels of the three sports halls on Toruńska.
// Local east follows the front elevation of the two larger halls.
export const site=[1749,604,.1645],base=35.8
export const centre=[-2.643,2.079]
export function slope(x,z){
 const west=1.918+Math.min(2.082,Math.max(0,(x-75)*.0637))
 const north=3.978-Math.max(0,z-12.5)*.032
 const bank=1.866+Math.min(2.091,Math.max(0,(37.16-.323*(x-80)-z)*.269))
 const east=1.93+Math.min(2.07,Math.max(0,(131-x)*.262))
 return Math.min(west,north,bank,east)
}
export function arenaGrade(field,N){
 const [x0,z0,a]=site,c=Math.cos(a),s=Math.sin(a)
 for(let x=1512;x<=1900;x+=4)for(let z=504;z<=704;z+=4){
  const u=(x-x0)*c+(z-z0)*s,v=(z-z0)*c-(x-x0)*s
  const i=(x+9120)/4+N*((z+10080)/4)
  // Remove returns from the steps, foyers and embankments. Recreate
  // those sharp changes in level with the architectural meshes instead.
  if(u>=-55&&u<=50&&v>=-55&&v<=55){
   const south=Math.min(1,Math.max(0,(v+26)/50))
   field[i]=Math.round(25*(base-.08+south*2.293))
  }
  if(u>=73&&u<135&&v>=-62&&v<=35){
   const south=Math.min(1,Math.max(0,(v+49)/47))
   let h=-.132+2.047*south
   if(v>4&&v<38.95-.323*(u-80))h+=(slope(u,v)-h)*Math.min(1,(v-4)/8)
   field[i]=Math.round(25*(base+h))
  }
  if(u> -214&&u< -132&&v> -34&&v<21){
   field[i]=Math.round(25*(base+.823+1.481*(v+34)/55))
  }
 }
}
