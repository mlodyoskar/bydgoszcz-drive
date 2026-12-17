// A pole mounted on a short slip road can intrude into an adjacent,
// wider carriageway. Test the clearance swept by a full car at either
// end of the lane, including the projecting bonnet at turns.
export function lightClearance(d,x,z){
 let ground
 for(const s of d.at(x,z).r){
  if(s.cl>4||s.track)continue
  const dx=x-s.x,dz=z-s.z,h=dx*s.ux+dz*s.uz
  if(h< -2.482||h>s.len+2.482)continue
  const lateral=Math.abs(dz*s.ux-dx*s.uz)
  const n=s.flags&1?s.lanes||1:Math.max(s.lanes,2)
  if(lateral>Math.max(s.w*.5+.17,(n-1)*s.w/(2*n)+1.187))continue
  if(s.y!=null&&Math.abs(d.deckY(s,x,z)-(ground??=d.ground(x,z)))>3.7)continue
  return false
 }
 return true
}
