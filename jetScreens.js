import * as T from 'three'
import {canvas,TAU,clamp} from './util.js'
import {runway} from './flightField.js'
const ink='#070e15',chalk='#f3f6ee',gray='#aec2c5',line='#3e5564',ice='#69dfec',green='#8affb3',amber='#ffbd51',red='#ff5a47'
const deg=180/Math.PI
function monitor(w,h,clear=false){
 const tex=canvas(w,h,()=>{})
 tex.generateMipmaps=false
 tex.minFilter=T.LinearFilter
 const mat=new T.MeshBasicMaterial({map:tex,color:new T.Color(1.42,1.43,1.48),side:T.DoubleSide,transparent:clear,depthWrite:!clear})
 let c=tex.image.getContext('2d')
 c.textBaseline='middle'
 return {tex,mat,c}
}
function number(c,v,x,y,s=19,m=chalk,align='center',heavy=640){
 c.font=heavy+' '+s+'px Arial, sans-serif'
 c.textAlign=align;c.fillStyle=m
 c.fillText(String(v),x,y)
}
function rect(c,x,y,w,h,m){c.fillStyle=m;c.fillRect(x,y,w,h)}
function stroke(c,x,y,X,Y,r=2,m=chalk){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=r;c.strokeStyle=m;c.stroke()}
function arc(c,x,y,r,t,b,m,w=2){c.beginPath();c.arc(x,y,r,t,b);c.lineWidth=w;c.strokeStyle=m;c.stroke()}
function led(c,x,y,r,m){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=m;c.fill()}
const heading=n=>String((Math.round(n)+360)%360).padStart(3,'0')
function horizon(c,bank,pitch){
 c.save();c.translate(350,204);c.rotate(-bank);c.translate(0,pitch*5.63)
 let sky=c.createLinearGradient(0,-242,0,0)
 sky.addColorStop(0,'#166ba7');sky.addColorStop(1,'#44afc5')
 rect(c,-680,-1140,1360,1140,sky)
 rect(c,-680,0,1360,1140,'#93634c')
 stroke(c,-500,0,500,0,4)
 for(let n=-90;n<=90;n+=5){
  if(!n||Math.abs(n-pitch)>42)continue
  let y=-n*5.63,k=n%10?27:69
  stroke(c,-k,y,k,y,n%10?2:3)
  if(!(n%10)){
   number(c,Math.abs(n),-92,y,18)
   number(c,Math.abs(n),92,y,18)
  }
 }
 c.restore()
}
function pfd(c,p){
 const s=p.flight
 rect(c,0,0,700,460,ink)
 c.save();c.beginPath();c.rect(134,49,430,310);c.clip();horizon(c,p.bank,s.pitch)
 arc(c,350,236,163,Math.PI*1.164,Math.PI*1.836,'#ffffffaa',2.2)
 c.save();c.translate(350,236)
 for(let a of [-60,-45,-30,-20,-10,0,10,20,30,45,60]){
  c.save();c.rotate(a/deg)
  stroke(c,0,-165,0,a%30?-154:-147,a%30?3:5)
  c.restore()
 }
 c.rotate(-p.bank)
 c.beginPath();c.moveTo(-10,-142);c.lineTo(0,-158);c.lineTo(10,-142);c.closePath();c.fillStyle=chalk;c.fill()
 c.restore()
 for(let j of [-1,1]){
  stroke(c,350+j*114,204,350+j*39,204,14,ink)
  stroke(c,350+j*41,204,350+j*41,220,12,ink)
  stroke(c,350+j*115,204,350+j*39,204,6,amber)
  stroke(c,350+j*41,204,350+j*41,218,5,amber)
 }
 led(c,350,204,6,ink);led(c,350,204,3,amber)
 c.restore()
 // Tapes are continuous, with fixed index windows and moving numbers.
 for(let sign of [-1,1]){
  const L=sign<0,val=L?s.ias:s.altitude,step=L?20:50,w=sign<0?0:568
  rect(c,w,49,132,309,'#172732')
  c.save();c.beginPath();c.rect(w,49,132,309);c.clip()
  for(let n=-4;n<=4;n++){
   let mark=(Math.floor(val/step)+n)*step
   if(mark<0)continue
   let y=204+(val-mark)/step*51
   number(c,mark,w+66,y,23)
   stroke(c,w+(L?108:0),y,w+(L?132:22),y,3)
   stroke(c,w+(L?118:0),y+25.5,w+(L?132:13),y+25.5,2,gray)
  }
  c.restore()
  rect(c,w,177,132,55,L&&s.stall?red:chalk)
  rect(c,w+2,179,128,51,ink)
  number(c,Math.round(val),w+66,206,35,L&&s.stall?red:green)
  number(c,L?'IAS  km/h':'ALT  m',w+66,24,21,ice)
 }
 for(let z=-5;z<=5;z++){
  let h=(Math.floor(s.heading/10)+z)*10,x=350+6.851*(h-s.heading)
  if(x<151||x>548)continue
  number(c,heading(h),x,20,17,gray)
  stroke(c,x,34,x,43,2)
 }
 rect(c,308,2,84,42,'#263941')
 number(c,heading(s.heading)+'°',350,23,26,green)
 number(c,'AGL',21,390,19,gray,'left')
 number(c,Math.round(s.agl)+' m',21,426,26,chalk,'left')
 number(c,'V/S',686,390,19,gray,'right')
 number(c,(s.climb>0?'+':'')+s.climb.toFixed(1)+' m/s',686,426,25,chalk,'right')
 number(c,s.warning||(s.approach?'APP  ·  RWY '+s.runway:s.onGround?'RWY '+s.runway:'BRDA AERO'),350,390,22,s.warning?red:ice)
 number(c,s.g.toFixed(1)+' G    ·    '+(s.gear>.96?'GEAR DN':s.gear<.04?'GEAR UP':'GEAR'),350,427,20,s.gear>.96?green:chalk)
}
function systems(c,p){
 let s=p.flight
 rect(c,0,0,408,350,ink)
 number(c,'ENGINE',17,23,19,gray,'left')
 number(c,'BA-08',392,23,19,gray,'right')
 stroke(c,14,42,392,42,2,line)
 for(let side of [-1,1]){
  let x=204+side*94,t=s.crashed?0:.18+s.thrust*.819
  const a=2.479,b=6.9
  arc(c,x,150,72,a,b,line,8)
  arc(c,x,150,72,a,a+t*(b-a),s.thrust>.971?amber:green,8)
  for(let j=0;j<=10;j++){
   let k=a+j*(b-a)/10
   stroke(c,x+Math.cos(k)*62,150+Math.sin(k)*62,x+Math.cos(k)*54,150+Math.sin(k)*54,2)
  }
  number(c,Math.round(t*100),x,141,37,chalk)
  number(c,'N1 %',x,175,17,gray)
  const v=Math.round(292+t*364+p.boost*155)
  number(c,v+'°',x,223,25,s.crashed?red:ice)
  rect(c,x-71,243,142,8,line);rect(c,x-71,243,t*142,8,green)
 }
 number(c,'FLAPS',83,289,17,gray)
 number(c,'BRAKE',204,289,17,gray)
 number(c,'GEAR',331,289,17,gray)
 number(c,Math.round(s.flaps*28)+'°',83,318,21)
 number(c,Math.round(s.brake*100)+'%',204,318,21,s.brake>.03?amber:chalk)
 for(let i of [-1,0,1])led(c,331+i*23,319-(i?0:11),8,s.gear>.99?green:s.gear<.01?line:amber)
}
// Rasterise the instrument's own vector chart once from the same road
// centre-lines and water polygons as the 3D world. Heading-up navigation
// then changes only the chart transformation and the aircraft cursor.
function chart(d){
 const size=1836,pix=size/24700
 const sheet=document.createElement('canvas');sheet.width=sheet.height=size
 const c=sheet.getContext('2d')
 rect(c,0,0,size,size,'#172a27')
 c.translate(9380*pix,10644*pix);c.scale(pix,pix)
 for(let a of d.areas||[]){
  if(a[0]!==1)continue
  let p=a[1];c.beginPath()
  let offset=0
  for(let n of a[3]||[p.length/2]){
   for(let j=offset;j<n*2;j+=2)if(j===offset)c.moveTo(p[j],p[j+1]);else c.lineTo(p[j],p[j+1])
   c.closePath();offset=2*n
  }
  c.fillStyle='#19668e';c.fill('evenodd')
 }
 for(let r of d.roads||[]){
  if(r[1]>4||!r[6]?.length)continue
  let path=r[6]
  c.strokeStyle=r[1]<3?'#ac9953':'#58685d'
  c.lineWidth=r[1]<3?19:8;c.beginPath();c.moveTo(path[0],path[1])
  for(let j=2;j<path.length;j+=2)c.lineTo(path[j],path[j+1])
  c.stroke()
 }
 stroke(c,runway.x,runway.z,runway.X,runway.Z,84,'#e5e9f4')
 return (c,p)=>{
  const s=p.flight
  rect(c,0,0,408,350,ink)
  c.save();c.beginPath();c.rect(4,43,400,253);c.clip()
  c.translate(204,189);c.rotate(-p.a)
  const ratio=.056
  c.scale(ratio/pix,ratio/pix)
  c.drawImage(sheet,-(p.x+9380)*pix,-(p.z+10644)*pix)
  c.restore()
  arc(c,204,189,94,0,TAU,'#91cee978',1.8)
  for(let sign of [-1,1]){
   stroke(c,204,182,204+sign*25,197,5)
   stroke(c,204,212,204+sign*9,217,5)
  }
  stroke(c,204,168,204,214,6,green)
  let a=Math.atan2((runway.x+runway.X)/2-p.x,p.z-(runway.z+runway.Z)/2)-p.a
  const x=204+Math.sin(a)*106,y=189-Math.cos(a)*106
  led(c,x,y,6,ice)
  number(c,'EPBY',x,y-17,16,ice)
  number(c,heading(s.heading)+'°',16,22,22,green,'left')
  number(c,'NAV   2 km',396,22,18,gray,'right')
  number(c,'RWY '+s.runway,13,323,19,chalk,'left')
  number(c,(Math.hypot(s.crossTrack,s.toRunway)*.001).toFixed(1)+' km',398,323,21,ice,'right')
 }
}
function hud(c,p){
 // Dark keylines keep the collimated symbols readable against both the
 // bright horizon and unlit terrain. Only the combiner itself is tinted.
 const s=p.flight,lit='#8affa7',shadow='#08201d'
 c.clearRect(0,0,560,348)
 c.save()
 c.lineCap='round';c.lineJoin='round'
 function readout(text,x,y,size,color=lit){
  c.font='760 '+size+'px Arial, sans-serif'
  c.textAlign='center'
  c.lineWidth=5;c.strokeStyle=shadow;c.strokeText(text,x,y)
  c.fillStyle=color;c.fillText(text,x,y)
 }
 function line(x,y,X,Y,w=3.12){
  stroke(c,x,y,X,Y,w+3.4,shadow)
  stroke(c,x,y,X,Y,w,lit)
 }
 function tape(value,x,y,w){
  rect(c,x-w/2,y-21,w,40,'#08292388')
  readout(value,x,y,27)
 }
 tape(heading(s.heading)+'°',280,29,100)
 tape(Math.round(s.ias),71,135,88)
 tape(Math.round(s.altitude),488,135,103)
 c.save();c.beginPath();c.rect(124,58,306,211);c.clip();c.translate(280,145);c.rotate(-p.bank)
 let offset=(s.pitch-Math.round(s.pitch/5)*5)*14
 for(let j=-1;j<2;j++)for(let sign of [-1,1]){
  let y=offset+j*70
  if(y<-85||y>118)continue
  let level=Math.round(s.pitch/5)*5-j*5
  line(sign*84,y,sign*133,y,2.1)
  line(sign*132,y,sign*132,y+(level<0?-9:9),2.1)
  if(level&&level%10===0)readout(String(Math.abs(level)),sign*147,y,19)
 }
 c.restore()
 for(let side of [-1,1]){
  line(280+side*71,151,280+side*31,151)
  line(280+side*31,151,280+side*17,164)
 }
 c.save();c.translate(280,176+s.aoa*754)
 arc(c,0,0,13,0,TAU,shadow,6.6)
 arc(c,0,0,13,0,TAU,lit,3.2)
 for(let j of [-1,1])line(j*13,0,j*32,0)
 line(0,-13,0,-24)
 c.restore()
 if(s.warning)readout(s.warning,280,304,24,'#ffc075')
 else if(s.approach)readout('RWY '+s.runway+'   '+Math.round(Math.max(0,s.toRunway))+' m',280,304,23)
 else if(s.onGround)readout('RWY '+s.runway,280,304,21)
 else {
  readout(Math.round(s.agl)+' AGL',89,304,20)
  readout((s.climb>0?'+':'')+Math.round(s.climb)+' m/s',469,304,20)
 }
 c.restore()
}
export function instruments(d){
 const primary=monitor(700,460),status=monitor(408,350),nav=monitor(408,350),overlay=monitor(560,348,true)
 let drawChart,prior=-1e9,refresh=-1e9
 return {primary,status,nav,overlay,update(p,time,force=false){
  if(!force&&time-prior<.031)return
  prior=time
  pfd(primary.c,p);systems(status.c,p);hud(overlay.c,p)
  primary.tex.needsUpdate=status.tex.needsUpdate=overlay.tex.needsUpdate=true
  if(force||time-refresh>.121){
   drawChart??=chart(d);drawChart(nav.c,p);nav.tex.needsUpdate=true;refresh=time
  }
 }}
}
