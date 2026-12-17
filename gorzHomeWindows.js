import {aperture,glass} from './villaWindows.js'
import {plaque} from './gorzHomeNumber.js'
import {clamp,rng,hash} from './util.js'
import {bush} from './wood.js'
const silver=0x9ca5a6,iron=0x353639,cement=0xbcbab0
const tint=[0x304355,0x40525c,0x304657,0x3e4c51,0x6a726f]
export function leaves(ctx,F,x,y,z,w,h,kind=4,c=0xdbdfc1){
 if(!ctx.foliage)return
 const [u,,v]=F.P(x,0,z)
 bush(ctx.foliage,u,y+ctx.g.base,v,w,h,kind,c)
}
function balcony(ctx,F,q,R){
 let {g,metal,rail,contemporary,urban}=ctx
 let {x,y,w,slot,terrace}=q
 let {P,tube,panel,box}=F
 let depth=terrace===1?.242:urban?.856:1.101
 let span=terrace===1?w+.184:Math.min(slot-.189,w+.875)
 let half=span*.5,t=y-.044
 let pattern=terrace===1?0:rail
 if(terrace===2){
  box(x,t-.156,depth*.5,span+.174,.153,depth+.154,cement,53)
  panel(x,t-.149,depth+.081,span+.188,.119,ctx.frameColor)
  box(x,t-.051,depth+.058,span+.177,.051,.056,metal)
  if(urban)for(let s of [-1,1]){
   let a=x+s*(half-.31)
   F.relief([[a-.123,t-.183],[a+.123,t-.183],[a+.113,t-.391],[a-.092,t-.455]],0,.481,ctx.frameColor)
   tube([a,t-.68,.042],[a,t-.169,depth*.751],.086,ctx.frameColor,5)
  }
 }
 const bar=(a,b)=>tube(a,b,.027,metal,4)
 let top=t+1.079,bot=t+.142
 for(let s of [-1,1]){
  const u=x+s*half
  box(u,t+.024,depth,.052,1.059,.054,metal)
  box(u,top,depth*.5,.073,.064,depth+.09,metal)
  box(u,bot,depth*.5,.043,.039,depth,metal)
  let count=Math.floor(depth/.152)
  for(let i=1;i<=count;i++)box(u,bot,depth*i/(count+1),.027,top-bot,.027,metal)
 }
 box(x,top,depth,span+.066,.067,.082,metal)
 box(x,bot,depth,span,.049,.043,metal)
 if(pattern===0||urban){
  const n=Math.max(2,Math.floor(span/.138))
  for(let i=1;i<n;i++){
   const u=x+span*(i/n-.5)
   panel(u,bot,depth,.027,top-bot,metal)
   if(urban&&i%2===1&&i<n-1){
    const W=span/n
    bar([u,t+.363,depth],[u+W*.5,t+.523,depth+.033])
    bar([u+W*.5,t+.523,depth+.033],[u+W,t+.363,depth])
   }
  }
  box(x,top-.24,depth+.018,span,.033,.036,metal)
 }else if(pattern===1||pattern===2){
  for(let k=0;k<6;k++){
   let h=bot+.13+k*.145
   box(x,h,depth+.027,span,.063,.045,pattern===2?0x715242:metal)
  }
  box(x,t,depth-.018,.057,1.076,.056,metal)
 }else{
  const c=pattern===4?0x778481:ctx.frameColor
  let n=Math.ceil(span/1.316)
  for(let j=0;j<n;j++){
   let u=x+span*((j+.5)/n-.5)
   box(u,bot+.023,depth-.038,span/n-.043,.804,.043,c,pattern===4?-22:53)
   box(u+span/(2*n),t+.046,depth,.052,1.036,.058,metal)
  }
 }
 if(terrace===2&&R()<.443){
  let a=x+(half-.412)*(R()<.5?1:-1)
  box(a,top-.239,depth+.114,.626,.174,.216,contemporary?iron:0x9f4f3d)
  for(let k of [-1,0,1])leaves(ctx,F,a+.179*k,top-.088,depth+.133,.291,.294+R()*.133,k?5:4)
 }
}
export function windowOpening(ctx,wall,q,R){
 const {g,sash,frameColor,metal,urban,contemporary,sill}=ctx
 const {x,y,w,h,seed,terrace}=q,{F}=wall,{P,panel,box,tube}=F
 const rich=wall.street||wall.entry,depth=urban?.218:contemporary?.168:.142
 const rim=h<.66?.055:contemporary?.074:.079
 if(ctx.profile===5&&q.rank>0)return plain(ctx,F,q)
 const hole=aperture(g,F,x,y,w,h,depth,sash,rim,0xd3cfc6)
 const z=-depth-.016,H=h-2*rim,W=w-2*rim,b=y+rim
 let mask=tint[seed%tint.length],lit=R()>.218
 glass(g,F,x,b,z,W,H,mask,seed,lit?-21:-22)
 let split=urban&&h>1.429||h>1.725&&!terrace&&!contemporary
 let n=w<1.047?1:w<1.803?2:w<2.927?3:4
 if(contemporary)n=w>2.768?3:w>1.43?2:1
 let hbar=split?H*.731:H
 for(let i=1;i<n;i++){
  const a=x-W*.5+W*i/n
  if(rich)box(a,b,z+.019,.068,hbar,.081,sash)
  else panel(a,b,z+.026,.069,hbar,sash)
  if(split&&n>1)panel(a,b+hbar,z+.021,.058,H-hbar,sash)
 }
 if(split)box(x,b+hbar-.043,z+.031,W,.087,.067,sash)
 if(rich&&h>1.04){
  let side=R()<.5?1:-1,u=x+side*(W*.5+.026)
  box(u,b+hbar*.5,z+.082,.034,.142,.043,metal)
  box(u-side*.044,b+hbar*.5+.104,z+.115,.111,.032,.032,silver)
  if(!contemporary&&R()<.34&&n>1){
   for(let s of [-1,1]){
    let cx=x+s*W*.497
    g.quad(P(cx,b,z+.007),P(cx-s*W*.154,b,z+.007),P(cx-s*W*.223,b+H,z+.007),P(cx,b+H,z+.007),-22,0xcac9c0)
   }
  }
 }
 if(!terrace){
  box(x,y-.054,(.121-depth)*.5,w+.128,.063,depth+.161,sill)
  if(rich)panel(x,y-.073,.144,w+.115,.028,0x6f6b65)
 }
 if(urban&&rich&&h>.757&&![3,4,5,6].includes(ctx.profile)){
  for(let s of [-1,1])box(x+s*(w*.5+.064),y-.09,.038,.129,h+.236,.077,frameColor)
  box(x,y+h+.014,.049,w+.373,.123,.119,frameColor)
  if(!terrace){
   box(x,y-.152,.053,w+.328,.084,.144,frameColor)
   for(let s of [-1,1])box(x+s*w*.409,y-.233,.04,.162,.109,.114,frameColor)
  }
 }else if(ctx.shades&&h>.99&&!terrace&&rich){
  const shutter=R(),drop=shutter<.14?H*.842:shutter<.53?H*.291:.0
  box(x,y+h-.062,.033,w+.146,.128,.139,metal)
  if(drop>.024){
   panel(x,b+H-drop,-.057,W+.024,drop,0xb7b8b2)
   for(let a=0;a<drop;a+=.083)panel(x,b+H-drop+a,-.038,W+.027,.014,0x716d68)
  }
 }
 if(q.rank===-1&&rich&&ctx.seed%3!==0){
  let bars=Math.max(2,Math.round(w/.154))
  for(let i=0;i<bars;i++)box(x+w*((i+.5)/bars-.5),y,.038,.023,h,.039,metal)
  box(x,y+h*.481,.048,w+.16,.033,.036,metal)
 }
 if(terrace)balcony(ctx,F,q,R)
 else if(![4,5,6].includes(ctx.profile)&&y>.692&&rich&&w>1.044&&R()<.219){
  box(x,y-.16,.171,w*.727,.152,.213,contemporary?iron:0x874936)
  const n=Math.max(3,Math.floor(w*2.347))
  for(let i=0;i<n;i++)leaves(ctx,F,x+w*.729*((i+.5)/n-.5),y-.044,.174,w/n,.254+R()*.137,i%2?4:5)
 }
 return hole
}
export function garageOpening(ctx,wall,q,R){
 const {g,metal,contemporary,b}=ctx
 const {x,y,w,h}=q,{F}=wall,{P,box,panel}=F
 let tone=b.index===5957||b.index===5886||b.index===5901?0xf9f8f2:contemporary?metal:ctx.form===-2?[0x696d72,0x736059,0x646859,0x875041,0x5d706b,0x78797b][q.seed%6]:[ctx.sash,0x7d6856,0xe5e6da,0xc1bba8][q.seed%4]
 const hole=aperture(g,F,x,y,w,h,.101,metal,.058)
 const z=-.122,H=h-.102,W=w-.098
 panel(x,y+.051,z,W,H,tone)
 if(ctx.form===-2||R()<.29&&b.index!==5957){
  for(let i=0;i<13;i++)panel(x+(i/12-.5)*(W-.068),y+.061,z+.004,.031,H-.033,0x746e64)
  box(x,y+.028,z+.048,.052,H+.066,.062,iron)
  for(let j of [-1,1])for(let t of [.18,.772])box(x+j*(W*.5-.062),y+h*t,z+.065,.139,.058,.094,iron)
  box(x-.113,y+h*.437,z+.064,.289,.147,.079,metal)
 }else{
  const n=ctx.form===-1?7:6
  for(let j=1;j<n;j++){
   const v=y+.047+H*j/n
   panel(x,v,z+.014,W,.029,0x5d5f60)
   panel(x,v+.033,z+.014,W,.014,0xb1b1ac)
  }
  if(contemporary&&W>2.314&&R()<.533){
   for(let j=0;j<4;j++)panel(x+(j-1.5)*W*.205,y+h*.719,z+.019,W*.173,h*.086,0x2a3339,-22)
  }
  box(x,y+h*.367,z+.06,.199,.043,.058,iron)
 }
 box(x,y-.082,.073,w+.12,.102,.473,cement,53)
 return hole
}

function plain(ctx,F,q){
 const {x,y,w,h}=q,c=0xfffbef
 const hole=aperture(ctx.g,F,x,y,w,h,.166,c,.068)
 glass(ctx.g,F,x,y+.069,-.186,w-.136,h-.127,0x456272,q.seed)
 F.box(x,y-.069,.029,w+.118,.073,.29,ctx.sill)
 return hole
}
