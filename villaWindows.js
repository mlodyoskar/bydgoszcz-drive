import {clamp,lerp,hash,rng} from './util.js'
import {bush} from './wood.js'
import {lay} from './masonry.js'
import {face} from './shell.js'
import {spans} from './villaEnvelope.js'

const iron=0x383c3e,silver=0xb3b4b1,stone=0xafaaa2
const rect=(P,x,y,z,w,h)=>[P(x-w*.5,y,z),P(x+w*.5,y,z),P(x+w*.5,y+h,z),P(x-w*.5,y+h,z)]
function band(g,outer,inner,m,k=19){
 for(let i=0,j=3;i<4;j=i++)g.quad(outer[j],outer[i],inner[i],inner[j],k,m)
}
function plant(ctx,F,x,y,z,w,h,kind=4){
 let [X,Y,Z]=F.P(x,y,z)
 if(ctx.foliage)bush(ctx.foliage,X,Y+ctx.g.base,Z,w,h,kind,kind===4?0xecf3d9:0xe1e0c3)
}

// Apertures, including the deep sides and sill, are actual holes in the
// surveyed shell. A specular material uses a stable seed for each room.
export function aperture(g,F,x,y,w,h,depth,sash,rim,edge=0xdedbd2){
 let {P}=F,A=rect(P,x,y,0,w,h),B=rect(P,x,y,-depth,w,h)
 let C=rect(P,x,y+rim,-depth-.014,w-2*rim,h-2*rim)
 band(g,A,B,edge)
 band(g,B,C,sash)
 return A
}
export function glass(g,F,x,y,z,w,h,tint,seed,tile=-21,use=0){
 const r=rect(F.P,x,y,z,w,h)
 g.quad(...r,tile,tint,.99,.99,(seed>>>5&31)+.002,256+128*use+(seed&63)+.002)
}
function lights(ctx,wall,q,R){
 let {g,sash,metal,contemporary,lintel,sill}=ctx
 let {F}=wall,{P,box,panel}=F,{x,y,w,h,balcony,seed}=q
 let plain=wall.dist>44&&!wall.entry
 let z=contemporary?-.161:-.13,edge=contemporary?.078:.073
 let hole=aperture(g,F,x,y,w,h,-z,sash,edge,0xcac5bb)
 let b=y+edge,W=w-edge*2,H=h-edge*2
 let fill=R(),tint=fill<.25?0x57616a:fill<.65?0x39464d:0x26333e
 let tintId=R()<.8?-21:-22
 glass(g,F,x,b,z-.014,W,H,tint,seed,tintId)
 if(w>=1.15){
  let count=w>2.15||!contemporary&&w>1.82?3:2
  for(let i=1;i<count;i++){
   let c=x-W*.5+W*i/count
   if(plain)panel(c,b,z+.019,.072,H,sash)
   else box(c,b,z+.006,.081,H,.047,sash)
  }
 }
 if(!contemporary&&lintel<.56&&h>1.15||h>2.18&&R()<.4)panel(x,b+H*.733,z+.032,W,.067,sash)
 // A projecting rain sill and the return beneath the jamb are visible
 // obliquely from the car as it passes.
 let d=.104,wd=w+.092
 g.quad(P(x-wd/2,y-.023,d),P(x+wd/2,y-.023,d),P(x+w/2,y+.012,z),P(x-w/2,y+.012,z),19,sill)
 panel(x,y-.07,d,wd,.049,sill)
 let sh=R()
 if(sh<.115&&h>1.23&&!balcony){
  let drop=h*(.39+R()*.43),Y=y+h-drop
  let c=contemporary?0x857f76:0xc2bdb2
  panel(x,Y,-.048,w,drop,c)
  for(let j=0;j<drop;j+=.102)panel(x,Y+j,-.038,w,.013,0x645f58)
  box(x,y+h-.035,.013,w+.063,.124,.114,sill)
 }else if(sh<.38&&!balcony){
  // Light linen inside a darker double-glazed unit.
  for(let i of [-1,1]){
   let side=x+i*W*.497
   g.quad(P(side,b,z-.005),P(side-i*W*.126,b,z-.005),P(side-i*W*.19,b+H,z-.005),P(side,b+H,z-.005),-22,0xbbbdba)
  }
 }
 if(!plain&&!contemporary&&lintel<.26){
  let a=rect(P,x,y-.029,.022,w+.205,h+.137)
  band(g,a,hole,0xfffcf4)
  box(x,y+h+.038,.074,w+.245,.084,.173,0xf5ebd7)
 }
 if(!plain&&!balcony&&y>.7&&w>1.1&&R()<.165){
  box(x,y-.151,.153,w*.74,.17,.22,contemporary?metal:0x854433)
  let n=Math.max(2,Math.floor(w*1.72))
  for(let j=0;j<n;j++)plant(ctx,F,x+(.5-(j+.5)/n)*w*.77,y-.03,.176,w/n,.29,j?5:4)
 }
 if(balcony)balustrade(ctx,wall,q,R)
 return hole
}

