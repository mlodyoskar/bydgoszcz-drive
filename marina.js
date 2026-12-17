import {docks,tamka} from "./canal.js"
import {frame,along,lay} from './masonry.js'
import {clamp,rng,lerp,TAU} from "./util.js"
import {bush} from "./wood.js"
const dark=0x343338,iron=0x4b4945,nickel=0xb4b6bd,black=0x191816,wood=0xffeed9
// Tamka 2. Heights are relative to the lower channel. Timber planks run
// along the building and bend from the deck over the guest rooms.
export function marinaGrade(x,z,h){
 if(x<-350||x>-306||z<117||z>183)return h
 let u=(x+342.5)*.8493-(z-171.7)*.5278,v=(x+342.5)*.5278+(z-171.7)*.8493
 let near=clamp(Math.min((u+6)*.27,(46-u)*.3,(17+v)*.19,(6-v)*.26),0,1)
 if(near>0&&h>36.9)h=lerp(h,36.9,near*near*(3-2*near))
 return h
}
function rails(F,w,y,detail){
 F.box(0,y+1.03,0,w,.055,.061,nickel)
 F.box(0,y+.104,0,w,.042,.049,nickel)
 if(!detail)return
 const n=Math.ceil(w/1.53)
 for(let j=0;j<=n*5;j++){
   let x=w*(j/(n*5)-.5)
   F.box(x,y,0,j%5===0?.049:.021,1.05,.043,nickel)
 }
}
function timber(g,F,x,X,path,k=-33,tone=wood,s=.336,w=.306){
 let so=0
 const {P}=F
 for(let i=1;i<path.length;i++){
    let [y,z]=path[i-1],[Y,Z]=path[i],L=Math.hypot(y-Y,z-Z)
    let A=P(x,y,z),B=P(X,y,z),C=P(X,Y,Z),D=P(x,Y,Z)
    for(let [p,u,v] of [[A,so,x],[B,so,X],[C,so+L,X],[A,so,x],[C,so+L,X],[D,so+L,x]])g.v(p,u*s,v*w,tone,k)
    so+=L
 }
}
function fascia(g,F,x,path,detail){
 const {poly,panel,box,tube}=F
 poly(path.map(([y,z])=>[x,y,z]),dark)
 let S=F.compose(x,0,x<0?Math.PI/2:-Math.PI/2)
 let dir=x<0?1:-1
 S.panel(4.36*dir,3.8,.011,7.89,11.44,0x405962,-21,5,8)
 let curve=[]
 for(let i=0;i<=8;i++){
   let a=i/8*Math.PI*.5
   curve.push([(6.01+2.29*Math.cos(a))*dir,15.23+1.76*Math.sin(a),.014])
 }
 S.poly([...curve,[.44*dir,16.99,.014],[.44*dir,15.23,.014]],0x4c6066,-21,2.1,1.32)
 if(!detail)return
 for(let j=0;j<6;j++){
   let u=.44+7.86*j/5
   S.box(u*dir,3.69,.041,.067,11.51+1.77*Math.sqrt(1-clamp((u-6.02)/2.29,0,1)**2),.077,black)
 }
 for(let j=0;j<=9;j++){
   let y=3.91+1.44*j
   let width=y<15.23?7.89:5.6+2.29*Math.sqrt(1-clamp((y-15.23)/1.77,0,1)**2)
   S.box(dir*(.41+width*.5),y,.055,width,.057,.075,black)
 }
}
function guest(g,F,detail){
 const {P,panel,box,poly,pole,tube,compose}=F
 let corner=[[.812,13.61]]
 for(let j=0;j<=9;j++){
   let t=j*Math.PI/18
   corner.push([4.01-3.18*Math.cos(t),12.83-3.18*Math.sin(t)])
 }
 let cap=[[4.01,9.65],[14.58,9.65]]
 for(let j=1;j<=12;j++){
   let t=j*Math.PI/24
   cap.push([14.58+3.45*Math.sin(t),6.2+3.45*Math.cos(t)])
 }
 cap.push([18.03,-.52])
 timber(g,F,-.41,45.69,cap)
 timber(g,F,-.41,45.69,corner,-33,0xeccfb7)
 fascia(g,F,-.415,[[2.1,0],[.81,10.15],...corner,...cap,[17.36,-.52],[17.31,.1]],detail)
 fascia(g,F,45.693,[[2.1,0],[.81,10.15],...corner,...cap,[17.36,-.52],[17.31,.1]],detail)
 // Folding ribs, curved roof lights and irregular punched windows.
 const n=14,w=46.1/n
 for(let j=0;j<=n;j++){
    const x=-.41+w*j
    let d=j===0||j===n?.21:.069
    timber(g,F,x-d,x+d,cap.map(([y,z])=>[y+.035,z+.042]),19,dark)
    if(j==n)break
    for(let k=0;k<2;k++){
      const u=x+w*(k+.5)/2
      let f=cap.slice(2,8).map(([y,z])=>[y+.093,z+.093])
      timber(g,F,u-.388,u+.388,f,19,dark)
      timber(g,F,u-.296,u+.296,f.map(([y,z])=>[y+.013,z+.013]),-21,0x384555)
      if(j===4||j===5)continue
      for(let q=0;q<2;q++){
        let seq=(j*2+k+q*7)%6,y=7.684+3.493*q+[.11,1.19,.67,.092,.97,.499][seq]
        let h=[2.19,1.79,1.36,2.13,1.55,2.12][seq]
        panel(u,y,9.675,.689,h,black)
        panel(u,y+.1,9.712,.502,h-.178,0x384d59,-22)
        if(detail){
          box(u,y-.037,9.724,.734,.069,.203,black)
          box(u,y+h*.538,9.726,.534,.037,.089,dark)
        }
      }
    }
 }
 for(let j=0;j<19;j++){
   let x=13.07+j*.289
   box(x,4.14,9.731,.113,10.49,.149,0x5c4235)
 }
 // Fully glazed lounge and box balcony over the water.
 const T=compose(29.714,9.68)
 T.box(0,3.38,.9,31.76,.52,3.13,dark)
 T.box(0,6.52,.9,31.76,.484,3.22,dark)
 T.panel(0,3.84,.56,31.64,2.77,0x617784,-21,19,1)
 T.box(-15.53,3.49,.998,.83,3.44,3.194,iron)
 for(let k=0;k<16;k++)T.box((k-7.5)*2.035,3.88,.593,.145,2.72,.123,0xd4d3ca)
 rails(T.compose(0,2.49),31.66,3.9,detail)
 const B=compose(22.68,.016,Math.PI)
 B.panel(0,-1,0,46.19,18.48,0xd4c9ba,-37,9.38,4)
 B.box(0,17.42,.285,46.41,.647,1.08,dark)
 for(let k=0;k<15;k++){
   let x=(k-7)*3.02
   B.panel(x,6.45,.026,1.21,10.74,0x5d5147)
   for(let j=0;j<3;j++){
     B.panel(x,7.18+j*3.39,.047,1.02,2.54,0x405666,-22)
   }
   B.box(x-1.42,3.17,.094,.36,14.24,.386,0xac8873,-33)
 }
}
function clubhouse(g,F,detail){
 const {P,box,panel,poly,tube,compose}=F
 let A=[[-12.82,-8.1],[-7.16,-15.71],[10.61,-16.13],[10.61,-12.33],[31.12,-12.01],[31.11,.02],[-.03,.02],[-3.562,2.533]]
 poly(A.map(([x,z])=>[x,9.883,z]),0x93806d,-32)
 for(let i=0;i<A.length;i++){
   let [x,z]=A[i],[X,Z]=A[(i+1)%A.length]
   let l=Math.hypot(x-X,z-Z),a=Math.atan2(Z-z,X-x)
   let T=compose((x+X)/2,(z+Z)/2,a+Math.PI)
   T.panel(0,-1.47,0,l,10.79,0xf2eee6,6,l/4,3.17)
   T.box(0,9.28,.25,l+.63,.584,.849,0x53463f)
   T.panel(0,6.01,.047,l,3.27,0x495768,-22,l/2.5,1.4)
   if(l<6)continue
   let n=Math.ceil(l/2.12)
   for(let j=0;j<n;j++){
     let u=(j-n*.5)*l/n
     T.box(u,5.97,.048,.139,3.38,.164,dark)
     if(j%6===1)T.box(u+1,3.52,.154,1.86,5.79,.477,0xf3ead1,-33)
   }
   T.box(0,5.8,.131,l,.26,.569,iron)
   T.box(0,3.231,.059,l,.14,.67,dark)
   if(l>15&&detail)for(let k=0;k<3;k++){
     let u=(k-1)*l*.239
     T.panel(u,3.37,.063,2.39,2.31,0x454846,-21)
     T.panel(u,3.4,.091,.076,2.27,0x737371)
   }
 }
 const S=compose(.381,-15.992,Math.PI)
 S.box(0,5.71,.66,9.17,.266,2.955,0x5b5757)
 S.panel(0,3.73,.27,8.52,2.006,0x45535d,-22,5,1)
 S.box(0,6.41,.19,7.386,1.007,.39,0x3a3731)
 S.panel(0,6.45,.397,7.25,.84,0xffffff,94)
 for(let i=-2;i<=2;i++)S.box(i*1.63,3.47,.412,.101,2.22,.119,nickel)
 S.box(0,3.147,.66,8.584,.576,2.82,0xd6c6b3,53)
 box(26.347,9.341,-2.36,3.871,3.53,5.946,0xb38a70,-33)
 box(26.347,12.851,-2.36,4.38,.231,6.25,iron)
}
function boardwalk(g,F,detail){
 const {box,compose}=F
 box(22.57,.67,14.99,46.23,.225,4.21,0x705e59)
 F.poly([[-.54,.9,12.92],[45.68,.9,12.92],[45.68,.9,17.06],[-.54,.9,17.06]],0xdcd1c7,-33)
 rails(compose(17.25,17.06),35.57,.9,detail)
 for(let i=0;i<13;i++){
   F.pole(i*3.711,-.29,16.78,1.024,.173,.162,iron)
 }
 for(let i=0;i<17;i++){
   box(45.65,0,12.94+i*.32,2.71,3.814-.175*i,.354,0xd8d2c8,53)
 }
 if(!detail)return
 for(let i=0;i<5;i++){
    let T=compose(14.947+4.18*i,15.05)
    T.box(0,1.47,0,.616,.061,1.124,0x784c35)
    T.box(0,.9,0,.094,.57,.721,dark)
    for(let s of [-1,1]){
     T.box(s*1.094,.894,0,.751,.402,1.45,dark)
     T.box(s*1.37,1.214,0,.251,.59,1.45,0x47403f)
    }
 }
}
export function marina(g,d,detail,f){
 g.base=33.05
 const A=frame(g,-342.5,171.7,-.556),B=frame(g,-323.3,158,-1.22)
 guest(g,A,detail)
 clubhouse(g,B,detail)
 boardwalk(g,A,detail)
 docks(g,d,detail,f)
 tamka(g,d,detail)
 if(detail){
   lay(g,d,-353.956,146.92,-340.63,151.28,7.85,.074,50,0xd5c8bb)
   lay(g,d,-342.86,153.27,-350.62,160.41,2.77,.061,50,0xddd0c2)
 }
}
