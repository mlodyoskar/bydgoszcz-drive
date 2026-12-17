import earcut from 'earcut'
import {rng,hash,clamp,lerp,TAU} from './util.js'

// Orla 66. Positive z is outside each wall. Recesses, split timber,
// loose glazing and the new blocks inside the old brick reveals are
// separate surfaces, with a second skin on the inside of the room.
const mortar=0x9a9287,timber=0x715342,sash=0xd7d3c4,black=0x242322
const blocks=[0xbab9af,0xcecec6,0xc0beba,0xd1cdc3,0xb2b1ad,0xcfcfca,0xc6c6bf,0xc4c6c1]
const brick=[0xaa6848,0x964f3a,0xb27855,0xa05637,0x914431,0xc07758]
const stone=[0x8c867d,0xadaaa4,0xa9978d,0x8c8987,0xb19f91,0xafa497,0xa29d9a,0x99938c]
function slab(g,F,path,holes,z,tile,color){
 const pts=path.flat(),start=[]
 for(let a of holes){start.push(pts.length/2);for(let p of a)pts.push(...p)}
 const I=earcut(pts,start)
 const u=tile===-31?2.176:4.7,v=tile===-31?2.617:3.8
 for(let k of I){
  const x=pts[k*2],y=pts[k*2+1]
  g.v(F.P(x,y,z),1088+x/u,y/v,color,tile)
 }
}
// Subtract actual openings from chipped render patches. A very thin
// reveal lip stays intact around the blockwork and the timber frames.
function clip(P,k,u,a){
 let p=[]
 for(let i=0,j=P.length-1;i<P.length;j=i++){
  let b=P[j],c=P[i],v=(b[k]-u)*a,w=(c[k]-u)*a
  if(v*w<0)p.push([lerp(b[0],c[0],v/(v-w)),lerp(b[1],c[1],v/(v-w))])
  if(w>=0)p.push(c)
 }
 return p
}
function exclude(P,x,y,u,v){
 if(P.every(p=>p[0]>=u)||P.every(p=>p[0]<=x)||P.every(p=>p[1]>=v)||P.every(p=>p[1]<=y))return [P]
 let a=clip(clip(P,0,x,1),0,u,-1)
 return [clip(P,0,x,-1),clip(P,0,u,1),clip(a,1,y,-1),clip(a,1,v,1)].filter(p=>p.length>2)
}
function rubble(g,F,patch,depth,tile,m){
 const xs=patch.map(p=>p[0]),ys=patch.map(p=>p[1])
 const l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...ys),t=Math.max(...ys)
 let pieces=[patch]
 for(let [x,y,u,v] of F.voids||[]){
  if(x>r||u<l||y>t||v<b)continue
  pieces=pieces.flatMap(p=>exclude(p,x,y,u,v))
 }
 for(let p of pieces)slab(g,F,p,[],depth,tile,m)
}
// Modulated vertex colours across real 3D wall panels. Tint the mortar
// above the foundation and allow rain streaks at the windowsills.
function render(g,F,L,B,T,holes,color,k){
 const xs=new Set([-L,L]),ys=new Set([B,T])
 for(let x=-L+.137;x<L;x+=.513)xs.add(x)
 if(B>0)for(let y of [2.945,3.126,3.331,3.697,3.834,4.267,4.793,5.144,5.486,5.674,5.895,6.127])ys.add(y)
 else for(let y of [.09,.41,1.08,1.68,2.008,2.365,2.575,2.751])ys.add(y)
 for(let p of holes)for(let [x,y] of p){xs.add(x);ys.add(y)}
 const X=Array.from(xs).sort((a,b)=>a-b),Y=Array.from(ys).sort((a,b)=>a-b)
 const tint=(a,h)=>Math.max(14,Math.min(254,Math.round(a*h)))
 const pt=(x,y)=>{
  let w=Math.sin(x*5.13+y*2.761)*.046+Math.sin(x*13.364-y*3.93)*.041+Math.cos(x*2.321+k)*.062
  let c=.925+w+.113*Math.sin(x*4.173+k)*Math.sin(y*5.831-x*2.031)
  if(B>0)c+=clamp((3.674-y)*.34,0,.118)-clamp((y-5.337)*.53,0,.337)
  else c+=.074-clamp((y-1.812)*.25,0,.13)
  let m=(tint(color>>16,c)<<16)|(tint((color>>8)&255,c)<<8)|tint(color&255,c)
  return [F.P(x,y),1088+x/4.7,y/3.8,m,-37]
 }
 for(let j=1;j<Y.length;j++){
  const y=Y[j-1],t=Y[j]
  if(t-y<.00001)continue
  const cut=holes.filter(p=>p[0][1]<=y&&p[2][1]>=t)
  let A=pt(X[0],y),D=pt(X[0],t)
  for(let i=1;i<X.length;i++){
   let x=X[i-1],u=X[i]
   let P=pt(u,y),Q=pt(u,t)
   if(!cut.some(p=>x>=p[0][0]&&u<=p[2][0])){
    g.v(...A);g.v(...P);g.v(...Q);g.v(...Q);g.v(...D);g.v(...A)
   }
   A=P;D=Q
  }
 }
}
function damage(g,F,R,x,y,w,h,tile=-31,m=0xf0f0ef,depth=.014){
 const patch=[],n=Math.max(9,Math.ceil(8+8*(w+h))),phase=R()*TAU
 for(let i=0;i<n;i++){
  const t=i*TAU/n,k=.723+.184*R()+.076*Math.sin(3*t+phase)+.041*Math.sin(7*t+phase*.353)
  const a=Math.cos(t),b=Math.sin(t)
  patch.push([x+w*k*Math.sign(a)*Math.sqrt(Math.abs(a)),y+h*k*Math.sign(b)*Math.sqrt(Math.abs(b))])
 }
 rubble(g,F,patch,depth,tile,m)
 if(w+h>1.14)for(let i=0;i<n;i+=2){
  let [u,v]=patch[i],p=.038+.114*R()
  rubble(g,F,[[u,v],[u+.062,v-p*.68],[u+p,v-p*.917],[u+p*.41,v-p*.94]],depth+.003,19,0xae927b)
 }
}
function crack(F,R,x,y,length){
 for(let i=0;i<8;i++){
  let u=x+(R()-.47)*.163,v=y-length*(.61+.84*R())/8
  const w=.009+(8-i)*.0019
  F.poly([[x,y,.019],[x+w,y,.019],[u+w*.8,v,.019],[u,v,.019]],0x806950)
  if(i===2||i===5)F.poly([[u,v,.02],[u-.196,v-.177,.02],[u+w,v,.02]],0x645044)
  x=u;y=v
 }
}
// The west foundation retains fieldstones. The outlines taper and
// alternate at the joints. Corners are buried in the sloping ground.
function plinth(F,R,l,r,top,lo){
 const {poly}=F
 let points=[]
 for(let i=0;i<24;i++)for(let j=0;j<6;j++){
  const x=lerp(l,r,(i+.149+.702*R())/24),y=lerp(lo,top,(j+.161+.676*R())/6)
  points.push([x,y])
 }
 for(let p of points){
  const [x,y]=p
  let V=[[l,lo],[r,lo],[r,top],[l,top]]
  for(let t of points){
   if(t===p)continue
   let [u,v]=t,dx=u-x,dy=v-y
   if(dx*dx+dy*dy>2.067)continue
   let c=((x+u)*dx+(y+v)*dy)*.5
   let U=[]
   for(let i=0,j=V.length-1;i<V.length;j=i++){
    let a=V[j],b=V[i],q=a[0]*dx+a[1]*dy-c,s=b[0]*dx+b[1]*dy-c
    if(q*s<0)U.push([lerp(a[0],b[0],q/(q-s)),lerp(a[1],b[1],q/(q-s))])
    if(s<=0)U.push(b)
   }
   V=U
  }
  if(V.length<3)continue
  let z=.05+R()*.066,m=stone[Math.floor(R()*stone.length)]
  let P=V.map(([q,t])=>[lerp(x,q,.937),lerp(y,t,.939),z+R()*.022])
  poly(P,m,-37,1.019)
  for(let i=0,j=P.length-1;i<P.length;j=i++)
   poly([[...V[j],.004],[...V[i],.004],P[i],P[j]],i%2?0x65564c:0x7d6a5a,-37)
 }
}
function missingPane(F,x,y,w,h,z,j){
 const {panel,poly}=F
 if(j===0)panel(x,y,z,w,h,0x383b3b,-22,.94,.82)
 if(j===2||j===3){
  const p=(u,v)=>[x+(u-.5)*w,y+v*h,z]
  poly([p(0,0),p(1,0),p(1,.26),p(.87,.211),p(.804,.304),p(.749,.157),p(.547,.116),p(.327,.201),p(.134,.083),p(0,.327)],0x47535d,-22,1.11)
  poly([p(1,1),p(1,.88),p(.741,.889),p(.658,.927),p(.431,.822),p(.318,.549),p(.192,.697),p(0,.38),p(0,1)],0x697778,-22,1.16)
  if(j===3)poly([p(.995,.966),p(.992,.22),p(.897,.541),p(.828,.692)],0x556273,-22)
 }
}
export function raggedSash(F,x,y,w,h,n,state,wood=false){
 const {box,panel}=F,z=-.114,m=wood&&state!==2&&state!==5?timber:sash
 panel(x,y-.054,.019,w+.186,.059,0x8e7c68)
 box(x,y-.031,.021,w+.246,.047,.184,0x867b6c)
 const H=h-.109,b=(w-.08)/n
 for(let k=0;k<=n;k++){
  let u=x+b*(k-n*.5)
  box(u,y,z,k===0||k===n?.077:.067,h,.115,m)
  box(u+.017,y+.016,z+.068,.018,h-.041,.024,wood?0x9b6d48:0xf4efe6)
 }
 for(let a of [y+.007,y+h-.062])box(x,a,z,w,.071,.123,m)
 if(wood&&state===6){
  // A remnant shutter hangs in the opening of the third dormer.
  for(let i=0;i<4;i++)box(x+(i-1.5)*.177,y+.047+i*.014,z+.036,.171,h-.129,.065,i%2?0x937961:0x856850)
  for(let t of [.125,.844])box(x,y+h*t,z+.098,.753,.077,.055,0x67513a)
  return
 }
 const low=wood?1:.687
 if(low<1)box(x,y+.031+H*low,z,w,.081,.119,m)
 for(let i=0;i<n;i++){
  let u=x+(i+.5-n*.5)*b
  let q=F.compose(u,z-.019)
  if(state===5&&!i){
   const A=F.compose(u-b*.473,z,-.873)
   q=A.compose(b*.471,0)
   q.box(b*.474,y,.021,.043,H*low,.062,sash)
   q.box(0,y+.012,.021,b,.051,.056,sash)
   q.box(0,y+H*low-.011,.021,b,.051,.056,sash)
  }
  missingPane(q,0,y+.05,b-.033,H*low-.009,0,[0,3,1,2,1,3,0][(i+state)%7])
  if(low<1)missingPane(F,u,y+.079+H*low,b-.035,H*(1-low)-.041,z-.024,i===state%2?0:3)
 }
}
function infill(F,R,x,y,w,h,k){
 const {panel,box}=F,clay=k===4
 let z=-.047-.037*R()
 const broken=k===3
 panel(x,y,z,w,h,clay?0xbce0f7:mortar,clay?-31:-37,w/2.21,h/2.64)
 const rows=clay?Math.floor(h/.094):Math.round(h/.226),cols=Math.max(2,Math.round(w/(clay?.262:.478)))
 for(let j=0;j<rows;j++){
  let l=x-w*.5,b=y+j*h/rows,width=w/cols
  let m=l
  for(let i=0;i<cols+(j%2);i++){
   const r=l+width*(i+1-.5*(j%2)),c=(r+m)*.5
   const gap=clay?.009:.016,d=z+.014+R()*.014
   let col=clay?brick[Math.floor(R()*brick.length)]:blocks[Math.floor(R()*blocks.length)]
   if(broken&&Math.abs(j-rows*.545)<1.164&&Math.abs(c-x)<.319)col=black
   if(r-m>gap)panel(c,b+gap*.47,d,r-m-gap,h/rows-gap,col,-37,(r-m)/.642,h/rows/.833)
   if(R()<.12)panel(c,b+gap*.51,d+.003,(r-m-gap)*.761,.016,0x998e7e)
   m=Math.min(r,x+w*.5)
  }
 }
 if(k<4)for(let j=0;j<6;j++){
  const t=R()
  let u=x+(R()-.5)*(w-.287),v=y+.05+t*(h-.29)
  let c=R()>.47?0xaaa79c:0xb6b8af
  F.poly([[u-.063,v,z+.029],[u+.072,v+.01,z+.029],[u+.137,v+.064,z+.029],[u+.074,v+.084,z+.029],[u-.003,v+.181,z+.029]],c,-37)
 }
 if(k===5){
  const side=w*.425
  for(let a of [-1,1])box(x+a*side,y+.044,.034,.044,h-.068,.065,0x644d3e)
  for(let t of [.18,.47,.77])box(x,y+h*t,.068,w-.071,.029,.031,0x4a392a)
  for(let i=-3;i<=3;i++)box(x+w*.104*i,y+.069,.063,.021,h-.144,.028,0x42382e)
 }
}
export function manorFace(ctx,F,wall,windows,tile,color,k){
 const {g,detail}=ctx,R=rng(hash(6263,k)),holes=[]
 const {P,panel,box,tube}=F
 for(let [x,y,w,h,state] of windows){
  if(!detail){
   panel(x,y,.031,w,h,state>=0&&state<=5?0xc2bdb2:0x363330)
   continue
  }
  let l=x-w*.5,r=x+w*.5,t=y+h
  let q=[[l,y],[r,y],[r,t],[l,t]]
  holes.push(q)
  ;(F.voids??=[]).push([l-.043,y-.048,r+.043,t+.059])
  const d=state===-6?.332:.283
  let A=q.map(v=>P(...v,0)),B=q.map(v=>P(...v,-d))
  for(let i=0,j=3;i<4;j=i++)g.quad(A[i],A[j],B[j],B[i],-37,i===0?0x796c5c:i===3?0x816f5d:0x96836a,w*.69,.21)
  if(state>=0)infill(F,R,x,y,w,h,state)
  else if(state>-6)raggedSash(F,x,y,w,h,2,-state)
  if(state===-6){
   panel(x,y,-.436,w+.241,h+.182,0x231e19)
   box(x+w*.44,y,-.133,.063,h,.094,timber)
   box(x,y+h-.081,-.162,w,.084,.093,timber)
   for(let j=0;j<3;j++)box(x+w*.36-j*.15,y+.035,-.173-j*.048,.143,h-.066,.053,0x664a39,19,.274)
  }
  // Old segmental relieving course, a few surviving headers showing.
  for(let i=0;i<8;i++)if(R()<.163){
   let a=(i+.5)/8-.5,u=x+w*a
   panel(u,t+.027+.044*(1-4*a*a),.019+.004*R(),w*.116,.107+R()*.041,brick[(i+k)%6],-37)
  }
 }
 if(detail&&(k===0||k===1||k===6))render(g,F,wall[1][0],wall[0][1],wall[2][1],holes,color,k)
 else slab(g,F,wall,holes,0,tile,color)
 if(!detail)return
 slab(g,F,wall,holes,-.293,-37,0x483e30)
 if(k===4)plinth(F,R,-6.27,6.27,2.77,.035)
}
export function patina(F,g,k){
 const R=rng(317+k)
 const stain=(x,y,w,h,c=0xa28863)=>damage(g,F,R,x,y,w,h,-37,c,.008)
 const chips=(x,y,w,h)=>damage(g,F,R,x,y,w,h,-31,0xbce7f8,.013+R()*.004)
 if(k===0||k===1){
  for(let j=0;j<27;j++){
   let x=(R()-.5)*33.48
   let y=5.963-R()*.213
   stain(x,y,.35+R()*.411,.09+R()*.137,R()<.37?0x8d7152:0x9d815e)
  }
  for(let j=0;j<87;j++){
   let x=(R()-.5)*33.36
   let w=.12+R()*.491
   if(Math.min(Math.abs(x+5.046),Math.abs(x-9.252))<w+.833)continue
   let a=.073+R()*.57
   if(R()>.49)chips(x,3.137,w,a)
   else stain(x,3.142,w,a,0xb19777)
  }
  for(let j=0;j<92;j++){
   let x=(R()-.5)*33.761,y=3.032+R()*2.49
   let w=.027+R()*.262,h=.027+R()*.244
   if(R()>.68)chips(x,y,w,h)
   else stain(x,y,w,h,R()<.37?0xb5a991:0x9d8b72)
  }
  if(k===0){
   chips(-16.958,4.007,.373,1.54)
   chips(-11.928,3.866,.386,.718)
   chips(-6.017,3.747,.221,.735)
   chips(-3.941,3.491,.285,.527)
   chips(6.654,3.668,.369,.723)
   chips(8.003,3.98,.319,1.02)
   chips(12.354,3.933,.426,.453)
   stain(-1.133,4.093,.501,.719)
   for(let u of [-12.201,-1.329,6.887,15.148])crack(F,R,u,5.992,1.683)
  }else{
   chips(-16.913,3.412,.396,.628);chips(-1.277,3.823,.35,.746)
   chips(6.439,4.875,.381,.531);chips(15.928,3.393,.672,.494)
   for(let x of [-14.04,-4.315,3.876,10.544])crack(F,R,x,5.844,1.268)
  }
 }
 if(k===2){
  // Large islands of lime render on the exposed western gable.
  stain(3.107,7.049,2.121,1.674,0xaca08c);stain(4.097,6.482,1.017,.987,0x9d9585)
  stain(-1.113,8.981,1.95,.292,0xb3a38c);stain(-3.677,5.218,.781,1.124)
  stain(.079,3.174,1.186,.226,0xb9ad97);stain(-5.195,3.676,.533,.616,0xaca08f)
  for(let j=0;j<41;j++){
   let x=R()*10.374-5.176,y=2.987+R()*3.408
   if(y>3.41&&y<5.524&&Math.abs(Math.abs(x)-1.642)<.841)continue
   stain(x,y,.048+.208*R(),.054+.202*R(),R()<.52?0xaf9e87:0x9c8b73)
  }
  for(let i=0;i<53;i++){
   let x=10.72*R()-5.361,y=2.997+.326*R()
   stain(x,y,.127+R()*.079,.084+R()*.167,0xaea494)
  }
  crack(F,R,-2.14,8.782,1.482);crack(F,R,3.143,7.024,2.114)
 }
 if(k===3){
  for(let i=0;i<34;i++){
   let x=R()*8.171-3.817
   let y=5.94+R()*Math.max(.827,2.919-Math.abs(x)*.213)
   chips(x,y,.123+R()*.397,.125+R()*.286)
  }
  for(let i=0;i<17;i++){
   let x=R()*11.618-5.809
   stain(x,3.257,.359+R()*.677,.277+R()*.356,0x9b8c76)
  }
  chips(.917,6.022,2.164,.716)
  chips(-.084,6.871,1.611,1.816);chips(-2.906,6.283,1.689,.58)
  chips(1.316,7.814,2.073,1.444);chips(3.54,6.772,1.36,.93)
  chips(4.846,5.351,.18,.654);chips(-5.965,5.736,.19,.562)
  stain(4.007,4.027,.766,.739);stain(-4.218,3.077,1.774,.405,0xb39c7c)
  for(let u of [-3.649,.47,4.18])crack(F,R,u,6.122,1.671)
 }
}