// Infill and handrails wrap the sides of each cantilever, including the
// thin steel brackets and front drainage profile.
function balustrade(ctx,wall,q,R){
 let {g,metal,apartment,contemporary}=ctx,{x,w,y,balcony}=q
 let {P,tube,box,panel}=wall.F
 let half=w*.5+(balcony===2?.37:.115),d=balcony===2?1.19:.265
 let base=y-.053,m=contemporary?0x4d5053:metal
 if(balcony===2){
  box(x,base-.157,d*.5,half*2+.15,.157,d+.21,0xc6c0b4)
  panel(x,base-.052,d+.11,half*2+.15,.046,m)
  g.quad(P(x-half-.075,base-.157,0),P(x+half+.075,base-.157,0),P(x+half+.075,base-.157,d+.105),P(x-half-.075,base-.157,d+.105),19,0xc0bbae)
 }
 if(contemporary||apartment){
  let count=Math.max(2,Math.round(half*2/.95)),b=base+.106
  for(let i=0;i<count;i++){
   let u=x-half+2*half*(i+.5)/count
   panel(u,b,d,2*half/count-.028,.827,0x617982,-22)
  }
  for(let side of [-1,1]){
   let c=x+side*half
   g.quad(P(c,b,.015),P(c,b,d-.016),P(c,b+.827,d-.016),P(c,b+.827,.015),-22,0x687a80)
  }
 }else{
  let postCount=Math.round(half*2/.153)
  for(let i=1;i<postCount;i++)panel(x-half+2*half*i/postCount,base+.113,d,.03,.858,m)
  for(let side of [-1,1])for(let t=.15;t<d-.06;t+=.15){
   let c=x+side*half
   g.quad(P(c,base+.115,t),P(c,base+.115,t+.028),P(c,base+.974,t+.028),P(c,base+.974,t),19,m)
  }
 }
 for(let side of [-1,1]){
  let s=x+side*half
  box(s,base,d,.054,1.012,.052,m)
  box(s,base+.97,d*.5,.063,.058,d,m)
  box(s,base+.09,d*.5,.042,.044,d,m)
 }
 box(x,base+.97,d,half*2+.068,.058,.068,m)
 box(x,base+.09,d,half*2,.044,.049,m)
 if(balcony===2&&R()<.47){
  let u=x+.46*half
  box(u,base,d-.206,.715,.315,.29,contemporary?0x3c3b39:0x924e37)
  plant(ctx,wall.F,u,base+.207,d-.205,.94,1.042)
 }
}
function paving(ctx,wall,q,drive){
 let {g,d}=ctx,{x,w,y}=q,{F}=wall
 if(wall.level<1.6||wall.hidden)return
 let len=clamp(wall.level-1.6,.65,drive?10:5.8)
 for(let s=.68;s<len;s+=1.38){
  let [u,,v]=F.P(x,0,s)
  if(d.blocking(u,v)){len=s-.55;break}
 }
 if(len<.56)return
 let [X,,Z]=F.P(x,0,.01),[U,,V]=F.P(x,0,len)
 lay(g,d,X,Z,U,V,w+(drive?.24:.36),.047,-34,drive?0xdbd6cf:0xe0dfda,2.1,2.6)
}

function shutter(ctx,wall,q,R){
 let {g,metal,contemporary}=ctx,{F}=wall,{x,y,w,h}=q,{P,panel,box}=F
 let color=contemporary?metal:R()<.5?0x69402b:0xc2bcb2
 let opening=aperture(g,F,x,y,w,h,.125,metal,.085)
 panel(x,y+.04,-.146,w-.144,h-.118,color)
 let n=Math.round(h/.415)
 for(let i=1;i<n;i++)panel(x,y+h*i/n,-.126,w-.135,.025,0x262524)
 let lit=R()<.55
 if(lit){
  let count=Math.max(Math.floor(w/.73),3)
  for(let i=0;i<count;i++)panel(x+w*.83*((i+.5)/count-.5),y+h*(n-2)/n+.081,-.114,w*.625/count,.187,0x64737a,-22)
 }
 box(x+w*.28,y+h*.34,-.099,.19,.051,.056,silver)
 box(x,y-.135,.077,w+.15,.15,.4,0x8e8a82)
 paving(ctx,wall,q,true)
 return opening
}

