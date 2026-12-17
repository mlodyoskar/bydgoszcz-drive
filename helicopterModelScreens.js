import * as T from 'three'
import {canvas,TAU,clamp} from './util.js'
import {runway} from './flightField.js'

// Screens are drawn from the actual flight state. Only the background chart
// and the printed faces of the four physical instruments are static.
const bg='#06111a',fg='#f4f6ed',dull='#9aabb4',line='#35535f',blue='#71def9'
const green='#74ffaf',gold='#ffbd40',red='#ff5a47',deg=180/Math.PI
function label(c,word,x,y,size,color=fg,align='center',weight=680){
 c.font=weight+' '+size+'px Arial, sans-serif';c.textAlign=align;c.fillStyle=color
 c.fillText(String(word),x,y)
}
function box(c,x,y,w,h,paint){c.fillStyle=paint;c.fillRect(x,y,w,h)}
function ray(c,x,y,X,Y,w=2,paint=fg){
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=paint;c.stroke()
}
function arc(c,x,y,r,a,b,w=2,paint=fg){
 c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=paint;c.stroke()
}
const hdg=v=>String((Math.round(v)+360)%360).padStart(3,'0')
function monitor(w,h){
 const tex=canvas(w,h,()=>{})
 tex.generateMipmaps=false
 tex.minFilter=T.LinearFilter
 const mat=new T.MeshBasicMaterial({map:tex,color:new T.Color(1.48,1.48,1.49)})
 const c=tex.image.getContext('2d')
 c.textBaseline='middle'
 return {tex,mat,c}
}
function display(c,p,f){
 const roll=p.bank||0,heading=f.heading??(p.a||0)*deg,pitch=(p.pitch||0)*deg
 box(c,0,0,640,456,bg)
 c.save();c.beginPath();c.rect(106,45,428,320);c.clip()
 c.save();c.translate(320,205);c.rotate(-roll);c.translate(0,pitch*5.87)
 const sky=c.createLinearGradient(0,-267,0,0)
 sky.addColorStop(0,'#1a4a8f');sky.addColorStop(1,'#43a6d2')
 box(c,-570,-910,1140,910,sky);box(c,-570,0,1140,910,'#925636')
 ray(c,-550,0,550,0,5)
 for(let i=-85;i<=85;i+=5){
  if(!i||Math.abs(i-pitch)>50)continue
  let y=-i*5.87,w=i%10===0?62:29
  ray(c,-w,y,w,y,w===62?3:2)
  if(w===62)for(let k of [-1,1])label(c,Math.abs(i),k*86,y,17)
 }
 c.restore()
 c.save();c.translate(320,209)
 arc(c,0,0,136,3.669,5.756,2,'#d7e9ed')
 for(let n of [-60,-45,-30,-20,-10,0,10,20,30,45,60]){
  c.save();c.rotate(n/deg);ray(c,0,-136,0,n%30?-146:-156,n%30?3:4);c.restore()
 }
 c.rotate(-roll);c.beginPath();c.moveTo(0,-136);c.lineTo(-9,-115);c.lineTo(9,-115);c.closePath()
 c.fillStyle=fg;c.fill();c.restore()
 for(let s of [-1,1]){
  const x=320+s*47
  for(let [w,color] of [[13,bg],[6,gold]]){
   ray(c,x,205,320+s*118,205,w,color);ray(c,x,205,x,220,w,color)
  }
 }
 arc(c,320,205,7,0,TAU,6,bg);arc(c,320,205,6,0,TAU,4,gold)
 c.restore()
 for(let [v,step,x,l] of [[f.ias||0,20,0,'km/h'],[f.altitude??p.y??0,50,536,'ALT m']]){
  box(c,x,45,104,320,'#14283a')
  c.save();c.beginPath();c.rect(x,45,104,320);c.clip()
  for(let j=-4;j<=4;j++){
   let mark=(Math.floor(v/step)+j)*step,y=205+(v-mark)*55/step
   if(mark<0)continue
   label(c,mark,x+(x?58:45),y,22)
   ray(c,x?x:85,y,x?x+17:104,y,3)
   ray(c,x?x:94,y+27.5,x?x+9:104,y+27.5,2,dull)
  }
  c.restore()
  box(c,x,172,104,66,fg);box(c,x+3,175,98,60,bg)
  label(c,Math.round(v),x+52,206,36,green)
  label(c,l,x+52,23,20,blue)
 }
 for(let i=-4;i<=4;i++){
  const h=(Math.round(heading/10)+i)*10,x=320+(h-heading)*6.31
  if(x>126&&x<511)label(c,hdg(h),x,20,19,dull)
 }
 box(c,272,0,96,44,'#1b3c44');label(c,hdg(heading)+'°',320,23,29,green)
 label(c,'RA',10,389,19,dull,'left');label(c,Math.round(f.clearance??f.agl??0)+' m',10,426,31,fg,'left')
 const mode=f.warning||(f.crashed?'AWARIA':f.onGround?'POSTÓJ':f.landing?'LĄDOWANIE':f.hover?'ZAWIS':'LOT')
 label(c,mode,320,392,21,f.warning||f.crashed?red:blue)
 label(c,'BH-03',320,428,18,dull)
 label(c,'V/S',630,389,19,dull,'right')
 const v=f.climb||0
 label(c,(v>.05?'+':'')+v.toFixed(1)+' m/s',630,426,27,fg,'right')
}
function power(c,p,f){
 box(c,0,0,440,378,bg)
 label(c,'BRDA',14,23,22,blue,'left');label(c,'BH-03',425,23,21,dull,'right')
 ray(c,14,44,426,44,2,line)
 const rpm=p.rotor||0,coll=f.collective||0
 for(let [x,v,txt] of [[112,rpm,'NR %'],[328,coll,'COL %']]){
  const a=2.381,b=7.046
  arc(c,x,151,82,a,b,11,line);arc(c,x,151,82,a,a+v*(b-a),11,v<.54&&x===112?gold:green)
  for(let j=0;j<=10;j++){
   const k=a+(b-a)*j/10,u=Math.cos(k),w=Math.sin(k)
   ray(c,x+u*70,151+w*70,x+u*(j%5?62:56),151+w*(j%5?62:56),j%5?2.3:4)
  }
  label(c,Math.round(v*100),x,145,41)
  label(c,txt,x,190,20,blue)
 }
 const tq=rpm*(.187+coll*.783),egt=rpm*(.527+coll*.41)
 for(let [y,n,r,k] of [[257,'TQ',tq,Math.round(tq*100)+'%'],[306,'T5',egt,Math.round(18+egt*741)+'°C']]){
  label(c,n,17,y,20,dull,'left')
  box(c,67,y-8,238,16,line)
  box(c,67,y-8,238*r,16,r>.964?gold:green)
  for(let j=0;j<=10;j++)ray(c,68+j*23.6,y-9,68+j*23.6,y+(j%5?-3:10),2,bg)
  label(c,k,424,y,27,fg,'right')
 }
 ray(c,14,333,426,333,2,line)
 label(c,'WIRNIK',14,355,18,dull,'left')
 label(c,Math.round(f.helicopter?f.rpm??rpm*392:rpm*392)+' RPM',424,355,23,green,'right')
}
function vectorChart(d){
 const size=1640,scale=size/24700
 const sheet=document.createElement('canvas');sheet.width=sheet.height=size
 const c=sheet.getContext('2d')
 box(c,0,0,size,size,'#193232')
 c.translate(9380*scale,10644*scale);c.scale(scale,scale)
 for(let a of d?.areas||[]){
  if(a[0]!==1)continue
  const p=a[1];c.beginPath()
  let offset=0
  for(let n of a[3]||[p.length/2]){
   for(let j=offset;j<n*2;j+=2)if(j===offset)c.moveTo(p[j],p[j+1]);else c.lineTo(p[j],p[j+1])
   c.closePath();offset=2*n
  }
  c.fillStyle='#1676ac';c.fill('evenodd')
 }
 for(let r of d?.roads||[]){
  if(r[1]>4||!r[6]?.length)continue
  const path=r[6]
  c.strokeStyle=r[1]<3?'#bdad6b':'#597069';c.lineWidth=r[1]<3?19:8
  c.beginPath();c.moveTo(path[0],path[1])
  for(let j=2;j<path.length;j+=2)c.lineTo(path[j],path[j+1])
  c.stroke()
 }
 ray(c,runway.x,runway.z,runway.X,runway.Z,94,fg)
 return (ctx,p,f)=>{
  box(ctx,0,0,640,456,bg)
  const a=p.a||0
  ctx.save();ctx.beginPath();ctx.rect(5,44,630,361);ctx.clip();ctx.translate(320,234);ctx.rotate(-a)
  const ratio=.091
  ctx.scale(ratio/scale,ratio/scale)
  ctx.drawImage(sheet,-((p.x||0)+9380)*scale,-((p.z||0)+10644)*scale)
  ctx.restore()
  for(let r of [91,182])arc(ctx,320,234,r,0,TAU,2,'#acd5cc88')
  ctx.save();ctx.translate(320,234);ctx.rotate(-a);label(ctx,'N',0,-157,24);ctx.restore()
  for(let s of [-1,1]){
   ray(ctx,320,217,320+s*14,246,6,gold)
   ray(ctx,320,235,320+s*14,246,6,gold)
  }
  const pads=d?.helipads?.length?d.helipads:[{name:'EPBY',x:(runway.x+runway.X)*.5,z:(runway.z+runway.Z)*.5}]
  const choices=[]
  for(let pad of pads){
   const dx=pad.x-p.x,dz=p.z-pad.z
   const theta=Math.atan2(dx,dz)-a,dist=Math.hypot(dx,dz)
   const x=320+Math.sin(theta)*dist*ratio,y=234-Math.cos(theta)*dist*ratio
   choices.push({pad,theta,dist,x,y})
  }
  choices.sort((a,b)=>a.dist-b.dist)
  let near=choices[0],prev=[]
  for(let h of choices){
   let {x,y}=h
   if((x<26||x>611||y<65||y>385)&&h!==near)continue
   if(h===near&&(x<26||x>611||y<65||y>385)){
    x=320+Math.sin(h.theta)*139;y=234-Math.cos(h.theta)*139
   }
   if(prev.some(g=>Math.hypot(g.x-x,g.y-y)<45))continue
   prev.push({x,y})
   const shade=h===near?green:dull
   if(h.dist*ratio>34){
    arc(ctx,x,y,12,0,TAU,21,bg)
    arc(ctx,x,y,18,0,TAU,3,shade)
    label(ctx,'H',x,y+1,19,shade)
   }else if(h===near)arc(ctx,320,234,25,0,TAU,2,shade)
  }
  label(ctx,'NAV   ·   2 km',15,22,22,dull,'left');label(ctx,hdg(f.heading||0)+'°',625,22,26,green,'right')
  if(near){
   label(ctx,near.pad.name.toUpperCase(),15,430,23,fg,'left')
   let dist=near.dist<990?Math.round(near.dist)+' m':(near.dist*.001).toFixed(1)+' km'
   label(ctx,dist,625,430,26,blue,'right')
  }
 }
}
export function face(title,unit,values,start=-2.356,end=2.356){
 const tex=canvas(256,256,c=>{
  c.textBaseline='middle'
  box(c,0,0,256,256,'#101922')
  arc(c,128,128,120,start-1.571,end-1.571,5,'#627380')
  const n=5*(values.length-1)
  for(let k=0;k<=n;k++){
   let t=start+(end-start)*k/n,x=Math.sin(t),y=-Math.cos(t)
   let r=k%5?107:99
   ray(c,128+x*r,128+y*r,128+x*118,128+y*118,k%5?2:4)
   if(!(k%5))label(c,values[k/5],128+x*82,128+y*82,20)
  }
  label(c,title,128,96,17,blue);label(c,unit,128,166,16,fg)
 })
 return new T.MeshBasicMaterial({map:tex,color:0xdbfaf6})
}
export function glassDeck(d){
 const pfd=monitor(640,456),nav=monitor(640,456),motor=monitor(440,378)
 let full=-1e9,last=-1e9,draw
 return {pfd,nav,motor,paint(p,time){
  if(time-last<.031&&time>=last)return
  const f=p.flight||{}
  display(pfd.c,p,f);power(motor.c,p,f)
  pfd.tex.needsUpdate=motor.tex.needsUpdate=true
  last=time
  if(time-full>.147||time<full){
   draw??=vectorChart(d)
   draw(nav.c,p,f)
   nav.tex.needsUpdate=true;full=time
  }
 }}
}
