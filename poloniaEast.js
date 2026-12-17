import {lettering} from './villaText.js'
const brick=0xab3537,red=0xc33846,cement=0xc6c6bf,steel=0x9ca5a5,iron=0x454c52,pale=0xe6e5df
export const poles=[[-75,-58,31.25],[74,-53.5,30.48],[-75.5,51,31.15],[74,54,30.59],[1,-122.5,30.58],[0,118.5,30.32]]
export function lights(g,F,detail,s){
 for(let [x,z,H] of poles){
  if(Math.sign(z)!==s)continue
  let Q=F.compose(x,z,Math.atan2(x,-z))
  let {box,panel,tube,pole}=Q
  pole(0,-.249,0,15.954,.543,.382,0xb6443b,9)
  pole(0,15.681,0,H-18.737,.385,.222,pale,9)
  pole(0,H-4.635,0,.137,.742,.749,iron,8)
  for(let y of [10.513,20.584])pole(0,y,0,.149,.554,.544,steel,8)
  if(!detail){
   box(0,H-4.007,0,5.749,3.911,.354,steel)
   continue
  }
  for(let i=0;i<5;i++){
   let y=H-4.193+i*.853,d=.194*i
   box(0,y,d,6.677,.118,.322,iron)
   for(let j=0;j<8;j++){
    let u=(j-3.5)*.81
    box(u,y+.081,d,.693,.562,.417,0x535f64)
    Q.disk(u,y+.357,d+.217,.252,0xe5e4d7,7,-27)
   }
  }
  for(let u of [-2.895,0,2.895]){
   tube([u,H-4.131,-.162],[u,H-.179,.639],.079,iron,5)
   tube([0,H-6.417,0],[u,H-4.137,-.173],.116,steel,6)
  }
  for(let i of [-1,1])box(i*.247,4.217,-.526,.031,H-8.28,.042,steel)
  for(let j=0;j<47;j++)panel(0,4.369+.464*j,-.554,.534,.043,steel)
 }
}
// Old access tunnel between the red and white sectors on the southern
// bend. The through lane is intentionally clear for the service road.
export function tunnel(g,F,detail){
 let W=F.compose(49.119,89.308,2.257)
 let {box,panel,pole,tube}=W
 for(let k of [-1,1]){
  box(k*4.426,-.674,-4.393,2.033,5.133,15.789,0x507662)
  box(k*3.721,-.339,3.271,.645,3.683,.934,0xdac447)
 }
 let pt=(t,d)=>[5.52*Math.cos(t),4.201+2.031*Math.sin(t),d]
 for(let j=0;j<12;j++){
  let a=j*Math.PI/12,b=a+Math.PI/12
  W.poly([pt(a,-12.32),pt(a,3.791),pt(b,3.791),pt(b,-12.32)],0x6a8781)
  tube(pt(a,3.791),pt(b,3.791),.144,0x31564f,6)
  if(detail)tube(pt(a,3.791),pt(a,-12.32),.072,0x426658,4)
 }
 box(0,4.164,3.615,10.951,.331,.428,iron)
 if(detail){
  box(0,4.633,3.873,6.281,.811,.116,pale)
  lettering(g,W,'BYDGOSZCZ',0,4.871,3.974,.372,0x2d4669,0)
 }
}
export function newStand(g,F,detail){
 let {box,pole,tube}=F
 // Three exits from the machine park. The two broad openings line up
 // with the gaps in the lower seating, the north one with the raceway.
 for(let [a,b] of [[-52.25,-38.101],[-31.574,-3.263],[3.233,52.213]]){
  let z=(a+b)*.5
  box(62.981,-.213,z,12.121,2.303,b-a,cement,53)
  box(66.039,1.96,z,6.037,2.712,b-a,cement,53)
  box(68.549,4.61,z,1.182,2.941,b-a,cement,53)
 }
 for(let z of [-34.839,-.016]){
  let W=F.compose(56.814,z,Math.PI*.5)
  W.box(0,4.37,-7.41,7.353,.462,9.461,cement,53)
  for(let t of [-1,1]){
   W.box(t*3.397,-.189,-6.193,.327,4.694,12.511,0x767c7b,53)
   W.box(t*3.377,2.038,-.131,.383,2.509,.454,steel)
   W.box(t*3.191,.481,-5.834,.114,.392,11.774,0xc6ac3b)
   if(detail)for(let y of [3.19,3.79])W.box(t*3.189,y,-6.075,.086,.092,12.486,pale,-23)
  }
  if(detail){
   W.panel(0,4.391,-2.613,6.299,.409,brick)
   lettering(g,W,'PARK MASZYN',0,4.476,-2.581,.216,pale,0,iron,-19)
  }
 }
 box(69.241,7.495,-.03,1.029,1.252,104.531,cement,53)
 box(69.618,8.615,-.03,.236,.127,104.687,steel)
 if(!detail)return
 let B=F.compose(69.84,.113,-Math.PI*.5)
 for(let j=0;j<15;j++){
  let z=-49.126+j*7.031
  if(Math.abs(z+34.838)<5.728||Math.abs(z)<5.2)continue
  B.box(-z,.592,-.624,6.977,4.655,.638,0x5e676a)
  B.panel(-z,.911,-.223,6.426,3.809,0x879293)
  B.panel(-z,3.468,-.201,6.419,.612,0x253947,-22)
  for(let i=0;i<9;i++)B.panel(-z,1.035+i*.393,-.197,6.318,.023,0x5d686b)
  B.box(-z-3.359,.414,-.185,.259,4.937,.393,cement,53)
 }
 for(let z of [-48.16,-24.896,12.386,42.748]){
  box(69.953,.593,z,.396,7.526,.551,cement,53)
  B.panel(-z,6.09,.427,4.842,.882,brick)
  lettering(g,B,'POLONIA',-z,6.306,.463,.404,pale,0)
 }
 for(let k=0;k<6;k++){
  let z=-43.556+k*17.411
  let W=F.compose(62.342,z,Math.PI*.5)
  W.box(0,4.924,-.174,2.428,2.688,.281,0x3e4543)
  W.box(0,7.627,-.106,2.639,.246,.576,cement)
  W.panel(0,7.154,.071,.717,.298,0x368660)
  W.panel(0,7.231,.082,.504,.084,pale)
  for(let i=0;i<8;i++)W.box((i-3.5)*.263,4.814,.083,.061,1.179,.063,red)
  W.box(0,5.944,.092,2.129,.097,.083,red)
 }
 for(let x of [70.951,77.671,83.442])for(let z of [-48.182,49.418])box(x,.541,z,.481,3.673,.514,cement,53)
 for(let z of [-47.055,49.047])box(76.772,4.06,z,15.823,.319,8.203,cement,53)
}