function door(ctx,wall,q,R){
 let {g,d,metal,contemporary,apartment}=ctx,{F}=wall,{x,y,w,h}=q
 let {P,panel,box,pole,tube,pitch}=F,m=contemporary?metal:0x583625
 let opening=aperture(g,F,x,y,w,h,.154,m,.069)
 let side=w>1.345?.294:0
 let c=x-side*.5,W=w-.138-side
 panel(c,y+.052,-.177,W,h-.11,m)
 if(side)glass(g,F,x+w/2-side/2-.053,y+.069,-.17,side-.027,h-.138,0x627780,q.seed,-21,3)
 if(apartment)glass(g,F,c,y+.225,-.16,W-.113,h-.385,0x4f616a,q.seed,-21,3)
 else if(contemporary){
  panel(c-W*.27,y+.23,-.145,.192,h-.424,0x7f9199,-22)
  for(let i=1;i<6;i++)panel(c+.143,y+h*i/6,-.161,W-.32,.017,0x26292a)
 }else{
  panel(c,y+h*.49,-.148,W-.23,h*.416,0x4c5c61,-21)
  panel(c,y+h*.49,-.129,.052,h*.416,m)
  panel(c,y+h*.694,-.128,W-.231,.047,m)
  for(let j of [-1,1])panel(c+j*W*.233,y+.186,-.15,W*.359,h*.266,0x70442e)
 }
 box(c+W*.378,y+.85,-.098,.041,contemporary?.574:.145,.039,silver)
 if(!contemporary)box(c+W*.317,y+.948,-.079,.145,.033,.049,silver)
 let [X,,Z]=P(x,0,.96),stoop=clamp(y+g.base-d.drawY(X,Z),.04,1.08)
 let steps=Math.ceil(stoop/.17),deep=wall.level>2.2&&!wall.hidden
 let half=Math.min((q.slot-.12)/2,w/2+.451),length=deep?1.082:.437
 for(let i=0;i<steps;i++){
  let t=i===0?length:.315,v=i===0?length*.5:length+(i-.5)*t
  let top=y-i*stoop/steps
  box(x,y-stoop-.39,v,half*2,top-y+stoop+.39,t+.016,stone)
  box(x,top-.036,v+.014,half*2+.038,.034,t+.05,0xc7c4bf)
 }
 paving(ctx,wall,q,false)
 if(!deep)return opening
 let top=y+h+.123,mid=half-.131
 let variety=hash(ctx.b.index,813)%7
 let traditional=!contemporary&&!ctx.flat&&q.free>.922&&half>.895&&variety<4
 if(traditional){
  let drop=Math.min(.52+variety*.076,q.free-.395)
  pitch(x,-.027,1.325,half+.124,top,drop,ctx.red?0xffead9:0xc7c8ca,ctx.red?54:55,3.8,metal)
  g.tri(P(x-half-.04,top,1.163),P(x+half+.04,top,1.163),P(x,top+drop-.035,1.163),-37,0xf3eddf)
  box(x,top-.071,.62,half*2+.079,.109,1.296,0xf6efde)
  for(let j of [-1,1]){
   let a=x+j*mid
   if(variety===0){
    tube([a,top-.69,.074],[a,top-.061,1.046],.055,metal,4)
    continue
   }
   if(variety===3)box(a,y,.891,.186,top-y-.052,.186,0x775240,-33)
   else pole(a,y,.891,top-y-.052,.111,.089,0xe9e5d7,8)
   for(let o of [y,top-.169])box(a,o,.891,.266,.114,.266,0xe5e0d2)
  }
 }else if(q.free>.49&&(variety===5||variety===6)){
  let L=x-half-.087,U=x+half+.087
  g.quad(P(L,top+.128,-.018),P(U,top+.128,-.018),P(U,top,1.192),P(L,top,1.192),-22,0x8eaaa5)
  box(x,top-.037,1.176,U-L,.073,.082,iron)
  for(let j of [-1,1]){
   let a=x+j*mid
   tube([a,top+.118,.016],[a,top,1.204],.036,metal,4)
   tube([a,top-.541,.016],[a,top,1.056],.033,metal,4)
  }
 }else if(q.free>.331) {
  let roof=contemporary?metal:0x665145
  box(x,top,.579,half*2+.218,.128,1.234,roof)
  g.quad(P(x-half-.105,top,0),P(x+half+.105,top,0),P(x+half+.105,top,1.193),P(x-half-.105,top,1.193),19,0x93806c)
  if(variety===4&&half>.9){
   for(let j of [-1,1])box(x+j*mid,y,.928,.184,top-y,.157,contemporary?metal:0xe6dbcc)
  }else if(contemporary&&half>.891)box(x-mid,y,.525,.186,top-y,1.081,ctx.accentColor,ctx.accent)
  else for(let j of [-1,1])tube([x+j*mid,top-.614,.034],[x+j*mid,top,1.09],.037,roof,4)
 }
 if(half>w/2+.205){
  let a=x+w/2+.139
  box(a,y+1.385,.062,.141,.231,.136,metal)
  panel(a,y+1.437,.136,.111,.111,0xf4ddae,-20)
  if(R()<.47){
   box(a,y,.44,.302,.383,.302,contemporary?metal:0xa46041)
   plant(ctx,F,a,y+.334,.44,.643,.735)
  }
 }
 return opening
}

