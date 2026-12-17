import {lerp,clamp,TAU,rng} from './util.js'
import {face} from './shell.js'
const plaster=0xfffcf4,oak=0x291e1a,dark=0x211c1c,trim=0x382620,limestone=0xe6dfcd
// Three characteristic buildings of the quayside museum. The four
// surveyed corners are retained independently (the walls aren't parallel).
export function granary(g,b,detail){
 const p=b[3],central=b.index===37420,round=b.index===64448
 const eave=central?13.5:round?7.22:10.91
 const peak=central?19.23:round?12.68:16.19
 const length=Math.hypot(p[6]-p[0],p[7]-p[1]),width=Math.hypot(p[6]-p[4],p[7]-p[5])
 const half=width*.5
 const P=(u,y,v)=>[lerp(lerp(p[4],p[6],u),lerp(p[2],p[0],u),v),y,lerp(lerp(p[5],p[7],u),lerp(p[3],p[1],u),v)]
 const line=(a,c,r=.077,color=oak)=>g.bar(a,c,r,color,4)
 const profile=u=>eave+(peak-eave)*Math.pow(Math.max(0,1-Math.abs(2*u-1)),round?.546:1.04)
 const roof=round?28:2
 for(let j=0;j<roof;j++){
  let a=j/roof,c=(j+1)/roof,y=profile(a),h=profile(c)
  let A=P(a,y,-.021),C=P(c,h,-.021),D=P(c,h,1.022),B=P(a,y,1.022)
  let va=(Math.abs(a-.5)*width+Math.abs(peak-y))*.2,vc=(Math.abs(c-.5)*width+Math.abs(peak-h))*.2
  if(j<roof*.5){va=-va;vc=-vc}
  g.quad(A,B,D,C,54,round?0xefdbc9:0xf0d4c7,length/3.15,vc-va,va)
  line(A,C,.156,dark);line(B,D,.154,dark)
 }
 line(P(.5,peak+.018,-.029),P(.5,peak+.018,1.035),.137,0x90412e)
 for(let s of [0,1]){
  const sign=s?1:-1
  const side=(v,y,off=0)=>P(s+sign*off/width,y,v)
  g.quad(side(0,-4),side(1,-4),side(1,eave),side(0,eave),6,plaster,5,3)
  line(side(-.02,eave,.081),side(1.02,eave,.081),.161,dark)
  if((round&&s===0)||(!round&&s===1&&!central))continue
  if(detail){
   for(let j=0;j<=12;j++){
    let t=j/12
    line(side(t,2.4,.065),side(t,eave,.065),.073,oak)
   }
   for(let y=2.4;y<eave;y+=1.51)line(side(0,y,.07),side(1,y,.07),.077,oak)
   for(let i=1;i<12;i+=2){
    let u=i/12
    g.quad(side(u-.024,3.98,.088),side(u+.024,3.98,.088),side(u+.024,5.14,.088),side(u-.024,5.14,.088),19,0x51453e)
   }
   line(side(.046,-1,.081),side(.046,eave,.081),.065,0x53463f)
  }
  // Pairs of shed dormers on the long slopes.
  const steps=round?2:1
  for(let k=0;k<steps;k++){
   let H=eave+(round?(k===0?1.18:3.72):1.99),bias=round?(k===0?.978:.765):.82
   for(let v of (round?[.19,.47,.77]:[.23,.72])){
    const outer=side(v,H,-half*(1-bias)+.25),r=.745/length
    const front=(v,y)=>side(v,H+y,-half*(1-bias)+.25)
    const back=(v,y)=>side(v,H+y,-half*.908)
    g.quad(front(v-r,-.39),front(v+r,-.39),front(v+r,1.12),front(v-r,1.12),6,limestone)
    g.quad(front(v-r*.68,-.08),front(v+r*.68,-.08),front(v+r*.68,.913),front(v-r*.68,.913),19,0x222431)
    for(let j of [-1,1]){
     g.tri(front(v+j*r,-.42),front(v+j*r,1.09),back(v+j*r,1.94),19,trim)
     line(front(v+j*r,-.21),front(v+j*r,1.12),.071)
    }
    g.quad(front(v-r*1.14,1.166),front(v+r*1.14,1.166),back(v+r*1.14,1.96),back(v-r*1.14,1.96),54,0xddb9a2,.55,.73)
    line(front(v-r*1.15,1.154),front(v+r*1.15,1.154),.093,trim)
   }
  }
 }
 for(let faceId of [0,1]){
  const dir=faceId===0?-1:1
  const A=(u,y,off=0)=>P(u,y,faceId+dir*off/length)
  const panel=(a,c,y,h,off,m,k=19)=>g.quad(A(a,y,off),A(c,y,off),A(c,h,off),A(a,h,off),k,m)
  panel(0,1,-3.65,2.58,0,0xefe9dc,6)
  panel(0,1,2.57,eave,0,plaster,6)
  let ring=[]
  for(let j=0;j<=roof;j++)ring.push(A(j/roof,profile(j/roof)))
  face(g,[ring],6,plaster,3.1)
  panel(0,1,-.38,.13,.004,0x9a9189,53)
  for(let u of central?[.26,.714]:round?[.5]:[.49]){
   const hw=central?.078:.094
   panel(u-hw,u+hw,0,1.984,.024,dark)
   for(let j=0;j<6;j++){
    let x=j*Math.PI/6,X=(j+1)*Math.PI/6
    g.tri(A(u,1.95,.026),A(u+hw*Math.cos(x),1.962+.192*Math.sin(x),.026),A(u+hw*Math.cos(X),1.962+.192*Math.sin(X),.026),19,dark)
   }
   line(A(u,.03,.044),A(u,2.05,.044),.015,0x50443b)
  }
  if(!round&&!central){
   panel(.359,.655,2.119,2.485,.03,0xffffff,63)
   for(let u of [.197,.823])panel(u-.049,u+.049,.745,1.975,.024,0x243139)
  }
  const spans=central?8:round?7:7
  for(let i=0;i<=spans;i++){
   let u=i/spans
   line(A(u,2.565,.058),A(u,profile(u),.058),i===0||i===spans?.135:.081,oak)
  }
  line(A(0,2.59,.07),A(1,2.59,.07),.159,dark)
  let floors=central?5:round?3:4,interval=(peak-3.78)/floors
  for(let i=0;i<floors;i++){
   let base=2.67+interval*i
   for(let y of [base+.076,base+interval*.58,base+interval]){
    if(y>=peak)continue
    let limit=y<=eave?0:.5*Math.pow((y-eave)/(peak-eave),round?1.832:.961)
    line(A(limit,y,.054),A(1-limit,y,.054),.073,oak)
   }
   let centers=round?[.267,.5,.734]:central?[.19,.5,.81]:[.175,.5,.825]
   for(let u of centers){
    let lift=!round&&u===.5,y=base+.286
    if(lift)y=base+.046
    let w=lift?.067:.053,h=lift?interval*.93:Math.min(1.21,interval*.48)
    if(profile(u-w)<y+h||profile(u+w)<y+h)continue
    let m=[0x213342,0x31414a,0x302728,0x293d4b,0x394751][(i+Math.round(u*14))%5]
    panel(u-w-.02,u+w+.02,y-.106,y+h+.09,.096,dark)
    panel(u-w,u+w,y,y+h,.109,m)
    if(detail){
     for(let q of [-1,1])line(A(u+q*w,y-.013,.135),A(u+q*w,y+h+.045,.135),.043,trim)
     line(A(u-w,y+h*.63,.128),A(u+w,y+h*.63,.128),.022,dark)
     line(A(u,y,.123),A(u,y+h,.123),.021,dark)
     panel(u-w+.008,u-.008,y+h*.672,y+h-.035,.115,0x4c6069)
    }
   }
  }
  if(!round){
   for(let i of [0,1]){
    let val=i?-.158:.158
    line(A(i+val,2.578,.076),A(i,eave-.04,.076),.084,dark)
    line(A(i,eave-.04,.078),A(.5,peak-.03,.078),.119,oak)
   }
   line(A(.5,peak-2.7,.127),A(.5,peak-2.7,.83),.086,dark)
   line(A(.5,peak-2.7,.77),A(.5,peak-3.66,.77),.022,trim)
  }
 }
}
