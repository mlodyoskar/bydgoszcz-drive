import {aperture,glass} from './villaWindows.js'
import {plaque} from './gorzHomeNumber.js'
import {leaves} from './gorzHomeWindows.js'
import {clamp} from './util.js'
import {lay} from './masonry.js'

const iron=0x32383c,zinc=0xc2c3bd,stone=0xb9b5aa,quartz=0xddd8cd
export function grade(ctx,F,x,z){
 const [u,,v]=F.P(x,0,z)
 return ctx.d.drawY(u,v)-ctx.g.base
}
function landing(ctx,wall,q,R){
 const {g,d,metal,urban,contemporary}=ctx,{x,y,w,slot}=q,{F}=wall
 const {P,box,panel,tube,pole}=F
 const gap=wall.entry?ctx.depth:wall.dist
 const room=clamp(gap-.253,.49,4.36)
 let drop=y-grade(ctx,F,x,.672)
 let count=clamp(Math.round(drop/.175),1,10)
 const width=Math.min(slot-.12,w+(urban?.362:.687))
 let deck=Math.min(room*.57,urban?.427:1.074),run=Math.min(room-deck,Math.max(.291,count*.288))
 if(drop<.054){
  box(x,y-.162,.107,width,.148,.326,stone,53)
  return .221
 }
 const ground=grade(ctx,F,x,deck+run)
 drop=y-ground
 if(drop<.09)return .1
 const rise=drop/count
 const dark=urban?0x94887a:0x9a9790
 for(let j=0;j<count;j++){
  const h=y-j*rise-.021
  const D=j===0?deck+run/count:run/count
  const a=deck+(j+1)*run/count
  box(x,ground-.334,a-D*.5,width,h-ground+.322,D,dark,53)
  box(x,h-.041,a-(D-.053)*.5,width+.072,.046,D+.072,stone,53)
 }
 const t=width*.5-.076
 if(count>=3){
  for(let k of [-1,1]){
   const u=x+t*k
   if(count<5&&k===1&&R()<.52)continue
   const cap=ctx.rail===1?0x684d3c:metal
   for(let j of [0,.5,1]){
    let z=deck+.061+run*j,h=y-drop*j
    pole(u,h-.127,z,.987,.023,.023,metal,5)
   }
   for(let h of [.448,.876]){
    tube([u,y+h,deck],[u,ground+h,deck+run],.032,cap,5)
    tube([u,y+h,.02],[u,y+h,deck],.032,cap,5)
   }
   if(count>6)for(let j=1;j<8;j++){
    let f=j/8
    pole(u,y-drop*f,deck+run*f,.849,.013,.013,metal,4)
   }
  }
 }
 if(!urban&&slot>w+.947&&gap>deck+run+.323){
  let a=x-width*.5-.169
  let h=grade(ctx,F,a,.793)
  pole(a,h-.073,.793,.352,.137,.195,contemporary?iron:0x8e4731,7)
  leaves(ctx,F,a,h+.264,.793,.483,.736+R()*.212)
 }
 return deck+run
}
function canopy(ctx,wall,q,R){
 let {g,metal,urban,red,contemporary}=ctx,{x,y,w,h,slot,free}=q,{F}=wall
 const {box,panel,P,tube,pitch,pole}=F
 let top=y+h+.093,half=Math.min(slot*.5-.049,w*.5+.421)
 let depth=Math.min(1.295,Math.max(.435,ctx.depth-.215))
 if(free<.253||half<w*.5)return
 if(urban){
  box(x,top,.16,half*2,.124,.458,ctx.frameColor)
  for(let s of [-1,1])box(x+s*(w*.5+.088),y,.042,.18,h+.129,.18,ctx.frameColor)
  return
 }
 const alt=((q.seed>>>3)%5)
 if(red&&free>.738&&alt<3){
  const high=Math.min(.57,free-.204)
  pitch(x,-.027,depth,half,top+.036,high,0xf6ede5,54,3.669,metal)
  g.tri(P(x-half,top,depth-.055),P(x+half,top,depth-.055),P(x,top+high,depth-.055),-37,ctx.frameColor)
  box(x,top-.074,depth*.5,2*half,.114,depth,ctx.sash)
 }else if(alt===3||alt===4&&contemporary){
  const k=.189
  g.quad(P(x-half,top+k,0),P(x+half,top+k,0),P(x+half,top,depth),P(x-half,top,depth),-22,0x596164)
  box(x,top-.031,depth,half*2,.067,.067,metal)
  for(let s of [-1,1]){
   const u=x+s*(half-.086)
   tube([u,top+k,0],[u,top,depth],.032,metal,5)
   tube([u,top-.351,0],[u,top+.039,depth*.729],.036,metal,5)
  }
  return
 }else{
  box(x,top-.073,depth*.5,half*2,.197,depth,ctx.frameColor)
  box(x,top+.117,depth*.5,half*2+.069,.065,depth+.045,metal)
  box(x,top-.096,depth*.774,.273,.026,.148,0xffd69a,-27)
 }
 for(let s of [-1,1]){
  const t=x+s*(half-.142)
  if(alt===0&&half>w*.5+.312&&depth>.85){
   if(contemporary)box(t,y-.05,depth-.193,.148,top-y+.014,.167,metal)
   else{
    pole(t,y,depth-.236,top-y-.027,.094,.086,ctx.frameColor,8)
    for(let k of [y,top-.176])box(t,k,depth-.236,.239,.123,.23,stone,53)
   }
  }else if(half>w*.5+.14)tube([t,top-.532,.013],[t,top-.054,depth*.891],.043,metal,5)
 }
}
export function door(ctx,wall,q,R){
 const {g,d,metal,urban,contemporary,service}=ctx,{x,y,w,h,slot}=q,{F}=wall
 const {P,box,panel,tube}=F
 const face=contemporary?metal:urban?0x6a4833:service?ctx.metal:[0x613a27,0x844732,0x66442d,0x413b32][q.seed%4]
 const depth=urban?.219:.159,z=-depth-.026
 const hole=aperture(g,F,x,y,w,h,depth,face,.073)
 const side=w>1.246?.309:0,a=x-side*.5,W=w-.125-side
 const transom=urban&&h>2.267?.431:0,H=h-.119-transom
 panel(a,y+.05,z,W,H,face)
 if(side){
  glass(g,F,x+w*.5-.213,y+.071,z,side-.046,H-.015,0x36505b,q.seed)
  box(x+w*.5-side-.041,y+.049,z+.044,.071,H+.028,.064,face)
 }
 if(transom){
  glass(g,F,x,y+h-transom,z,w-.151,transom-.072,0x384551,q.seed)
  box(x,y+h-transom-.065,z+.051,w-.083,.081,.097,face)
 }
 if(urban){
  for(let t of [-1,1]){
   const u=a+t*W*.222
   panel(u,y+H*.392,z+.023,W*.331,H*.521,0x344c56,-21)
   box(u,y+.151,z+.015,W*.371,H*.248,.045,0x744f3d)
   for(let j of [-.082,.082])box(u+j,y+H*.395,z+.047,.022,H*.55,.018,iron)
  }
 }else if(!service&&contemporary){
  panel(a-W*.298,y+.241,z+.018,.161,H-.367,0x526a73,-21)
  for(let j=1;j<8;j++)panel(a+W*.127,y+.057+H*j/8,z+.013,W*.715,.013,0x171f26)
 }else{
  for(let j=1;j<7;j++)panel(a+W*(j/7-.5),y+.047,z+.017,.013,H,0x42362f)
  if(!service)panel(a,y+H*.585,z+.046,W*.627,H*.306,0x435760,-21)
 }
 const handle=a+W*.36
 box(handle,y+.852,z+.039,.063,.272,.052,iron)
 if(contemporary)box(handle,y+.669,z+.114,.047,.816,.046,zinc)
 else box(handle-.046,y+1.073,z+.127,.183,.034,.039,zinc)
 let extent=landing(ctx,wall,q,R)
 if(!service){
  canopy(ctx,wall,q,R)
  if((slot-w)*.5>.271){
   let u=x-w*.5-.193
   box(u,y+1.182,.043,.107,.194,.09,metal)
   panel(u,y+1.24,.097,.063,.083,quartz)
  }
  if(wall.entry){
   const u=x+w*.5+.366
   if(slot-w>1.239)plaque(ctx,F,u,y+1.715,.045)
   ctx.door=[F,x,extent]
  }
 }
 return hole
}