function choices(ctx,wall) {
 let {service,apartment,base,storey,contemporary}=ctx
 let {entry,garage,eave,high,width,local,blocked,hidden,dist}=wall
 let out=[]
 if(width<1.16||high<1.45)return out
 if(blocked){
  let clear=false
  for(let k of [-.358,.358]){
   let [a,,c]=wall.F.P(width*k,0,.7)
   if(!ctx.d.blocking(a,c))clear=true
  }
  if(!clear)return out
 }
 let pitch=apartment?3.13:contemporary?3.54:3.34
 let first=base,rank=0
 for(let y=first;y<high-1.47;y+=storey){
  if(service&&rank>0)break
  let front=rank===0&&entry,gate=rank===0&&garage
  let h=rank===0?2.185:2.144
  let clearance=ctx.flat?.34:rank?.545:.457
  let head=Math.min(y+h,high-clearance)
  if(eave<y+h+clearance&&eave>y+1.961&&high-eave<.85)head=eave-clearance
  if(head-y<(rank?.958:1.36))break
  let ranges=spans(local,y-.028,Math.min(head+.192,high-.069))
  for(let [left,right] of ranges){
   let length=right-left
   if(length<1.21)continue
   let count=Math.max(1,Math.round(length/pitch))
   if(front&&length>4.06)count=Math.max(2,count)
   if(gate&&length<5.96)count=1
   let slot=length/count,doorIndex=front?Math.floor((count-1)*.5):-1
   let bal=rank&&head-y>1.82&&length>3.1&&!hidden&&dist<66&&(apartment||high-eave>1.46||wall.R()<.55)
   let where=bal?Math.floor(count*.5):-1
   for(let i=0;i<count;i++){
    let x=left+(i+.5)*slot,seed=hash(x*11+wall.x*17,rank+wall.z*17),R=rng(seed)
    if(blocked){
     let [a,,c]=wall.F.P(x,0,.7)
     if(ctx.d.blocking(a,c)&&rank===0)continue
    }
    let w=Math.min(slot-.698,(contemporary?1.77:1.55)*(R()*.19+.904))
    let sill=y+Math.min(contemporary?.647:.798,head-y-.71)
    let what='light',balcony=0
    if(i===doorIndex&&head-y>1.803){
     what='door';w=Math.min(slot-.548,contemporary?1.462:1.142);sill=y
    }else if(gate&&slot>2.59&&head-y>1.77&&(i===0||service)){
     what='shutter';w=Math.min(slot-.495,3.298);sill=.067
    }else if(service){
     w=Math.min(w,1.375);sill=head-.587
    }else if(i===where||bal&&apartment&&i%3===0) {
     balcony=wall.level>2.6&&slot>2.53&&R()<.703?2:1
     w=Math.min(slot-.953,contemporary?1.982:1.58);sill=y+.018
    }else if(!rank&&contemporary&&slot>3.27&&!front&&R()<.59){
     w=slot-.892;sill=y+.063
    }else if(width<3.41||rank===0&&front&&i>doorIndex&&R()<.315){
     w=Math.min(w,.916);sill=head-.933
    }
    if(w<.445||head-sill<.488||what==='door'&&w<.79)continue
    let free=Math.max(0,Math.min(high,eave>head?eave:head+.24)-head)
    out.push({x,y:sill,w,h:head-sill,what,slot,seed,balcony,free,rank})
   }
  }
  rank++
 }
 return out
}

