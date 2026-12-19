import {openwork} from './gdanska-stone.js'
import {casing,arched,copings,pediment,sash} from './classic.js'
import {lettering} from './villaText.js'
import {markWindow} from './twardowski.js'

// The six windows at 15 are arranged in pairs. A narrower two-axis and
// a three-axis elevation share the next surveyed shell. Keep their colours,
// window rhythm, gutters and roof lights independent of the property lines.
const cream=0xfff3d9,plaster=0xf5f2e7,iron=0x474144,zinc=0x645f5f
const ochre=0xffce73,brass=0xc19b5c,green=0x193e39
const eaves=0x655654,shadow=0xab977b
const fronts={
 1881:[[1,ochre,6]],
 46743:[[.472,0xc1d4ee,2],[.528,0xffdcc2,3]],
 1882:[[.52,0xd4e3e3,2],[.48,0xf6d8bd,3]]
}
export const eastWall=id=>Object.hasOwn(fronts,id)
export function eastColour(id){
 return fronts[id][0][1]
}
function rainPipe(F,x,h,detail){
 const {pole,tube}=F
 pole(x,-.1,.221,h-.57,.057,.058,iron,7)
 if(!detail)return
 pole(x,-.13,.221,.92,.09,.078,0x443832,7)
 for(let y=.78;y<h-.85;y+=2.625){
  pole(x,y,.221,.066,.074,.071,zinc,7)
  F.box(x,y,.12,.064,.043,.147,zinc)
 }
 tube([x,h-.682,.222],[x,h-.316,.459],.063,iron,6)
 pole(x,h-.313,.459,.262,.064,.078,iron,7)
 pole(x,h-.203,.459,.118,.083,.162,iron,7)
}
function cornice(F,x,y,w,c,window,detail){
 F.box(x,y,.08,w,.094,.19,c)
 if(!detail)return
 F.box(x,y+.094,.102,w+.156,.108,.274,c)
 F.box(x,y+.202,.126,w+.243,.067,.335,window?zinc:shadow)
 F.panel(x,y+.064,.181,w,.032,0xb6a488)
}
function upper(g,F,l,r,base,h,m,n,detail){
 const w=r-l,O=openwork(g,F,detail),paired=n===6
 const count=paired?3:1,pitch=w/count,rim=paired?cream:plaster
 const top=h-.565,floor=(top-base)*.5
 for(let j=0;j<n;j++){
  const x=paired?l+pitch*(.5+Math.floor(j/2)+(j%2?.196:-.196)):l+w*(.092+.816*((j+.5)/n))
  const W=paired?1.013:Math.min(1.37,w*.449/n)
  for(let k=0;k<2;k++){
   const height=Math.min(k?2.16:2.331,floor*(k?.556:.583)),y=base+floor*(k+(k?.237:.196))
   const depth=.171+(j%3)*.008
   const tint=[0x49505d,0x394251,0x616465,0x545e68,0x334049][(j+2*k+(paired?1:0))%5]
   O.recess(x,y,W,height,{back:detail?0:-21,glass:tint,depth,rim,edge:.078,sill:.384})
   if(!detail)continue
   const z=.059-depth
   const {P,panel}=F,left=x-W*.5,right=x+W*.5,cap=y+height
   const offset=(Math.abs(Math.floor(x*705+y*147))%119)+.002
   g.quad(P(left,y,-depth),P(right,y,-depth),P(right,cap,-depth),P(left,cap,-depth),-21,tint,.996,.996,offset,256.002+(j+31*k))
   if((j+2*k)%3!==1){
    for(let s of [-1,1]){
     const u=x+s*(W*.5-.026),v=u-s*W*(k?.176:.121)
     F.poly([[u,y+.04,z-.046],[u,cap,z-.046],[v,cap,z-.046],[u-s*.081,y+height*.39,z-.046],[v+s*.045,y+.04,z-.046]],(j+k)%2?0xa29890:0x998e7b)
    }
   }
   for(let s of [-1,1])panel(x+s*W*.479,y,z-.022,.061,height,plaster)
   panel(x,y,z-.022,.071,height,plaster)
   for(let a of [0,(k?.657:.686),.971])panel(x,y+height*a,z-.014,W,.057,plaster)
   for(let s of [-1,1])F.panel(x+s*W*.249,y+.031,z,.022,height-.082,plaster)
   for(let t of k?[.345]:[.247,.478])F.panel(x,y+height*t,z+.007,W-.073,.023,plaster)
   F.box(x,y-.048,.069,W+.285,.036,.363,zinc)
   for(let s of [-1,1])F.box(x+s*W*.41,y-.204,.067,.095,.113,.148,shadow)
   if(k)continue
   const Y=y+height+.134
   F.box(x,Y-.05,.055,W+.15,.271,.123,rim)
   F.panel(x,Y+.024,.128,W-.014,.153,paired?0xd4ac62:0xb2a693,-37)
   cornice(F,x,Y+.217,W+.102,rim,true,true)
   for(let s of [-1,1]){
    F.box(x+s*(W+.073)*.5,y+.034,.047,.034,height+.031,.108,rim)
    F.box(x+s*W*.482,Y+.132,.112,.127,.139,.129,rim)
   }
  }
 }
 O.wall(l,r,base,top+.571,m)
}
function dormer(F,x,h,w,detail){
 const A=F.compose(x,-1.052),base=h+.743,H=1.573
 A.box(0,base-.454,-.893,w,H+.446,1.874,0x513f38)
 A.pitch(0,.239,-2.36,w*.608,base+H,.405*w,0xffd0ad,54,3.575)
 pediment(A,0,base+H,.168,w*1.094,w*.311,0x64493f,0x593e34)
 sash(A,0,base+.113,.076,w*.701,H-.211,0,detail,plaster,0x82786a,2,2)
 if(detail)A.box(0,base+.014,.163,w+.147,.092,.271,zinc)
}
// The actual moving casements share this sill, reveal depth and pivot
// with the performance. Nothing reaches down onto the pavement.
function stage(d,F,h,detail){
 const b=h+.127,top=b+2.766
 const {box,relief,pole,tube}=F
 const A=F.compose(0,.068)
 markWindow(d,F,b,.166)
 // The steep return on the left of the measured wall remains visible
 // between the volute and roof. Continue the ochre render on it.
 relief([[-3.29,b-.064],[-1.235,b+2.113],[-1.229,b-.068]],.038,-.049,ochre,-37)
 relief([[1.22,b-.074],[1.22,b+1.85],[2.542,b-.083]],.038,-.049,ochre,-37)
 // The room behind the arched reveal is modelled separately from its sides.
 arched(F,0,b,-1.354,1.857,1.501,.915,0x211d22,19,16)
 box(0,b-.106,-.628,1.939,.146,1.472,0x40393a)
 box(0,b-.057,.077,2.573,.098,.587,cream)
 for(let s of [-1,1]){
   const wing=[[1.27,b-.012],[2.603,b-.012],[2.603,b+.495],[2.372,b+.501],[2.134,b+.579],[1.913,b+.737],[1.701,b+.994],[1.52,b+1.336],[1.386,b+1.787],[1.262,top-.116]]
   relief(wing.map(([x,y])=>[x*s,y]),.087,-.177,ochre,-37)
   box(s*1.073,b,-1.028,.382,top-b,2.219,ochre,-37)
   box(s*1.173,b+.037,.119,.101,top-b-.121,.106,cream)
   box(s*1.173,b+.121,.152,.162,.209,.132,cream)
   box(s*2.479,b,.018,.331,.657,.424,ochre,-37)
   box(s*2.479,b+.65,.021,.401,.079,.455,cream)
   pole(s*2.479,b+.711,.011,.576,.147,.009,cream,6)
   if(!detail)continue
   for(let j=3;j<wing.length;j++){
    const [x,y]=wing[j-1],[X,Y]=wing[j]
    tube([x*s,y,.077],[X*s,Y,.077],.049,cream,5)
   }
   pole(s*2.479,b+1.274,.011,.086,.049,.021,brass,6)
   box(s*1.169,top-.208,.104,.216,.188,.186,cream)
   box(s*1.169,top-.157,.21,.252,.059,.074,shadow)
 }
 const path=[[1.257,b+1.483]]
 for(let j=0;j<=16;j++){
  const a=j*Math.PI/16
  path.push([.903*Math.cos(a),b+1.481+.902*Math.sin(a)])
 }
 path.push([-1.257,b+1.483],[-1.257,top],[1.257,top])
 relief(path,.079,-1.929,ochre,-37)
 casing(F,0,b,.119,1.807,1.48,.906,.144,cream,16)
 casing(F,0,b,.128,1.804,1.48,.902,.045,0x70543a,16)
 pediment(A,0,top,.157,2.72,.628,cream,ochre)
 A.pitch(0,.169,-3.238,1.432,top+.112,.639,0xf5b192)
 box(0,b-.019,.193,2.087,.06,.328,zinc)
 box(0,b+.018,.397,2.118,.076,.353,cream)
 box(0,b+.087,.378,2.232,.026,.495,zinc)
 if(!detail)return
 // Gilded keystone at the crown.
 A.disk(0,b+2.423,.074,.103,cream,10)
 A.disk(0,b+2.423,.085,.057,brass,10)
 for(let s of [-1,1]){
  box(s*1.88,b+.353,.111,.169,.242,.195,cream)
  box(s*1.88,b+.597,.11,.197,.061,.215,shadow)
 }
}
export function renderEast(g,F,d,id,w,b,h,detail){
 const parts=fronts[id],yellow=id===1881
 let left=-w*.5
 for(let [ratio,m,n] of parts){
  const right=left+w*ratio
  upper(g,F,left,right,b,h,m,n,detail)
  if(yellow){
   for(let s of [-1,1])rainPipe(F,s*w/6,h,detail)
   for(let u of [-4.071,-.562])dormer(F,u,h,1.529,detail)
   // The surveyed gable peaks at (77.75,332.25), 3.84 m past
   // the midpoint. Place the working window in that actual opening.
   F.relief([[-w*.5,h-.047],[-w*.5,h+.193],[.677,h+.073],[.677,h-.047]],.004,-.027,ochre,-37)
   stage(d,F.compose(3.802,0),h,detail)
  }else{
   for(let s of [-1,1])dormer(F,(left+right)*.5+s*1.067,h,1.493,detail)
  }
  // A party line may pass above the middle of today's entrance.
  // Route the downpipe onto a masonry pier, clear of the door and fascia.
  if(left>-.5*w+.1)rainPipe(F,-w/6-.265,h,detail)
  left=right
 }
 rainPipe(F,w*.5-.056,h,detail)
 copings(F,0,0,h,w,detail,cream)
 F.tube([-w*.5,h-.059,.458],[w*.5,h-.059,.458],.087,iron,7)
 F.box(0,b-.097,.083,w+.014,.101,.312,shadow)
 F.box(0,b+.015,.101,w+.072,.079,.386,cream)
 F.box(0,b+.105,.141,w+.112,.057,.397,zinc)
}


