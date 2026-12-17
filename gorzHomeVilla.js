import {frame} from './masonry.js'
import {tiled} from './villaRoofs.js'
import {aperture,glass} from './villaWindows.js'
import {plaque} from './gorzHomeNumber.js'
import {face,material} from './shell.js'
import {spans} from './villaEnvelope.js'
import {hash,lerp,TAU,rng,clamp} from './util.js'
import {bush,tuft} from './wood.js'

// Inowrocławska 27A. The field frame follows the building's two south
// corners. The measured entrance elevation has a 35 cm offset separating
// the left wing from the portico. The annexe has its own hipped roof.
const rose=0xecc2ba,cream=0xfffaeb,white=0xfefdfa,shadow=0xdac6be,stone=0xb6a9a0
const brown=0x463637,rust=0x864532,metal=0x393433,glassBlue=0x546779
const center=-.486
function wall(c,w,F,garage){
 const {g,detail}=c,{width,local}=w
 if(!local||width<.32){
  face(g,w.rings,-37,rose)
  return
 }
 const {box,panel}=w.F
 let dir=w.F.a-F.a
 const dot=Math.cos(dir),side=Math.sin(dir)
 const front=dot>.96,rear=dot<-.96
 const cornice=garage?3.003:7.123,lo=garage?.278:.496
 const holes=[]
 function light(x,y,W,h,n=1,m=1,door=0){
  if(!spans(local,y-.016,y+h+.031).some(([a,b])=>x>a+W*.5+.121&&x<b-W*.5-.111))return
  const shade=door===2?0xa9a49a:glassBlue
  if(!detail){panel(x,y,.111,W,h,shade,door===2?19:-22);return}
  holes.push(aperture(g,w.F,x,y,W,h,.185,white,.079,shadow))
  const z=-.211,H=h-.146,B=W-.146
  if(door===2){
   panel(x,y+.068,z,B,H,white)
   for(let j=1;j<=6;j++)panel(x,y+j*h/7,z+.012,B,.029,0x948e80)
   box(x,y-.071,.211,W+.16,.088,.897,stone,53)
   return
  }
  glass(g,w.F,x,y+.069,z,B,H,shade,hash(x*1000,y*775),-21)
  const bar=door?.058:.046
  for(let j=1;j<n;j++){
   let t=x+B*(j/n-.5)
   box(t,y+.064,z+.037,bar,H,.084,white)
   if(door===1&&j===1)box(t+.044,y+.971,z+.091,.029,.264,.063,metal)
  }
  for(let j=1;j<m;j++)box(x,y+.071+H*j/m,z+.042,B,bar,.062,white)
  for(let s of [-1,1])box(x+s*(W*.5+.049),y-.049,.039,.096,h+.127,.103,cream)
  box(x,y+h,.044,W+.192,.102,.127,cream)
  box(x,y-.092,.033,W+.247,.093,.267,cream)
  if(door===1){
   box(x,y+.037,-.124,W*.557,h*.783,.083,white)
   for(let s of [-1,1])for(let [d,H] of [[.171,.476],[.741,.847]]){
    const u=x+s*W*.128,w=W*.204
    panel(u,y+d,-.079,w,H,0xe3e0d6)
    panel(u,y+d+.036,-.074,w-.071,H-.077,white)
   }
   box(x+.352,y+.974,-.035,.162,.042,.116,brown)
  }
 }
 if(garage){
  if(front)light(.143,1.281,2.371,1.218,4,2)
  else if(side>.94&&width>7){
   light(1.335,.177,5.076,2.321,1,1,2)
   light(-3.577,1.179,.817,1.127,2,2)
  }else if(side<-.94&&width>13){
   light(4.466,.235,2.691,2.218,1,1,2)
   for(let x of [-4.265,-1.749])light(x,1.364,1.193,.937,2)
  }
 }else if(front){
  if(width<8){
   for(let y of [1.209,4.492]){
    light(-.812,y,1.563,1.514,2,2)
    light(1.574,y,.878,1.514,2,2)
   }
  }else{
   const C=-2.934
   for(let s of [-1,1])for(let y of [1.211,4.275])light(C+s*1.939,y,.809,1.507,2,2)
   light(C,.497,1.866,2.482,4,3,1)
   light(C,3.951,1.934,1.853,4,3)
   for(let j=0;j<4;j++)light(1.589,.941+j*1.441,.927,.657,2)
   light(4.341,4.468,1.588,1.582,2,2)
  }
 }else if(rear){
  for(let y of [1.159,4.42]){
   for(let x of [-7.231,-4.484,4.461,7.287])light(x,y,1.572,1.528,2,2)
   for(let x of [-1.62,1.62])light(x,y-.615,2.081,2.163,3,2)
  }
 }else if(width>8){
  for(let y of [1.188,4.422])for(let x of [-3.996,-1.24,1.31,4.105])light(x,y,1.237,1.482,2,2)
 }
 face(g,[...w.rings,...holes],-37,rose,3.273)
 let plinth=garage||rear||front&&width>8?.186:lo
 panel(0,-.987,.021,width,plinth+.987,garage?brown:0x9c7566,53,width/2.5,.457)
 box(0,plinth,.026,width,.059,.109,stone)
 if(!detail)return
 for(let [dy,dep,H] of [[-.273,.143,.126],[-.153,.214,.123],[-.031,.331,.089]])
  box(0,cornice+dy,.022,width+.153,H,dep,cream)
 if(!front&&!rear&&width<4)return
 for(let s of [-1,1]){
  if(front&&!garage&&(width<8&&s>0||width>8&&s<0))continue
  if(garage&&!front&&!rear&&width<11&&s<0)continue
  const n=garage?6:15,x=s*(width*.5-.193),h=(cornice-.337-plinth)/n
  for(let i=0;i<n;i++)box(x,plinth+h*i,.054,.434,h-.019,.152,cream)
 }
 if(front&&garage)plaque(c,w.F,-2.433,2.166,.021,true,true)
}
function portico(c,F){
 const {detail}=c,{box,relief,pole,tube,pitch}=F
 const x=center,h=7.398,r=1.664,b=3.494
 for(let s of [-1,1]){
  let u=x+s*2.961
  box(u,.217,.56,.451,6.369,1.05,cream,-37)
  box(u,.234,.575,.579,.323,1.124,stone,53)
  for(let [y,w] of [[6.181,.493],[6.281,.555],[6.372,.636]])box(u,y,.58,w,.105,1.152,cream)
 }
 box(x,6.455,.531,6.681,.894,1.304,rose,-37)
 box(x,6.44,.563,6.824,.103,1.352,cream)
 box(x,7.241,.573,6.873,.164,1.412,cream)
 relief([[x-b,h-.038],[x,h+r],[x+b,h-.038]],.21,1.244,cream)
 relief([[x-b+.467,h+.063],[x,h+r-.211],[x+b-.467,h+.063]],1.246,1.289,rose,-37)
 pitch(x,-4.5,1.344,b+.103,h+.062,r,material(c.b).color,54,3.71,brown)
 if(!detail)return
 for(let s of [-1,1]){
  tube([x+s*b,h,1.351],[x,h+r,1.351],.083,cream,4)
  tube([x+s*(b-.354),h+.019,1.33],[x,h+r-.164,1.33],.043,cream,4)
 }
 box(x,-.33,1.37,3.54,.369,2.286,0x775345,53)
 for(let j=0;j<3;j++)box(x,.033+j*.151,1.379-j*.116,3.56-j*.23,.16,2.311-j*.227,0x8e6658,53)
 for(let s of [-1,1]){
  const u=x+s*1.249
  box(u,.367,1.127,.204,2.894,.225,cream)
  for(let [y,w] of [[.497,.293],[3.047,.241],[3.138,.29]])box(u,y,1.127,w,.119,w,cream)
  box(x+s*2.981,3.077,1.121,.122,.247,.167,metal)
  box(x+s*2.981,3.14,1.219,.088,.158,.066,0xffddb5,-27)
 }
 // Recessed balcony slab and individual iron balusters on three sides.
 box(x,3.24,.879,3.111,.174,1.429,cream)
 box(x,3.381,.889,3.184,.061,1.481,brown)
 for(let y of [3.513,4.327])box(x,y,1.531,2.929,.061,.053,metal)
 for(let s of [-1,1]){
  const u=x+s*1.421
  for(let y of [3.513,4.327])box(u,y,.921,.059,.061,1.21,metal)
  for(let i=0;i<8;i++)box(u,3.462,.37+i*.166,.029,.914,.029,metal)
 }
 for(let j=-10;j<=10;j++){
  const u=x+.141*j
  box(u,3.421,1.53,.031,.936,.034,metal)
  if(j%2===0){
   pole(u,3.788,1.53,.078,.014,.069,metal,4)
   pole(u,3.866,1.53,.078,.069,.014,metal,4)
  }
 }
 pole(x,2.911,1.016,.299,.019,.016,metal,5)
 pole(x,2.732,1.016,.176,.061,.093,0xffdb9c,6,-27)
 pole(x,2.898,1.016,.12,.133,.02,metal,6)
 // Service stack and aerial over the return at the right.
 box(4.221,8.231,-6.727,.589,1.743,.527,0xc0ad9a,-31)
 box(4.221,9.95,-6.727,.697,.103,.604,metal)
 pole(4.221,9.76,-6.726,.948,.033,.026,metal,5)
 tube([3.713,10.538,-6.726],[4.867,10.538,-6.726],.023,metal,5)
}

