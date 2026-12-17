import {frame} from './masonry.js'
import {milk,steel,metal,ash,facade} from './parkSite.js'

// Architectural interpretation of the research garden's two long
// nursery buildings and the narrow translucent propagation house.
export function glasshouse(g,d,i,detail,f){
 const F=frame(g,2905.8,-5678.3,.629)
 let [x,z,w,a,h,r,t]=i===41001?[29.676,14.4,44.91,2.454,3.021,.858,.002]:
  i===41256?[66.875,14.664,19.175,3.021,2.724,1.131,-.011]:[17.725,26.629,20.934,2.603,2.038,1.049,-.039]
 const W=F.compose(x,z,t),{tube,box,poly,P}=W
 g.base=i===41001?93.56:i===41256?93.654:93.417
 let b=w*.5,green=i===54816
 for(let j of [-1,1]){
  let A=W.compose(0,j*a,j===1?0:Math.PI)
  let lights=[]
  if(green)lights.push([0,.148,w-.039,h-.174,24])
  else{
   let n=Math.round(w/3.2)
   for(let k=0;k<n;k++){
    let door=k===1||n>10&&k===n-3
    lights.push([(k+.5)*w/n-b,door?.076:1.021,door?1.336:2.387,door?2.301:1.147,door?2:3,door?2:0])
   }
  }
  facade(g,A,detail,w,h,milk,-37,lights,green?steel:milk,metal,0x897f73)
  let B=W.compose(j*b,0,-j*Math.PI*.5)
  facade(g,B,detail,a*2,h,milk,-37,green?[[0,.079,1.68,h-.14,2,2],[1.747,.189,1.623,h-.33],[-1.747,.189,1.623,h-.33]]:[[0,.111,1.571,2.322,2,2]])
  B.poly([[-a,h,0],[a,h,0],[0,h+r,0]],green?0x5e767c:milk,green?-22:-37)
  let z1=j*(a+.185),e=b+.18
  g.quad(P(-e,h,z1),P(e,h,z1),P(e,h+r,0),P(-e,h+r,0),green?-22:-32,green?0xb7ccc5:i===41001?0xffc7ba:0xd9d3ca,w/3.52,a/2.5)
  tube([-e,h,z1],[e,h,z1],.083,green?steel:ash,5)
  if(detail){
   for(let p of [-b+.237,b-.237])A.pole(p,-.262,.072,h+.261,.062,.062,steel,7)
   let n=Math.round(w/(green?.877:3.226))
   for(let k=0;k<=n;k++){
    let u=w*k/n-b
    tube([u,h,z1],[u,h+r,0],.047,green?milk:steel,4)
   }
  }
 }
 tube([-b-.172,h+r,0],[b+.173,h+r,0],.104,steel,6)
}
