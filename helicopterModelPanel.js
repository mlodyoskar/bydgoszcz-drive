import {batch,palette} from './helicopterModelParts.js'
import * as T from 'three'
import {tools,group,span} from './coach.js'
import {lerp,clamp} from './util.js'
import {stencil} from './jetPaint.js'
import {face,glassDeck} from './helicopterModelScreens.js'

const dull=new T.MeshBasicMaterial({color:0x9ca9aa})
const lamp=new T.MeshBasicMaterial({color:0xff9a26})
palette(dull,[dull,lamp])
function brow(parent,m){
 const {shell,tube,box}=tools(parent)
 function lip(u,v){
  let x=2*u-1
  const side=Math.abs(x)
  return [x*(.796-.446*(1-v)**2),.246-.034*side**2-.023*side**17-.237*(1-v)**2,-2.216+.624*v+side*side*.051]
 }
 shell(m.dash,42,18,lip,parent,true)
 for(let s of [0,1])shell(m.trim,19,4,(u,v)=>{
  const [x,y,z]=lip(s,u);return [x-v*(s?.008:-.008),y-.426*v,z-v*.014]
 })
 shell(m.dash,27,6,(u,v)=>{
  const [x,y,z]=lip(u,0)
  return [x*(1-v*.736),y-.466*v,z+.029*v]
 })
 shell(m.black,42,4,(u,v)=>{
  let [x,y,z]=lip(u,1)
  return [x,y-v*.049,z-v*.097]
 })
 tube(m.rubber,span(59,t=>lip(t,1)),.013,parent,7,67)
 tube(m.alloy,span(59,t=>lip(t,.949)),.0018,parent,5,62)
 for(let s of [-1,1]){
  for(let j=0;j<7;j++){
   let t=.5+s*(.233+j*.014)
   tube(m.black,span(8,u=>lip(t,.586+u*.284)),.0052,parent,6)
  }
  // Instrument pod supports, open to the two downward-facing panes.
  box(m.dash,s*.549,-.217,-1.876,.197,.433,.237,.036).rotation.z=s*.213
  tube(m.rubber,[[s*.466,-.11,-2.015],[s*.478,-.462,-1.963],[s*.326,-.583,-1.365]],.036)
 }
 box(m.dash,0,-.099,-1.997,.671,.363,.36,.069)
}
function lcd(o,m,screen,x,w,h){
 const {mesh,box,disc}=tools(o)
 const y=.009,t=.051
 box(m.trim,x,y,-.021,w+t+.011,h+t+.011,.059,.013)
 box(m.dash,x,y,.007,w+t,h+t,.034,.009)
 box(m.black,x,y,.023,w+.013,h+.013,.007,.003)
 mesh(screen.mat,new T.PlaneGeometry(w,h),x,y,.028)
 for(let sign of [-1,1]){
  const a=x+sign*(w*.5+.013)
  for(let j=-2;j<=2;j++){
   let v=y+j*.029
   box(m.rubber,a,v,.029,.012,.02,.01,.002)
   box(dull,a,v,.035,.003,.009,.001)
  }
  for(let j=-3;j<=3;j++){
   let u=x+j*w/7.42,v=y+sign*(h*.5+.013)
   box(m.trim,u,v,.029,.024,.014,.009,.002)
   box(dull,u,v,.034,.011,.002,.001)
  }
  for(let k of [-1,1]){
   const v=y+k*(h*.5-.017)
   disc(m.gun,a,v,.03,.013,.028,o,'z',11)
   disc(m.rubber,a,v,.047,.01,.014,o,'z',13)
   box(k>0?dull:m.aqua,a,v+.005,.055,.003,.008,.001)
   disc(m.brushed,a,v+k*.029,.024,.0034,.004,o,'z',7)
  }
 }
}
function clock(o,m,x,y,r,title,unit,values,value){
 const {mesh,disc,ring}=tools(o)
 disc(m.black,x,y,.012,r+.009,.044,o,'z',34)
 disc(m.trim,x,y,.034,r+.006,.009,o,'z',39)
 ring(m.gun,x,y,.041,r+.003,.003,o,'z',35,6)
 mesh(face(title,unit,values),new T.CircleGeometry(r,38),x,y,.041)
 const n=group(o,x,y,.046),a=tools(n)
 a.box(dull,0,r*.318,0,.0036,r*1.117,.002)
 a.box(lamp,0,r*.746,.001,.004,r*.319,.002)
 a.disc(m.gun,0,0,.004,.0064,.007,n,'z',12)
 a.disc(dull,0,0,.009,.0031,.004,n,'z',9)
 batch(n,false)
 return (p,f)=>{n.rotation.z=lerp(2.356,-2.356,clamp(value(p,f),0,1))}
}
function trim(deck,m,display){
 const groupFace=group(deck,0,.038,-1.72)
 groupFace.rotation.x=-.214
 const {box,disc,mesh,tube}=tools(groupFace)
 const frame=m.mat(0x414951,.237,.683)
 box(m.dash,0,-.043,-.102,1.421,.409,.191,.051)
 box(frame,0,-.021,-.021,1.48,.351,.048,.022)
 box(m.trim,0,-.176,-.024,1.433,.047,.081,.017)
 for(let s of [-1,1]){
  const x=s*.338
  lcd(groupFace,m,s>0?display.pfd:display.nav,x,.302,.216)
  for(let j=0;j<7;j++){
   let a=s*(.516+j*.031)
   box(m.trim,a,.138,.016,.027,.02,.018,.002)
   box(j===0?m.green:j===4?m.amber:m.rubber,a,.141,.027,.018,.006,.003)
   box(dull,a,.133,.026,.014,.002,.002)
  }
  for(let j=0;j<10;j++){
   const a=s*(.196+j*.041)
   box(m.rubber,a,-.159,.019,.024,.032,.013,.003)
   tube(j===4?m.spice:m.brushed,[[a,-.162,.014],[a,-.161+(j%4===0?-.009:.011),.045]],.0048,groupFace,6)
   box(dull,a,-.144,.029,.014,.002,.001)
  }
  for(let j=0;j<5;j++){
   const u=s*(.692-j*.321)
   disc(m.brushed,u,-.197,.018,.0041,.004,groupFace,'z',7)
  }
 }
 lcd(groupFace,m,display.motor,0,.243,.208)
 const needles=[
  clock(groupFace,m,.565,.063,.045,'NR','%',[0,20,40,60,80,100],p=>p.rotor||0),
  clock(groupFace,m,.679,.063,.045,'VSI','m/s',[-15,-10,-5,0,5,10,15],(p,f)=>.5+(f.climb||0)/30),
  clock(groupFace,m,.565,-.061,.045,'IAS','km/h',[0,50,100,150,200,250,300],(p,f)=>(f.ias||0)/300),
  clock(groupFace,m,.679,-.061,.045,'RA','m',[0,50,100,150,200,250],(p,f)=>(f.clearance??f.agl??0)/250)
 ]
 for(let u of [-.685,-.574]){
  disc(m.trim,u,.063,.01,.044,.036,groupFace,'z',19)
  for(let i=0;i<6;i++)box(m.dash,u,.027+i*.014,.034,.079-Math.abs(2.5-i)*.006,.005,.017)
 }
 box(m.rubber,-.624,-.057,.011,.19,.087,.026,.012)
 mesh(stencil('BRDA  HELI','#f3e7d2',6.9),new T.PlaneGeometry(.149,.024),-.624,-.058,.026)
 mesh(stencil('SP-BH03','#f3e7d2',7.4),new T.PlaneGeometry(.129,.017),0,-.155,.019)
 groupFace.updateMatrix()
 // Keep the five animated transforms independent while combining the
 // static housing, bezels, knobs and keys into the cabin batches.
 for(let obj of [...groupFace.children])if(obj.isMesh){
  obj.applyMatrix4(groupFace.matrix);deck.add(obj)
 }
 return needles
}
function controls(o,m){
 const {box,disc,tube}=tools(o)
 box(m.dash,0,-.366,-1.241,.264,.441,.891,.029)
 box(m.rubber,0,-.151,-1.173,.249,.048,.843,.014)
 for(let j=0;j<5;j++){
  const z=-1.482+j*.087
  box(m.trim,0,-.113,z,.224,.031,.072,.005)
  for(let i=0;i<6;i++){
   let x=(i-2.5)*.032
   box(m.rubber,x,-.093,z,.023,.013,.042,.003)
   box((i+j)%4===0?m.green:m.brushed,x,-.085,z-.009,.014,.003,.004)
  }
 }
 box(m.seal,0,-.104,-.877,.224,.11,.223,.026)
 disc(m.gun,0,-.038,-.882,.058,.033,o,'y',23)
 disc(m.trim,0,-.021,-.882,.053,.022,o,'y',25)
 box(dull,0,-.007,-.92,.005,.006,.021)
 const collective=group(o,.194,-.274,-.638),a=tools(collective)
 a.tube(m.gun,[[0,0,0],[0,.076,-.26],[0,.077,-.521]],.021)
 a.disc(m.rubber,0,.079,-.431,.034,.219,collective,'z',15)
 a.box(m.carbon,.001,.091,-.526,.113,.113,.119,.021)
 a.box(m.spice,.013,.155,-.525,.039,.017,.041,.004)
 batch(collective,false)
 const ped=[]
 for(let s of [-1,1]){
  const x=.438+s*.123,base=group(o,x,-.516,-1.524)
  box(m.gun,0,.073,0,.027,.194,.028,.004,base).rotation.x=.204
  box(m.rubber,0,.137,.011,.119,.061,.084,.013,base)
  for(let j=-2;j<=2;j++)box(m.alloy,j*.022,.137,.057,.006,.042,.011,0,base)
  batch(base,false);ped.push(base)
 }
 const stick=group(o,.438,-.518,-1.158),b=tools(stick)
 b.tube(m.gun,[[0,0,0],[0,.179,-.05],[.015,.227,-.044],[.025,.392,.009]],.021)
 b.disc(m.black,0,.053,-.017,.082,.107,stick,'y',16)
 b.tube(m.rubber,[[.018,.324,-.01],[.018,.486,.023]],.037)
 b.box(m.dash,.009,.51,.02,.116,.094,.093,.027)
 b.disc(m.spice,.04,.526,.069,.016,.017,stick,'z',13)
 b.disc(m.rubber,-.009,.511,.073,.024,.017,stick,'z',15)
 b.disc(m.gun,-.009,.511,.087,.019,.015,stick,'z',15)
 b.box(m.brushed,-.005,.566,.022,.054,.021,.023,.006)
 batch(stick,false)
 return f=>{
  stick.rotation.z=-(f.cyclicX||0)*.216
  stick.rotation.x=-(f.cyclicZ||0)*.247
  collective.rotation.x=.037+(f.collective||0)*.381
  for(let i=0;i<2;i++)ped[i].rotation.x=(i===1?-1:1)*(f.pedal||0)*.341
 }
}
export function instruments(deck,m,d){
 const display=glassDeck(d)
 brow(deck,m)
 const cockpit=group(deck)
 const needles=trim(cockpit,m,display),move=controls(cockpit,m)
 batch(cockpit,false)
 return (p,dt,time,inside)=>{
  cockpit.visible=!!inside
  if(!inside)return
  const f=p.flight||{}
  display.paint(p,time)
  move(f)
  for(let n of needles)n(p,f)
 }
}
