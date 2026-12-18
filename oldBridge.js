import {recordPart} from './fittings.js'
import {frame} from './masonry.js'
import {shoot} from './wood.js'
import {hash,rng,TAU} from './util.js'

// The Old Town bridge has single lanterns, not the multi-arm standards
// along Mostowa. Keep all of the iron base and finial in one detachable run.
const iron=0x26282a, paint=0x333439, edge=0x555154, brass=0x918675
export function bridgeLight(g,P,u,across,angle,d,register){
 const [x,y,z]=P(u,.109,across)
 const first=g.count
 const {pole,tube,box}=frame(g,x,z,angle)
 g.base=y
 box(0,.002,0,.643,.086,.599,edge)
 box(0,.085,0,.537,.987,.511,iron)
 for(const j of [-1,1]){
  box(0,.238,j*.254,.371,.697,.028,paint)
  for(const s of [-1,1]){
   box(s*.222,.144,j*.251,.048,.883,.041,edge)
   box(j*.264,.181,s*.173,.036,.819,.039,paint)
  }
  for(const side of [-1,1]){
   const at=(u,h)=>[j*u,h,side*u*.873]
   tube(at(.284,1.12),at(.171,1.301),.041,paint,4)
   tube(at(.171,1.301),at(.092,1.54),.038,iron,4)
   tube(at(.092,1.54),at(.051,1.849),.034,iron,4)
   tube(at(.041,2.978),at(.128,3.126),.023,paint,4)
   tube(at(.128,3.126),at(.042,3.255),.023,iron,4)
   tube(at(.042,3.255),at(.142,3.523),.02,iron,4)
  }
 }
 box(0,1.031,0,.614,.092,.567,paint)
 pole(0,1.123,0,.232,.327,.134,iron,8)
 pole(0,1.349,0,1.716,.106,.065,iron,8)
 for(const h of [1.341,1.545,2.124,2.877,3.022])pole(0,h,0,.052,h<1.6?.144:.096,h<1.6?.153:.099,paint,8)
 pole(0,3.04,0,.197,.082,.041,iron,7)
 pole(0,3.205,0,.071,.076,.146,paint,8)
 pole(0,3.279,0,.193,.055,.12,iron,8)
 pole(0,3.441,0,.049,.169,.171,paint,8)
 pole(0,3.485,0,.528,.151,.244,0xffefd4,6,-23)
 for(let j=0;j<6;j++){
  const a=TAU*j/6,c=Math.cos(a),s=Math.sin(a)
  tube([c*.154,3.465,s*.154],[c*.25,4.031,s*.25],.011,iron,4)
 }
 pole(0,3.997,0,.061,.274,.284,iron,8)
 pole(0,4.055,0,.13,.277,.121,paint,8)
 pole(0,4.18,0,.083,.119,.058,iron,8)
 pole(0,4.247,0,.069,.08,.063,brass,7)
 pole(0,4.305,0,.127,.061,.003,iron,7)
 const bulb={x,y:y+3.794,z,old:true,radius:7.015,strength:.997}
 ;(g.bulbs??=[]).push(bulb)
 recordPart(g,first,x,z,'lamp',bulb,y)
 if(register)d.obstacle({x,z,r:.279,y,kind:'latarnia',height:4.428})
 g.base=0
}

// Cast-iron frieze. Each bay has two filigree leaves supported by a small
// triangular brace. The widest forms have depth, with thin cutouts in between.
export function riverRail(g,P,a,e,w,side){
 const mid=(a+e)/2,half=(e-a)*.5
 const at=(x,h,v=0)=>P(mid+x*half,h,w+side*v)
 const rod=(x,y,u,t,r,color=iron)=>g.bar(at(x,y),at(u,t),r,color,4)
 for(const [h,r,c] of [[.257,.032,iron],[1.013,.018,paint],[1.191,.046,edge]])rod(-1,h,1,h,r,c)
 for(let s of [-1,1]){
  rod(.827*s,.243,.827*s,1.193,.018)
  rod(.794*s,.26,0,.971,.022)
  rod(0,.386,.447*s,.258,.021,paint)
  for(let n=0;n<3;n++){
   const h=.357+n*.172,f=.509-n*.123
   const pt=(t,l)=>at(s*f*t,h+l,.002)
   g.quad(pt(0,-.076),pt(.561,.008),pt(.694,.114),pt(.219,.06),19,iron)
   g.quad(pt(.08,-.035),pt(.76,-.065),pt(1,.018),pt(.78,.117),19,paint)
   g.tri(pt(1,.018),pt(.835,.006),pt(1.086,-.041),19,edge)
   g.tri(pt(.28,.067),pt(.694,.114),pt(.357,.16),19,iron)
  }
  for(let k=0;k<8;k++){
   const ring=t=>at(s*.092*(1+Math.cos(t)),1.099+Math.sin(t)*.081)
   const an=k*TAU/8,b=an+TAU/8
   const v=ring(an),q=ring(b)
   g.quad(v,q,[q[0],q[1]-.018,q[2]],[v[0],v[1]-.018,v[2]],19,iron)
  }
 }
 rod(0,.249,0,1.068,.022,paint)
 g.bar(at(0,.926,-.036),at(0,.926,.039),.064,iron,6)
}

