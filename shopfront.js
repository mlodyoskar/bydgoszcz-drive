import {display} from "./fenestraDisplays.js"
import {theme,Front} from "./fenestraForm.js"
import {openwork} from "./gdanska-stone.js"
// Recessed Stary Rynek shop bays. The glass, counters and back of the shop
// are independent surfaces at their actual depths. The entrance threshold
// is set to the pavement where the middle of the façade meets the square.
export function shopBays(g,F,d,b,w,h,i,label,m,detail,modern=false){
 const count=Math.max(1,Math.round(w/(modern?3.207:4.517)))
 const step=w/count
 const tint=i===46743?0x20463e:i===1881?0x603c30:i===1882?0x664737:modern?0x363739:i===1949?0x9b2220:i===1876?0x35513e:0x42322b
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
       if(i===46743||i===1881||i===1882){
         const x=u+v*.399
         for(let y of [1.01,1.576])F.box(x,y,-.101,.043,.039,.159,0x956d3f)
         F.pole(x,.915,.005,.754,.026,.026,0xd9b476,7)
         F.box(u,1.784,-.059,.289,.118,.043,0x6d482b)
         F.panel(u,1.795,-.032,.257,.094,0xe5d2ab)
       }
     }else F.box(u,.069,-.111,W,.31,.16,tint)
     for(let s of [-1,1])F.box(u+s*W*.508,.111,.008,.102,H-(arch?.674:.081),.139,tint)
     F.box(u,.014,.078,step*.94,.098,.423,0x948f88,-34)
     if(!arch)F.box(u,H-.027,.025,W+.211,.113,.163,tint)
   }
 }
 O.wall(-w*.5,w*.5,-1.647,h,m,-37,modern||!detail?0:.456,0xb5a991)
}
