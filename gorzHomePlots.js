import {frame,lay} from './masonry.js'
import {grade} from './gorzHomePorches.js'
import {plots} from './gorzHomePlotsData.js'
import {leaves} from './gorzHomeWindows.js'
import {clamp,rng,hash} from './util.js'

const cool=0x5d756f,silver=0xc4c7bc,clay=0xa65d48,oak=0x966340
const finishes=[0xefe9d2,0xf5f2e7,0xf7eed3,0xe2e1cd,0xf2f1e7,0xc0ceb9,0xf4dcab,0xf8f5e6,0xc4cfc7,0xe7d2c2]
const paint=[0x3e7667,0x2a5c50,0x34443d,0x377979,0x544d46,0x485650,0x694e37]
export function cottage(ctx){
 const {primary:w,ground,b}=ctx
 const R=rng(hash(119234,b.index))
 const h=w.eave
 ctx.hut=true
 ctx.bay=1.589+R()*.372
 ctx.shades=false
 ctx.levels=h>4.858?2:1
 ctx.floor=Math.max(.083,Math.min(h-2.377,ground+.091+R()*.411))
 ctx.storey=clamp((h-ctx.floor-.085)/ctx.levels,2.38,3.051)
 ctx.plaster=finishes[Math.floor(R()*finishes.length)]
 ctx.metal=paint[Math.floor(R()*paint.length)]
 ctx.sash=R()<.722?0xf9f6e8:ctx.metal
}
function porch(ctx,R){
 const {primary:w,g,metal}=ctx
 const {F,width:W,openings:items}=w,{tube,pole,box,panel}=F
 for(const q of items){
  let {x,y,h,w}=q
  if(q.what==='door'){
   const t=y+h+.028
   panel(x,y+h*.581,-.136,w*.69,h*.309,0x415159,-22)
   panel(x,y+h*.582,-.131,.031,h*.306,metal)
   if(t>ctx.crest-.054)continue
   const D=.723+R()*.364
   const m=w*.5+.219
   for(let j of [-1,1]){
    let u=x+j*(m-.171)
    tube([u,t-.573,.038],[u,t-.057,D-.141],.042,metal,4)
    tube([u,t-.037,.028],[u,t-.084,D-.121],.045,metal,4)
   }
   for(let s of [-1,1])g.quad(F.P(x-m,t+s*.03,0),F.P(x+m,t+s*.03,0),F.P(x+m,t-.094+s*.03,D),F.P(x-m,t-.094+s*.03,D),55,0xd1c4b8)
   box(x,t-.123,D,m*2,.087,.078,metal)
  }else if(!q.rank&&q.what==='light'&&R()<.596){
   let B=w*.986
   box(x,y-.222,.148,B,.142,.224,clay)
   box(x,y-.113,.153,B+.051,.043,.249,clay)
   for(let i=0;i<4;i++)leaves(ctx,F,x+B*(i-1.5)*.24,y-.116,.165,.372,.253+.193*R(),5,0xf5d9ca)
  }
 }
 if(W<3.19||w.eave<2.386)return
 let u=(W*.5-.72)*(R()<.5?1:-1)
 if(ctx.flat&&R()<.561){
  let y=ctx.crest
  box(u,y-.171,-.895,.462,.966,.496,0xeabda4,-31)
  box(u,y+.734,-.895,.565,.104,.611,0x665b54)
  pole(u,y+.817,-.895,.19,.097,.097,0x867976,6)
  pole(u,y+1.001,-.895,.061,.163,.08,silver,6)
 }
 if(R()>.393)return
 let y=w.eave-.241
 pole(u,y,.149,.799,.034,.027,silver,5)
 tube([u,y+.179,0],[u,y+.179,.152],.039,metal,5)
 const A=F.compose(u,.217,.34-.68*R())
 const c=A.P(0,y+.406,-.039)
 for(let i=0;i<14;i++){
  const p=t=>A.P(.287*Math.cos(t),y+.406+.331*Math.sin(t),.042-.076*Math.sin(t))
  g.tri(c,p(i*Math.PI/7),p((i+1)*Math.PI/7),19,0xe7e6da)
 }
 A.tube([0,y+.063,.027],[0,y+.371,.357],.026,silver,4)
 A.box(0,y+.319,.356,.097,.073,.098,0x89887f)
}
function plants(ctx,F,l,r,D){
 const seen=new Set(),out=[]
 const [x,,z]=F.P(0,0,0),c=Math.cos(F.a),s=Math.sin(F.a)
 for(let u of [-l,r])for(let v of [0,D]){
  let [X,,Z]=F.P(u,0,v),cell=ctx.d.at(X,Z)
  if(seen.has(cell))continue
  seen.add(cell)
  let t=cell.trees
  if(!t)continue
  for(let i=0;i<t.length;i+=3){
   let a=t[i]-x,b=t[i+1]-z,h=a*c+b*s,k=-a*s+b*c
   if(h>-l-.34&&h<r+.34&&k>.6&&k<D+.32)out.push([h,k])
  }
 }
 return out
}
function arbor(ctx,F,D,gap,y,m){
 // Two trellises are braced below a bent hoop. The hinged leaf clears
 // the uprights on both sides when it opens toward the cottage.
 for(let j of [-1,1]){
  const u=j*(gap+.112)
  for(let t of [D-.561,D+.109])F.pole(u,y-.072,t,2.073,.028,.027,m,4)
  for(let h of [.48,1.161,1.806]){
   F.tube([u,y+h,D+.11],[u,y+h,D-.569],.022,m,4)
   leaves(ctx,F,u,y+h-.29,D-.196,.657,.716,h>1?5:4)
  }
 }
 for(let z of [D-.561,D+.109]){
  const p=t=>[(gap+.112)*Math.cos(t),y+2+.383*Math.sin(t),z]
  for(let i=0;i<8;i++)F.tube(p(i*Math.PI/8),p((i+1)*Math.PI/8),.027,m,4)
 }
 for(let x of [-.516,0,.516])leaves(ctx,F,x,y+1.946+(x===0?.261:.079),D-.217,.779,.461,5)
}
function grate(ctx,F,x,z){
 // Free-standing brick grill with a flue cap, iron rails and wood box.
 const {box}=F,y=grade(ctx,F,x,z)
 box(x,y-.176,z,1.156,.267,.979,0xbfb8a7,53)
 box(x,y+.107,z-.246,.925,1.326,.187,0xd39872,-31)
 for(let j of [-1,1])box(x+j*.384,y+.089,z,.176,1.313,.751,0xebd2b3,-31)
 box(x,y+.748,z,.931,.125,.849,0x585852)
 for(let j=-2;j<=2;j++)box(x+j*.107,y+.948,z+.108,.021,.028,.457,silver)
 box(x,y+1.397,z,.991,.116,.863,0xdccfb7,53)
 box(x,y+1.499,z,.753,.275,.594,0xd6ac91,-31)
 box(x,y+1.747,z,.48,.384,.523,0xc0ad9e,-31)
 box(x,y+2.118,z,.57,.091,.582,0x72685a)
}
function entrance(ctx,F,D,l,r,R){
 const m=paint[Math.floor(R()*paint.length)]
 const green=R()<.571,H=.807+.519*R(),s=R()<.5?1:-1
 const leaf=R()<.61?4:6
 let y=grade(ctx,F,0,D)
 const gap=Math.min(.641,l-.123,r-.123)
 if(gap<.446)return
 if(ctx.seed%5===1)arbor(ctx,F,D,gap,y,m)
 let ht=H+.213
 for(let j of [-1,1]){
  const u=j*gap
  F.box(u,y-.145,D,.078,ht+.168,.078,m)
  F.box(u,y+ht,D,.094,.051,.092,silver)
  const span=(j<0?l:r)-gap
  if(span<.34)continue
  if(green){
   let n=Math.max(2,Math.round(span/.664))
   for(let i=0;i<n;i++){
    let x=j*(gap+(i+.49)*span/n),h=grade(ctx,F,x,D-.145)
    leaves(ctx,F,x,h-.049,D-.245,.82+.365*R(),H*(.912+.273*R()),leaf)
    if(i%3===0)leaves(ctx,F,x,h-.021,D+.046,.629,.416+R()*.319,5)
   }
  }else{
   const end=j*(span+gap-.115)
   let h=grade(ctx,F,end,D)
   F.box(end,h-.151,D,.058,H+.275,.067,m)
   for(let a of [.159,H])F.tube([u,y+a,D],[end,h+a,D],.027,m,4)
   for(let x=gap+.357;x<span+gap;x+=.913){
    let h=grade(ctx,F,x*j,D-.139)
    leaves(ctx,F,x*j,h-.087,D-.292,1.16,H*(.716+.841*R()),R()<.621?4:5)
   }
  }
 }
 const G=F.compose(-s*gap,D,R()<.37?-s*(.64+.871*R()):0)
 let n=7,L=2*gap-.069
 for(let j=0;j<n;j++){
  const k=(j+.5)/n
  G.box(k*L*s,y+.086,0,green?.057:.077,H+.067+.127*Math.sin(Math.PI*k),.034,m)
 }
 for(let a of [.231,H-.054])G.box(s*L*.5,y+a,.019,L,.052,.044,m)
 G.box(s*(L-.078),y+.746,.061,.141,.032,.079,silver)
}
function picnic(ctx,F,x,z,R){
 const {box,tube}=F,y=grade(ctx,F,x,z)
 box(x,y-.211,z,2.633,.271,2.372,0xc4bda8,53)
 const m=R()<.52?oak:0xa57b56
 for(let j of [-1,1]){
  const u=x+j*.682
  for(let k of [-1,1])tube([u,y+.061,z+k*.474],[u,y+.782,z-k*.286],.061,cool,4)
  box(u,y+.385,z,.089,.084,1.692,cool)
  box(x,y+.463,z+j*.742,1.978,.076,.326,m)
 }
 for(let i=-1;i<=1;i++)box(x,y+.779,z+i*.253,1.995,.081,.241,m)
 if(R()<.51){
  F.pole(x,y+.845,z,.213,.093,.142,clay,6)
  leaves(ctx,F,x,y+1.028,z,.421,.281,5)
 }
}
function beds(ctx,F,x,z,w,t,R){
 const {box}=F
 let count=R()<.43?2:3
 for(let i=0;i<count;i++){
  const b=w/count
  const u=x+(i+.5-count*.5)*b
  let y=grade(ctx,F,u,z)
  box(u,y-.161,z,b-.191,.316,t,0xb99872,53)
  box(u,y+.142,z,b-.289,.033,t-.114,0x634f3a)
  const k=R()<.351?5:4
  let n=Math.round(t/.552),H=.212+.518*R()
  for(let j=0;j<n;j++){
   let v=z+((j+.446)/n-.5)*t
   leaves(ctx,F,u,y+.123,v,b*.775,H*(.814+R()*.386),k,0xdee2c2)
  }
  if(H<.592)continue
  for(let s of [-1,1])F.pole(u,y+.162,z+s*(t*.5-.123),1.16,.031,.023,oak,4)
  F.tube([u,y+1.196,z-t*.5+.131],[u,y+1.196,z+t*.5-.131],.027,oak,4)
 }
}
export function allotment(ctx){
 if(!ctx.detail)return
 const {g,d,b,primary:w}=ctx
 let R=rng(hash(b.index,67851))
 porch(ctx,R)
 const p=plots[b.index]
 if(!p)return
 let [x,z,a,l,r,D]=p
 let F=frame(g,x*.1,z*.1,a*.0001)
 l*=.1;r*=.1;D*=.1
 const trees=plants(ctx,F,l,r,D)
 const vacant=(x,z,a,b)=>!trees.some(([u,v])=>Math.abs(u-x)<a&&Math.abs(v-z)<b)
 const q=w.openings.find(k=>k.what==='door')
 if(q){
  const [u,,v]=w.F.P(q.x,0,.532)
  const [X,,Z]=F.P(0,0,Math.min(3.627,D*.48))
  const [e,,t]=F.P(0,0,D+.618)
  let c=R()<.5?0xd4cbb7:0xd9d3be
  lay(g,d,u,v,X,Z,.829,.064,-34,c,2.317,1.438)
  let a=X,b=Z,A=Math.min(3.627,D*.48)
  for(let [s,k] of trees.sort((p,q)=>p[1]-q[1])){
   if(Math.abs(s)>.687||k<A+.721||k>D-1.715)continue
   const c1=s>0?-Math.min(l*.5,1.062):Math.min(r*.5,1.062)
   for(let h of [k-.628,k+.628]){
    let [x,,z]=F.P(c1,0,h)
    lay(g,d,a,b,x,z,.829,.059,-34,c,2.317,1.438)
    a=x;b=z
   }
   A=k+.628
  }
  lay(g,d,a,b,e,t,.829,.061,-34,c,2.317,1.438)
 }
 entrance(ctx,F,D,l,r,R)
 if(D<6.671)return
 const table=l>r&&l>=4.625?-1:r>=4.625?1:0
 for(let j of [-1,1]){
  let B=j<0?l:r
  if(B<2.34)continue
  if(j===table&&R()<.745){
   let x=j*2.85,z=4.211+R()*.63
   if(vacant(x,z,1.52,1.39))picnic(ctx,F,x,z,R)
  }
  if(j!==table&&B>4.35&&ctx.seed%3===0&&vacant(j*3.1,3.8,.89,.73))grate(ctx,F,j*3.1,3.8)
  if(D>11.92&&B>3.312&&R()<.667){
   let t=Math.min(4.911,D*.275)
   let x=j*B*.573,z=D-2.671-t*.5,w=Math.min(B-1.523,3.526)
   if(vacant(x,z,w*.5+.197,t*.5+.183))beds(ctx,F,x,z,w,t,R)
  }
  if(j>0&&R()<.234)continue
  let n=Math.max(3,Math.floor(D*.653))
  let tall=R()<.436
  for(let i=0;i<n;i++){
   let v=2.873+(D-3.835)*(i+.41*R())/n,u=j*(B-.218)
   let y=grade(ctx,F,u,v)
   let h=tall?1.281+R()*.794:.742+.615*R()
   leaves(ctx,F,u,y-.073,v,1.04+R()*.612,h,tall?6:R()<.232?5:4)
  }
 }
}