// Five petunia cultivars. Colour runs from the throat to each lobe.
const blooms=[
 [0x49186a,0x8744bb,0xbc8ddd],[0x371c59,0x6746b1,0x9d86de],
 [0x79192e,0xd43762,0xf387a7],[0xdfbb61,0xf1dfd5,0xfffcf4],[0x6a1238,0xb6165b,0xf24b88]
]
export function flowerBox(g,f,x,y,z,angle,seed){
 const random=rng(hash(53*x,39*z)+seed)
 const F=frame(g,x,z,angle),P=F.P
 const wall=(s,H)=>[P(-s,y+H,-s*.59),P(s,y+H,-s*.59),P(s,y+H,s*.59),P(-s,y+H,s*.59)]
 const low=wall(.487,.067),rim=wall(.56,.362)
 for(let i=0;i<4;i++){
  const k=(i+1)%4
  g.quad(low[i],low[k],rim[k],rim[i],19,0x35373a)
 }
 for(const s of [-1,1]){
  F.box(s*.35,y-.011,0,.186,.089,.51,iron)
  F.box(0,y+.34,s*.324,1.169,.049,.056,edge)
  F.box(s*.561,y+.34,0,.056,.049,.619,edge)
  F.box(0,y+.159,s*.3,.17,.072,.036,iron)
  for(const j of [-1,1])F.box(.102*j,y+.222,.31*s,.028,.091,.039,paint)
 }
 F.box(0,y+.319,0,1.088,.041,.641,0x28251b)
 // Sprigs leave the centre of the trough in overlapping layers. Trailing
 // tips drape over the long rims. From above no crossed planes are exposed.
 const project=(u,h,v,w,a,l,rise,kind,tint,roll)=>{
   const [X,,Z]=P(u,0,v),az=a+angle
   shoot(f,X,y+h,Z,w,Math.cos(az)*l,rise,Math.sin(az)*l,az+1.571,kind,tint,roll)
 }
 if(f){
   for(let k=-1;k<=1;k++){
    const u=k*.348
    for(let i=0;i<5;i++){
     const a=i*TAU/5+random()*.43
     project(u,.309,0,.444+random()*.135,a,.207+random()*.09,.284+random()*.098,
       i%2?0:1,0xd7e9ae,random()*.42-.21)
    }
    for(const s of [-1,1]){
     const a=s*1.57+random()*.36-.18
     project(u,.618+random()*.05,-s*.121,.441,a,.501,-.163,0,0xe8f2bf,-.16*s)
     project(u,.581+random()*.095,s*.154,.416,a,.274,-.238,1,0xf9eda8,.135*s)
     project(u+random()*.105,.513,s*.36,.308,a,.093,-.193-random()*.077,0,0xdce9a8,.08)
    }
   }
   for(const s of [-1,1]){
     const a=s<0?3.14:0
     project(s*.313,.618,0,.614,a,.332,-.138,0,0xced998,.067)
     project(s*.583,.544,0,.469,a,.082,-.192,1,0xf7f1bc,-.05)
   }
 }
 // Heads tilt outward, with a warmer, darker throat and five curled
 // petals. Tint per vertex instead of a uniform flat polygon.
 const red=seed%5===1
 const emit=(p,c)=>g.v(p,.5,.5,c,19)
 for(let j=0;j<55;j++){
   const a=random()*TAU,t=Math.sin(a),s=Math.cos(a),q=Math.sqrt((j+random())/55)
   const X=.665*s*q,Z=.443*t*q
   const H=y+.677+random()*.051-.207*q**3
   const shade=blooms[random()<.217?(random()>.47?3:4):red?2:random()<.63?0:1]
   const radius=.027+random()*.019,slope=q*1.21+.344*random()
   const u=Math.sin(slope),v=Math.cos(slope),phase=TAU*random()
   function point(r,k,dy){
     const m=k*TAU/15+phase,U=Math.cos(m)*r,V=Math.sin(m)*r
     return P(X+t*U+s*(v*V+u*dy),H-u*V+v*dy,Z-s*U+t*(v*V+u*dy))
   }
   const center=point(0,0,-.014),start=point(radius*.824,0,-.002)
   let p=start
   for(let k=1;k<=15;k++){
     const tip=k%3
     const edge=tip ? .91+.127*random() : .79+random()*.071
     const next=k===15?start:point(radius*edge,k,tip ? .004*random() : -.002)
     emit(center,shade[0]);emit(p,shade[tip===2?2:1]);emit(next,shade[tip===1?2:1])
     p=next
   }
   // A narrow stem is visible when viewed horizontally at eye level.
   const root=P(X*.756,H-.176,Z*.711)
   g.tri(point(.0035,0,-.011),point(.0035,7,-.011),root,19,0x5d712c)
   g.tri(point(.0035,4,-.011),point(.0035,11,-.011),root,19,0x56722c)
 }
}
