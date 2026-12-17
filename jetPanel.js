import * as T from 'three'
import {group,batch,tools,span,profile} from './coach.js'
import {TAU,lerp,clamp} from './util.js'
import {instruments} from './jetScreens.js'
import {stencil} from './jetPaint.js'
const glass=new T.MeshBasicMaterial({color:0x143538,transparent:true,opacity:.223,side:T.DoubleSide,depthWrite:false})
const dull=new T.MeshBasicMaterial({color:0x829398})
function cluster(o,m,screen,x,y,z,w,h,ang=0){
 const parent=group(o,x,y,z),{mesh,box,disc,ring}=tools(parent)
 parent.rotation.order='YXZ'
 parent.rotation.y=ang;parent.rotation.x=-.174
 const t=.051
 box(m.trim,0,0,-.021,w+t+.019,h+t+.019,.066,.016)
 box(m.matte,0,0,.006,w+t,h+t,.036,.012)
 box(m.black,0,0,.024,w+.013,h+.012,.006,.003)
 mesh(screen.mat,new T.PlaneGeometry(w,h),0,0,.029)
 const count=w>.36?9:5
 for(let k=0;k<count;k++){
  let u=(k-(count-1)*.5)*w/(count+.198)
  for(let sign of [-1,1]){
   let v=sign*(h*.5+.013)
   box(m.rubber,u,v,.028,.026,.014,.009,.003)
   box(dull,u,v,.033,.011,.0023,.001)
  }
 }
 for(let sign of [-1,1]){
  let u=sign*(w*.5+.013)
  for(let j=0;j<4;j++){
   let v=(j-1)*.172*h
   box(m.black,u,v,.028,.011,.021,.013,.002)
   box(dull,u,v,.036,.003,.008,.001)
  }
  for(let dir of [-1,1]){
   let v=dir*(h*.5-.022)
   disc(m.seam,u,v,.031,.013,.027,parent,'z',11)
   disc(m.rubber,u,v,.048,.01,.015,parent,'z',12)
   box(m.brushed,u,v+.006,.057,.003,.008,.002)
  }
 }
 // Flatten the fixed frames and button caps into the main dash batch.
 parent.updateMatrix()
 for(let item of [...parent.children]){
  item.applyMatrix4(parent.matrix)
  o.add(item)
 }
 o.remove(parent)
}
function panel(o,m,d){
 const ins=instruments(d)
 const sign=stencil('BRDA  AERO','#f5ede1',8.4)
 const {shell,box,tube,disc,ring,mesh}=tools(o)
 const tint=m.mat(0x1e2329,.036,.776)
 const brow=profile([[-.619,.659],[-.562,.782],[-.404,.844],[-.278,.876],[-.175,.908],[0,.921],[.175,.908],[.278,.876],[.404,.844],[.562,.782],[.619,.659]])
 function lip(u,v){
  let x=(u-.5)*1.238,t=Math.abs(x)
  let y=brow(x)[0]-.155*(1-v)**2
  return [x*(.439+.561*v),y,-3.344+.68*v+t*.164]
 }
 shell(tint,34,11,lip,o,true)
 shell(tint,34,4,(u,v)=>{let [x,y,z]=lip(u,1);return [x,lerp(y,.247,v),z-v*.136]})
 tube(m.rubber,span(49,t=>lip(t,1)),.012,o,7,53)
 tube(dull,span(49,t=>lip(t,.964)),.0017,o,4,50)
 for(let s of [-1,1]){
  shell(m.trim,15,3,(u,v)=>{
   let [x,y,z]=lip(s<0?0:1,u)
   return [x,y-v*.389,z]
  })
  let x=s*.375
  box(m.rubber,x,.362,-2.643,.374,.199,.294,.037)
  box(tint,x,.776,-2.634,.305,.109,.133,.018)
  for(let j=0;j<7;j++){
   let t=s*(.306+j*.028)
   box(m.seal,t,.791,-2.558,.023,.032,.012,.003)
   box(j===0?m.green:j===4?m.amber:m.trim,t,.796,-2.549,.017,.007,.003)
   box(dull,t,.782,-2.55,.012,.002,.001)
  }
  // Instrument cooling louvres on the glare shield.
  for(let j=0;j<6;j++){
   const k=.5+s*(.317+j*.009)
   let a=lip(k,.73),b=lip(k,.923)
   tube(m.black,[a,b],.0042,o,5)
  }
 }
 cluster(o,m,ins.primary,0,.675,-2.618,.427,.291)
 cluster(o,m,ins.status,-.411,.625,-2.56,.233,.206,.119)
 cluster(o,m,ins.nav,.411,.625,-2.56,.233,.206,-.119)
 box(tint,0,.438,-2.499,.504,.071,.104,.015)
 mesh(sign,new T.PlaneGeometry(.136,.019),0,.441,-2.444)
 for(let s of [-1,1]){
  for(let i=0;i<5;i++){
   let x=s*(.103+i*.031)
   box(m.trim,x,.432,-2.446,.018,.032,.007,.002)
   tube(i===1?m.coral:m.brushed,[[x,.429,-2.441],[x,.44,-2.417]],.0053,o,6)
   box(dull,x,.451,-2.44,.012,.0027,.001)
  }
 }
 const overlay=mesh(ins.overlay.mat,new T.PlaneGeometry(.365,.218),0,1.104,-2.691)
 overlay.userData.unique=true;overlay.renderOrder=10;overlay.castShadow=overlay.receiveShadow=false
 const glassPanel=mesh(glass,new T.PlaneGeometry(.373,.231),0,1.103,-2.702)
 glassPanel.renderOrder=8;glassPanel.userData.unique=true;glassPanel.castShadow=glassPanel.receiveShadow=false
 function combiner(s){
  const u=s*.188
  tube(m.brushed,[[u,.976,-2.701],[u,1.219,-2.701]],.0027,o,5)
  tube(m.seal,[[u*.97,.854,-2.828],[u,.979,-2.701]],.012,o,6)
  box(m.trim,u,.982,-2.702,.032,.037,.039,.007)
 }
 for(let s of [-1,1])combiner(s)
 tube(m.alloy,[[-.183,.986,-2.701],[.183,.986,-2.701]],.0048,o,6)
 box(m.glassOpaque,0,.92,-2.782,.244,.034,.134,.012)
 let was=false
 return (p,time,inside)=>{
  overlay.visible=inside
  if(inside)ins.update(p,time,!was)
  was=inside
 }
}
function controls(o,m){
 const stick=group(o,.205,.317,-2.394)
 const a=tools(stick)
 a.tube(m.black,[[0,0,0],[0,.176,.007],[-.017,.273,-.039]],.036)
 a.box(m.rubber,-.004,.252,-.015,.104,.081,.099,.022)
 a.disc(m.coral,.026,.275,.043,.014,.014,stick,'z',13)
 a.disc(m.trim,-.013,.248,.041,.018,.018,stick,'z',13)
 a.box(m.carbon,.005,.299,-.015,.074,.019,.067,.007)
 a.box(m.brushed,.02,.303,-.01,.028,.016,.029,.006)
 const throttle=group(o,-.316,.381,-2.378),b=tools(throttle)
 for(let sign of [-1,1]){
  let x=sign*.033
  b.box(m.brushed,x,.087,-.034,.017,.164,.035,.005).rotation.x=.227
  b.box(m.trim,x,.173,-.012,.063,.078,.099,.019)
  b.box(sign<0?m.coral:dull,x,.212,-.018,.024,.004,.046)
 }
 batch(throttle,false);batch(stick,false)
 return p=>{
  stick.rotation.z=-p.flight.roll*.316
  stick.rotation.x=p.flight.elevator*.261
  throttle.rotation.x=-p.flight.power*.443
 }
}
export function instrumentsPanel(parent,m,d){
 let o=group(parent),paint=panel(o,m,d),move=controls(o,m)
 batch(o,false)
 return (p,time,inside)=>{paint(p,time,inside);move(p)}
}
