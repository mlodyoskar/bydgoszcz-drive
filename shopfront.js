import {display} from "./fenestraDisplays.js"
import {theme,Front} from "./fenestraForm.js"
import {openwork} from "./gdanska-stone.js"
// Recessed Stary Rynek shop bays. The glass, counters and back of the shop
// are independent surfaces at their actual depths. The entrance threshold
// is set to the pavement where the middle of the façade meets the square.
export function shopBays(g,F,d,b,w,h,i,label,m,detail,modern=false){
 const count=Math.max(1,Math.round(w/(modern?3.207:4.517)))
 const step=w/count
 const tint=modern?0x363739:i===1949?0x9b2220:i===1876?0x35513e:0x42322b
 const arch=i===1879
 const [x,,z]=F.P(0,0),[X,,Z]=F.P(w,0)
 const f=new Front(g,d,b,theme(b),x,z,X,Z,w,h,detail)
 const O=openwork(g,F,detail)
 if(g.panes){g.panes.base=g.base;g.panes.drape=null}
 for(let j=0;j<count;j++){
   let u=step*(j+.5-count*.5)
   const W=.85*step,H=modern?h-.12:h*.667
   const door=j===Math.floor(count*.5),margin=door?.1:.211
   let code=i===1876?76:label===128?77:label===129?76:label
   O.recess(u,margin,W,H-margin,{b:arch?.647:0,depth:.213,edge:.078,rim:tint,frame:tint,columns:3,back:"clear",bar:.074,glass:0x43575b})
   if(detail){
     display(f,u-W*.5,u+W*.5,margin+.01,H,-.232,-2.059,code)
     const cols=3,v=W/cols
     for(let k=0;k<=cols;k++){
       const t=u-W*.5+k*v
       F.box(t,margin,-.164,.061,H-margin-(arch?.647:.01),.132,tint)
     }
     if(door){
       F.box(u,.094,-.134,v,.263,.093,tint)
       F.box(u,2.117,-.131,v,.081,.099,tint)
       F.box(u+v*.399,.961,-.053,.042,.674,.129,0xbd9861)
     }else F.box(u,.069,-.111,W,.31,.16,tint)
     for(let s of [-1,1])F.box(u+s*W*.508,.111,.008,.102,H-(arch?.674:.081),.139,tint)
     F.box(u,.014,.078,step*.94,.098,.423,0x948f88,-34)
     if(!arch)F.box(u,H-.027,.025,W+.211,.113,.163,tint)
   }
 }
 O.wall(-w*.5,w*.5,-1.647,h,m,-37,modern||!detail?0:.456,0xb5a991)
}
