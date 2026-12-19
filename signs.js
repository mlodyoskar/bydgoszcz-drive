import {fixtureGlass} from "./fixtureGlass.js"
import {castHydrant,streetBin,streetPost,hydrantSocket} from "./cityFittings.js"
import {lightClearance} from "./laneSpace.js"
import {recordPart,markPart} from "./fittings.js"
import {TAU,clamp,lerp,near,rng,hash} from "./util.js"
// D-15, D-17, C-9, C-12, A-7, B-20, timetable and guide-panel artwork.
// Artwork is drawn in the same texture atlas as the streetscape.
export function signPanel(c,k){
 const blue="#1054a6",red="#d32a29",white="#fffffa",ink="#151d22",yellow="#ffcf28"
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const disk=(x,y,r,m)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=m;c.fill()}
 const polygon=(p,color)=>{c.beginPath();for(let [x,y] of p)c.lineTo(x,y);c.closePath();c.fillStyle=color;c.fill()}
 const segment=(x,y,X,Y,r,m)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=r;c.strokeStyle=m;c.stroke()}
 if(k===20||k===21){
   rect(0,0,512,512,blue);rect(9,8,494,495,white);rect(15,13,482,484,blue)
   rect(48,105,416,302,white)
   c.fillStyle=ink;c.beginPath();c.roundRect(86,194,336,123,12);c.fill()
   for(let j=0;j<6;j++)rect(97+j*53.5,205,45,65,white)
   for(let j of [159,351]){
    disk(j,318,24,white);disk(j,318,21,ink);disk(j,318,7,white)
   }
   if(k===21){
    for(let i of [141,376])segment(i,327,i,342,17,ink)
    segment(71,347,438,347,9,ink)
    segment(191,191,252,159,9,ink);segment(252,159,191,133,9,ink)
    segment(135,130,263,130,7,ink)
   }
 }else if(k===22){
   rect(0,0,512,512,white);disk(256,256,239,blue)
   segment(115,111,366,363,57,white)
   polygon([[215,397],[397,397],[398,212]],white)
 }else if(k===23){
   rect(0,0,512,512,white);disk(256,256,239,blue)
   for(let j=0;j<3;j++){
    c.save();c.translate(256,256);c.rotate(j*TAU/3)
    c.beginPath();c.arc(0,0,145,-2.36,-1.03);c.strokeStyle=white;c.lineWidth=44;c.stroke()
    polygon([[-65,-109],[-101,-205],[-176,-69]],white)
    c.restore()
   }
 }else if(k===24){
   rect(0,0,512,512,red)
   polygon([[47,50],[465,50],[256,462]],yellow)
 }else if(k===25){
   rect(0,0,512,512,white)
   polygon(Array.from({length:8},(_,j)=>[256+260*Math.cos(Math.PI*.125+j*TAU/8),256+260*Math.sin(Math.PI*.125+j*TAU/8)]),red)
   c.fillStyle=white;c.font="bold 175px Arial";c.textAlign="center";c.fillText("STOP",256,314,418)
 }else if(k===26){
   rect(0,0,512,512,"#e8e4d7");rect(11,10,490,49,red)
   c.font='bold 34px Arial';c.fillStyle=white;c.fillText("ROZKŁAD JAZDY",28,47)
   for(let i=0;i<2;i++){
    let left=16+i*242
    rect(left,72,232,34,blue)
    for(let j=0;j<23;j++){
     let y=114+j*16
     rect(left,y,232,14,j%2?"#eeeedd":"#cccbbc");rect(left+4,y+2,24,11,ink)
     for(let q=0;q<7;q++)if((q*5+j*3)%7>1)rect(left+38+q*26,y+4,18,6,"#71695a")
    }
   }
 }else if(k===27){
   rect(0,0,512,512,'#f1f0eb')
   for(let i=-1;i<4;i++)polygon([[0,i*206+90],[512,i*206-32],[512,i*206+65],[0,i*206+188]],red)
 }else if(k>=32&&k<=34){
   rect(0,0,512,512,red);disk(256,256,196,white)
   c.font="bold 216px Arial";c.textAlign="center";c.fillStyle=ink;c.fillText(["30","40","50"][k-32],256,330,366)
 }
}
export function readStreetProps(d,bytes){
 const all=d.props=[]
 d.stops=[]
 if(!bytes)return
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const count=v.getUint32(0,true)
 let k=4
 d.stops=JSON.parse(new TextDecoder().decode(bytes.subarray(k+count*14)))
 for(let i=0;i<count;i++){
  const x=v.getInt32(k,true)/10,z=v.getInt32(k+4,true)/10
  const type=v.getUint8(k+8),flags=v.getUint8(k+9),bearing=v.getUint16(k+10,true)
  const name=d.stops[v.getUint16(k+12,true)]
  k+=14
  const t={x,z,type,flags,bearing,name}
  all.push(t)
  const c=d.at(x,z);(c.props??=[]).push(t)
  if(type===3)d.cover(x-30,z-30,x+30,z+30,c=>(c.lamps??=[]).push(t))
  if(type===13){
   let r=d.nearest(x,z)
   if(r&&r.d<11&&r.s.cl<6&&!r.s.track){
    t.s=r.s
    d.cover(x-9,z-9,x+9,z+9,c=>(c.bumps??=[]).push(t))
   }
  }
 }
}
const ink=0x343737,silver=0x969da0,light=0xe7e3d9,blue=0x155796,white=0xfefdfa,red=0xaa1914
function plate(g,P,u,y,v,w,h,k,reverse=false,m=0xffffff){
 const a=v-w*.5,b=v+w*.5
 const p=(s,t)=>P(u,y+t*h,lerp(a,b,reverse?1-s:s))
 g.quad(p(0,0),p(1,0),p(1,1),p(0,1),k,m)
}
export function streetFrame(g,x,z,ux,uz){
 const angle=Math.atan2(uz,ux)
 const P=(u,y,v)=>[x+ux*u-uz*v,y,z+uz*u+ux*v]
 const box=(u,y,v,w,h,l,m,k=19)=>{
   const [a,,b]=P(u,y,v);g.block(a,y,b,w,h,l,m,k,angle)
 }
 const post=(u,v,y,h,r,m,n=6)=>{
  const [a,,b]=P(u,y,v)
  g.pole(a,b,y,h,r,r,m,n)
 }
 return {P,box,post}
}
export function board(g,P,h,r,k,shape=0,reverse=false){
 const front=reverse?.062:-.062,back=-front*.9
 if(!shape){
  plate(g,P,front,h-r,0,r*2,r*2,k,reverse)
  plate(g,P,back,h-r,0,r*2,r*2,19,false,0x899093)
  return
 }
 let n=shape===3?3:shape===8?8:24
 const unit=a=>[Math.cos(a),Math.sin(a)]
 let ring=[]
 for(let i=0;i<n;i++){
  let a=TAU*i/n+(shape===8?Math.PI/8:0)
  ring.push(unit(a))
 }
 if(shape===3)ring=[[-1,.66],[1,.66],[0,-1.07]]
 function v(p,f,idx,m){
  let y=shape===3?(p[1]+1.07)/1.73:.5+p[1]*.5
  g.v(P(f,h+p[1]*r,p[0]*r*(reverse?-1:1)),.5+p[0]*.5,clamp(y,.001,.999),m,idx)
 }
 for(let i=0;i<n;i++){
  let a=ring[i],b=ring[(i+1)%n]
  for(let p of [[0,0],a,b])v(p,front,k,0xffffff)
  for(let p of [[0,0],a,b])v(p,back,19,0x899094)
 }
}
function seat(g,P,box,u,v,back=true){
 for(let q of [-1,1]){
  box(u+q*.676,-.092,v,.08,.54,.42,ink)
  if(back)box(u+q*.676,.43,v+.194,.081,.43,.062,ink)
 }
 for(let i=0;i<4;i++)box(u,.416,v-.2+.127*i,1.867,.065,.114,0x906242)
 if(back)for(let i=0;i<3;i++)box(u,.532+.129*i,v+.161,1.86,.112,.059,0x845231)
}
function bus(g,p,ux,uz,d){
 const {x,z,type,name,flags}=p
 let k=type===1?20:21
 const {P,box,post}=streetFrame(g,x,z,ux,uz)
 // Check all three parts of a long shelter at oblique junctions.
 const shelter=(flags&1)&&!(flags&4)&&[-2.23,-1.2,0,1.2,2.1].every(t=>isClear(d,x+t*ux,z+t*uz,.48))
 const side=shelter?-2.232:0
 const first=g.count
 const front=(u,y,v)=>P(u+side,y,v)
 post(side,0,-.078,3.023,.031,silver)
 box(side,2.1,0,.06,.925,.728,silver)
 for(let sign of [1,-1])plate(g,front,sign*.057,2.126,0,.702,.88,k,sign===1)
 box(side,1.076,0,.1,.789,.452,blue)
 plate(g,front,-.059,1.103,0,.424,.731,26)
 const token=d.stationLabels.get(name)??95
 const sign=(u,y,v,w,h,k,reverse=false)=>{
   const a=u-w*.5,b=u+w*.5
   g.quad(P(a,y,v),P(b,y,v),P(b,y+h,v),P(a,y+h,v),k,0xffffff,reverse?1:-1)
 }
 if(!p.built)d.obstacle({x:x+ux*side,z:z+uz*side,r:.072,y:g.base,kind:'znak'})
 if(shelter){
  recordPart(g,first,x+ux*side,z+uz*side,"sign")
  const color=type===2?0xa32027:0x244562
  // Use three narrow frame lines, leaving the open front clear. Each
  // side can break independently. The rear columns carry the canopy.
  function part(start,a,b,r,height,kind,fragile,resistance,panels){
    const x=(a[0]+b[0])*.5,z=(a[2]+b[2])*.5
    recordPart(g,start,x,z,fragile)
    if(panels)fixtureGlass(g,x,z,fragile,panels)
    if(!p.built)d.obstacle({x:a[0],z:a[2],X:b[0],Z:b[2],r,y:g.base,kind,fragile,height,resistance})
  }
  const rear=g.count
  for(let i of [-1,0,1])post(i*1.846,.793,-.1,2.5,.059,color)
  for(let y of [.23,.28,1.212,1.78,2.24])box(0,y,.808,3.817,.041,.044,y===1.212?white:color)
  box(0,2.361,.07,4.212,.163,1.879,color)
  box(0,2.512,.085,4.184,.079,1.855,0xb7bdbe,53)
  box(0,2.021,-.825,4.216,.347,.093,white)
  sign(0,2.029,-.879,4.141,.313,token)
  sign(.98,.749,.739,1.25,1.407,26)
  for(const s of [-1,1])box(s*1.907,2.19,-.824,.05,.22,.059,color)
  part(rear,P(-1.846,0,.793),P(1.846,0,.793),.093,2.6,"wiata","rack",1.58,
    [-1.818,.036].map(a=>[P(a,.277,.79),P(a+1.782,.277,.79),P(a+1.782,2.248,.79),P(a,2.248,.79)]))
  for(let s of [-1,1]){
   const start=g.count,u=s*1.852
   post(u,-.52,-.1,2.48,.06,color)
   post(u,.665,-.1,2.449,.043,color)
   for(let h of [.212,1.29,2.228])box(s*1.855,h,.122,.056,.044,1.37,color)
   box(s*1.862,2.06,0,.073,.193,1.389,white)
   plate(g,P,1.91*s,2.068,0,1.31,.167,token,s===1)
   part(start,P(u,0,-.52),P(u,0,.665),.068,2.48,"osłona wiaty","fence",.56,
     [[P(u,.226,-.504),P(u,.226,.648),P(u,2.22,.648),P(u,2.22,-.504)]])
  }
  const seatStart=g.count
  seat(g,P,box,-.38,.354)
  part(seatStart,P(-1.096,0,.354),P(.336,0,.354),.25,.913,"ławka","bench",.713)
 }else{
   box(0,1.845,.0,.096,.204,1.116,blue)
   for(let s of [1,-1])plate(g,P,s*.057,1.866,0,1.09,.167,token,s===1)
   recordPart(g,first,x,z,"sign")
   if(flags&2){
      const u=P(1.48,0,.158),a=P(.628,0,.158),b=P(2.332,0,.158)
      if(isClear(d,u[0],u[2],.54)&&isClear(d,b[0],b[2],.23)){
        const mark=g.count
        seat(g,P,box,1.48,.158)
        recordPart(g,mark,u[0],u[2],"bench")
        if(!p.built)d.obstacle({x:a[0],z:a[2],X:b[0],Z:b[2],r:.24,y:g.base,kind:"ławka"})
      }
   }
 }
}
function isClear(d,x,z,extra=.38,foot=false){
 const cell=d.at(x,z)
 for(let s of cell.r){
  if(s.cl===8&&!foot||s.flags&2)continue
  if(near(x,z,s.x,s.z,s.X,s.Z).d<(s.w*.5+extra)**2)return false
 }
 return !d.hazard(x,z)
}
export function stopSpeed(d,x,z){
 let h=0
 for(let b of d.at(x,z).bumps||[]){
  let t=(x-b.x)*b.s.ux+(z-b.z)*b.s.uz
  if(Math.abs(t)>.862)continue
  let width=Math.abs((x-b.x)*b.s.uz-(z-b.z)*b.s.ux)
  if(width>b.s.w*.5-.24)continue
  h=Math.max(h,.094*Math.pow(Math.cos(t*1.823),2))
 }
 return h
}
export function streetscape(d,c,g,f,detail,lamp){
 if(!c.props)return
 g.drape=null
 for(let p of c.props){
  let {x,z,type,flags,bearing}=p
  if(!detail&&type!==8)continue
  if(type===14&&x===-1310.9&&z===796.3)continue // full-width BYD19A at the Foton entrance
  if(type===14&&x===-1400.4&&z===1359.6)continue // bespoke parcel locker beside SAM
  let nearest=d.nearest(x,z),s=nearest.s
  let ux=s.ux,uz=s.uz
  const sd=(-uz*(x-nearest.x)+ux*(z-nearest.z))>0?1:-1
  if(!(s.flags&1)&&sd<0){ux*=-1;uz*=-1}
  if(type===10||type===11){
   if(s.cl>5||s.flags&2||nearest.d>4)continue
   if((flags&16)!==0){ux=-s.ux;uz=-s.uz}else{ux=s.ux;uz=s.uz}
   const side=s.w*.5+1
   x=nearest.x-uz*side-ux*3.1;z=nearest.z+ux*side-uz*3.1
  }
  if(type===12||type===15)continue
  if(type===13){
   if(!p.s||!detail)continue
   const {ux,uz,w}=p.s
   g.drape=d.drawY
   const P=(u,y,v)=>[p.x+ux*u-uz*v,y,p.z+uz*u+ux*v]
   const width=w*.5-.235
   for(let i=0;i<8;i++){
    let a=(i/8-.5)*1.724,b=a+.2155
    let y=.014+.094*Math.pow(Math.cos(a*1.823),2)
    let h=.014+.094*Math.pow(Math.cos(b*1.823),2)
    for(let j=0;j<8;j++){
     let u=width*(j*.25-1),v=u+width*.25
     g.quad(P(a,y,u),P(b,h,u),P(b,h,v),P(a,y,v),53,j%2?0x652921:0xffe6bb,.13,.224,i*.13,j*.23)
    }
   }
   g.drape=null;continue
  }
  if(type===8){
   if(!isClear(d,x,z,2.35))continue
   g.base=d.ground(x,z)
   const {P,box,post}=streetFrame(g,x,z,ux,uz)
   for(let side of [-1,1]){
    for(let j of [-1,1]){
     g.bar(P(2.71*j,-.92,2.71*side),P(.55*j,27,.55*side),.093,0x777e81,5)
     post(2.71*j,2.71*side,-.5,.46,.39,0x797977)
    }
    for(let i=0;i<8;i++){
     let u=i*3.34,v=u+3.34,a=2.71-u*.0799,b=2.71-v*.0799
     for(let j of [-1,1]){
      g.bar(P(a*j,u,a*side),P(-b*j,v,b*side),.048,silver,4)
      g.bar(P(a*side,u,a*j),P(b*side,v,-b*j),.048,silver,4)
     }
    }
    for(let i=0;i<3;i++){
     box(0,18.48+i*3.72,side*3.47,.38,.341,5.89,0x767d80)
     g.bar(P(0,21.6+i*3.72,side*.77),P(0,18.48+i*3.72,side*6.3),.075,silver)
    }
   }
   if(!p.built)d.obstacle({x,z,r:2.33,kind:"słup"})
   p.built=true;continue
  }
  if(type===1||type===2){
   if(type===2&&nearest.d<4)continue
   if(!isClear(d,x,z,.32)){
    const gap=s.w*.5+1.03
    x=nearest.x-uz*gap;z=nearest.z+ux*gap
   }
   if(!isClear(d,x,z,.2))continue
   g.base=d.ground(x,z)+d.kerb(x,z)
   bus(g,{...p,x,z},ux,uz,d);p.built=true;continue
  }
  if(!isClear(d,x,z,type===7?.03:.24))continue
  g.base=d.ground(x,z)+d.kerb(x,z)
  let {P,box,post}=streetFrame(g,x,z,ux,uz)
  if(type===5)hydrantSocket(g,x,z)
  const first=g.count
  let r=.088,tag='słup',wall=null
  if(type===3){
   if(!lightClearance(d,x,z)||d.ceiling(x,z,g.base,2.2)<g.base+8.83)continue
   lamp(g,x,z,uz,-ux,Math.abs(x)<600&&z<495&&z> -420)
   r=.138;tag="latarnia"
  }else if(type===4){
   seat(g,P,box,0,0);r=.28;tag="ławka"
   wall=[P(-.88,0,0),P(.88,0,0)]
  }else if(type===5){
   castHydrant(g,P,hash(x,z))
   tag="hydrant";r=.127
  }else if(type===6){
   streetBin(g,P,hash(x,z))
   r=.24;tag="kosz"
  }else if(type===7){
   tag="słupek"
   if(Math.abs(x)<600&&z<590&&z> -420){
     post(0,0,-.036,.805,.081,ink)
     for(let j of [.52,.697])post(0,0,j,j+.064,.082,red)
     g.circle(x,z,.805,.081,19,ink)
   }else streetPost(g,P)
  }else if(type===9){
   post(0,0,-.27,8.35,.124,0x73746d);box(0,7.91,0,.123,.11,1.91,0x555752)
  }else if(type===10||type===11){
   post(0,0,-.38,2.55,.041,silver)
   board(g,P,2.54,.456,type===10?24:25,type===10?3:8)
   tag='znak'
  }else if(type===14){
   if(!isClear(d,x,z,1.02)||![-1.78,-.89,.89,1.78].every(u=>isClear(d,x+ux*u,z+uz*u,.49)))continue
   box(0,-.053,0,3.683,2.22,.752,0xcacccd)
   box(0,2.14,0,3.79,.112,.881,0xeab92d)
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    let temp=i===4&&(j===4||j===5)
    box(-1.53+i*.431,.153+j*.248,-.387,.414,.237,.056,temp?0x333530:i===4?0xffc330:0xe5e4d8)
   }
   wall=[P(-1.78,0,0),P(1.78,0,0)];r=.406;tag='automat'
  }else if(type===16){
   for(let u of [-.65,0,.65]){
    const start=g.count,a=P(u,0,-.327),b=P(u,0,.327)
    post(u,-.327,0,.748,.034,silver)
    post(u,.327,0,.748,.034,silver)
    g.bar(P(u,.748,-.327),P(u,.748,.327),.034,silver)
    recordPart(g,start,(a[0]+b[0])*.5,(a[2]+b[2])*.5,"rack")
    if(!p.built)d.obstacle({x:a[0],z:a[2],X:b[0],Z:b[2],r:.052,y:g.base,kind:"stojak",height:.79,resistance:.593})
   }
   p.built=true
   continue
  }
  const fragile=type===4?"bench":type===5?"hydrant":type===6?"bin":type===7?"post":type===10||type===11?"sign":null
  if(fragile)recordPart(g,first,x,z,fragile)
  if(!p.built){
   let obj={x,z,y:g.base,r,kind:tag,fragile}
   if(wall)Object.assign(obj,{x:wall[0][0],z:wall[0][2],X:wall[1][0],Z:wall[1][2]})
   d.obstacle(obj);p.built=true
  }
 }
}