const boutiques={
  1881:["CUKIERNIA",0x6c3931,4.466,"15"],
  46743:["BISTRO",green,3.719,"17"],
  1882:["KAWIARNIA",0x553832,4.702,"21"]
}
function digits(F,x,y,code){
 const strokes={
  1:[[.019,.156],[.072,.201],[.072,.003]],
  2:[[.006,.159],[.026,.196],[.087,.196],[.113,.171],[.113,.128],[.005,.014],[.005,.007],[.117,.007]],
  5:[[.106,.198],[.008,.198],[.008,.106],[.079,.106],[.112,.083],[.112,.027],[.077,.003],[.013,.003],[.005,.018]],
  7:[[.005,.193],[.122,.193],[.051,.004]]
 }
 F.box(x,y-.054,.061,.419,.319,.121,iron)
 F.panel(x,y-.038,.128,.39,.286,cream)
 F.panel(x,y-.022,.135,.362,.258,0x184971)
 for(let j=0;j<code.length;j++){
  const path=strokes[code[j]],u=x-.138+.156*j
  for(let k=1;k<path.length;k++){
   let [a,b]=path[k-1],[A,B]=path[k]
   F.tube([u+a,y+b,.149],[u+A,y+B,.149],.012,cream,4)
  }
 }
}
function sconce(F,x,y){
 const {pole,tube,box}=F
 box(x,y-.054,.084,.173,.319,.155,iron)
 tube([x,y,.126],[x,y+.196,.386],.036,iron)
 tube([x,y+.196,.386],[x,y+.196,.537],.033,iron)
 pole(x,y+.087,.533,.121,.049,.043,brass,6)
 pole(x,y-.051,.533,.151,.203,.062,iron,9)
 pole(x,y-.073,.533,.027,.207,.206,brass,9)
 pole(x,y-.078,.533,.011,.197,.193,cream,9,-23)
 pole(x,y-.146,.533,.073,.043,.082,cream,7,-23)
}
export function boutique(g,F,id,w,h,detail){
 const {panel,box}=F
 const [name,m,width,number]=boutiques[id],b=h*.749
 // Raised metal lettering, a shadow gap and a narrow brass fillet sit on
 // a timber fascia. The generic shop names retain their in-game identities.
 box(0,b-.052,.129,width+.117,.637,.241,iron)
 box(0,b-.008,.193,width+.063,.538,.14,m)
 box(0,b+.527,.152,width+.202,.065,.331,brass)
 panel(0,b+.017,.268,width,.482,brass)
 panel(0,b+.038,.272,width-.042,.441,m)
 if(!detail)return
 lettering(g,F,name,0,b+.097,.284,.307,0xffde90,.048,0xc7994e,-19,width*.773)
 for(let s of [-1,1]){
  F.disk(s*(width*.459),b+.239,.299,.053,brass,7)
  const x=s*(w/6),W=w*.05
  box(x,.034,.023,W,.249,.279,0x786656,-34)
  box(x,.273,.023,W*.893,2.127,.211,0xb7a58d,-37)
  box(x,.294,.035,W*.741,2.188,.192,0xd1c4ab,-37)
  box(x,2.431,.027,W,.091,.284,shadow)
  box(x,2.532,.056,W+.086,.083,.301,cream)
  sconce(F,s*(width*.353),b+.485)
  // Two wall-mounted menu cabinets under glass, flanking the entrance.
  box(x,.959,.152,.486,.716,.096,0x69412f)
  panel(x,.978,.205,.447,.675,brass)
  panel(x,.992,.21,.418,.647,green)
  if(id===46743)lettering(g,F,"MENU",x,1.52,.221,.067,cream,0)
  else F.disk(x,1.554,.227,.051,brass,8)
  for(let j=0;j<6;j++){
    const l=.166+.063*(j%3)*.51,y=1.415-.058*j
    panel(x-.139+l*.5,y,.222,l,.009,cream)
    panel(x+.131,y,.222,.036,.009,cream)
  }
 }
 digits(F,-w*.5+.303,1.856,number)
}