// Longitudinal stations traced on the ortho. Join the measured samples
// with monotone Hermite spans, retaining the curve around the flower bed.
function curves(rows){
 const slopes=rows.map((row,i)=>row.map((v,j)=>{
  let a=rows[i-1],b=rows[i+1]
  if(!a)return (b[j]-v)/(b[0]-row[0])
  if(!b)return (v-a[j])/(row[0]-a[0])
  let m=(v-a[j])/(row[0]-a[0]),n=(b[j]-v)/(b[0]-row[0])
  return m*n>0?2*m*n/(m+n):0
 }))
 return z=>{
  let i=0
  while(i<rows.length-2&&rows[i+1][0]<z)i++
  const a=rows[i],b=rows[i+1],h=b[0]-a[0],t=clamp((z-a[0])/h,0,1)
  let result=[]
  for(let j=1;j<a.length;j++)
   result.push(lerp(a[j],b[j],t*t*(3-2*t))+h*t*(1-t)*((1-t)*slopes[i][j]-t*slopes[i+1][j]))
  return result
 }
}
const pavement=curves([
 [-.24,-11.871,-11.763,4.223],[1.921,-12.1,-11.781,4.23],[4.917,-12.368,-10.851,4.23],
 [6.24,-12.207,-10.539,4.236],[8.463,-11.498,-9.897,4.236],[10.45,-10.519,-8.15,4.218],
 [11.154,-10.22,-7.763,2.079],[13.779,-9.827,-5.854,-.386],[18.771,-9.176,-3.532,-2.083],
 [21.937,-8.521,-2.827,-2.018],[24.168,-8.183,-2.371,-1.89],[28.542,-8.055,-2.189,-1.51],
 [32.874,-8.398,-2.463,-1.492],[36.124,-8.572,-3.289,-2.623],[39.184,-8.61,-4.271,-3.784]
])
const lawn=curves([[10.91,4.187,4.197],[11.18,2.086,5.094],[13.213,.013,9.145],[13.773,-.39,9.695],
 [19.339,-2.152,11.553],[20.472,-2.117,11.707],[23.611,-1.89,11.636],[25.716,-1.67,10.775],
 [29.74,-1.327,6.56],[31.45,-1.24,2.829],[32.01,-1.303,-1.288]])
