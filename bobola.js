import {frame,lay} from './masonry.js'
import {churchX,churchZ,churchAngle,towerDepth,shaft,clockLevel,tip,finial,mainRoof,copperRings} from './bobolaProfile.js'
import {TAU} from './util.js'

const brick=0xffe6d9,russet=0xd8886c,cap=0xae6b57,deep=0x5c332a
const oxide=0x47756d,slate=0x384343,gold=0xa99769,cove=0x231e21,glass=0x4c4946
const patina=[0x658d82,0x538478,0x5f897d,0x76988a,0x527f75,0x548576,0x5e9481,0x6a8f84]

// Slightly pointed lancets. The straight reveals and curved head share
// a recessed pane with different courses in the enclosing archivolt.
function lancet(F,x,y,z,w,h,m,detail,light=false){
 const r=w*.5,arch=r*1.35,Y=y+h-arch
 const count=detail?6:3
 const {g,P}=F
 F.panel(x,y,z,w,h-arch,m,light?-22:19)
 const at=(s,t,b=0)=>[x+s*(r+b)*(1-t*t),Y+(arch+b)*t,z+b*.36]
 for(const s of [-1,1]){
  const u=x+s*(r+.062)
  if(detail)F.box(u,y,z+.016,.118,h-arch+.022,.128,deep)
  for(let i=0;i<count;i++){
    const a=at(s,i/count),b=at(s,(i+1)/count)
    g.tri(P(...a),P(...b),P(x,Y,z),19,m)
    const A=at(s,i/count,.143),B=at(s,(i+1)/count,.143)
    g.quad(P(...a),P(...b),P(...B),P(...A),19,russet)
  }
 }
 if(!detail)return
 F.box(x,y-.099,z+.057,w+.386,.125,.297,cap)
 if(light){
  F.box(x,y,z+.091,.092,h-.122,.102,slate)
  for(let Y=y+1.153;Y<y+h-arch;Y+=1.873)F.box(x,Y,z+.078,w,.065,.09,slate)
 }
}
function nave(g,b,F,detail){
 const {P,box}=F,outline=b[3],eave=16.739
 for(let j=0,i=outline.length-2;j<outline.length;i=j,j+=2){
    const x=outline[i],z=outline[i+1],X=outline[j],Z=outline[j+1]
    const len=Math.hypot(X-x,Z-z)
    g.wall(x,z,X,Z,-1,eave,-35,brick,len/3.745,(eave+1)/3.62)
    if(len>1.91)g.bar([x,eave,z],[X,eave,Z],.091,oxide,5)
 }
 for(let i=1;i<mainRoof.length;i++){
   const [x,y]=mainRoof[i-1],[X,Y]=mainRoof[i]
   g.quad(P(x,y,-2.36),P(x,y,-39.315),P(X,Y,-39.315),P(X,Y,-2.36),19,patina[i])
   if(detail)for(let t=-2.64;t>-39.2;t-=.819)F.tube([x,y,t],[X,Y,t],.023,oxide,4)
   F.tube([x,y,-2.36],[x,y,-39.315],.074,slate,4)
 }
 for(let z of [-2.633,-39.131]){
   const gable=mainRoof.map(([x,y])=>[x,y-.027,z])
   F.poly(gable,brick,-35,3.8)
   for(let j=1;j<gable.length;j++)F.tube(gable[j-1],gable[j],.164,cap,4)
 }
 for(let s of [-1,1]){
   const u=s>0?11.684:-10.98
   const C=F.compose(u,-20.215,-s*Math.PI*.5)
   for(let t=0;t<4;t++){
     const x=s*(t*7.421-7.25)
     const W=C.compose(x,.049)
     lancet(W,0,4.683,.051,3.517,10.719,glass,detail,true)
     for(const j of [-1,1]){
       W.box(j*2.35,1.091,.082,.281,14.215,.216,cap,-35)
       if(detail)W.box(j*.872,4.726,.119,.078,9.948,.086,slate)
     }
     W.box(0,2.073,.148,5.872,.136,.214,cap)
     W.relief([[-2.973,16.644],[0,20.821],[2.973,16.644]],.111,-.164,brick,-35)
     W.pitch(0,.271,-6.018,3.15,16.764,4.126,patina[5],19,3.65,oxide)
     if(detail)lancet(W,0,16.949,.118,.91,1.732,cove,true)
   }
   const x=s*8.859
   lancet(F,x,4.513,-2.615,1.234,8.17,glass,detail,true)
   F.box(x,2.119,-2.599,4.879,.132,.231,cap)
   lancet(F,x,14.132,-2.549,.853,2.173,deep,detail)
   box(s*6.266,-.451,-1.685,.644,17.254,2.307,brick,-35)
   if(detail){
    for(let i=0;i<5;i++){
      const end=i===4
      if(end&&s<0)continue
      const x=s*(-11.075+i*7.475)
      C.box(x,16.656,.592,1.739,.19,1.498,oxide)
      C.box(x,15.791,.625,1.606,.187,1.461,cap)
    }
    const [X,,Z]=F.P(s*9.359,0,-1.633)
    ;(g.bulbs??=[]).push({x:X,z:Z,y:g.base+8.45,old:true,radius:8.362,strength:.777})
   }
 }
}
function clockSide(g,W,detail,front){
 const {box,panel,disk}=W
 for(const x of [-4.26,4.26]){
   box(x,front?-.284:18.043,.08,.718,front?39.739:21.394,.355,brick,-35)
   box(x,38.267,.161,.913,.316,.399,cap)
   box(x,39.011,.133,.981,.198,.408,cap)
   if(detail)lancet(W,x,36.73,.291,.363,1.174,cove,true)
 }
 for(let j=-1;j<=1;j++){
   const x=j*1.779
   lancet(W,x,25.533,.016,1.156,6.432,cove,detail)
   disk(x,33.249,.055,.541,deep,detail?14:7)
   disk(x,33.249,.072,.337,cove,detail?12:6)
   if(detail){
    for(const s of [-1,1])box(x+s*.763,17.51,.086,.222,15.167,.188,brick,-35)
    for(let h=26.184;h<30.68;h+=.873)box(x,h,.053,1.133,.075,.107,slate)
    for(let k=0;k<2;k++)lancet(W,x,17.007+k*3.961,.018,.784,3.512,deep,true)
   }
 }
 box(0,24.766,.054,5.488,.184,.146,cap)
 for(const x of [-2.591,2.591]){
   box(x,33.457,.114,.332,4.908,.281,brick,-35)
   box(x,38.295,.146,.489,.194,.349,cap)
 }
 W.relief([[-2.784,38.279],[-1.979,38.279],[-1.979,40.172],[-1.266,40.172],[-1.266,41.739],[-.663,41.739],[-.663,43.972],[.663,43.972],[.663,41.739],[1.266,41.739],[1.266,40.172],[1.979,40.172],[1.979,38.279],[2.784,38.279],[2.784,34.133],[-2.784,34.133]],.196,-.819,brick,-35)
 disk(0,36.927,.203,1.846,cap,20)
 W.watch(0,36.927,.226,1.535,0xffedc8,cove)
 if(detail){
   lancet(W,0,39.258,.256,.862,1.963,deep,true)
   disk(0,42.343,.251,.279,gold,10)
 }
 if(!front)return
 W.relief([[-3.402,-.334],[-3.402,8.388],[0,13.314],[3.402,8.388],[3.402,-.334]],.411,-.166,brick,-35)
 for(const s of [-1,1]){
   W.tube([s*3.523,8.303,.449],[0,13.373,.449],.189,slate,4)
   lancet(W,s*1.112,.181,.423,1.946,4.089,0x39211c,detail)
   lancet(W,s*3.104,9.057,.111,.834,6.618,deep,detail)
   if(detail){
     for(let j=-2;j<=2;j++)box(s*1.112+j*.321,.233,.452,.03,3.281,.056,shadowWood)
     box(s*1.112,.259,.488,.087,3.182,.125,deep)
     for(let y of [1.451,2.965])box(s*1.112,y,.468,1.841,.087,.134,cove)
   }
 }
 disk(0,5.443,.457,.775,deep,19)
 disk(0,5.443,.474,.58,slate,14)
 box(0,0,.47,5.456,.117,.836,0x938776)
 if(detail){
   for(let j=0;j<3;j++){
    const w=2.28+j*.211,a0=-Math.PI*.09
    let pt
    for(let k=0;k<=18;k++){
      const a=a0+(Math.PI-a0*2)*k/18
      const next=[w*Math.cos(a),3.619+w*1.21*Math.sin(a),.483]
      if(k)W.tube(pt,next,.11,j%2?cap:russet,4)
      pt=next
    }
   }
   for(let j=0;j<9;j++){
      const q=TAU*j/9
      W.tube([0,5.443,.49],[.61*Math.cos(q),5.443+.61*Math.sin(q),.49],.036,cap,4)
   }
 }
 lancet(W,0,8.916,.42,.951,2.68,glass,detail,true)
 if(detail)panel(0,7.648,.432,.76,.638,0xf2e5cf)
}
const shadowWood=0x190f0c
function copperNeedle(g,T,detail){
 // Eight facets with individual patina, pinched upper part and standing seams.
 for(let i=0;i<8;i++){
   const vertex=(k,j)=>{
    const a=(i-.5+j)*Math.PI*.25,[y,r]=copperRings[k]
    return [r*Math.cos(a),y,r*Math.sin(a)]
   }
   for(let k=1;k<copperRings.length;k++){
    const a=vertex(k-1,0),b=vertex(k-1,1),c=vertex(k,1),e=vertex(k,0)
    g.quad(T.P(...a),T.P(...b),T.P(...c),T.P(...e),19,patina[i])
    T.tube(a,e,.047,slate,4)
    if(detail&&k===2)for(let j of [.25,.5,.75]){
     const mix=(p,q)=>p.map((v,l)=>v+j*(q[l]-v))
     T.tube(mix(a,b),mix(e,c),.02,oxide,4)
    }
   }
 }
 T.pole(0,tip-.094,0,finial-tip+.094,.139,.058,slate,8)
 for(let y of [69.228,71.263,73.482,75.866])T.pole(0,y,0,.29,.248,.199,gold,7)
 for(let h of [72.963,75.11]){
   const w=h>74?.571:.952
   T.tube([-w,h,0],[w,h,0],.081,slate,5)
   if(detail)for(const s of [-1,1])T.pole(s*w,h-.116,0,.232,.085,.084,gold,6)
 }
}
export function bobola(g,d,b,detail){
 const F=frame(g,churchX,churchZ,churchAngle),T=F.compose(0,-towerDepth)
 // The surveyed datum refers to the lower quayside. The west door meets
 // the paving of the square, two metres higher.
 g.base=d.ground(churchX,churchZ)
 nave(g,b,F,detail)
 if(detail){
   // Continue the entrance walk across the two sections of the forecourt.
   // Preserve the city service lane between the two patches of stone.
   for(const [a,b] of [[.408,3.519],[8.013,22.407]]){
     for(const [u,w,y,tint] of [[0,5.951,.079,0xd3cabc],[-3.091,.223,.086,0x897e70],[3.091,.223,.086,0x897e70]]){
       const [x,,z]=F.P(u,0,a),[X,,Z]=F.P(u,0,b)
       lay(g,d,x,z,X,Z,w,y,53,tint,2.533,.91)
     }
   }
   for(let j=0;j<3;j++)F.box(0,-.361,.974+j*.299,5.531+j*.212,.394-j*.079,.342,0xb7aa96,-34)
 }
 for(let j=0;j<4;j++){
   const A=T.compose(0,0,j*Math.PI*.5),W=A.compose(0,shaft)
   W.panel(0,-.653,0,shaft*2,clockLevel+.662,brick,-35,shaft*.518,10.492)
   W.box(0,clockLevel-.24,.038,shaft*2+.192,.24,.388,cap)
   clockSide(g,W,detail,!j)
 }
 T.box(0,clockLevel-.017,0,shaft*2,.036,shaft*2,oxide)
 copperNeedle(g,T,detail)
}
