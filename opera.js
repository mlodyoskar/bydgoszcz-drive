import {drum} from './round.js'
import {face} from './shell.js'
import {TAU,lerp,rng,hash} from './util.js'
const stone=0xefe9de,stone2=0xfffbf1,tin=0x777a7b,chrome=0xc3c8c9,gun=0x30353b,roof=0x67696a,al=0xadaca6
// The three cylindrical halls are fitted separately to the perimeter.
// Heights are relative to the original survey datum of 35.08 m.
function auditorium(g,x,z,R,top,n,bottom,detail,phase=0){
 let q=drum(g,x,z,R,n,phase),{P,T,side,wrap,rim,pillar,post,cap,floor}=q
 let m=top-.34,a=bottom
 let seed=rng(hash(x,z))
 for(let i=0;i<n;i++){
  const w=(i%4===0?.37:i%3===0?.235:.165)
  let c=seed()<.42?stone2:seed()>.66?0xebe6d9:0xf6f1e7
  side(i,i+1,-2,a-.18,R-.77,0x69717d,-21)
  side(i,i+1,a-.18,a+.05,R-.37,gun)
  side(i,i+1,a,m,R-.32,0x4c5260,-21)
  pillar(i+w*.5,i+1-w*.5,a,m,R-.34,R+.16,c,6)
  if(detail){
   for(let j=1;j<=4;j++){
    let h=lerp(a,m,j/5)
    side(i-.5*w,i+.5*w,h,h+.084,R-.28,0x2d3031)
    if(j===2||j===4)side(i+w*.5,i+1-w*.5,h,h+.015,R+.173,0xbfb8ab)
   }
   if(i%3===0)post(i,1.3,a-.15,R-.24,.315,.345,stone)
   post(i+.5,.8,a-.17,R-.703,.056,.104,0x4a4b49)
   side(i,i+1,a-1.11,a-1.018,R-.72,0x4a4947)
  }
  cap(i,i+1,a,R-1.15,R+.13,0xa99f8c)
 }
 rim(m,.38,R-.63,R+.21,stone)
 rim(top,.11,R-.62,R+.245,tin)
 floor(top+.044,R-.1,roof)
 if(detail){
  for(let i=0;i<n;i++){
   post(i,top+.02,top+.76,R-.64,.057,.063,tin)
   side(i,i+1,top+.705,top+.793,R-.64,tin)
  }
 }
}
// A ribbon of clerestory glass and the shallow metal cap.
function crown(g,x,z,r,y,h,n,detail){
 let {side,post,rim,wrap,floor}=drum(g,x,z,r,n)
 for(let i=0;i<n;i++){
  side(i,i+1,y,y+h-.63,r-.14,0x44484a,-21)
  if(detail){
   post(i,y,y+h-.58,r-.015,.087,.22,chrome)
   if(i%3===1)post(i,y,y+h-.66,r+.16,.17,.725,stone2)
  }
 }
 rim(y+h-.77,.72,r-.28,r+.2,stone)
 rim(y+h-.04,.088,r-.26,r+.224,al)
 floor(y+h,r,roof)
}
function tower(g,d,b,detail){
 const q=d.shape(b).roof[5][0]
 // Retain the concave sides of the fly tower instead of a rectangular box.
 for(let i=0,j=q.length-1;i<q.length;j=i++){
  let a=q[j],v=q[i],L=Math.hypot(a[0]-v[0],a[2]-v[2])
  let pt=(t,y)=>[lerp(a[0],v[0],t),y,lerp(a[2],v[2],t)]
  g.quad(pt(0,19),pt(1,19),v,a,6,0xf5f2eb,L/8,2.1)
  g.bar(a,v,.124,tin,4)
  if(L>6.8&&detail){
   for(let k=1;k<L/2.37;k++){
    let t=k/Math.ceil(L/2.37)
    g.bar(pt(t,22),pt(t,lerp(a[1],v[1],t)),.013,0xb8b4ac,4)
   }
  }
 }
 face(g,[q],53,0x676764,7)
 g.block(-149.4,34.06,61.55,5.1,.61,6.14,0x78797b,53,-.214)
 g.pole(-149.4,61.55,34.62,35.9,1.42,1.42,0xb6b8b8,14)
 g.circle(-149.4,61.55,35.91,1.42,19,0xcacccd,1,14)
}
function entrance(g,detail){
 // Curved front foyer on the eastern face, sloping panes and rain canopy.
 let {P,T,side,post,cap,frustum}=drum(g,-137.7,61.55,36.18,42,-.788)
 for(let i=0;i<10;i++){
  side(i,i+1,1,7.92,36.18,0x6a868b,-21)
  frustum(i,i+1,7.92,11.02,36.18,27.15,0x708287,-21)
  side(i,i+1,7.68,7.96,36.36,al)
  side(i,i+1,6.43,6.56,36.31,tin)
  if(!detail)continue
  for(let t=0;t<3;t++){
   let k=i+t/3
   g.bar(P(k,7.93,36.215),P(k,11.05,27.12),.046,gun,5)
   post(k,1.7,7.94,36.23,.085,.134,al)
  }
  for(let j=1;j<5;j++){
   let t=j/5,y=lerp(7.92,11.02,t),r=lerp(36.18,27.15,t)
   g.bar(P(i,y+.025,r),P(i+1,y+.025,r),.045,gun,4)
  }
 }
 for(let j=0;j<4;j++){
  const r=36.32+j*.46
  for(let i=0;i<9;i++){
   cap(i,i+1,3.825-.126*j,r,r+.47,0xcdc6b7,53)
   side(i,i+1,3.705-.126*j,3.825-.126*j,r+.47,0xd3cdbf)
  }
 }
 let c=4.8
 for(let i=0;i<8;i++){
   let l=c+1.31-i*2.62/8,r=l-2.62/8
   g.quad(P(l,6.6,36.53),P(r,6.6,36.53),P(r,7.665,36.53),P(l,7.665,36.53),65,0xfffcf4,.125,1,0,i/8)
 }
 for(let i=2;i<7;i++){
   const k=i+.335
   for(let j=0;j<2;j++){
    const u=k-.314+j*.257
    side(u,u+.22,3.8,6.28,36.39,0x596c73,-22)
    for(let t of [u,u+.22])post(t,3.82,6.29,36.44,.061,.14,chrome)
    post(u+(j===0?.178:.045),4.61,5.48,36.54,.035,.034,0xdace9e)
   }
 }
 for(let j=0;j<10;j++){
  cap(j,j+1,6.495,36.14,37.86,0xbbbdbb)
  side(j,j+1,6.31,6.505,37.875,al)
 }
}
function annex(g,d,detail){
 // Fourth circle and the glazed stair block by the new terrace.
 const x=-89.29,z=93.19,R=17.423,n=62
 let {P,T,side,wrap,rim,pillar,post,cap,floor}=drum(g,x,z,R,n)
 for(let i=0;i<n;i++){
  side(i,i+1,-2.62,2.8,R,0x92908b,53,1,2.1)
  let l=i%3===1?0x7897a4:i%7===2?0x819ca0:0x709195
  for(let j=0;j<3;j++){
   let y=2.8+j*4.44
   side(i,i+1,y,y+4.44,R,j===1?0x91abb1:l,-21)
   side(i,i+1,y,y+.21,R+.07,tin)
   if(detail)side(i,i+1,y+.22,y+.56,R+.02,0x678384)
  }
  if(detail){
   post(i,2.46,16.3,R+.092,.104,.184,chrome)
   if(i%7===0)post(i,2.51,16.24,R+.08,.22,.33,0xe3e6e1)
  }
 }
 rim(16.1,1.05,R-.25,R+.18,0xc9c9c4)
 rim(17.16,.135,R-.32,R+.237,al)
 floor(17.18,R,roof)
 crown(g,x,z,14.95,17.18,2.47,50,detail)
 g.block(-71.89,.8,99.5,8.95,13.4,19.2,0x81a7b4,-21,-.19)
 for(let j=0;j<5;j++){
  g.block(-71.89,.75+j*3.35,99.5,9.12,.111,19.29,j===4?chrome:0x768c90,19,-.19)
 }
 if(detail){
  for(let i=0;i<=6;i++){
   let u=i/6
   g.block(lerp(-74.55,-65.7,u),.76,lerp(109.8,108.1,u),.105,13.48,.142,chrome,19,-.19)
  }
  for(let i=0;i<=12;i++)g.block(lerp(-65.66,-69.32,i/12),.76,lerp(108.11,89.32,i/12),.105,13.48,.142,chrome,19,-.19)
 }
 g.block(-106.8,4.59,80.34,14,4.1,6.22,0x587480,-21,.443)
 g.block(-106.8,8.62,80.34,14.28,.25,6.45,0x949997,19,.443)
}
export function attachOpera(d){
 const x=-89.29,z=93.19
 d.obstacle({x:-108.1,z:117.86,X:-31.2,Z:116.19,r:.272,kind:'balustrada'})
 for(let c of [[-72.35,62.11,-.246],[-107.2,80.1,.42]]){
  const [u,v,a]=c
  if(u> -79)d.obstacle({x:u+Math.sin(a)*5.82,z:v-Math.cos(a)*5.82,X:u-Math.sin(a)*5.82,Z:v+Math.cos(a)*5.82,r:1.97,kind:'ściana'})
 }
 for(let i=0;i<48;i++){
  const a=i/48*TAU,b=(1+i)/48*TAU,r=17.53
  d.obstacle({x:x+r*Math.cos(a),z:z+r*Math.sin(a),X:x+r*Math.cos(b),Z:z+r*Math.sin(b),r:.11,kind:"budynek"})
 }
 for(let [x,z,X,Z] of [[-74.55,109.8,-65.66,108.1],[-65.66,108.1,-69.32,89.32],[-69.32,89.32,-78.16,91]])d.obstacle({x,z,X,Z,r:.1,kind:"budynek"})
}
export function opera(g,d,b,detail){
 g.base=38.74
 auditorium(g,-177.99,54.95,23.18,16.22,50,6.45,detail)
 auditorium(g,-165.69,85.31,16.04,16.06,36,6.49,detail,.15)
 auditorium(g,-137.41,61.63,26.86,20.07,60,6.13,detail,-.048)
 crown(g,-137.39,61.61,25.89,20.09,2.12,66,detail)
 crown(g,-178.64,55.04,16.67,16.26,4.99,44,detail)
 crown(g,-165.35,85.37,11.05,16.07,1.74,30,detail)
 tower(g,d,b,detail)
 g.base=35.18
 entrance(g,detail)
 g.base=36.49
 annex(g,d,detail)
 g.base=0
 audience(g,d,detail)
 g.base=38.74
 if(detail)for(let i=0;i<6;i++)g.block(-187.38+i*2.35,21.21,54.45,1.97,.56,22.26,0x989893,53,-.12)
}
const clamp01=x=>Math.max(0,Math.min(1,x))
const ramp=x=>clamp01(x)**2*(3-2*clamp01(x))
const seatR=11.2,seatW=1.386,count=11,seatStart=-2.584,seatAngle=2.056,seatH=.382
const ox=-127,oz=130
export function operaGround(x,z,y,render=false){
 if(x<-173||x>-15||z<33||z>129)return y
 let fade=ramp((x+159)*.09)*ramp((-16-x)*.12)*ramp((z-32)*.055)*ramp((129-z)*.2)
 let plateau=38.74-.0116*(x+98)-.003*(z-88)
 let lip=x<-109?109+Math.max(0,-x-122)*.235:117.32-.02*(x+90)
 let value=34.23+ramp((lip+2.42-z)/5.2)*(plateau-34.23)
 const dx=x-ox,dz=z-oz,r=Math.hypot(dx,dz),a=Math.atan2(dz,dx)
 let f=clamp01(Math.min(a-seatStart+.235,seatStart+seatAngle+.235-a)*6.8)*ramp((31.3-r)/4.2)
 const tier=34.293+clamp01((r-seatR+.66)/(seatW*count))*count*seatH
 const sunken=render?clamp01(Math.min(1,(r-seatR+.43)*1.44,(seatR+seatW*count+.9-r)*1.12,(a-seatStart+.032)*37,(seatStart+seatAngle+.032-a)*37))*.64:0
 value=lerp(value,tier-sunken,f)
 return lerp(y,value,fade)
}
function audience(g,d,detail){
 // Open-air amphitheatre and the quay below the foyer.
 let P=(i,r,h)=>[ox+Math.cos(seatStart+seatAngle*i/35)*r,h,oz+Math.sin(seatStart+seatAngle*i/35)*r]
 const granite=0xd9d3c7,ash=0xa7a29b
 for(let j=0;j<count;j++){
  const r=seatR+j*seatW,y=34.32+seatH*j
  for(let i=0;i<35;i++){
   let l=P(i,r,y+seatH),u=P(i+1,r,y+seatH)
   g.quad(P(i,r,y-.31),P(i+1,r,y-.31),u,l,53,ash,1,.28)
   g.quad(l,u,P(i+1,r+seatW,y+seatH),P(i,r+seatW,y+seatH),53,granite)
   if(detail){
    g.quad(P(i,r,y+seatH-.09),P(i+1,r,y+seatH-.09),u,l,19,0xf6f1e7)
    if(i===17||i===0||i===34){
     let a=P(i,r-.63,y+.205),b=P(i+1,r-.63,y+.205)
     g.quad(P(i,r-.63,y-.07),P(i+1,r-.63,y-.07),b,a,53,ash)
     g.quad(a,b,P(i+1,r,y+.205),P(i,r,y+.205),53,granite)
    }
   }
  }
  for(let i of [0,35]){
   g.quad(P(i,r,33.85),P(i,r+seatW,33.85),P(i,r+seatW,y+seatH),P(i,r,y+seatH),53,granite)
   if(detail){
    g.bar(P(i,r,y+1.12),P(i,r+seatW,y+seatH+1.12),.054,al)
    g.bar(P(i,r,y+.01),P(i,r,y+1.12),.042,al)
   }
  }
 }
 for(let i=0;i<35;i++){
  const r=seatR+seatW*count,y=34.32+seatH*count
  g.quad(P(i,r,y),P(i+1,r,y),P(i+1,r+1.05,y),P(i,r+1.05,y),53,granite)
  g.quad(P(i,r+1.05,y),P(i+1,r+1.05,y),P(i+1,r+1.05,y-1.6),P(i,r+1.05,y-1.6),53,granite)
 }
 g.block(-69.62,33.8,116.8,77.06,4.27,1.53,0xb5b0ac,53,-.022)
 g.block(-69.62,37.91,116.8,77.16,.22,1.74,0xdfd9d3,19,-.022)
 g.block(-69.62,37.76,114.46,77.12,.34,4.64,granite,53,-.022)
 if(detail)for(let k=0;k<34;k++){
  const x=-107.66+k*2.26,z=116.97-(x+70)*.022
  g.pole(x,z,38.04,39.27,.048,.048,tin,5)
  for(let y of [38.32,38.73,39.24])g.bar([x,y,z],[x+2.27,y,z-.05],.035,tin,5)
  if(k%2===0)g.block(x,33.18,z,.13,4.73,1.68,0x67696a,19,-.022)
 }
 g.block(-72.3,36.57,62.01,3.8,4.09,12.42,0x888d90,53,-.24)
 g.block(-72.3,40.46,62.01,3.94,.213,12.54,al,19,-.24)
 for(let j=0;j<4;j++)g.block(-70.44,38.61+j*.43,62.35,.17,.22,11.56,gun,19,-.24)
}
export function pavilions(g,b,d,detail){
 let [l,t,r,v]=b.bounds,x=(l+r)/2,z=(t+v)/2
 g.base=d.ground(x,z)
 let q=drum(g,x,z,4.04,18)
 q.wrap(-2.01,.92,3.88,3.88,0xb2aca3,53)
 q.wrap(.92,2.1,3.85,3.85,0x646d72,-21)
 q.rim(2.12,.22,3.1,4.12,tin)
 q.floor(2.355,4.08,0xa3a5a4,53)
 if(detail)for(let i=0;i<18;i++)q.post(i,.91,2.12,3.87,.124,.23,chrome)
}
export function bridgeToOpera(g,s,detail){
 const {x,z,ux,uz,len}=s
 const P=(u,y,v)=>[x+ux*len*u-uz*v,lerp(s.y,s.Y,u)+y+4*u*(1-u)*s.crown,z+uz*len*u+ux*v]
 const n=28
 for(let k=0;k<n;k++){
  let a=k/n,e=(k+1)/n
  g.quad(P(a,.01,-1.69),P(e,.01,-1.69),P(e,.01,1.69),P(a,.01,1.69),50,0x988875,.32,1)
  g.quad(P(a,-.42,-1.67),P(e,-.42,-1.67),P(e,-.42,1.67),P(a,-.42,1.67),19,0x555458)
  for(let side of [-1,1]){
   const h=u=>.13+Math.sin(Math.PI*u)*3.94
   const arch=u=>P(u,h(u),side*(2.12+.41*Math.sin(Math.PI*u)))
   let r=side*1.602
   g.quad(P(a,-.46,r),P(e,-.46,r),P(e,.09,r),P(a,.09,r),19,0x585457)
   g.bar(arch(a),arch(e),.163,0xe4e5e2,8)
   g.bar(P(a,1.158,r),P(e,1.158,r),.058,gun,5)
   g.bar(P(a,.072,r),P(a,1.159,r),.044,gun,4)
   if(k%2===0)g.bar(P(a,-.219,side*1.84),arch(a),.024,tin,4)
   if(detail){
    for(let y of [.27,.48,.69,.92])g.bar(P(a,y,r),P(e,y,r),.018,tin,4)
    if(k%2===0)g.bar(P(a,-.28,-2.14),P(a,-.28,2.14),.125,tin,4)
   }
  }
 }
}
