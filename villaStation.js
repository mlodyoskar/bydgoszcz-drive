import {frame,flag,lay} from './masonry.js'
import {stationFrame,stationPanels} from './villaParcels.js'
import {face} from './shell.js'
import {glass,aperture} from './villaWindows.js'
import {lettering} from './villaText.js'
import {bush} from './wood.js'

const blue=0x234987,steel=0xa7aeb0,flint=0x767b7d,panelGray=0x8e9295,lightGray=0xd4d7d4
const white=0xf5f5ee,black=0x303335,copal=0x577783,red=0xae2c34
function star(F,x,y,z,size,m,depth){
 // Twin sets of four folded metal rays arranged around an open centre.
 for(let i=0;i<8;i++){
  const s=Math.sin(i*Math.PI/4),c=Math.cos(i*Math.PI/4)
  for(let j of [-1,0,1]){
   const len=j===0?.561:i%2?.409:.489
   let uv=(a,b)=>[x+(a*c-b*s)*size,y+(a*s+b*c)*size]
   let l=j*.101-.034,r=l+.068
   let band=[uv(l,.239),uv(r,.239),uv(r,len-.018*j),uv(l,len+.018*j)]
   F.relief(band,z,z+depth,m,m===blue?-20:19,steel)
  }
 }
}
function sign(g,F,x,y,z,s=1){
 star(F,x+.681*s,y,z,1.154*s,blue,.088*s)
 lettering(g,F,'POLICJA',x+2.931*s,y-.213*s,z+.022,.437*s,blue,.096*s,steel,-20,2.906*s)
}

