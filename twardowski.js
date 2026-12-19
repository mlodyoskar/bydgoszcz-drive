import {Group} from 'three'
import {Batch} from './geo.js'
import {frame} from './masonry.js'
import {turn} from './gdanska-stone.js'

// Store only the measured pivot, never a building batch or its vertex data.
const windows=new WeakMap()
export const legendTarget=d=>windows.get(d)
export function markWindow(d,F,y,z){
 const [x,,Z]=F.P(0,y,z)
 windows.set(d,{x,y:F.g.base+y,z:Z,a:F.a,t:-1})
}
const duration=22
let warsaw
// Both the CET and CEST transitions are handled by the browser's time zone
// database. A player arriving in the middle joins at the current cue.
export function scheduledAt(ms){
 warsaw??=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Warsaw",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"})
 const [h,m,s]=warsaw.format(ms).split(':').map(Number)
 return (h===13||h===21)&&m===13&&s<duration?s+ms%1000/1000:-1
}
const royal=0x136585,deep=0x173852,sky=0x38a5b8,maroon=0x7d1e34,red=0xba243d
const gold=0xf2bc52,aged=0xa57031,cuff=0xffecd3,skin=0xffb889,hair=0x492c28,dark=0x282023
const smooth=(a,b,t)=>{
 let x=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return x*x*(3-2*x)
}
function ball(F,x,y,z,w,h,d,m,n=10){
 const rings=[]
 for(let j=0;j<=6;j++){
  const a=Math.PI*(j/6-.5),r=j===0||j===6?0:Math.cos(a)
  rings.push([h*Math.sin(a),w*r,d*r,m])
 }
 turn(F.g,F,x,y,z,rings,n)
}
function piece(parent,material,build,x=0,y=0,z=0){
 const g=new Batch(),F=frame(g,0,0)
 build(F)
 const part=g.build(material,parent,false,false)
 part.position.set(x,y,z)
 return part
}
function casement(F,s){
 const x=-s*.443
 F.box(x,.01,0,.892,.067,.068,cuff)
 F.box(x,1.435,0,.891,.061,.067,cuff)
 F.panel(x,.032,0,.869,1.405,0x3f515d,-22)
 for(let j of [0,.5,1])F.box(-s*(.026+.844*j),.02,.007,.046,1.444,.063,cuff)
 for(let j of [1,2])F.box(x,j*.479,-.001,.874,.031,.042,cuff)
 const top=t=>[-s*.899*(1-Math.cos(t)),1.471+.901*Math.sin(t),0]
 for(let j=0;j<9;j++){
  const a=top(j*Math.PI/18),b=top((j+1)*Math.PI/18)
  F.poly([a,b,[-s*.897,1.471,0]],0x444e5a,-22)
  F.tube(a,b,.037,cuff,5)
  if(j===4)F.tube(b,[-s*.897,1.471,0],.017,cuff,5)
 }
 F.box(-s*.88,1.476,0,.036,.891,.065,cuff)
 F.box(-s*.836,.692,.047,.021,.131,.044,aged)
 for(let y of [.179,1.17])F.pole(0,y,0,.134,.043,.043,aged,7)
}
function star(F,x,y,z,r,m){
 let points=[]
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6,t=r*(j%2?.387:1)
  points.push([x+t*Math.sin(a),y+t*Math.cos(a)])
 }
 F.relief(points,z,z-.007,m)
}
// A travelling court astronomer from the folk tale. The starry almanac,
// split cape, ruff, plume and wave are our own costume and choreography.
function robe(F){
 const {g,tube,box}=F
 turn(g,F,0,0,0,[[.067,.306,.122],[.291,.312,.234,deep],[.327,.323,.236,gold],[.644,.393,.235,royal],[.789,.449,.226,royal],[.881,.286,.19,sky],[.936,.182,.123,royal]],16)
 turn(g,F,0,0,-.116,[[.061,.632,.242],[.636,.52,.267,maroon],[.798,.446,.223,red],[.903,.297,.14,gold],[.958,.221,.115,maroon]],14)
 for(let s of [-1,1]){
  const p=[[s*.167,.899,.177],[s*.279,.837,.221],[s*.156,.692,.253],[s*.053,.505,.245],[s*.016,.547,.255],[s*.121,.834,.221]]
  F.poly(p,red)
  for(let j=2;j<5;j++)tube(p[j-1],p[j],.014,gold,5)
  for(let j=0;j<4;j++){
    const y=.365+j*.076
    tube([0,y,.251],[s*.112,y+.013,.232],.009,gold,4)
    ball(F,s*.11,y+.014,.239,.014,.017,.016,gold,6)
  }
 }
 F.pole(0,.881,0,.198,.138,.119,skin,11)
 for(let j=0;j<11;j++){
   const a=j*Math.PI*2/11
   ball(F,.16*Math.cos(a),.921,.138*Math.sin(a),.083,.056,.073,cuff,7)
 }
 star(F,0,.734,.276,.089,gold)
 F.disk(0,.734,.287,.028,sky,9,-27)
 // The left sleeve wraps around a leather-bound book with brass corners.
 ball(F,.413,.682,.011,.158,.197,.176,royal)
 tube([.424,.71,.041],[.495,.379,.286],.139,royal,9)
 ball(F,.473,.416,.278,.154,.153,.143,sky)
 tube([.479,.38,.284],[.338,.386,.421],.119,cuff,8)
 box(.291,.292,.377,.387,.397,.077,maroon)
 box(.291,.325,.425,.354,.338,.036,aged)
 box(.291,.339,.447,.321,.31,.016,deep)
 star(F,.291,.518,.467,.104,gold)
 ball(F,.356,.301,.443,.11,.08,.063,skin)
 for(let j=0;j<4;j++)ball(F,.298+.04*j,.334,.488,.018,.065,.016,skin,6)
 ball(F,-.434,.692,.049,.166,.197,.176,sky)
 tube([-.43,.716,.03],[-.526,.464,.297],.136,royal,9)
 ball(F,-.526,.471,.304,.14,.123,.131,deep)
}
function arm(F){
 const {tube}=F
 F.pole(0,0,0,.345,.128,.097,royal,11)
 F.pole(0,.337,0,.073,.096,.105,gold,11)
 F.pole(0,.408,0,.085,.108,.122,cuff,11)
 ball(F,0,.592,.013,.105,.147,.069,skin)
 for(let j=0;j<4;j++){
   const x=(j-1.5)*.052,h=[.778,.814,.809,.786][j]
   tube([x,.631,.028],[x*1.287,h,.032],.021,skin,7)
   ball(F,x*1.287,h,.032,.022,.023,.021,skin,6)
 }
 tube([.061,.554,.044],[.14,.663,.074],.029,skin,6)
}
function face(F){
 const {g,tube}=F
 ball(F,0,.19,-.05,.212,.253,.207,hair,13)
 ball(F,0,.178,.035,.194,.234,.192,skin,16)
 for(let s of [-1,1]){
  ball(F,s*.184,.157,.028,.037,.075,.035,skin)
  ball(F,s*.076,.211,.204,.044,.023,.014,cuff)
  ball(F,s*.075,.21,.214,.015,.017,.011,dark)
  tube([s*.037,.253,.216],[s*.123,.259,.175],.015,hair,5)
  ball(F,s*.163,.047,-.034,.061,.083,.101,hair)
  tube([s*.012,.113,.237],[s*.084,.092,.218],.022,hair,6)
  tube([s*.084,.092,.218],[s*.143,.12,.194],.011,hair,5)
 }
 ball(F,0,.164,.223,.037,.061,.037,skin)
 ball(F,0,.066,.199,.043,.009,.012,maroon,8)
 turn(g,F,0,0,.109,[[-.109,0,0,dark,0,.014],[-.05,.059,.046,hair,0,.014],[.017,.099,.063,hair],[.046,.108,.045,hair]],10)
 // Soft cap falling to the side. A swept two-colour feather is sewn
 // to the band. Its stems share the head pivot.
 turn(g,F,0,0,0,[[.289,.202,.192],[.311,.242,.236,aged],[.368,.249,.239,maroon],[.38,.246,.235,gold],[.437,.29,.221,red,.044],[.515,.206,.149,red,.083],[.565,0,0,maroon,.107]],15)
 star(F,-.052,.343,.247,.043,gold)
 const feather=t=>[-.144-.155*t-.109*t*t,.356+.627*t-.175*t*t,.133-.139*t]
 for(let j=1;j<=7;j++){
  const a=feather((j-1)/7),b=feather(j/7)
  tube(a,b,.009,aged,4)
  for(let s of [-1,1]){
   const u=b[0]+s*(.027+.047*Math.sin(Math.PI*j/7))
   F.poly([a,b,[u,b[1]+.06,b[2]]],s===1?cuff:sky)
  }
 }
}
function performanceGroup(scene,mat,point){
 const group=new Group()
 group.name="Stary Rynek 15"
 group.position.set(point.x,point.y,point.z)
 group.rotation.y=-point.a
 const left=piece(group,mat,F=>casement(F,-1),-.898)
 const right=piece(group,mat,F=>casement(F,1),.898)
 scene.add(group)
 let torso,hand,head
 function dispose(object){
  object.removeFromParent()
  object.traverse(m=>m.geometry?.dispose())
 }
 function pose(t){
   const open=smooth(.3,2.1,t)*(1-smooth(19.4,21.6,t))
   left.rotation.y=-open*2.091
   right.rotation.y=open*2.091
   const walk=smooth(1.989,3.664,t)*(1-smooth(17.788,19.499,t))
   if(open===0){
    if(torso){dispose(torso);torso=hand=head=null}
    return
   }
   if(!torso){
    torso=piece(group,mat,robe)
    hand=piece(torso,mat,arm,-.526,.471,.304)
    head=piece(torso,mat,face,0,.938,.026)
   }
   const wave=smooth(3.43,4.817,t)*(1-smooth(12.56,13.787,t))
   const bow=smooth(13.806,15.137,t)*(1-smooth(15.52,17.034,t))
   // The entire figure starts behind the glass, in the deep roof recess.
   torso.position.z=-.899+1.077*walk
   torso.rotation.x=.104+.318*bow
   torso.rotation.y=.108*Math.sin(t*.867)
   head.rotation.y=.299*Math.sin(t*1.016+.95)
   head.rotation.x=.252+.041*Math.cos(t*2.384)+.173*bow
   hand.rotation.order='ZXY'
   hand.rotation.z=-1.173*(1-wave)+wave*(.244+.364*Math.sin(t*5.81))
   hand.rotation.x=.296+.259*(1-wave)+.114*Math.cos(t*3.509)
 }
 return {pose,drop:()=>dispose(group)}
}
export function legend(scene,d,mat,now=Date.now){
 let stage,arrival=-Infinity,lastSecond=-1,official=-Infinity
 return function update(x,z,force,altitude){
   const point=windows.get(d)
   if(!point)return
   const dx=x-point.x,dz=z-point.z,r2=dx*dx+dz*dz
   if(r2>92*92||altitude>47||dz*Math.cos(point.a)-dx*Math.sin(point.a)<-2){
     if(stage){stage.drop();stage=null}
     arrival=-Infinity
     point.t=-1
     return
   }
   const ms=now(),sec=Math.floor(ms/1000)
   if(lastSecond!==sec){
    const t=scheduledAt(ms)
    official=t<0?-Infinity:ms-1000*t
    lastSecond=sec
   }
   if(r2>71*71)arrival=-Infinity
   if(r2<56*56&&(force||arrival===-Infinity))arrival=ms
   stage??=performanceGroup(scene,mat,point)
   if(official!==-Infinity)arrival=official
   const t=(ms-arrival)/1000
   point.t=t>=0&&t<duration?t:-1
   stage.pose(point.t<0?0:point.t)
 }
}

