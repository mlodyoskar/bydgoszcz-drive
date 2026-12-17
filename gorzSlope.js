import {clamp,lerp} from "./util.js"
// Local coordinates of the original concrete rectangle. The inline-skating
// extension shares a datum but falls 1.68 cm per metre towards the west.
export const skateOrigin=[-1662.02,1619.036,-.455]
const [X,Z,a]=skateOrigin,c=Math.cos(a),s=Math.sin(a)
const sat=v=>clamp(v,0,1)
export function parkPoint(u,v){
 return [X+u*c-v*s,Z+u*s+v*c]
}
export function localPark(x,z){
 return [(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s]
}
export function base(u,v){return 69.77+.0168*u+.001*v}
const shoulder=(u,v)=>Math.min(Math.max(-10.72-u,u-3.81,-17.95-v,v-18.04),
    Math.max(-10.72-u,u+6.6,13.8-v,v-30.31))
const near=(x,z)=>x> -1687&&x< -1639&&z>1591&&z<1655
export function gradeSkate(x,z,h){
 if(!near(x,z))return h
 const [u,v]=localPark(x,z)
 const k=1-sat((shoulder(u,v)-.93)*.497)
 return k>0?lerp(h,Math.min(h,base(u,v)-.16),k):h
}
const blend=(t,l,L)=>sat((t-l)/(L-l))
const quarter=(t,e=1.65)=>Math.pow(sat(t),e)

export function slab(u,v){
 const ground=base(u,v)
 if(v>-.18){
  const south=quarter((v-14.86)/1.94,1.81)
  return ground+1.175*south*blend(u,-6.61,-3.81)
 }
 // The raised north platform finishes in three steps to the right,
 // with a smooth bank on its left. The extension rises into the return.
 const platform=blend(u,-5.51,-3.8)*.412
 let grade=blend(-v,4.52,7.11)
 if(u>-.587&&u<3.12)grade=v< -7.09?1:v< -6.614?.667:v< -6.148?.333:0
 const north=quarter((-v-14.287)/2.453,1.733)
 return ground+grade*platform+north*(1.025*blend(u,-10.73,-3.81))
}
export function technical(u,v,y){
 if(v>2.212&&v<8.848){
  if(u>.023&&u<.782)return Math.max(y,base(u,v)+.293)
  if(u>2.875&&u<3.664)return Math.max(y,base(u,v)+.612)
  if(u>.78&&u<2.88){
   const h=u<1.817?.253*blend(v,2.212,3.813):.253*blend(8.848-v,0,1.684)
   return Math.max(y,base(u,v)+h)
  }
  if(u> -5.384&&u< -4.803&&v<8.096)
   return Math.max(y,base(u,v)+.274*Math.min(1,(v-2.212)*1.46,(8.096-v)*1.42))
 }
 return y
}
// The perimeter has a graded earth berm rather than a vertical wall.
// The mesh and the wheel solver both sample this continuous profile.
export function skirt(d,u,v){
 const [x,z]=parkPoint(u,v),h=d.drawY(x,z)
 const dist=shoulder(u,v)
 let U=clamp(u,-10.72,3.81),V=clamp(v,-17.95,18.04),reach=1.24
 if(v>18&&u< -5.4){U=clamp(u,-10.72,-6.6);V=clamp(v,13.8,30.31)}
 if(v>14.45||v< -14.2){
  reach=v<0?3.856:4.218
  let side=clamp(u-3.81,0,4)
  if(side>0)reach=2.216
  if(v< -17.95&&u< -8)reach=1.28
 }
 return lerp(slab(U,V),h,sat(dist/reach))
}
export function ride(d,x,z){
 if(!near(x,z))return
 const [u,v]=localPark(x,z)
 if(u< -12.64||u>6.04||v< -22.14||v>31.61)return
 const dist=shoulder(u,v)
 if(dist>4.22)return
 let y=dist>0?skirt(d,u,v):technical(u,v,slab(u,v))
 const lip=u> -5.04&&u<4.2&&(v>=13.46&&v<=19.232||v<=-12.951&&v>=-19.304)
 return {y,kind:dist>0?3:0,ramp:true,lip,bridge:null,approach:false,s:null,u,v}
}

