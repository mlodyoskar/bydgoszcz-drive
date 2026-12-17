import {markPart} from "./fittings.js"
import {lettering} from './villaText.js'
import {facade,grade} from './parkSite.js'
const navy=0x203b5a,pale=0xe6e7dc,steel=0x8e9798,red=0xb43639,amber=0xecbf36
export function gateStops(stop){
 stop(-149.51,1.113,-149.51,2.764,.074,"znak")
 for(let k=-4;k<=4;k++)stop(-110.014,k*2.822,-107.374,k*2.822,.122,'barierka')
}
function rotors(g,d,F,detail){
 let W=F.compose(-104.775,.041,Math.PI*.5)
 let {box,panel,tube,pole}=W
 // The street fence follows the mapped perimeter. Full-height blue
 // gate cylinders and yellow crowd rails project into the forecourt.
 for(let k=-4;k<4;k++){
  let x=(k+.5)*2.823,y=grade(g,d,W,x,0)
  box(x,y+2.406,.137,2.833,.295,1.568,navy)
  box(x,y+2.682,.141,2.939,.077,1.656,steel)
  box(x,y-.054,.229,.237,2.537,.849,navy)
  for(let j of [-1,1]){
   let u=x+j*.709
   box(x+j*1.336,y-.106,.087,.148,2.552,.827,navy)
   if(!detail)continue
   pole(u,y+.073,.111,2.364,.069,.069,navy,6)
   for(let i=0;i<11;i++){
    let h=y+.168+.204*i
    tube([u-.474,h,.111],[u+.474,h,.111],.023,navy,4)
    tube([u,h,-.358],[u,h,.589],.026,steel,4)
    tube([u,h+.087,.116],[u+j*.487,h+.087,.48],.024,navy,4)
   }
   box(u,y+2.477,.953,.201,.084,.093,0x94c799,-20)
   box(x+.206*j,y+1.031,.561,.184,.314,.194,steel)
  }
 }
 if(!detail)return
 for(let k=-4;k<=4;k++){
  let x=k*2.822,a=grade(g,d,W,x,2.614),b=grade(g,d,W,x,5.267)
  pole(x,a-.109,2.614,1.082,.041,.041,amber,7)
  pole(x,b-.099,5.267,1.068,.042,.042,amber,7)
  tube([x,a+.973,2.614],[x,b+.967,5.267],.042,amber,7)
  tube([x,a+.529,2.614],[x,b+.525,5.267],.035,amber,6)
 }
 for(let k of [-1,1]){
  let x=k*14.576,y=grade(g,d,W,x,0)
  box(x,y+2.333,.226,3.073,.617,.171,navy)
  lettering(g,W,'WEJŚCIE',x,y+2.551,.334,.226,pale,0)
  for(let i of [-1,1])box(x+i*1.468,y-.163,.115,.147,2.934,.176,navy)
 }
}
function tickets(g,d,F,detail){
 let W=F.compose(-110.303,-50.411,Math.PI*.5)
 let {box,panel}=W
 let y=grade(g,d,W,0,0),w=33.672
 box(0,y-.879,-1.362,w,4.114,1.711,0xc0c1ba,-37)
 box(-8.68,y-.889,-8.428,13.311,4.236,15.012,0xcacbc6,-37)
 box(-8.68,y+3.307,-8.428,13.713,.334,15.329,steel)
 box(0,y+3.103,-1.831,w+.343,.331,4.688,steel)
 let windows=[]
 for(let i=0;i<9;i++)windows.push([-14.49+i*3.48,y+.86,1.424,1.431,2])
 facade(g,W,detail,w,y+3.243,0xe6e1d4,-37,windows,navy,steel,0x696d73)
 box(0,y+2.721,.411,w+.123,.129,1.553,steel)
 box(0,y+2.839,1.112,w+.287,.581,.197,red)
 if(!detail)return
 for(let [x,v,a] of windows){
  box(x,v-.061,.159,a+.173,.107,.416,steel)
  box(x,v+.018,.136,.346,.047,.269,0x4f5659)
  box(x-1.686,y-.208,.026,.089,2.998,.151,navy)
 }
 for(let x of [-10.974,.051,10.793])lettering(g,W,'KASY',x,y+2.958,1.226,.298,pale,.023,steel)
}
export function entry(g,d,F,detail){
 tickets(g,d,F,detail)
 rotors(g,d,F,detail)
 if(!detail)return
 // Skwer Mariana Norkowskiego, across Sportowa and Chopina.
 const startPart=g.count
 let Q=F.compose(-149.51,1.93,-Math.PI*.5+.171)
 let y=grade(g,d,Q,0,0)
 for(let s of [-1,1])Q.pole(s*.837,y-.114,0,2.466,.043,.039,steel,7)
 Q.box(0,y+1.592,0,2.087,.688,.096,navy)
 Q.panel(0,y+1.618,.061,2.033,.061,red)
 lettering(g,Q,'SKWER MARIANA',0,y+2.017,.077,.118,pale,0)
 lettering(g,Q,'NORKOWSKIEGO',0,y+1.757,.077,.147,pale,0)
 markPart(g,startPart,F,-149.51,1.9385,"sign",null,g.base+y)
}