const rearLawn=curves([[-28.854,-.474,-.462],[-28.129,-5.112,3.639],[-23.97,-9.798,8.781],
 [-19.347,-12.815,10.987],[-18.19,-12.932,11.055],[-17.45,-12.66,11.329]])
function gardens(c,F){
 const {g,d,detail,foliage}=c,{P,box,pole,tube}=F
 let R=rng(73101)
 const base=(x,z)=>{
  const [u,,v]=P(x,0,z)
  return d.drawY(u,v)-g.base
 }
 const plant=(x,z,w,h,kind=4,color=0x9ca66d)=>{
  if(!foliage)return
  const [u,,v]=P(x,0,z)
  bush(foliage,u,d.drawY(u,v)+.019,v,w,h,kind,color)
 }
 const point=(x,z,l)=>P(x,base(x,z)+l,z)
 // Use local coordinates as continuous UVs. Even a curve cut by a change
 // of paving block, colour or strip width retains the staggered joints.
 const strip=(a,b,n,k,bounds,level,tile,color,sx,sz,gate=false)=>{
  const row=z=>{
   let [l,r]=bounds(z)
   let points=[]
   for(let j=0;j<=k;j++){
    const x=lerp(l,r,j/k),v=gate?z-.268*(x+6.234)*clamp((z-34)/5,0,1):z
    points.push([point(x,v,level),x/sx,v/sz])
   }
   return points
  }
  const put=([p,x,z])=>g.v(p,x,z,color,tile)
  let p=row(a)
  for(let i=1;i<=n;i++){
   let q=row(lerp(a,b,i/n))
   for(let j=0;j<k;j++){
    put(p[j]);put(q[j]);put(q[j+1]);put(p[j]);put(q[j+1]);put(p[j+1])
   }
   p=q
  }
 }
 const field=[[-29.1,-18.551,13.858],[-12.25,-17.514,13.91],[6.077,-16.393,14.064],[6.23,-13.341,14.065],
  [23.162,-11.917,14.182],[33.43,-10.939,14.322],[39.96,-10.295,-10.142]]
 strip(-29.1,39.96,detail?43:16,detail?15:6,curves(field),.036,16,0xd3c6b7,4.139,4.139)
 const moss=0xd3f994,beige=0xffd5b9,zinc=0xe7d8c1
 for(let j=0;j<2;j++){
  const w=j?lawn:rearLawn,a=j?10.91:-28.854,b=j?32.01:-17.45
  strip(a,b,detail?25:10,detail?10:4,w,.077,15,moss,4.134,4.121)
  if(detail)for(let s of [-1,1])strip(a,b,34,1,z=>{
   const [l,r]=w(z)
   return s>0?[r-.06,r+.113]:[l-.113,l+.06]
  },.096,14,zinc,.574,.918)
 }
 let n=detail?59:22
 const drive=z=>{let [a,b]=pavement(z);return [a,b]}
 const walk=z=>{let [,a,b]=pavement(z);return [a,b]}
 strip(-.24,39.184,n,detail?14:4,walk,.093,14,beige,.961,.732,true)
 if(!detail){
  strip(-.24,39.184,n,4,drive,.093,14,0xe6e1d7,1.132,.807,true)
  return
 }
 // Two interleaved orientations of 26 × 13 cm blocks. The curved sides
 // of the drive clip the outer blocks, while the path retains running bond.
 const palette=[0xece7df,0xe9e9eb,0xdedbd8,0xf2eee6,0xd6d2d1,0xeee3d7,0xefe9ec,0xffeee1]
 const unit=.133,grid=[]
 for(let j=0;j<300;j++){
  const z=Math.min(39.184,-.24+j*unit)
  grid.push([z,...drive(z)])
 }
 for(let j=0;j<297;j++){
  const [z,l,r]=grid[j]
  if(z>=39.184)break
  for(let i=Math.floor(l/unit)-2;i<Math.ceil(r/unit)+2;i++){
   const k=(i+j+240)&3
   if(k%2)continue
   const x=i*unit,w=unit*(k?1:2),h=unit*(k?2:1)
   const [Z,L,U]=grid[j+(k?2:1)]
   if(x+w<Math.min(l,L)||x>Math.max(r,U))continue
   const color=palette[hash(i,j)%palette.length]
   function block(t,u){
    const zz=u?Z:z,xx=clamp(x+t*w,u?L:l,u?U:r)
    const v=zz-.268*(xx+6.234)*clamp((zz-34)/5,0,1)
    const a=(xx-x)/w,b=(zz-z)/h
    return [point(xx,v,.093),(.234+(k?b:a)*.25)/.968,(.484+(k?a:b)/6)/.968]
   }
   const A=block(0,0),B=block(0,1),C=block(1,1),D=block(1,0)
   for(let p of [A,B,C,A,C,D])g.v(...p,color,14)
  }
 }
 for(let j=0;j<3;j++)strip(-.24,39.184,n,1,z=>{
  let t=pavement(z)[j]
  return [t-.071,t+.071]
 },.112,14,0xb6aea7,.443,.927,true)
 const circle=(x,z,w,h,r,l,col,tile,N=27)=>{
  const p=(j,f)=>{
   let a=x+w*f*Math.cos(j*TAU/N),b=z+h*f*Math.sin(j*TAU/N)
   g.v(point(a,b,l),a*.597,b*.597,col,tile)
  }
  for(let i=0;i<N;i++){
   if(!r){p(0,0);p(i+1,1);p(i,1)}
   else{p(i,1);p(i+1,1);p(i+1,r);p(i,1);p(i+1,r);p(i,r)}
  }
 }
 // The central island and a smaller clipped bed interrupt the path.
 circle(-7.676,6.283,2.419,2.836,.91,.127,0xac8d80,14)
 circle(-7.676,6.283,2.274,2.681,0,.136,0xe2c194,16)
 circle(-7.676,6.283,1.847,2.163,0,.151,0xc3ca91,15)
 circle(5.784,22.058,2.197,2.748,0,.123,0xd9c7ad,16)
 circle(5.784,22.058,2.229,2.776,.958,.141,0xc7b18b,14)
 circle(5.853,22.134,.851,.979,0,.148,0x76513d,16)
 for(let j=0;j<15;j++){
  let t=j*TAU/15
  plant(5.784+1.714*Math.sin(t),22.058+2.015*Math.cos(t),.882,.399+R()*.372,5,j%3===0?0xc7d7a1:0xd4b2ac)
 }
 // Rounded clipped boxwood on single trunks. Dark inner crowns give the
 // fine outer sprays an opaque backing, even when viewed straight down.
 function globe(x,z,h,w,H,planter=false){
  const y=base(x,z)+.087
  if(planter){
   pole(x,y,z,.281,.195,.241,0x71463a,13,53)
   pole(x,y+.244,z,.064,.263,.27,0x9d715c,16,53)
   circle(x,z,.236,.236,0,.393,0x473d2e,16,16)
  }else{
   circle(x,z,.321,.383,0,.156,0x4c4334,16,16)
   circle(x,z,.526,.49,.852,.149,0xbcaa86,14,21)
  }
  pole(x,y,z,h+.041,.055,.033,0x806956,7,30)
  const p=(j,k)=>{
   const a=j*TAU/17,b=k*Math.PI/10
   const spread=!k||k===10?.774:.703+.112*((hash(j%17,k)&255)/255)
   const r=Math.sin(b)*w*spread
   return P(x+Math.cos(a)*r,y+h+Math.cos(b)*H*spread,z+Math.sin(a)*r)
  }
  for(let j=0;j<17;j++)for(let k=0;k<10;k++){
   let tone=k<3?0xa9d992:k<6?0x91bd84:0x657d49
   let A=p(j,k),B=p(j+1,k),C=p(j+1,k+1),D=p(j,k+1)
   if(k===0)g.tri(A,C,D,15,tone,.114,.118)
   else if(k===9)g.tri(A,B,C,15,tone,.12,.099)
   else g.quad(A,B,C,D,15,tone,.091,.171)
  }
  // The cut leaves are also present when a close camera suppresses the
  // wind-blown sprays between the vehicle and its point of view.
  let leaves=rng(hash(412*x,379*z))
  for(let j=0;j<358;j++){
   const a=2.39996*j,V=1-2*(j+.5)/358,rad=Math.sqrt(1-V*V),L=.778+.063*leaves()
   const t=Math.cos(a),q=Math.sin(a)
   const leaf=(w0,v,r)=>P(x+w*(t*rad*(L+r)-q*w0),y+h+H*(V*(L+r)+v),z+w*(q*rad*(L+r)+t*w0))
   const tone=V>.33?[0x537631,0x446131,0x4e6b2d]:V<-.36?[0x2d3f26,0x354523,0x303f20]:[0x384f26,0x435f30,0x324820]
   const u=.042+.083*leaves()
   g.tri(leaf(-u,-.049,0),leaf(u,-.033,.021),leaf(.015,.104,.067),19,tone[Math.floor(leaves()*3)])
  }
  if(!foliage)return
  for(let j=0;j<56;j++){
   let a=2.39996*j,V=1-2*(j+.5)/56,rad=Math.sqrt(1-V*V)*.805
   let [u,,v]=P(x+Math.cos(a)*rad*w,0,z+Math.sin(a)*rad*w)
   let q=g.base+y+h+V*H*.778-.265*H
   let color=V<-.3?0x778451:V<.4?0x939f62:0xb9c48a
   const A=a+F.a
   tuft(foliage,u,q,v,w*.699,H*.563,4,A+1.57,color,0,.196)
   tuft(foliage,u,q,v,w*.607,H*.545,4,A+.112,color,.19,.272)
  }
 }
 for(let s of [-1,1])globe(center+s*2.091,1.641,1.349,.467,.486,true)
 globe(7.451,10.93,1.093,.864,.529)
 globe(10.365,10.912,1.219,.886,.535)
 globe(5.79,22.038,1.449,.647,.69)
 // Cypress hedge along the left side, then low junipers, several
 // azaleas, and a young ornamental tree with individual branches.
 for(let i=0;i<32;i++){
  const z=7.538+i*.964,x=-12.585+.086*(z-7.538)
  plant(x,z,1.769+R()*.334,2.295+R()*.433,6,i%3?0x71915f:0x9aa576)
  if(i%3===0)plant(x+.807,z+.177,1.146,.572+R()*.736,4,0xa7b683)
 }
 for(let i=0;i<18;i++){
  let x=2.563+i*.546,z=33.05+.493*R()
  plant(x,z,1.494+R(),1.201+R()*1.16,4,0xa8bb91)
 }
 for(let x of [-9.142,-8.068,-6.228,-4.482,3.414,5.768,8.97,11.367]){
  plant(x,x>4?10.926:.924,1.352+R()*.455,.616+.437*R(),4,0x93aa83)
 }
 // Juniper beds at both edges of the ornamental gravel. Individual
 // alpine bushes and a thin stone edge define the narrow side passage.
 strip(-13.87,.092,15,2,z=>[-11.845-.066*Math.sin(z),-10.423],.071,14,0xe2d6c6,1.184,.862)
 strip(-14.21,6.229,24,2,z=>[12.162,13.414+.049*Math.sin(z)],.08,14,0xf7e5d6,1.112,.837)
 for(let i=0;i<32;i++){
  const z=-25+.91*i
  for(let s of [-1,1]){
   let x=s*(s<0?14.268-.256*Math.cos(i*.531):13.592+.046*Math.sin(i*.664))
   plant(x,z,1.728+R()*.723,1.715+R()*.822,6,0xa7ba86)
   if(i%3===0)plant(x-s*.868,z+.435,1.237,.443+R()*.378,4,i%2?0xa9b897:0xb9b777)
  }
 }
 for(let i=0;i<23;i++){
  let t=i/22
  plant(13.612+R()*.143,6.216+26.54*t,1.789+R()*.45,1.091+R()*.483,4,0x98b06d)
 }
 for(let i=0;i<30;i++){
  const z=11.921+.662*i
  const side=lawn(Math.min(32,z))[1]
  const x=side+(13.303-side)*(.183+R()*.618)
  if(i%3)plant(x,z,.972+R()*.6,.625+R()*.492,i%7?4:5,0xc0c188)
  else{
   circle(x,z,.641,.613,0,.112,0xa08767,16,14)
   for(let j=0;j<6;j++){
    const t=j*TAU/6
    plant(x+.469*Math.cos(t),z+.447*Math.sin(t),.492,.143+R()*.154,5,0xffe6c1)
   }
  }
 }
 const X=-7.642,Z=6.131,Y=base(X,Z)+.144
 pole(X,Y,Z,2.113,.069,.032,0x534034,6)
 for(let j=0;j<11;j++){
  const a=j*2.469,w=.429+.713*R()
  const u=X+Math.sin(a)*w,v=Z+Math.cos(a)*w,b=Y+1.215+R()*.538
  tube([X,b,Z],[u,b+.466,v],.026,0x625043,5)
  if(foliage){
   const [x,,z]=P(u,0,v)
   bush(foliage,x,g.base+b+.129,z,.768,.694+R()*.311,4,0xadc27f)
  }
 }
 // Curved rear terrace with a curved outer staircase and separate copings.
 let L=-15.419,r=4.781
 box(center,-.228,-13.816,9.548,.724,3.23,0xbda991,-34)
 for(let i=0;i<22;i++){
  let a=i*Math.PI/22,b=(i+1)*Math.PI/22
  const pt=(t,w,y)=>P(center+Math.cos(t)*w,y,L-Math.sin(t)*w*.73)
  g.floor(P(center,.499,L),pt(a,r,.499),pt(b,r,.499),14,0xffdbbd,1.376)
  const end=i>=8&&i<14
  for(let k=0;k<(end?4:1);k++){
   let W=r+k*.276,y=.496-k*.114
   g.quad(pt(a,W,-.22),pt(b,W,-.22),pt(b,W,y),pt(a,W,y),53,0xab8b75)
   g.quad(pt(a,W-.035,y),pt(b,W-.035,y),pt(b,W+.276,y),pt(a,W+.276,y),14,0xf5dfcc)
  }
  if(!end){
   const rr=r+.141
   for(let y of [.657,1.329])g.bar(pt(a,rr,y),pt(b,rr,y),.033,metal,5)
   for(let j=0;j<5;j++){
    let t=lerp(a,b,j*.2)
    g.bar(pt(t,rr,.515),pt(t,rr,1.326),.017,metal,4)
   }
  }
  if(i%2===0)plant(center+Math.cos(a)*11.179,L-2.125-Math.sin(a)*11.623,1.79,1.375,4,0x91aa87)
 }
}
export function inowroclawska(c){
 if(c.b.index!==14896&&c.b.index!==14913)return false
 const garage=c.b.index===14913,F=frame(c.g,-1273.7,1970.809,-2.794)
 c.no=garage?'27A':0;c.plaster=rose;c.metal=brown;c.edge=rust;c.service=true
 for(let w of c.walls)wall(c,w,F,garage)
 tiled(c)
 if(!garage){portico(c,F);gardens(c,F)}
 return true
}
