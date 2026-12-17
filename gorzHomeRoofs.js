import {tiled} from './villaRoofs.js'
import {plane} from './shell.js'
import {frame} from './masonry.js'
import {rng,hash,clamp} from './util.js'
import {spans} from './villaEnvelope.js'
import {glass} from './villaWindows.js'

const trim=0xe6e1d5,iron=0x343b3e,zinc=0xb6b8b2
// Project each roof panel onto an orthogonal local plan. z increases
// downhill. Dormer cheeks and the ends of the valleys meet that plane.
function surfaces(ctx){
 let results=[]
 for(let rings of ctx.mesh.roof){
  if(rings.length!==1)continue
  let loop=rings[0],n=plane(loop)
  if(n[1]<0)n=n.map(k=>-k)
  if(n[1]<.285)continue
  let t=Math.hypot(n[0],n[2]),a=t>.058?Math.atan2(-n[0],n[2]):ctx.primary.F.a
  let [x,y,z]=loop[0],c=Math.cos(a),s=Math.sin(a)
  let v=loop.map(([u,h,b])=>[(u-x)*c+(b-z)*s,(b-z)*c-(u-x)*s])
  let lo=Infinity,hi=-Infinity,area=0
  for(let i=0,j=v.length-1;i<v.length;j=i++){
   let p=v[i],q=v[j]
   lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1]);area+=q[0]*p[1]-p[0]*q[1]
  }
  area=Math.abs(area)*.5
  if(area<4.64||hi-lo<1.447)continue
  results.push({v,y,lo,hi,n,F:frame(ctx.g,x,z,a),slope:t/n[1],area,front:Math.cos(a-ctx.primary.F.a)})
 }
 return results.sort((a,b)=>b.area-a.area)
}
function range(c,z,Z){
 return spans(c.v,z,Z).sort((a,b)=>b[1]-b[0]+a[0]-a[1])[0]
}
function dormer(ctx,c,u,z,h,hw){
 const {g,metal,red,sash}=ctx,y=c.y-z*c.slope
 const F=c.F.compose(u,z),{P,panel,box,tube,poly}=F
 let p=hw+.118,r=hw*.824,L=h/c.slope,D=(h+r)/c.slope
 let tile=red?54:55,m=red?0xffefdc:0xf1eddd
 // Solid triangular cheeks and a planted glazed frame are set back
 // from the overhanging rafters and the zinc gutter on either side.
 for(let s of [-1,1]){
  const x=s*hw
  g.tri(P(x,y-.162,0),P(x,y+h,0),P(x,y+h,-L-.135),-37,m)
  const a=P(p*s,y+h,.234),b=P(0,y+h+r,.234),q=P(0,y+h+r,-D),d=P(p*s,y+h,-L)
  g.quad(a,b,q,d,tile,m,.561,D/3.61)
  g.bar(a,b,.071,metal,4)
  g.bar(a,d,.049,ctx.edge,5)
  g.bar(q,d,.043,zinc,4)
  if(ctx.detail)box(x-s*.126,y+.081,.121,.106,h,.143,metal)
 }
 tube([0,y+h+r,.25],[0,y+h+r,-D],.065,ctx.edge,5)
 g.tri(P(-hw,y+h,0),P(hw,y+h,0),P(0,y+h+r,0),-37,ctx.plaster)
 panel(0,y-.149,0,hw*2,h+.154,ctx.plaster,-37)
 let w=2*hw-.502,H=h-.281
 glass(g,F,0,y+.141,.033,w,H,0x354757,hash(u,z))
 if(!ctx.detail)return
 for(let x of [-w*.5,0,w*.5])box(x,y+.086,.102,.069,H+.078,.104,sash)
 for(let Y of [y+.12,y+h-.164])box(0,Y,.102,w+.134,.074,.101,sash)
 box(0,y+.038,.129,w+.252,.049,.245,metal)
 tube([-hw,y+h-.048,.167],[hw,y+h-.048,.167],.046,metal,4)
}
function gables(ctx,c,force){
 let {slope,hi,lo}=c
 if(slope<.51||slope>1.36)return false
 let h=force?1.722:1.371,hw=force?.938:.844,far=(h+hw*.836)/slope
 let z=hi-(force?1.214:.864)
 if(z-far<lo+.142)return false
 let span=range(c,z-far,z+.04)
 if(!span)return false
 let [a,b]=span,w=b-a
 if(w<2*hw+.694)return false
 let n=force&&w>5.33?2:1
 let offset=force&&n===2?Math.min(1.923,w/2-hw-.224):.081
 for(let i=0;i<n;i++)dormer(ctx,c,(a+b)*.5+offset*(2*i-n+1),z,h,hw)
 return true
}
function array(ctx,c,solar){
 const {slope,F,hi,lo}=c
 const {g}=ctx
 let scale=Math.hypot(1,slope),w=solar?1.007:.93,h=(solar?1.637:1.284)/scale
 let m=solar?Math.min(3,Math.floor((hi-lo-.877)/(h+.035))):1
 if(m<1)return false
 let z=solar?lo+.336:(hi+lo-h)*.5
 if(z+h*m>hi-.126)return false
 let span=range(c,z-.087,z+h*m+.098)
 if(!span)return false
 let [a,b]=span,n=solar?Math.min(6,Math.floor((b-a-.682)/(w+.032))):1
 if(!n||b-a<w+.311)return false
 let x=solar?a+.411+w*.5:(a+b)*.5
 const P=(u,v,d)=>F.P(u,c.y-slope*v+d,v)
 const cap=(u,v,W,H,d,col,k=19)=>g.quad(P(u-W*.5,v,d),P(u+W*.5,v,d),P(u+W*.5,v+H,d),P(u-W*.5,v+H,d),k,col)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const l=x+i*(w+.034),k=z+j*(h+.034)
  cap(l,k,w,h,.134,solar?zinc:iron)
  cap(l,k+.034,w-.072,h-.074,.154,solar?0x162638:0x49616a,-22)
  g.quad(P(l-w*.5,k+h,.134),P(l+w*.5,k+h,.134),P(l+w*.5,k+h,.004),P(l-w*.5,k+h,.004),19,iron)
  if(solar){
   cap(l,k+.045,.012,h-.084,.169,0x778389)
   for(let b=1;b<5;b++)cap(l,k+b*h/5,w-.047,.009,.169,0x627075)
  }else cap(l,k,w,.113,.168,ctx.metal)
 }
 return true
}
function chimney(ctx,c,R){
 const {slope,F,lo,hi}=c
 let z=lo+Math.min((hi-lo)*.36,1.31)
 let span=range(c,z-.421,z+.326)
 if(!span||span[1]-span[0]<1.441)return false
 let x=(span[0]+span[1])*.5+(span[1]-span[0]-1.331)*(R()-.5)*.636
 let y=c.y-slope*z-.367,H=clamp(slope*(z-lo)+1.146,1.273,2.127)
 const {box,panel,pole,tube}=F
 let red=ctx.red||ctx.urban
 box(x,y,z,.859,H,.521,red?0xd4c4b8:trim,red?-31:-37)
 box(x,y+.296,z,.947,.186,.622,0x625e57)
 box(x,y+H-.022,z,.972,.091,.688,0x635c51)
 for(let s of [-1,1]){
  panel(x,y+H-.286,z+s*.264,.631,.159,iron)
  pole(x+s*.203,y+H+.016,z,.331,.105,.093,ctx.metal,6)
  pole(x+s*.203,y+H+.341,z,.047,.142,.158,zinc,7)
 }
 if(!ctx.contemporary&&R()<.318){
  const u=x+.479,top=y+H+1.853
  pole(u,y+.8,z,top-y-.756,.03,.021,zinc,5)
  tube([u-.711,top,z],[u+.719,top,z],.024,zinc,4)
  for(let i=0;i<7;i++){
   const k=u-.677+i*.217,w=.394-.03*i
   tube([k,top,z-w],[k,top,z+w],.016,zinc,4)
  }
 }
 return true
}
function doubleGarage(ctx){
 const {g,primary,plaster,metal}=ctx,{F,width}=primary
 const {box,pitch,P,tube}=F
 const half=width*.5+.224,m=0xdedacc
 pitch(0,-6.14,.582,half,3.124,1.882,m,55,3.51,trim)
 for(let z of [.124,-5.921])g.tri(P(-half,3.064,z),P(half,3.064,z),P(0,4.994,z),-30,0xeddfd5)
 for(let j of [-1,1])tube([j*half,3.118,.55],[0,4.996,.55],.089,trim,5)
 if(ctx.detail)box(0,3.044,.247,width+.571,.135,.433,trim)
}
export function crown(ctx){
 // villaRoofs provides the cut hips, gutters, roof-edge casts and pipes.
 // Replace its incidental equipment with features aligned to this survey.
 const {b,detail,service}=ctx
 ctx.service=true;tiled(ctx);ctx.service=service
 if(b.index===5957)doubleGarage(ctx)
 if(service)return
 const gerson=b.index===5915||b.index===62518
 if(!detail&&!gerson)return
 let p=surfaces(ctx),used=new Set(),R=rng(hash(b.index,498285))
 let main=p.find(c=>c.front>.911&&c.area>11)
 if(main&&(gerson||ctx.form===3&&R()<.228&&main.area>28)&&gables(ctx,main,gerson))used.add(main)
 if(!detail)return
 if(ctx.solar){
  let c=p.find(c=>!used.has(c)&&array(ctx,c,true))
  if(c)used.add(c)
 }
 if(!gerson){
  const c=p.find(c=>!used.has(c)&&c.area>12&&c.slope>.326&&R()<.413&&array(ctx,c,false))
  if(c)used.add(c)
 }
 let c=p.find(c=>!used.has(c)&&chimney(ctx,c,R))
 if(!c&&main&&!used.has(main))chimney(ctx,main,R)
}
