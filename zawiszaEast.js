import {lettering} from './villaText.js'
import {glass} from './villaWindows.js'
const silver=0x9ca5aa,iron=0x4b5357,steel=0x69767b,white=0xe6e5df,brick=0xaf8b84
const lower=4.971,mid=9.527,upper=14.264,parapet=18.394
const zAt=x=>1.426-2.327*(x/21.148)**2
function glassLobby(g,F,detail){
 let {P,panel,box,pole}=F
 let levels=[lower,7.526,8.483,mid,11.284,13.191,upper]
 let length=42.296,n=26
 // The two-storey curved wall is assembled pane by pane around the
 // lobby, exhibition floor and a projecting paired entry vestibule.
 if(detail){
  box(0,lower-.117,-4.641,length,.143,11.228,steel)
  box(0,mid-.178,-4.934,length,.201,10.891,iron)
  box(0,upper-.028,-4.676,length,.163,11.682,0xc3c3b9)
  box(0,lower,-10.193,length,upper-lower,.26,0x35414a)
  for(let i=-5;i<=5;i++){
   let x=i*3.786
   pole(x,lower,-2.682,upper-lower,.217,.217,silver,8)
   if(i%2!==0)box(x,mid,-5.944,.141,4.502,7.88,0x5a5550)
   for(let h of [mid,upper])box(x,h-.272,-3.325,2.019,.107,.628,0xbfb5a4,-20)
   if(Math.abs(i)>1){
    box(x,lower,-2.338,2.162,.898,.73,0x6a4830)
    box(x,lower+.887,-2.338,2.26,.105,.812,0xc0ad8e)
    for(let j of [-.512,.511]){
     pole(x+j,lower+.998,-2.31,.109,.131,.13,0x303638,8)
     pole(x+j,lower+1.106,-2.31,.259,.041,.039,0xc69c4e,8)
     pole(x+j,lower+1.363,-2.31,.289,.036,.159,0xe5cc92,8)
    }
   }
  }
  for(let j of [-1,1])box(j*21.116,lower,-5.419,.202,upper-lower,9.816,brick,-36)
 }
 let panes=detail&&g.panes
 if(panes){panes.base=g.base;panes.drape=null}
 for(let i=0;i<n;i++){
  let a=length*(i/n-.5),b=length*((i+1)/n-.5),u=zAt(a),v=zAt(b)
  for(let j=1;j<levels.length;j++){
   let y=levels[j-1],Y=levels[j]
   let tile=panes?19:-22,m=panes?(j===2||j===3?0x192939:0x1e2b3b):0x30475d
   let q=[P(a,y,u),P(b,y,v),P(b,Y,v),P(a,Y,u)]
   if(j===2||j===3)g.quad(...q,-22,0x132030)
   else (panes||g).quad(...q,tile,m)
   if(detail)g.bar(P(a,y,u+.03),P(b,y,v+.03),.033,steel,4)
  }
  if(detail)box(a,lower,u+.029,.058,upper-lower,.101,steel)
 }
 if(panes)panes.base=0
 if(!detail)return
 for(let x of [-16.575,0,16.575]){
  let W=F.compose(x,zAt(x)+.476,Math.atan(.011*x))
  W.box(0,lower+2.432,0,3.588,.171,1.767,silver)
  W.box(0,lower+2.579,0,3.671,.044,1.852,0x4a6975)
  for(let i of [-1,1]){
   W.pole(i*1.553,lower,.733,2.431,.079,.077,steel,7)
   W.box(i*.117,lower+.713,.433,.051,.906,.082,silver)
   glass(g,W,i*.719,lower+.027,.31,1.401,2.332,0x293d45,i+372,-22,3)
   W.panel(i*.719,lower+1.234,.373,1.414,.058,white)
  }
  W.box(0,lower,.373,.063,2.412,.065,silver)
 }
 // Timber rainscreen interrupted by the central vertical light.
 for(let s of [-1,1]){
  let x=s*8.46
  box(x,upper,.02,13.573,4.072,2.212,0xc99165)
  for(let j=0;j<20;j++)panel(x,upper+.2*j,1.143,13.576,.021,0x895337)
 }
 panel(0,upper,1.049,3.269,4.119,0x4b6269,-22)
 for(let x of [-1.631,0,1.631])box(x,upper,1.18,.169,4.143,.121,silver)
 // A dimensional event display mounted over the right lights.
 box(10.667,9.806,1.716,7.936,6.434,.527,iron)
 panel(10.667,10.116,1.995,7.475,5.813,0x132745)
 for(let j=0;j<5;j++)panel(10.667,10.377+.165*j,2.012,7.461,.047,0x5099c9)
 lettering(g,F,'BYDGOSZCZ',10.662,14.578,2.03,.582,white,0,iron,-19,6.134)
 lettering(g,F,'LEKKA ATLETYKA',10.662,11.487,2.034,.296,0xf5c862,0)
 for(let j=0;j<5;j++){
  const x=8.202+j*1.244
  F.disk(x,13.503,2.017,.197,0xfbca67,9)
  F.poly([[x-.481,12.928,2.022],[x-.121,13.157,2.022],[x+.484,13.286,2.022],[x+.115,13.044,2.022],[x-.417,12.258,2.022],[x-.178,12.972,2.022]],0xd7d8db)
 }
 for(let i=0;i<8;i++){
  let x=-14.309+i*1.614
  panel(x,10.088,zAt(x)+.219,1.51,1.738,0x85939d)
  F.disk(x,11.395,zAt(x)+.247,.111,0x1e2d3e,9)
  let a=Math.sin(i*1.24)*.353
  for(let j of [-1,1]){
   F.tube([x,11.175,zAt(x)+.273],[x+.446*j,11.16+a*j,zAt(x)+.273],.066,0x29354a,4)
   F.tube([x,10.751,zAt(x)+.273],[x+j*.37,10.251+Math.abs(a),zAt(x)+.273],.064,0x29354a,4)
  }
  box(x,10.693,zAt(x)+.261,.214,.522,.071,0x253449)
 }
}
function tower(g,W,side,detail){
 const {box,panel}=W
 // Metal-clad stair towers flank the red clinker and two slim glazed
 // lift shafts. The access elevations are panelised on their returns.
 box(0,-.572,-3.629,7.618,15.683,7.31,white,-37)
 box(0,15.048,-3.604,7.791,.167,7.398,silver)
 if(!detail)return
 for(let k=0;k<6;k++){
  let x=(k-2.5)*1.269
  box(x,3.999,.063,.029,11.094,.035,0x8c9497)
 }
 for(let k=0;k<9;k++)box(0,4.059+k*1.269,.071,7.613,.032,.029,0xa0a7a9)
 for(let x of [-1.844,1.844]){
  panel(x,12.537,.087,1.61,.812,0x26373e,-22)
  panel(x,6.411,.093,.965,.675,0x26373e,-22)
 }
 panel(0,5.056,.081,2.041,2.799,0x344656,-22)
 box(0,4.984,.168,.085,2.706,.145,silver)
 for(let j of [-1,1])box(j*.13,5.762,.269,.034,.823,.054,silver)
 box(0,7.841,.519,3.311,.116,1.314,steel)
 let text=side===1?'REHABILITACJA SPORTOWA':'GALERIA SPORTU'
 lettering(g,W,text,0,9.985,.143,.272,0x1e3047,.023,steel,19,6.103)
 lettering(g,W,side===1?'ZAWISZA':'BYDGOSKIEGO',0,9.538,.148,.269,0x273b4b,.021,steel)
}
function gallery(g,F,detail){
 let {box,panel,P}=F
 // Enclose the occupied back of stand B. The curtain wall and brick
 // wings meet without a hidden placeholder façade behind the glazing.
 box(0,-.865,-5.912,70.428,5.851,11.437,0x9fa19d,53)
 box(0,4.724,-12.941,70.426,13.724,.502,0xc0c0b9,-37)
 for(let i of [-1,1]){
  box(i*28.261,4.693,-6.18,14.235,13.698,12.398,brick,-36)
  box(i*18.034,upper,-5.952,6.322,4.125,12.041,brick,-36)
  panel(i*28.261,4.693,.033,14.23,13.69,brick,-36,6.061,5.646)
  panel(i*18.034,upper,.082,6.316,4.121,brick,-36,2.693,1.706)
  F.compose(i*35.382,-6.18,-i*Math.PI*.5).panel(0,4.693,.017,12.38,13.69,brick,-36,5.259,5.646)
  let W=F.compose(i*35.927,1.963)
  tower(g,W,i,detail)
  if(detail){
   let u=i*28.017
   box(u,5.087,.235,2.654,12.42,1.121,0x834f3f)
   panel(u,5.223,.814,2.378,12.157,0x293b4b,-22)
   for(let k=0;k<5;k++)box(u,5.154+k*2.995,.864,2.47,.085,.116,silver)
   for(let x of [-1.143,0,1.143])box(u+x,5.151,.857,.081,12.219,.117,silver)
   let p=i*24.268
   panel(p,13.407,.091,1.688,1.681,white)
   F.relief([[p-.553,14.854],[p+.553,14.854],[p+.537,14.124],[p+.432,13.819],[p,13.602],[p-.432,13.819],[p-.553,14.124]],.102,.139,i>0?0x244471:0xa5492f)
   lettering(g,F,i>0?'Z':'B',p,13.948,.152,.576,white,0)
   for(let j=0;j<4;j++)box(i*31.683,5.176+j*2.997,.188,1.473,.313,.488,silver)
  }
 }
 glassLobby(g,F,detail)
 // Lower glazed entry line under the terrace, concrete columns and
 // internally illuminated entrance strips visible after dark.
 if(detail)for(let k=-10;k<=10;k++){
  let x=k*2.043
  panel(x,.337,.038,1.886,3.81,0x253243,-22)
  box(x+.928,.299,.156,.118,4.132,.247,steel)
  panel(x,3.951,.276,1.769,.067,0xffd69f,-20)
 }
}
function terrace(g,F,detail){
 let {box,panel,tube,pole,P}=F
 // The central stair flight climbs to the 5 m high pedestrian apron.
 box(0,4.486,3.224,82.271,.486,6.858,0xc8c8c0,53)
 box(0,4.82,3.476,82.46,.159,6.929,0xb8b7b2,53)
 box(0,4.241,7.069,41.998,.604,2.691,0xaaa9a1,53)
 let steps=detail?31:6
 for(let i=0;i<steps;i++){
  let h=(i+1)*4.91/steps,z=17.871-(i+.5)*10.143/steps
  box(0,-.62,z,38.267,h+.688,10.151/steps,0xbbbdbb,53)
  if(detail&&!(i%5))box(0,h+.067,z,38.261,.01,.088,0xd7d4be)
 }
 for(let k of [-1,1]){
  box(30.168*k,-.718,4.298,21.153,5.532,5.322,0xa6a7a5,53)
  let A=F.compose(k*32.708,6.88,k*.457)
  for(let i=0;i<steps;i++){
   let h=(i+1)*4.932/steps,z=9.961-(i+.5)*10.762/steps
   A.box(0,-.747,z,11.661,h+.808,10.771/steps,0xc1bfb4,53)
  }
  // Fan-shaped concrete spandrel where the two flights diverge.
  // Its joints are carried through the taper instead of stretching
  // a vertical texture across the triangular gap.
  const pt=(s,t,h=0)=>P(k*(19.103+s*(8.758-4.746*t)),5.154-4.839*t+h,7.708+10.163*t-s*(4.129+.497*t))
  let m=detail?8:1,n=detail?6:1
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
   let a=i/m,b=(i+1)/m,u=j/n,v=(j+1)/n
   g.quad(pt(u,a),pt(v,a),pt(v,b),pt(u,b),53,(i+j)%3?0xc7c5bf:0xb8b8b2,2.1/n,3.3/m)
   if(detail)g.bar(pt(u,a,.005),pt(v,a,.005),.014,0x747470,4)
  }
  g.quad(pt(0,1),pt(1,1),pt(1,1,-1.226),pt(0,1,-1.226),53,0xabaaa4)
  for(let s of [0,1])g.quad(pt(s,0),pt(s,1),pt(s,1,-.368),pt(s,0,-.368),53,0x828480)
  if(detail){
   for(let j of [-5.639,-1.873,1.873,5.639]){
    A.tube([j,1.034,9.998],[j,5.994,-.601],.041,steel,6)
    for(let i=0;i<=6;i++)A.pole(j,.028+4.878*i/6,9.877-10.463*i/6,1.044,.027,.027,steel,5)
   }
  }
 }
 if(!detail)return
 for(let x of [-18.855,-12.557,-6.274,0,6.274,12.557,18.855]){
  tube([x,1.064,17.796],[x,6.036,7.664],.045,steel,6)
  tube([x,.639,17.783],[x,5.523,7.698],.028,steel,5)
  for(let j=0;j<=7;j++)pole(x,.068+j*.694,17.677-1.397*j,1.08,.031,.031,steel,5)
 }
 for(let i of [-1,1]){
  for(let t=0;t<=6;t++)box(i*(19.504+t*1.041),4.971,6.831,.066,1.144,.071,silver)
  box(i*22.622,6.081,6.829,6.311,.079,.081,steel)
  panel(i*22.622,5.083,6.811,6.257,.894,0x7d9297,-22)
  tube([i*25.761,6.091,6.813],[i*27.829,6.091,3.719],.049,steel,5)
  tube([i*39.389,6.061,8.778],[i*41.089,6.061,6.76],.049,steel,5)
  for(let z of [1.207,3.111,5.016,6.827])box(i*41.078,4.971,z,.063,1.137,.073,silver)
  box(i*41.081,6.081,4.027,.073,.065,5.688,steel)
 }
}
export function frontage(g,F,detail){
 const A=F.compose(85.926,-2.16,-Math.PI/2)
 gallery(g,A,detail)
 terrace(g,A,detail)
 if(detail){
  const lamps=g.bulbs??=[]
  for(let u of [-35.927,-28.017,-21.041,-15.576,0,15.576,21.041,28.017,35.927]){
   let outer=Math.abs(u)>34||Math.abs(u)<16
   let [x,,z]=A.P(u,0,outer?2.818:1.482)
   lamps.push({x,z,y:g.base+(outer?9.163:12.791),old:!outer,radius:outer?8.21:6.173,strength:outer?.69:.58})
  }
 }
}

// Structural joints, access doors and service lights on the pitch side
// of the main stand. The blue strip sits just above the upper gangway.
export function press(g,F,detail){
 const W=F.compose(72.704,-2.16,Math.PI*.5)
 const {box,panel}=W
 box(0,9.736,-.087,70.658,8.793,.152,0xb7b6ac,-37)
 box(0,18.389,.056,70.772,.233,.357,steel)
 box(0,9.908,.216,70.447,.761,.154,0x254677)
 if(!detail)return
 for(let i=-10;i<=10;i++){
  let x=i*3.377
  box(x,9.896,.088,.084,8.498,.159,silver)
  if(i%2===0)box(x,16.842,.175,.479,.173,.396,0xf4e4cb,-27)
 }
 for(let y of [11.662,13.349,15.044,16.739])box(0,y,.102,70.55,.069,.075,silver)
 for(let x of [-32.024,-21.928,21.928,32.024]){
  panel(x,10.798,.151,1.951,2.335,0x354655,-22)
  box(x,10.71,.211,.085,2.413,.134,silver)
  box(x,12.989,.375,2.316,.108,.743,iron)
 }
 lettering(g,W,'ZAWISZA',0,10.034,.314,.427,0xe8edf2,0,0x12161a,19,4.582)
}