// Joint positions are measured in panel modules so the openings share
// vertical mullion lines with the aluminium rainscreen.
function cladding(g,F,width,top,detail,modules,openings,faces,front=false){
 let {P,panel,box}=F,base=.417
 let outside=[P(-width*.5,base),P(width*.5,base),P(width*.5,top),P(-width*.5,top)]
 let holes=[]
 for(let [x,y,w,h,door] of openings){
  if(detail){
   holes.push(aperture(g,F,x,y,w,h,.131,black,.093,0x67696a))
   glass(g,F,x,y+.09,-.158,w-.184,h-.18,door?0x566774:0x475967,Math.round((x+12)*87),-21,door?3:1)
   if(door){
    box(x+w*.195,y+.071,-.116,.069,h-.108,.064,black)
    box(x,y+h-.626,-.11,w,.086,.073,black)
    box(x+w*.103,y+.799,-.036,.031,.436,.034,steel)
    box(x,y+h-.08,.008,.441,.112,.156,0xccc8c2)
   }else{
    if(h>1.17||w>1.65)box(x,y+.048,-.109,.068,h-.089,.047,black)
    if(h>1.44)box(x,y+h-.56,-.113,w-.058,.069,.076,black)
    box(x,y-.05,-.023,w+.071,.056,.241,0x46484a)
   }
  }else panel(x,y,.031,w,h,copal,-22)
 }
 panel(0,-1.14,-.024,width,base+1.17,0x3c4043)
 face(g,[outside,...holes],19,detail?0x535658:lightGray)
 if(!detail)return
 // Scribe each panel individually, clipping out the reveal. This keeps
 // the fine shadow line around the window visible from acute angles.
 let step=width/modules
 let cuts=[base,.451+(top-.451)*.554,.451+(top-.451)*.778,top]
 for(let j=0;j<modules;j++)for(let row=0;row<3;row++){
  let a=-width*.5+j*step+.009,c=a+step-.018,b=cuts[row]+.009,d=cuts[row+1]-.009
  let color=faces(j,row)
  let todo=[[a,b,c,d]]
  for(let [x,y,w,h] of openings){
   let l=x-w*.5-.006,r=x+w*.5+.006,u=y-.006,v=y+h+.006
   let next=[]
   for(let [L,B,R,T] of todo){
    if(r<=L||l>=R||u>=T||v<=B){next.push([L,B,R,T]);continue}
    if(l>L)next.push([L,B,l,T])
    if(r<R)next.push([r,B,R,T])
    if(u>B)next.push([Math.max(L,l),B,Math.min(R,r),u])
    if(v<T)next.push([Math.max(L,l),v,Math.min(R,r),T])
   }
   todo=next
  }
  for(let [L,B,R,T] of todo)if(R-L>.015&&T-B>.015)panel((L+R)*.5,B,.014,R-L,T-B,color)
 }
 box(0,top-.036,0,width+.085,.083,.167,black)
 if(front){
  for(let i=0;i<modules;i+=3)box(-width*.5+(i+.49)*step,top,-.114,.056,.351,.061,flint)
  for(let y of [.118,.228,.329])box(0,top+y,-.111,width,.028,.034,flint)
 }
}
function ramp(g,F,y,bottom){
 let {P,box,tube,pole}=F
 let l=-10.64,r=-7.19,t=2.64,z=.247,Z=2.117
 box((l+r)*.5,y-.702,(Z+z)*.5,r-l,.702,Z-z,0x989893,53)
 for(let i=0;i<3;i++)box(l-.156-i*.31,y-.711,(z+Z)*.5,.319,.711-i*.154-.154,Z-z,0xa7a69d,53)
 for(let u of [z,Z]) {
  const edge=u===z
  const path=[[l-.89,y-.426],[l,y],[r,y],[t,bottom]]
  for(let i=1;i<path.length;i++){
   let [a,h]=path[i-1],[b,H]=path[i]
   if(!(edge&&i<3)){
    for(let d of [.737,.927])tube([a,h+d,u],[b,H+d,u],.028,steel,5)
    let count=Math.max(1,Math.round((b-a)/1.329))
    for(let q=0;q<count;q++)pole(a+(b-a)*q/count,h+(H-h)*q/count,u,.923,.024,.024,steel,5)
   }
  }
  pole(t,bottom,u,.932,.027,.027,steel,5)
  g.quad(P(r,y,u),P(t,bottom,u),P(t,bottom-.316,u),P(r,y-.834,u),19,0x686967)
  tube([r,y+.056,u],[t,bottom+.056,u],.064,0x777a79,4)
 }
 g.quad(P(r,y,z),P(t,bottom,z),P(t,bottom,Z),P(r,y,Z),53,0xb7b6ac,4,.93)
 box((l+r)*.5,y-.136,.101,r-l,.136,.312,0xbdb9ad,53)
}
function doorSign(g,F){
 const {panel,box,disk,tube,P}=F
 let x=-8.764
 sign(g,F,-11.58,4.811,.056,1.058)
 panel(-10.326,2.103,.039,.904,.296,red)
 lettering(g,F,'POSTERUNEK',-10.326,2.261,.045,.086,white,0,steel,19,.807)
 lettering(g,F,'W NIEMCZU',-10.326,2.141,.045,.072,white,0,steel,19,.518)
 disk(-10.326,2.737,.046,.2,white,16,19,0,Math.PI*2,.245)
 disk(-10.326,2.737,.053,.183,red,16,19,0,Math.PI*2,.223)
 star(F,-10.326,2.737,.057,.206,white,.009)
 panel(-7.594,3.133,.047,.356,.309,white)
 lettering(g,F,'78',-7.594,3.19,.056,.195,black,.008)
 // Through-bolted glass canopy, with three separate steel beams.
 for(let j of [-1,0,1])box(x+j*.888,3.563,.67,.092,.113,1.355,steel)
 g.quad(P(x-1.144,3.708,.025),P(x+1.144,3.708,.025),P(x+1.144,3.674,1.445),P(x-1.144,3.674,1.445),-22,0x8dabaa)
 box(x,3.649,1.437,2.282,.041,.039,0x739595)
 box(-7.603,1.9,.05,.083,.183,.095,steel)
 panel(-7.603,1.95,.104,.062,.074,black)
 for(let a of [-11.395,11.419]){
  box(a,3.811,.117,.127,.106,.251,white)
  tube([a,3.879,.172],[a+.08,3.743,.396],.073,white,7)
  tube([a+.077,3.751,.392],[a+.085,3.731,.41],.056,black,7)
 }
}
function array(g,F){
 let {P,box,pole}=F
 // Five six-module strings and two smaller groups, on tilted supports.
 for(let [x,n] of [[-9.78,6],[-7.39,6],[-5.01,6],[-2.25,6],[.26,2],[2.67,1],[5.41,6],[7.82,3]]){
  for(let i=0;i<n;i++){
   let z=4.178-i*1.133
   let u=x-.93,v=x+.93
   g.quad(P(u,5.601,z-.555),P(v,6.001,z-.555),P(v,6.001,z+.555),P(u,5.601,z+.555),19,steel)
   g.quad(P(u+.026,5.624,z-.53),P(v-.026,6.014,z-.53),P(v-.026,6.014,z+.53),P(u+.026,5.624,z+.53),-22,0x283746)
   box(x+.745,5.48,z,.042,.431,.051,flint)
  }
 }
 for(let x of [-9.36,-7.8,-6.23,3.21,4.8,6.33]){
  box(x,5.458,-4.728,1.321,.494,.884,0x909699,53)
  box(x,5.961,-4.728,1.375,.071,.924,steel)
  pole(x,6.016,-4.728,.044,.323,.334,black,11)
 }
 for(let x of [-9.951,8.63])pole(x,5.461,-5.653,2.285,.022,.013,steel,4)
}
function apron(g,d,F,foliage){
 const {P,box,pole}=F
 function pavement(x,z,X,Z,w,off=.059,tile=-34,m=0xdedbd4){
  let [u,,v]=P(x,0,z),[a,,b]=P(X,0,Z)
  lay(g,d,u,v,a,b,w,off,tile,m,2.28,1.56)
 }
 pavement(-11.81,10.895,13.5,10.895,8.66)
 pavement(-11.79,16.222,13.37,16.222,2.036)
 pavement(14.707,-2.83,14.707,16.14,5.58)
 pavement(-14.196,-5.38,-14.196,6.99,4.72)
 pavement(-11.79,-10.433,10.088,-10.433,7.614)
 pavement(-7.24,-15.58,6.795,-15.58,2.78)
 pavement(-14.77,-7.5,-11.71,-7.5,4.611)
 pavement(3.043,12.88,8.71,12.88,3.36,.095,19,0x6a8eac)
 pavement(3.166,11.313,8.58,14.425,.102,.127,19,white)
 pavement(3.166,14.425,8.58,11.313,.102,.127,19,white)
 for(let x of [3.056,8.697,11.49])pavement(x,11.224,x,14.502,.092,.127,19,white)
 for(let z of [11.246,14.515])pavement(3.046,z,11.53,z,.093,.122,19,white)
 let h=(x,z)=>{let [a,,b]=P(x,0,z);return d.drawY(a,b)-g.base}
 let A=F.compose(-3.46,13.09),base=h(-3.46,13.09)
 A.box(0,base-.24,0,1.65,3.511,.312,0x0d426a)
 star(A,0,base+2.511,.167,.971,white,.034)
 lettering(g,A,'POLICJA',0,base+1.78,.174,.198,white,.023,steel,-20,1.151)
 lettering(g,A,'POSTERUNEK',0,base+1.457,.179,.104,white,0)
 lettering(g,A,'POLICJI',0,base+1.316,.179,.104,white,0)
 lettering(g,A,'W NIEMCZU',0,base+1.168,.179,.104,white,0)
 for(let z of [1.71,3.83,5.95])flag(F,-13.21,h(-13.21,z)-.13,z,7.26,1.341)
 if(foliage)for(let j of [-1,1]){
  let [x,,z]=P(-3.46+j*1.14,0,13.08)
  bush(foliage,x,d.ground(x,z),z,.973,.876,4)
 }
}
export function station(g,d,detail,foliage){
 let F=stationFrame(g),W=F.compose(0,6.701),A=F.compose(-11.81,0,Math.PI*.5)
 let height=5.583,Y=.854
 const front=[[ -8.764,Y,1.678,2.421,true],[-6.241,1.431,1.597,1.842],[-.747,2.569,1.004,.692],[3.598,2.57,2.718,.692],[7.576,2.573,1.181,.689],[9.816,2.573,1.019,.688]]
 cladding(g,W,23.62,height,detail,16,front,(j,row)=>j<3?0x85888a:[5,9,13,15].includes(j)&&row>0||[5,7,9,12,14].includes(j)&&row===0?panelGray:lightGray,true)
 cladding(g,A,13.4,height,detail,9,[[-3.4,1.338,1.52,1.924],[-.469,1.338,1.52,1.924],[2.474,1.338,1.52,1.924]],j=>[1,4,7].includes(j)?panelGray:lightGray)
 cladding(g,F.compose(11.81,0,-Math.PI*.5),13.4,height,detail,9,[[-4.3,1.342,1.62,1.92],[1.43,1.342,1.62,1.92],[4.32,1.342,1.62,1.92]],j=>[2,5,8].includes(j)?panelGray:lightGray)
 cladding(g,F.compose(0,-6.701,Math.PI),23.62,height,detail,16,[[-9.531,1.338,1.61,1.924],[-6.672,1.338,1.61,1.924],[-2.86,1.338,2.23,1.924],[.119,Y,1.65,2.409,true],[3.867,1.338,1.628,1.924],[6.68,1.338,1.628,1.924],[9.533,1.338,1.628,1.924]],j=>[0,3,7,12,15].includes(j)?panelGray:lightGray)
 F.box(0,-.911,0,22.991,6.394,12.81,0xc8cacb,53)
 const heightAt=z=>{const [x,,Z]=F.P(-11.78,0,z);return d.drawY(x,Z)-g.base}
 stationPanels(g,d,F,(i,t0,t1)=>{
  const u=6.72+t0*8.32,v=6.72+t1*8.32,y=heightAt(u),Y=heightAt(v)
  if(!i)F.pole(-11.78,y-.13,u,2.05,.062,.062,black,5)
  F.pole(-11.78,Y-.13,v,2.05,.062,.062,black,5)
  for(const s of [.33,1.521])F.tube([-11.78,y+s,u],[-11.78,Y+s,v],.038,black,4)
  if(detail)for(let k=1;k<13;k++){
   const j=u+k*.16
   F.box(-11.78,heightAt(j)+.018,j,.043,1.759,.041,flint)
  }
 })
 if(!detail)return
 // Recesses have their own glass and backing. The services plant and
 // rooftop PV are separate meshes within the same streamed city batch.
 sign(g,A,-6.43,4.675,.057,.926)
 doorSign(g,W)
 let [x,,z]=W.P(2.64,0,1.24)
 ramp(g,W,Y,d.drawY(x,z)-g.base+.087)
 apron(g,d,F,foliage)
 array(g,F)
}
export function stationGarage(g,d,detail){
 let F=stationFrame(g).compose(-.694,-20.221)
 F.box(0,-.939,0,12.54,4.078,7.397,lightGray,53)
 F.box(0,3.118,0,12.758,.139,7.571,flint)
 if(!detail)return
 for(let x of [-4.47,-1.452,1.611,4.628]){
  F.box(x,.12,3.71,2.932,2.612,.092,black)
  F.panel(x,.152,3.775,2.783,2.489,steel)
  for(let j=1;j<6;j++)F.panel(x,.152+j*.413,3.79,2.756,.022,flint)
  F.panel(x,1.851,3.779,2.347,.241,copal,-22)
 }
 for(let x of [-3.892,3.911])F.pole(x,3.239,1.41,.331,.174,.192,steel,7)
}
