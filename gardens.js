import {art} from "./assets.js"
import {byParish,lineType,lineSpans} from "./breakLines.js"
import {recordPart} from "./fittings.js"
import {localShopFence} from "./kossakaShop.js"
import {hash,clamp,lerp,near,rng,canvas} from "./util.js"
import {bush,tuft} from "./wood.js"
import * as T from "three"
const iron=0x323734,rail=0x999c99
// Each segment is already clipped by street geometry. Positive local v
// points into the garden for fitted parcel fronts.
export function gardens(d,bytes){
 if(!bytes)return
 const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const count=data.getUint32(0,true)
 if(8+count*16!==data.byteLength)throw Error('Niekompletny indeks ogrodzeń')
 d.fences=count
 for(let i=8;i<bytes.length;i+=16){
  let x=data.getInt32(i,true)*.1,z=data.getInt32(i+4,true)*.1
  let dx=data.getInt16(i+8,true)*.1,dz=data.getInt16(i+10,true)*.1
  let X=x+dx,Z=z+dz,flags=data.getUint8(i+12),kind=flags&15
  const midX=x+.5*dx,midZ=z+.5*dz
  if(midX>-1430&&midX<-1346&&midZ>1328&&midZ<1397&&localShopFence(x,z,X,Z))continue
  if(midX>-343&&midX<-254&&midZ>181&&midZ<304&&(flags&15)===5){
    const U=(midX+360.3)*.76855-(midZ-231.8)*.63975,V=(midX+360.3)*.63975+(midZ-231.8)*.76855
    if(U>16&&V>15&&((V<47&&U<90)||(V<89&&U<51)))continue
  }
  if((Math.abs(midX+7794)<39&&Math.abs(midZ-1219)<32)||(Math.abs(midX+8186)<26&&Math.abs(midZ+4936)<35))continue
  if(Math.abs(midX+4670)<37&&Math.abs(midZ+9419)<36&&kind!==7)continue
  if(midX>-147&&midX<-10&&midZ>30&&midZ<128&&kind!==7)continue
  const gate=data.getUint8(i+13),depth=data.getUint8(i+14)*.1
  let r=kind===4?.29:kind===7?.13:kind===1?.052:.133
  const wall={x,z,X,Z,r,kind:kind===4?"żywopłot":kind===7?"bariera":kind===5||kind===6?"mur":"ogrodzenie",flags,gate}
  const tile=d.at(x+.5*dx,z+.5*dz)
  ;(tile.edges??=[]).push(wall)
  d.obstacle(wall)
  if(gate>0){
   const t=(gate-1)/254,h=Math.hypot(dx,dz),ux=dx/h,uz=dz/h
   const x0=lerp(x,X,t),z0=lerp(z,Z,t)
   const f=Math.min(15,Math.max(3,depth+.72))
   const path={x:x0+uz*6,z:z0-ux*6,X:x0-uz*f,Z:z0+ux*f}
   d.cover(x0-17,z0-17,x0+17,z0+17,c=>(c.drives??=[]).push(path))
  }
 }
}
export function clearLot(d,x,z,margin){
 const c=d.at(x,z)
 for(let o of c.solid){
   if(o.flags==null)continue
   if(near(x,z,o.x,o.z,o.X,o.Z).d<(margin+o.r)**2)return false
 }
 for(let o of c.drives||[])if(near(x,z,o.x,o.z,o.X,o.Z).d<(margin+1.6)**2)return false
 return true
}
export function fenceMaterial(){
 const tile=canvas(2048,1024,c=>{
  for(let i=0;i<8;i++){
   c.save();c.translate(i%4*512,Math.floor(i/4)*512)
   c.beginPath();c.rect(0,0,512,512);c.clip()
   const r=rng(5+i*806)
   const fill=(x,y,w,h,m)=>{c.fillStyle=m;c.fillRect(x,y,w,h)}
   const steel=(x,y,w,h)=>{
    let grad=c.createLinearGradient(x,y,x+w,y)
    grad.addColorStop(0,'#383939');grad.addColorStop(.31,'#646566')
    grad.addColorStop(.56,'#424443');grad.addColorStop(1,'#222323')
    fill(x,y,w,h,grad)
   }
   function line(a,b,x,z,w,m='#626662'){
    c.beginPath();c.moveTo(a,b);c.lineTo(x,z);c.lineWidth=w;c.strokeStyle=m;c.stroke()
   }
   for(let q of [4,502])steel(q,0,6,512)
   if(i===1){
    for(let k=-15;k<24;k++){
     line(k*42,0,k*42+423,512,3.8)
     line(k*42,0,k*42-423,512,3.8)
    }
    for(let z of [8,256,504])fill(0,z,512,6,'#63645e')
   }else if(i===3){
    fill(0,96,512,22,'#60483e');fill(0,393,512,22,'#513830')
    // Eight individual boards in the scan. Use the same centre seams
    // and rail heights when the texture is split into solid planks.
    const cuts=[62,172,286,403,516,631,746,861,973]
    c.imageSmoothingQuality="high"
    for(let j=0;j<14;j++){
     const x=5+j*35.86,y=6+19*r(),i=(j*5+(j>7?3:0))%8
     c.save()
     c.beginPath();c.moveTo(x,512);c.lineTo(x,y+3);c.lineTo(x+2,y)
     c.lineTo(x+29,y+r()*2);c.lineTo(x+31,y+4);c.lineTo(x+31,512);c.closePath();c.clip()
     fill(x,y,31,512-y,'#8e5c39')
     if(art.deski){
      c.globalAlpha=.87
      c.drawImage(art.deski,cuts[i]+3,38*r(),cuts[i+1]-cuts[i]-6,984,x,y,31,512-y)
      c.globalAlpha=1
     }
     fill(x,y,31,512-y,j%3===0?'#d5883529':'#f2893820')
     fill(x+.3,y+1,1.8,511,'#ffdea133');fill(x+28.6,y,2.4,512,'#22170c7a')
     fill(x,y+2,31,1.8,'#e5c9a754')
     const dirt=c.createLinearGradient(0,387,0,512)
     dirt.addColorStop(0,'#291c1200');dirt.addColorStop(1,'#29221187')
     fill(x,387,31,125,dirt)
     for(let z of [106,403]){
      const n=x+14.1+2*r()
      fill(n-1,z,4.3,4.4,'#271c17');fill(n,z,2.5,2.3,'#9b9088')
     }
     c.restore()
    }
   }else if(i===4||i===5){
    for(let j=0;j<11;j++){
     const y=4+j*46.03
     fill(0,y,512,36,i===4?'#42464a':'#5f5547')
     fill(0,y,512,4.42,'#767777')
     fill(0,y+33,512,4,'#222325')
    }
   }else{
    let gate=i>=6
    function height(t){return (i===0?13:gate?49:37)+Math.sin(Math.PI*t)*((i===0||i===7)?0:-35)}
    let steps=gate?21:15
    for(let j=0;j<steps;j++){
     let t=(j+.5)/steps,x=t*512,y=height(t)
     let width=i===2?6.1:7.88
     steel(x-width/2,y+7,width,496-y)
     if(i!==0){
      c.fillStyle='#484a47';c.beginPath()
      c.moveTo(x,y);c.lineTo(x-9,y+33);c.lineTo(x+9,y+33);c.fill()
      fill(x-7,y+35,14,7.2,'#696a68')
     }
    }
    for(let i=0;i<32;i++){
     let a=i/32,b=(i+1)/32
     line(a*512,height(a)+64,b*512,height(b)+64,12,'#454748')
    }
    for(let y of [425,482])fill(0,y,512,10,'#3b3d3f')
    if(gate){
     steel(249,height(.5)+54,13,461)
     fill(252,186,8,212,'#343432')
     for(let side of [-1,1])for(let q of [0,1,2]){
      let x=256+side*(64+q*63)
      line(x,162,x+side*24,202,5,'#4e4e47')
      line(x+side*24,202,x,242,5,'#4e4e47')
      line(x,242,x-side*24,202,5,'#4e4e47')
      line(x-side*24,202,x,162,5,'#4e4e47')
     }
    }
   }
   c.restore()
  }
 })
 return new T.MeshLambertMaterial({map:tile,alphaTest:.39,alphaToCoverage:true,vertexColors:true,side:T.DoubleSide})
}
const coping=[0xbaa994,0xa39d8b,0x6a6561,0x535553,0xa69b85]
const masonry=[0xbd6947,0xd99065,0xeecc8c,0xe9dcc9,0xc0ad9c,0x857669]
const bars=[0xbbbdbe,0x7f8882,0xa89784,0x494d4b,0xa3a5ab]
export function fences(d,c,g,screens,plants,shade,detail){
 if(!c.edges)return
 g.base=0;g.drape=null
 for(let o of c.edges){
  if(o.arkady)continue
  let {x,z,X,Z,gate,flags}=o
  let style=flags&15,front=(flags&16)!==0
  const parish=byParish(o)
  if(parish)style=2
  if(!detail&&!front&&style!==4&&style!==5&&style!==6)continue
  let len=Math.hypot(X-x,Z-z)
  if(len<.52)continue
  const ux=(X-x)/len,uz=(Z-z)/len,angle=Math.atan2(uz,ux)
  const random=rng(hash(x*10,z*10))
  const hedge=style===4,wall=style===5||style===6,guard=style===7||style===8
  const columns=!guard&&!hedge&&front&&style!==1
  const metal=o.green?0x88aa96:bars[Math.floor(random()*bars.length)]
  let post=style===9?0xfef5ee:masonry[Math.floor(random()*masonry.length)]
  let cap=coping[Math.floor(random()*coping.length)]
  if(style===10){cap=0x4c4944;post=random()<.62?0xa9a8a2:0xc9cbc5}
  const brick=style===9
  const height=guard?.9:wall?1.87:front?1.38+random()*.302:1.55+random()*.29
  const pillar=columns?.355:wall?.27:.064
  const point=(u,y,v=0)=>[x+ux*u-uz*v,y,z+uz*u+ux*v]
  const at=t=>d.ground(x+ux*t,z+uz*t)
  const absolute=(u,y,v=0)=>point(u,y+at(u),v)
  function postAt(u,Y,h,m=post,r=pillar){
   let [a,,b]=point(u,0)
   if(!detail){
    g.quad(point(u-.5*r,Y-.2),point(u+.5*r,Y-.2),point(u+.5*r,Y+h),point(u-.5*r,Y+h),brick?56:53,m)
    return
   }
   g.block(a,Y-.18,b,r,h+.18,r,m,brick?56:columns?53:19,angle)
   if(columns||wall){
    g.block(a,Y+h-.011,b,r+.075,.098,r+.077,cap,53,angle)
    if(brick){
     for(let side of [-1,1]){
      g.quad(point(u-.22,Y+h+.087,side*.22),point(u+.22,Y+h+.087,side*.22),point(u+.115,Y+h+.16),point(u-.115,Y+h+.16),19,cap)
     }
    }
   }
  }
  function panel(a,b,y,Y,r,h,m,k=53){
   for(let side of detail?[-1,1]:[1]){
    let v=r*side
    g.quad(point(a,y-.38,v),point(b,Y-.38,v),point(b,Y+h,v),point(a,y+h,v),k,m,(b-a)/2.3,(h+.38)/1.77)
   }
   if(detail)g.quad(point(a,y+h,-r),point(b,Y+h,-r),point(b,Y+h,r),point(a,y+h,r),k,m,(b-a)/3,r)
  }
  const breakable=lineType(o)
  function bay(a,b,door,j,n){
    const w=b-a,y=at(a),Y=at(b),mid=(a+b)*.5
    const first=g.count,screen=screens.count,sprays=plants.count,shadow=shade.count
    const cx=((x+a*ux)+(x+b*ux))*.5,cz=((z+a*uz)+(z+b*uz))*.5
    const floor=(y+Y)*.5
    const mark=(batch,start,kind)=>recordPart(batch,start,cx,cz,kind,null,floor)
    if(breakable&&detail){
     shade.quad(point(a,.068,-.78),point(b,.068,-.78),point(b,.068,.92),point(a,.068,.92),19,0xffffff,.535,1,0,.236)
     const patch=mark(shade,shadow,door?"fence":breakable)
     if(patch)patch.shadow=true
    }

    let A=height
    if(guard){
     if(detail){
       postAt(a,y,.886,0x797e80,.087)
       g.bar(point(a,y+.865),point(b,Y+.865),.041,rail,5)
     }
     if(style===7)g.quad(point(a,y+.408),point(b,Y+.408),point(b,Y+.713),point(a,y+.713),19,0xc3c5c6)
     else if(detail)g.bar(point(a,y+.48),point(b,Y+.48),.032,iron)
     return
    }
    if(!door&&wall){panel(a,b,y,Y,.135,A,style===5?0xebd2b7:0xa7a29a,style===5?56:53);return}
    if(!door&&hedge){
     const n=detail?Math.ceil(w/1.68):1
     for(let i=0;i<n;i++){
      const u=a+w*(i+.5)/n,H=height*(.84+.19*random())
      let [X,,Z]=point(u,0)
      tuft(plants,X,lerp(y,Y,(i+.5)/n)-.122,Z,Math.max(1.91,w/n*1.52),H,1,angle,0xe5e5ce,0,-.18)
      if(detail)tuft(plants,X,at(u)-.12,Z,1.97,H*.89,4,angle+1.1,0xb7bd8a,.08,.28)
     }
     mark(plants,sprays,"hedge")
     return
    }
    let low=door?.071:columns?.257:.122
    let k=door?style===10?4:6:style===10?4:style===9?2:style===3?3:style===1?1:style===2?2:0
    if(columns&&!door)panel(a,b,y,Y,.115,low+.011,post,brick?56:53)
    if(detail||front){
     let u=(k%4)*.25+.0021,v=k<4?.503:.003
     screens.quad(point(a,y+low),point(b,Y+low),point(b,Y+A),point(a,y+A),19,style===3?0xece9dc:metal,.246,.494,v,u)
    }
    if(parish&&detail){panel(a,b,y,Y,.115,.203,0xe68c74,56);if(j===0)postAt(a,y,A+.16,0x944c3b,.3)}
    postAt(a,y,A+.036,columns?post:o.green?0x315344:iron)
    if(j===n-1||door)postAt(b,Y,A+.036,columns?post:o.green?0x315344:iron)
    if(detail&&door){
     const [a0,,b0]=point(a,.065,-.194)
     g.block(a0,y+1,b0,.27,.249,.096,0x283237,19,angle)
     g.block(a0+uz*.055,y+1.137,b0-ux*.055,.212,.013,.031,0xa8aa9d,19,angle)
    }else if(detail&&front&&w>1.31&&random()<.605){
     const [a0,,b0]=point(mid,0,.98)
     if(!d.hazard(a0,b0)){
      const plant=random(),c=plant<.45?6:plant<.74?4:5
      let h=c===6?2.67+random()*1.63:1.1+.77*random()
      bush(plants,a0,d.ground(a0,b0)-.12,b0,c===6?2.38:2.02,h,c,c===6?0xb7c49c:0xdbdfca)
     }
    }
    if(breakable){
     mark(g,first,"fence")
     const panel=mark(screens,screen,"fence")
     if(panel)panel.rails=k===3?"timber":k===1?"wire":"iron"
    }
  }
  lineSpans(o,bay)
  if(detail&&!breakable){
   shade.quad(point(0,.068,-.78),point(len,.068,-.78),point(len,.068,.92),point(0,.068,.92),19,0xffffff,.535,1,0,.236)
  }
 }
 g.base=0
}
