import {spans} from './villaEnvelope.js'
import {plaque} from './gorzHomeNumber.js'

// The shorter tenements share two or three floors and a narrow front
// parcel. Model the relief only on the outward face or an exposed return.
const pressed=0xf5ebd7,iron=0x383836,stone=0xc6b7a4,white=0xf8f5ed
const particulars={
 // Orla. No. 39 has a roughcast upper floor and coral rustication
 // divided by a strong set of projecting pale mouldings.
 6476:[4,0xe05f50,0xf4eee2,0xf9f6ec,2.482],
 6466:[2,0xd4c0ae,0xe6e1d7,0x523c2e,2.966],
 6487:[3,0xe4e1d7,0xe6e0d4,0xeaeae6,2.823],
 6492:[1,0xdec7a4,0xe9e5d6,0xf2eee3,2.694],
 6518:[1,0xe8d8c0,0xf9f6ec,0xf7f5e8,2.553],
 6535:[3,0xe1d7c6,0xfffcf0,0xf7f4ed,2.514],
 6263:[1,0xe5c79e,0xf5f2e8,0xe2d8be,2.901],
 // Gołębia, two adjoining houses with access from the side yard.
 6128:[5,0xe0e4e6,0xefe9dd,0x715446,2.735],
 62525:[6,0xd5c4a8,0xefeee6,0xf9f7ee,3.126],
 // Juliusza Kossaka
 5836:[3,0xe8e5de,0xd0c8b8,0x664a3c,3.248],
 5842:[2,0xe4d5b8,0xfffbef,0xf5f3ed,3.097],
 5846:[1,0xe3c7a6,0xf7f2eb,0xf8f5eb,2.963],
 5863:[2,0xe5dbc3,0xf9f5ef,0xfaf5eb,2.584],
 5865:[3,0xe1caba,0xece7dc,0xefe8d9,2.945],
 5896:[2,0xdac6a9,0xf8f4ec,0x453533,2.596],
 5989:[3,0xe4e0d5,0xefeee8,0xeee8db,2.705],
 5968:[2,0xecccb0,0xf4ece1,0xf7f4ed,2.513],
 5971:[1,0xd4c6ad,0xf3e9d8,0x633f32,2.532],
 6328:[2,0xe5d6bf,0xf3ede1,0xf4eee6,2.831]
}
export function urbanType(ctx){
 if(!ctx.urban)return
 let id=ctx.b.index
 const kind=particulars[id]
 if(kind)[ctx.profile,ctx.plaster,ctx.frameColor,ctx.sash,ctx.bay]=kind
 else ctx.profile=[3,2,1,3,0,2,1,2,3,0,7,3][ctx.seed%12]
 if(ctx.profile>=4&&ctx.profile<=6){
  ctx.shades=false;ctx.metal=id===6476?0x733937:0x493932
  ctx.sill=ctx.metal
  ctx.baseColor=id===62525?0x66463e:id===6128?0xc1baad:0x916254
 }
 if(id===6476){
  ctx.floor=Math.max(.199,ctx.ground+.28);ctx.storey=3.677
  ctx.baseColor=0x9d4c40
 }
}
// Precise bay groups are used where the actual frontage was visible.
// Windows are still cut through the scanned wall and tested in situ.
export function urbanBays(ctx,w){
 const id=ctx.b.index
 if((id===6128||id===62525)&&!w.entry){
  if(w.width>8.04&&!w.hidden&&Math.cos(w.F.a-ctx.primary.F.a+Math.PI*.5)>.96)
   return [[-2.37,ctx.floor,1.012,2.197,'door'],[.261,ctx.floor+.957,1.211,1.267],[2.67,ctx.floor+.976,1.166,1.216]]
  return
 }
 if(!w.entry)return
 const h=ctx.floor
 let plan=[]
 if(id===6476){
  let x=[-3.676,-1.232,1.232,3.676]
  for(let i=0;i<4;i++){
   let l=x[i]
   plan.push([l,h+3.983,1.184,2.003])
   if(i===3)plan.push([l,h,1.273,2.781,'door'])
   else plan.push([l,h+.777,1.207,1.977])
  }
 }else if(id===6128||id===62525){
  const light=id===6128
  let x=light?[-2.534,-.318,2.211]:[-3.295,0,3.072]
  for(let i=0;i<3;i++){
   let l=x[i]
   plan.push([l,h+.72,1.12,1.778])
   plan.push([l,h+(light?4.264:4.181),1.107,light?1.427:1.518])
  }
 }else return
 return plan
}
function band(F,x,y,w,c,v=.084){
 F.box(x,y,.069,w,.096,v+.061,c)
 F.box(x,y+.094,.096,w+.047,.058,v+.127,c)
 F.box(x,y+.146,.143,w+.084,.052,v+.184,c)
}
function lowFront(ctx,w,items){
 let {F,width,eave}=w,{box,panel,tube,pole}=F,id=ctx.b.index
 let dark=id===6128
 if(dark){
  for(let t of [3.593,6.912])box(0,t,.072,width,.112,.151,0x5e493a)
  box(0,eave-.126,.039,width,.089,.123,0x8c9393)
  for(let q of items)if(q.rank===0){
   const {x,y,w:W,h}=q
   box(x,y-.127,.073,W+.209,.145,.176,0x875e4d)
   panel(x,y+.009,-.187,W-.164,h*.609,0x948171)
  }
  let t=width*.5-.762
  box(t,.553,.126,.397,.407,.244,0xccc6a1)
  panel(t,.74,.253,.123,.082,iron)
  for(let i=0;i<4;i++)panel(t,.612+.022*i,.253,.197,.013,0x584b3a)
  pole(t,-.12,.13,.694,.036,.034,0x756145,5)
  tube([t+.16,.755,.123],[width*.5,.755,.123],.026,0x775743,5)
  plaque(ctx,F,width*.5-.302,3.198,.032)
 }else{
  box(0,3.78,.036,width,.078,.147,0xaaa18f)
  box(0,eave-.142,.012,width,.18,.142,0x70685c)
  for(let q of items)if(q.rank===0){
   for(let s of [-1,1])box(q.x+s*(q.w*.5+.086),q.y-.129,.032,.159,q.h+.277,.078,white)
   box(q.x,q.y+q.h,.044,q.w+.312,.15,.081,white)
  }
  for(let i=0;i<8;i++)box(width*.5-.184,3.93+i*.368,.045,.36,.359,.081,0xcab99f)
 }
}
function orla(ctx,w,items){
 const {F,width,eave}=w,{box,panel,relief}=F
 let h=ctx.floor,y=h+3.302,t=h+3.929,warm=0xeee5d9
 let row=items.filter(q=>q.rank===0)
 // The ground floor shows dressed joints only between the openings.
 for(let i=0;i<=row.length;i++){
  const a=i?row[i-1].x+row[i-1].w*.5+.139:-width*.5
  const b=i<row.length?row[i].x-row[i].w*.5-.139:width*.5
  const l=b-a
  if(l<.111)continue
  for(let k=0;k<6;k++){
   let h0=y-.486-k*.425
   box((a+b)*.5,h0-.368,.036,l,.387,.058,0xef7460)
   panel((a+b)*.5,h0-.397,.057,l,.027,0x913a2f)
  }
 }
 box(0,y-.45,.027,width,.449,.067,warm,-37)
 band(F,0,y,width+.036,warm,.153)
 box(0,t-.039,.082,width,.109,.141,warm)
 for(let q of items){
  let {x,y:Y,w:W,h:H,rank}=q
  let top=Y+H
  if(!rank&&q.what==='door')continue
  for(let s of [-1,1]){
   let u=x+s*(W*.5+.076)
   box(u,Y-.093,.088,.153,H+.243,.191,warm)
   box(u+s*.058,Y-.071,.176,.027,H+.159,.062,white)
   if(rank===1)box(u,t-.466,.077,.148,.483,.139,warm)
  }
  box(x,top+.013,.087,W+.303,.136,.167,warm)
  box(x,top+.119,.156,W+.368,.051,.133,white)
  box(x,Y-.103,.129,W+.487,.097,.241,white)
  if(rank===1){
   band(F,x,top+.224,W+.484,warm)
   box(x,top+.514,.069,W+.343,.102,.127,0xb54434)
   for(let s of [-1,1]){
    let u=x+s*.789
    box(u,eave-.623,.109,.214,.36,.216,0xe5dbce)
    box(u,eave-.407,.159,.256,.078,.279,white)
    box(u,eave-.687,.068,.181,.074,.161,white)
   }
  }
 }
 band(F,0,eave-.304,width+.121,warm,.189)
 box(0,eave-.072,.186,width+.217,.085,.428,0x714339)
}
export function streetRelief(ctx,w,items){
 if(!w.street||!items.length||w.width<3.25||w.hidden||!ctx.detail||!ctx.urban)return
 let {width,F,eave,local}=w,{box,panel,relief,tube}=F
 let {profile,frameColor:m,levels,storey,floor,plaster}=ctx
 if(w.entry&&profile===4){orla(ctx,w,items);return}
 if(w.entry&&(profile===5||profile===6)){lowFront(ctx,w,items);return}
 if(!profile||profile===3||profile===5||profile===6)return
 let high=eave-.301
 if(high<2.1)return
 if(profile===2||profile===1){
  for(let s of [-1,1]){
   let left=Math.min(...items.map(q=>Math.abs(width*.5*s-q.x)-q.w*.5))
   let d=Math.min(left-.204,profile===2?.338:.416)
   if(d<.151)continue
   const x=s*(width-d)*.5
   if(!spans(local,.182,high).some(([a,b])=>x>a&&x<b))continue
   if(profile===2){
    box(x,.246,.045,d,high-.216,.143,ctx.tone)
    box(x+s*.011,.421,.123,d*.467,high-.461,.048,m)
   }else{
    let n=Math.max(2,Math.floor((high-.646)/.414))
    let H=(high-.482)/n
    for(let i=0;i<n;i++){
     let W=i%2?d*.79:d,u=s*(width-W)*.5
     box(u,.481+i*H,.061,W,H-.018,.133,m)
    }
   }
   for(let i of [high-.088,.377])box(x,i,.113,d+.142,.131,.192,m)
  }
 }
 for(let q of items){
  if(q.rank<0||q.y+q.h>high-.235||q.slot-q.w<.479)continue
  let {x,y,w:W,h}=q,t=y+h
  if(profile===1||profile===7){
   if(q.what!=='door'||q.free>.558){
    let h=Math.min(.213,high-t-.024)
    relief([[x-.082,t+.035],[x+.082,t+.035],[x+.143,t+h],[x-.143,t+h]],.094,.203,m)
    if(profile===1&&q.rank>0||q.what==='door'){
     band(F,x,t+.263,W+.503,m)
     if(q.rank>0&&q.rank<levels&&q.free>1.109&&x-W*.5>-width*.5+.561&&x+W*.5<width*.5-.561){
      let r=W*.5+.209,y=t+.479,H=.342
      relief([[x-r,y],[x,y+H],[x+r,y]],.029,.146,ctx.tone)
      for(let s of [-1,1])tube([x,y+H,.169],[x+s*r,y,.169],.077,m,4)
     }
    }
   }
  }else if(profile===2&&q.rank>0&&!q.terrace){
   const v=y-.661
   box(x,v,.032,W+.154,.359,.072,m)
   panel(x,v+.063,.073,W-.011,.224,plaster,-37)
  }
 }
 if(profile===1&&high>3.1&&!items.some(q=>q.y+q.h>high-.282&&q.y<high+.334)){
  let n=Math.floor(width/.613)
  for(let j=0;j<n;j++){
   let x=width*((j+.5)/n-.5)
   box(x,high-.171,.103,.119,.201,.198,m)
   box(x,high-.061,.167,.172,.078,.198,m)
  }
 }
}
