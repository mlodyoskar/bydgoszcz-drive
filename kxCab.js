import * as T from "three"
import {group,batch,tools} from "./coach.js"
import {canvas,clamp,vec,TAU} from "./util.js"
import {plate} from "./kxArm.js"

export function markings(m){
 const labels={}
 const ink="#1a2023",gold="#ffb919",white="#fffaf0"
 function poster(name,w,h,bg,draw){
  const map=canvas(w,h,(c,w,h)=>{
   if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
   c.textAlign="center";c.textBaseline="middle"
   draw(c,w,h)
  })
  labels[name]=m.mat(0xffffff,.07,.49,{map,alphaTest:.49,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 }
 function word(c,w,h,color){
   c.fillStyle=color;c.save();c.transform(1,0,-.16,1,.08*h,0)
   c.font='900 '+Math.round(.991*h)+'px Arial Black, Arial, sans-serif'
   c.fillText('BRDA',w*.505,h*.564,w*.96);c.restore()
 }
 poster('word',512,128,null,(c,w,h)=>word(c,w,h,ink))
 poster('rear',1024,256,null,(c,w,h)=>word(c,w,h,white))
 poster('hazard',128,128,null,(c,w,h)=>{
   c.lineJoin="round";c.lineWidth=11;c.strokeStyle=ink;c.fillStyle=gold
   c.beginPath();c.moveTo(64,10);c.lineTo(119,111);c.lineTo(9,111);c.closePath();c.fill();c.stroke()
   c.fillStyle=ink;c.font='900 72px Arial';c.fillText("!",64,79)
 })
 poster('stripes',512,96,ink,c=>{
   c.fillStyle=gold
   for(let j=-1;j<7;j++){
    c.beginPath()
    for(const [x,y]of [[0,0],[44,0],[104,96],[60,96]])c.lineTo(x+86*j,y)
    c.fill()
   }
 })
 poster('model',512,192,ink,c=>{
   c.fillStyle=white;c.font='italic 1000 126px Arial';c.fillText('KX 26',250,87)
   c.fillStyle=gold;c.fillRect(17,154,479,13)
 })
 poster('serial',512,192,'#ecebe5',c=>{
  c.fillStyle='#135692';c.fillRect(0,0,55,192);c.fillStyle='white';c.font='bold 27px Arial';c.fillText('PL',28,145)
  c.fillStyle='#0c1317';c.font='bold 105px Arial';c.fillText('CB 260X',285,110,400)
 })
 poster('wing',512,160,null,c=>{
   c.fillStyle='white';c.font='italic 900 142px Arial';c.fillText('KX-26',256,86)
 })
 return function sticker(g,id,x,y,z,w,h,yaw=0,tilt=0){
  const a=tools(g).mesh(labels[id],new T.PlaneGeometry(w,h),x,y,z)
  a.rotation.set(0,yaw,tilt,'YXZ')
  a.castShadow=false
  return a
 }
}
export function machinery(root,body,glazing,m,sticker){
 const {black,seal,rubber,trim,carbon,paint,alloy,brushed,red,reverse,white,led,silver}=m
 const orange=m.lit(0xff8114,1.14),yellow=m.mat(0xf8a311,.23,.47)
 const {box,disc,ring,tube,ellipsoid}=tools(body)
 // A curved counterweight with two radiused corners and an inset fascia.
 box(trim,0,1.071,.221,2.28,.222,3.257,.092)
 box(paint,0,1.531,1.234,2.344,.946,1.497,.274,body,5)
 box(paint,.018,1.271,.266,2.302,.355,2.967,.084)
 box(paint,.763,1.627,.02,.799,.836,2.376,.093,body,3)
 box(trim,.759,2.018,.498,.729,.158,1.385,.062)
 box(paint,.761,2.059,.417,.712,.104,1.31,.048)
 box(trim,0,1.549,1.956,1.854,.483,.131,.058,body,3)
 box(seal,0,1.257,1.922,1.484,.162,.13,.025)
 sticker(body,'rear',0,1.557,2.024,1.083,.276)
 for(let a of [-1,1]){
  const X=a*.761
  box(black,X,1.553,2.024,.213,.314,.03,.021)
  for(let j=-1;j<=1;j++){
    box(j===0?led:j===1?orange:red,X,1.573+j*.078,2.047,.182,.056,.036,.009)
  }
  box(reverse,X,1.433,2.049,.135,.036,.019,.006)
  for(let i=0;i<5;i++)disc(brushed,a*(.061+i*.133),1.775,2.014,.011,.029,body,"z",6)
  box(seal,a*.625,1.238,1.963,.317,.177,.09,.019)
  for(let j of [-.079,.079]){
   disc(alloy,a*.625+j,1.236,2.036,.078,.147,body,"z",20)
   disc(black,a*.625+j,1.236,2.111,.062,.015,body,"z",20)
  }
  sticker(body,'stripes',a*.752,1.852,1.985,.549,.092)
  // Access panel, upper louvre blades and rubber service handles.
  box(trim,a*1.168,1.641,1.171,.04,.464,.961,.017)
  sticker(body,'model',a*1.192,1.635,1.174,.841,.323,a*Math.PI/2)
  sticker(body,'hazard',a*1.178,1.292,1.39,.141,.15,a*Math.PI/2)
  box(trim,a*1.161,1.148,.89,.036,.07,.72,.01)
  for(let i=0;i<5;i++)box(brushed,a*1.197,1.311,.796+i*.069,.013,.028,.041)
  tube(trim,[[a*.96,1.954,1.356],[a*.96,2.133,1.294],[a*.966,2.138,.684],[a*.967,2.006,.602]],.018,body,8,13)
 }
 box(black,0,1.244,1.989,.501,.171,.039,.014)
 sticker(body,'serial',0,1.249,2.011,.434,.144)
 box(seal,1.159,1.663,-.211,.045,.528,1.548,.021)
 for(let i=0;i<19;i++)box(carbon,1.193,1.673,.471-i*.076,.036,.399,.034,.009).rotation.x=.138
 box(black,.762,2.127,.441,.556,.045,.974,.021)
 for(let j=0;j<20;j++)box(trim,.76,2.158,.006+.046*j,.493,.024,.021,.005)
 for(let s of [-1,1])box(paint,.761+s*.294,2.128,.472,.06,.073,1.104,.021)
 // Exhaust stack with a slotted heat shield and a turned-out top.
 disc(trim,.412,2.235,1.407,.102,.557,body,'y',18)
 disc(carbon,.412,2.285,1.407,.117,.354,body,'y',18)
 for(let j=0;j<6;j++)ring(black,.412,2.159+.044*j,1.407,.113,.009,body,'y',21)
 tube(seal,[[.412,2.481,1.407],[.412,2.657,1.405],[.439,2.73,1.429],[.515,2.79,1.499]],.072,body,14,9)
 ring(black,.51,2.786,1.496,.069,.009,body,'y',19).rotation.z=-.785
 // Counterweight lift lugs and work-deck antislip tread.
 for(let s of [-1,1])ring(alloy,.112+s*.318,2.009,1.571,.066,.017,body,'x',18)
 for(let i=0;i<12;i++)box(carbon,.764,1.317,-1.092-i*.022,.62,.034,.012)
 box(seal,.781,1.726,-1.158,.489,.262,.064,.019)
 for(let a of [-1,1])box(white,.781+a*.106,1.736,-1.195,.172,.143,.044,.023)
 sticker(body,'hazard',1.168,1.333,-.844,.131,.146,Math.PI/2)
 // Operator cell. The windscreen, side door and rear quarter lights are
 // separate pieces of tinted glass with continuous black rubber seals.
 const X=-.637,tool=tools(glazing)
 const frame=m.sky(0x252b30,.47,.29,.86)
 m.glass.opacity=.411;m.sideGlass.opacity=.485
 const sides=[[-.326,1.35],[-.316,2.761],[-.226,2.897],[1.079,2.897],[1.286,2.671],[1.438,1.526],[1.336,1.343]]
 box(frame,X,1.414,-.575,1.075,.326,1.89,.062)
 box(paint,X,1.304,-.512,1.102,.241,1.934,.049)
 box(frame,X,2.896,-.499,1.106,.151,1.694,.064,body,3)
 box(paint,X,2.967,-.504,1.098,.097,1.667,.046)
 box(trim,X,3.016,-.488,.677,.046,.701,.018)
 box(m.sideGlass,X,3.043,-.489,.591,.014,.61)
 // Only the left cab wall opens. Keep the rear light and windscreen
 // pillars fixed. Build the moving parts in the same machine coordinates.
 const hinge=group(body,-1.211,0,-1.209),leaf=group(hinge,1.211,0,1.209)
 const pane=group(leaf),rails=group(body)
 rails.visible=false
 hinge.name="KX · drzwi kabiny"
 for(let sign of [-1,1]){
  const u=X+sign*.501,left=sign<0
  const panel=left?leaf:body
  if(left){
   const seam=[.206,2.897],jamb=[.222,1.347],corner=[1.206,2.758],toe=[1.206,1.344]
   plate(glazing,m.sideGlass,u,[...sides.slice(0,3),seam,jamb],.005,0)
   plate(glazing,m.sideGlass,u,[corner,...sides.slice(4),toe],.005,0)
   plate(pane,m.sideGlass,u,[jamb,seam,sides[3],corner,toe],.005,0)
   tube(seal,[[u,1.466,-1.206],[u,2.745,-1.206]],.026)
   tube(seal,[[u,1.551,-.222],[u,2.871,-.206],[u,2.871,-1.072],[u,2.745,-1.206],[u,1.548,-1.206]],.022,leaf)
   tube(alloy,[[-1.145,1.735,-.214],[-1.202,1.847,-.335],[-1.202,2.29,-.335],[-1.145,2.393,-.214]],.016,rails,8,14)
   tube(alloy,[[-1.147,1.76,-1.203],[-1.189,1.849,-1.068],[-1.189,2.401,-1.068],[-1.14,2.458,-1.197]],.016,rails,8,14)
  }else plate(glazing,m.sideGlass,u,sides,.005,0)
  for(let j=0;j<sides.length;j++){
    let [a,b]=sides[j],[c,h]=sides[(j+1)%sides.length]
    tube(frame,[[u,b,-a],[u,h,-c]],j===0?.077:.056,body,9)
  }
  tube(frame,[[u,1.43,-.221],[u,2.913,-.206]],.048)
  if(left){
   tube(frame,[[u,1.988,-1.386],[u,1.988,-1.206]],.022)
   tube(frame,[[u,1.988,-1.206],[u,1.988,-.217]],.022,leaf)
   tube(frame,[[u,1.988,-.217],[u,1.988,.31]],.022)
   tube(trim,[[u,1.988,-1.114],[-.985,2.117,-1.046],[-.982,2.117,-.774],[u,1.988,-.702]],.019,leaf,8,11)
  }else tube(frame,[[u,1.988,-1.386],[u,1.988,.31]],.022)
  box(seal,u,1.43,-.634,.09,.317,1.149,.047,panel)
  box(paint,u+sign*.047,1.462,-.637,.062,.277,1.13,.027,panel)
  box(black,u+sign*.036,1.938,-.338,.065,.124,.227,.029,panel)
  box(alloy,u+sign*.073,1.959,-.351,.026,.034,.142,.006,panel)
  for(let y of [1.667,2.588])disc(alloy,u+sign*.048,y,left?-1.209:-1.29,.033,.128,body,'y',8)
  tube(trim,[[u,2.697,-1.227],[u+sign*.172,2.713,-1.355],[u+sign*.212,2.544,-1.434]],.015)
  box(frame,u+sign*.215,2.417,-1.441,.143,.309,.079,.023)
  box(m.mirror,u+sign*.215,2.423,-1.395,.119,.263,.01,.004)
 }
 tool.box(m.glass,X,2.096,-1.371,.962,1.201,.014).rotation.x=.13
 tool.box(m.glass,X,2.768,-1.201,.943,.266,.012).rotation.x=.773
 tool.box(m.sideGlass,X,2.159,.317,.913,1.14,.015)
 for(let i=0;i<4;i++)box(frame,X,1.665+.107*i,.348,.916,.022,.023)
 box(trim,X,2.696,-1.293,1.04,.071,.061,.018)
 box(frame,X,1.782,-1.431,1.016,.057,.058,.015)
 box(black,X,2.908,-1.376,.87,.153,.104,.022)
 for(let i=-2;i<=2;i++)box(white,X+i*.155,2.907,-1.436,.128,.081,.05,.009)
 tube(alloy,[[-1.147,1.354,-1.242],[-1.222,1.576,-1.208],[-1.218,2.298,-1.124],[-1.147,2.35,-1.103]],.018,leaf)
 batch(leaf);batch(pane,false);batch(rails)
 for(let y of [.89,1.113]){
   box(trim,-1.155,y,-.429,.204,.044,.772,.015)
   for(let j=0;j<10;j++)box(alloy,-1.165,y+.027,-.714+j*.062,.172,.011,.027)
 }
 disc(seal,X,3.071,.086,.102,.114,body,'y',16)
 disc(orange,X,3.167,.086,.077,.124,body,'y',18)
 ellipsoid(orange,X,3.227,.086,.076,.031,.076)
 tube(trim,[[-.183,2.974,.114],[-.18,3.051,.15],[-.142,3.541,.227]],.008)
 const wiper=group(body,X+.281,1.824,-1.447),w=tools(wiper)
 w.box(trim,-.251,.024,0,.573,.022,.022)
 w.box(rubber,-.427,.155,-.008,.031,.459,.018)
 batch(wiper)
 function wipe(on,t){
  wiper.rotation.set(.13,0,on?-.571-.632*Math.sin(4.21*t):.05)
  orange.color.set(0xff8410).multiplyScalar(1.181+4.3*Math.max(0,Math.sin(t*7.75))**7)
 }
 // Seat, twin pilot controls, steel foot pedals and overhead grab handles.
 box(trim,X,1.631,-.247,.622,.416,.657,.087)
 box(rubber,X,1.842,-.263,.635,.174,.602,.074)
 box(carbon,X,2.133,.008,.614,.754,.182,.085).rotation.x=.124
 box(rubber,X,2.572,.036,.349,.221,.143,.033)
 const sticks=[]
 // The safety interlock tips the left control tower up before the boot
 // passes it. Its pilot lever keeps its own steering animation.
 const interlock=group(body,-.978,1.782,-.18),tower=group(interlock,.978,-1.782,.18)
 for(let side of [-1,1]){
  const u=X+side*.341,base=side<0?tower:body
  box(trim,u,1.781,-.432,.158,.453,.573,.071,base)
  box(rubber,u,2.029,-.241,.132,.093,.376,.031,base)
  const lever=group(base,u,1.981,-.661),l=tools(lever)
  l.disc(seal,0,.093,0,.031,.242,lever,'y',10)
  l.box(black,0,.228,0,.092,.146,.1,.036).rotation.x=.11
  l.disc(side>0?red:yellow,0,.277,.051,.022,.021,lever,'z',11)
  sticks.push(lever)
  box(rubber,X+side*.138,1.633,-1.036,.126,.055,.26,.022).rotation.x=.512
  for(let j=0;j<5;j++)box(trim,u,2.014,-.73-.056*j,.048,.025,.039,.007,base)
 }
 batch(tower)
 // A retracting first rung leaves the running tracks clear in motion.
 const stepDown=group(body,-1.318,.46,-.559)
 const ladder=tools(stepDown)
 for(const dz of [-.203,.203])ladder.box(trim,.055,.216,dz,.042,.448,.05,.01)
 ladder.box(trim,0,0,0,.197,.038,.457,.011)
 for(let j=-3;j<=3;j++)ladder.box(alloy,0,.023,.052*j,.182,.009,.019)
 batch(stepDown)
 stepDown.visible=false
 let open=0
 const doors={get open(){return open},get side(){return -1},set(amount){
  const u=clamp(amount||0,0,1)
  if(open===u)return
  open=u
  hinge.rotation.y=-1.52*u
  interlock.rotation.x=1.417*u
  interlock.position.z=-.18+.234*u+.085*Math.sin(Math.PI*u)
  sticks[0].rotation.x=-1.172*u-.686*Math.sin(Math.PI*u)
  sticks[0].scale.y=1-.811*Math.sin(Math.PI*u)
  stepDown.visible=rails.visible=u>.01
  stepDown.scale.y=Math.max(.02,u)
  stepDown.position.y=.9-.44*u
 }}
 const human=group(body),o=tools(human)
 human.name="KX · operator"
 o.box(m.mat(0xd85b15,.04,.62),X,2.052,-.224,.429,.534,.28,.1)
 o.ellipsoid(trim,X,2.418,-.287,.135,.158,.157)
 o.ellipsoid(yellow,X,2.531,-.287,.156,.099,.176)
 o.disc(yellow,X,2.471,-.316,.171,.027,human,'y',24)
 for(let side of [-1,1])o.tube(black,[[X+side*.196,2.182,-.238],[X+side*.242,2.025,-.404],[X+side*.334,2.166,-.614]],.066)
 batch(human)
 const display=group(body,X+.308,2.099,-1.051),dash=tools(display)
 display.rotation.set(-.217,.0,0);display.rotation.y=-.334
 dash.box(trim,0,0,0,.304,.242,.062,.023)
 const panel=canvas(512,384,()=>{})
 const screen=m.lit(0xffffff,1.3);screen.map=panel
 dash.mesh(screen,new T.PlaneGeometry(.271,.199),0,0,.033)
 const ctx=panel.image.getContext("2d");let prior,inside=false
 function step(p,time){
  sticks[0].rotation.z=-p.steer*.525
  sticks[1].rotation.x=-.13*(p.throttle||0)
  const speed=Math.round(Math.abs(p.v)*3.6),f=p.flight
  const label=p.winged?Math.round(f.agl)+' m':p.injecting?'NITRO':(p.v<-.15?'R':p.gear||'N')+'   /   KX 26'
  if(prior===speed+label)return
  prior=speed+label
  ctx.fillStyle="#101e27";ctx.fillRect(0,0,512,384)
  ctx.fillStyle="#ffd22e";ctx.fillRect(18,21,478,16)
  ctx.font="bold 164px Arial";ctx.fillStyle="#f1f3ea";ctx.fillText(speed,22,201)
  ctx.font="bold 46px Arial";ctx.fillText('km/h',358,193)
  ctx.fillStyle="#67e6da";ctx.fillText(label,25,281)
  ctx.fillStyle=p.injecting?"#50cafa":"#ffc03a"
  ctx.fillRect(23,313,Math.max(9,Math.min(468,speed*.541)),37)
  panel.needsUpdate=true
 }
 let seated=true
 const operator={pose(){},occupied(value){
  seated=!!value;human.visible=seated&&!inside
 }}
 function mode(v){
  inside=v;glazing.visible=pane.visible=!v;human.visible=seated&&!v
  document.body.classList.toggle("drivingSeat",v)
 }
 function view(cam,p,orbit,pitch,shock=0){
  const local=vec(X,2.433+(p.bump||0)*.417,-.292)
  root.updateWorldMatrix(true,false)
  cam.position.copy(local.applyMatrix4(root.matrixWorld))
  cam.quaternion.copy(root.getWorldQuaternion(new T.Quaternion()))
  cam.rotateY(-clamp(orbit,-2.14,2.14))
  cam.rotateX(clamp(-.178+pitch*.155+shock*.023,-.54,.609))
  cam.fov=73
 }
 return {driver:{mode,view,step,inside:()=>inside,rearView(){},driver:operator},wipe,doors}
}
