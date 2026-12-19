// Local runway coordinates in metres. u increases eastbound along RWY 08,
// v to the right of that course. Geometry and relief are the game's survey.
const x=-2732.76,z=3311.77,X=-257.89,Z=2965.52
const length=Math.hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length
const a=Math.atan2(dx,-dz)
export const runway={
 x,z,X,Z,dx,dz,a,length,width:60,
 position(u,v=0){return {x:x+u*dx-v*dz,z:z+u*dz+v*dx,a}},
 local(X,Z){return {u:(X-x)*dx+(Z-z)*dz,v:(Z-z)*dx-(X-x)*dz}}
}