export function townhouse(ctx,wall){
 let {g,detail,plaster,contemporary,accent,accentColor,base}=ctx
 let {F,rings,local,entry,hidden,width,dist,eave,high}=wall
 if(!local){face(g,rings,-37,plaster);return}
 let {P,box,panel}=F
 let items=choices(ctx,wall)
 for(let q of items)if(q.what==='door'){
  let above=items.find(a=>a.rank===1&&Math.abs(a.x-q.x)<a.w*.5+q.w*.5)
  if(above){
   q.free=Math.min(q.free,above.y-(q.y+q.h)-(above.balcony?.259:.097))
   if(above.balcony===2)q.free=0
  }
 }
 wall.openings=items
 let splashed=contemporary&&width<4.55&&width>1.4||!contemporary&&wall.entry&&width<2.8
 let m=splashed?accentColor:plaster,k=splashed?accent:-37
 let holes=[]
 for(let q of items) {
  let {x,y,w,h,what,seed}=q
  let R=rng(seed)
  if(!detail){
   if(what==='light')glass(g,F,x,y,.113,w,h,0x384551,seed)
   else panel(x,y,.111,w,h,ctx.metal)
   continue
  }
  if(what==='door')holes.push(door(ctx,wall,q,R))
  else if(what==='shutter')holes.push(shutter(ctx,wall,q,R))
  else holes.push(lights(ctx,wall,q,R))
 }
 let repeat=splashed?2.47:3.2
 let u0=Math.floor((wall.u*wall.x+wall.v*wall.z)/repeat)
 const weathered={v(p,u,v,color,tile){g.v(p,u-u0+287+(ctx.contemporary?0:128),v,color,tile)}}
 face(weathered,[...rings,...holes],k,m,repeat)
 let plinth=Math.min(.45,base+.142)
 let low=spans(local,.029,plinth)
 for(let [a,c] of low){
  let x=(a+c)*.5
  panel(x,-1.23,-.052,c-a,1.28,0x8c8275)
  if(!detail)continue
  let left=a
  for(let q of [...items,{x:c,w:0,y:0}]){
   if(q.y>=plinth)continue
   let end=q.x-q.w*.5
   if(end-left>.028)panel((end+left)*.5,-1.23,.036,end-left,plinth+1.23,contemporary?0x939291:0xd9cdb9,contemporary?53:-34,(end-left)/2.375,.67)
   left=q.x+q.w*.5
  }
 }
 if(!detail||hidden||!items.length)return
 if(wall.level>3.74&&wall.dist<27&&!ctx.apartment&&!ctx.service){
  let R=rng(hash(ctx.b.index,Math.round(wall.x*7)))
  for(let q of items)if(!q.rank&&q.what==='light'&&q.y>.664&&R()<.49){
   for(let j of [-1,0,1]){
    let [a,,c]=P(q.x+.52*j,0,.451+R()*.165)
    if(ctx.d.blocking(a,c))continue
    plant(ctx,F,q.x+.52*j,ctx.d.drawY(a,c)-g.base-.074,.616,.829,.522+R()*.329,j||R()>.66?4:5)
   }
  }
 }
 // Recessed timber entry bays, stone bands and contrasting piers are
 // built over the opaque wall pieces, never across a glazed opening.
 if(contemporary&&width>=4.55&&dist<48){
  for(let q of items){
   if(q.what!=='door'&&!(ctx.apartment&&q.balcony))continue
   let {x,y,h,w,slot}=q,bay=Math.min(slot-.074,w+.774)
   let top=Math.min(y+h+.343,eave-.05)
   if(top<y+h+.058)continue
   for(let j of [-1,1]){
    let m=(bay-w)*.5
    panel(x+j*(w+m)*.5,y,.023,m,h,accentColor,accent,m/2.09,h/2.09)
   }
   panel(x,y+h,.023,bay,top-y-h,accentColor,accent,bay/2.09,(top-y-h)/2.09)
  }
 }
 if(high-eave>1.55&&dist<38&&width>4.05){
  let gap=spans(local,high-.945,high-.623)
  if(gap.length===1&&gap[0][1]-gap[0][0]>.716&&items.every(q=>q.y+q.h<high-1.115)){
   let x=(gap[0][0]+gap[0][1])*.5
   panel(x,high-.932,.046,.452,.287,iron)
   for(let j=0;j<4;j++)panel(x,high-.907+j*.069,.053,.445,.023,0xb7b8b2)
  }
 }
}
