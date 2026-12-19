// Coordinates are taken from the front corners of the measured footprint
// (building 2782), in the local city grid. Local +z faces Plac Kościeleckich.
export const churchX=276.604,churchZ=437.921,churchAngle=Math.PI/2+.043
export const towerDepth=5.019,shaft=4.881,clockLevel=39.44
export const tip=69.1,finial=76.9
export const mainRoof=[[-11.173,16.76],[-7.246,24.015],[.352,28.715],[7.914,24.015],[11.976,16.76]]
export const copperRings=[[clockLevel,4.735],[42.167,4.116],[64.602,.633],[tip,.121]]

function profile(x,points){
 for(let i=1;i<points.length;i++){
   const [u,h]=points[i-1],[U,H]=points[i]
   if(x<=U)return h+(H-h)*Math.max(0,(x-u)/(U-u))
 }
 return points.at(-1)[1]
}
const ux=Math.cos(churchAngle),uz=Math.sin(churchAngle)
const apothem=Math.cos(Math.PI*.125)
const spireHeights=copperRings.map(([h,r])=>[r*apothem,h]).reverse()
export function bobolaRoof(d){
 const level=d.ground(churchX,churchZ)
 return {max:level+finial,height(x,z){
   const dx=x-churchX,dz=z-churchZ
   const u=dx*ux+dz*uz,v=dz*ux-dx*uz
   let h=profile(u,mainRoof)
   const a=Math.abs(u),c=Math.abs(v+towerDepth),radius=Math.max(a,c)
   if(radius<=shaft+.136){
     const dist=Math.max(radius,(a+c)*Math.SQRT1_2)
     h=Math.max(h,profile(dist,spireHeights))
     if(radius<=.21)h=finial
     else if(a<=.963&&c<.177)h=Math.max(h,75.44)
     // Stepped pediments on the four clock faces intrude slightly above
     // the octagonal spire base.
     if(radius>=shaft-.91&&Math.min(a,c)<2.218)h=Math.max(h,44.067-1.534*Math.min(a,c))
   }
   return level+h
 }}
}

