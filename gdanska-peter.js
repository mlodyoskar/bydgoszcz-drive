// St Peter and Paul, Plac Wolności. Local origin on the entrance axis.
// The tower, paired gables, octagonal transepts, lantern and polygonal apse
// follow the ground plan and the surveyed elevations independently.
import {frame} from "./masonry.js"
import {square} from "./gdanska-square.js"
import {face} from "./shell.js"
function crown(x,y,w,b,n){
 return Array.from({length:n+1},(_,i)=>[x-.5*w*Math.cos(Math.PI*i/n),y+b*Math.sin(Math.PI*i/n)])
 }
import {reveal,archPanel} from "./gothic.js"
import {openwork,each,turn,mould} from "./gdanska-stone.js"
const brick=0xfff8ec, trim=0x9a4930, cap=0xb86242, dark=0x703727, recess=0x693c32,
      red=0xc25a33, light=0xd97648, gold=0xc79c59, zinc=0x565652, iron=0x322c26,
      slate=0xceced2, glass=0x5d6570, chalk=0xd8c6a2
const TAU=Math.PI*2
const stones=(S,l,r,y,Y)=>S.wall(l,r,y,Y,brick,-31,0,0,2.29)
function cross(F,x,y,z,h,c){
 F.box(x,y,z,.129*h,h,.111*h,c)
 F.box(x,y+.577*h,z,.61*h,.108*h,.111*h,c)
}
function pillar(g,F,x,y,z,w,h,t,m=brick){
 let l=x-w*.5,r=x+w*.5,Y=y+h
 const P=F.P
 for(let [a,b,c,d,p] of [[l,z,r,z,w],[l,z-t,l,z,t],[r,z,r,z-t,t]]){
   g.quad(P(a,y,b),P(c,y,d),P(c,Y,d),P(a,Y,b),-31,m,p/2.29,h/2.29)
 }
 g.quad(P(l,Y,z),P(r,Y,z),P(r,Y,z-t),P(l,Y,z-t),19,dark)
}
function buttress(g,F,x,y,z,w,h,t,detail){
 let Y=y+h,Y2=Y-2.083,U=z+t,A=U-t*.53
 pillar(g,F,x,y,U,w,h-2.083,t+.1)
 pillar(g,F,x,Y2,A,w-.103,2.1,t+.1)
 let P=F.P
 for(let s of [-1,1]){
    let u=x+s*(w*.5-.041)
    g.tri(P(u,Y2,U),P(u,Y2,A),P(u,Y2+.924,A),-31,brick,t/2.29,.397)
 }
 g.quad(P(x-w*.5,Y2,U),P(x+w*.5,Y2,U),P(x+w*.5,Y2+.978,A),P(x-w*.5,Y2+.978,A),-32,slate,w*1.12,.969)
 F.box(x,Y-.119,(A+z)*.5,w+.161,.194,Math.abs(A-z)+.139,cap)
 if(!detail)return
 for(let H of [1.029,5.063,Y2-.162])if(H+1>y&&H<Y2)F.box(x,H,z+t*.5,w+.15,.145,t+.176,trim)
}
function arcDetail(g,F,x,y,z,w,h,tier=1){
 let r=w*.5,Y=y+h-r
 // Successive rings sit on different planes. The innermost voussoirs
 // are wedge shaped, like the radial brickwork around the window head.
 let n=tier>2?18:10
 for(let k=0;k<tier;k++){
    let t=k===0?.12:.087,b=z+.044*k
    let a=crown(x,Y,r*2,r,n),p=crown(x,Y,(r+t)*2,r+t,n)
    for(let i=1;i<=n;i++){
       let m=i%2?k%2?cap:trim:k%2?light:cap
       g.quad(F.P(...a[i-1],b),F.P(...a[i],b),F.P(...p[i],b+.031),F.P(...p[i-1],b+.031),19,m)
    }
    for(let s of [-1,1])F.panel(x+s*(r+.5*t),y,b+.021,t,Y-y,k%2?cap:trim)
    r+=t
 }
}
function lancet(g,F,S,x,y,w,h,detail,paired=false){
 let r=.5*w
 S.recess(x,y,w,h,{b:r,glass,frame:iron,rim:trim,depth:.338,edge:.138,shadow:recess,bar:.066,back:-22,columns:paired?3:1})
 if(!detail)return
 F.box(x,y-.127,.034,w+.352,.135,.312,trim)
 arcDetail(g,F,x,y,.048,w+.279,h+.139,paired?2:1)
 if(!paired){
   let count=Math.floor(h/.669)
   for(let j=1;j<count;j++)F.panel(x,y+(h-r)*j/count,-.273,w-.088,.037,iron)
   return
 }
 let Y=y+h-r
 F.disk(x,Y+.542*r,-.238,r*.303,trim,10)
 F.disk(x,Y+.542*r,-.217,r*.212,0x434847,9,-22)
 for(let s of [-1,1])F.box(x+s*w/6,y,-.178,.121,h-r,.256,cap)
 for(let j=-1;j<2;j++){
   let X=x+j*w/3,W=w/3-.16
   reveal(F,X,y,-.131,W,Y-y-.241,W*.5,.087,cap,trim,false)
 }
 for(let j=0;j<7;j++)F.panel(x,y+.877*j+.51,-.244,w-.063,.047,iron)
}
function mullioned(g,F,w,detail,side=false){
 let S=openwork(g,F,detail)
 lancet(g,F,S,0,6.826,2.576,6.45,detail,true)
 for(let s of [-1,1])S.recess(s*.507,2.111,.732,1.836,{b:.365,depth:.252,columns:1,edge:.103,rim:trim,frame:dark,back:-22})
 stones(S,-w*.5,w*.5,-1.7,15.596)
 for(let h of [1.211,4.984,11.967,14.911])F.box(0,h,.024,w+.128,.122,.256,trim)
 if(!detail)return
 F.panel(0,5.228,.012,2.745,1.144,dark)
 for(let i=-1;i<=1;i++)for(let s of [-1,1]){
    let u=i*.873
    F.tube([u-.391,5.793,.056],[u,5.793+s*.492,.056],.064,cap,4)
    F.tube([u+.391,5.793,.056],[u,5.793+s*.492,.056],.064,cap,4)
 }
 if(side)F.pole(w*.5-.387,-.13,.221,15.6,.068,.071,zinc,6)
}
function frieze(g,F,y,w,detail,z=0){
 mould(g,F,0,y,z,w+.14,[0,-.045,0,.131,.178,.234,.241,.373,.414,.391,.414,-.041],cap)
 F.box(0,y-.533,z+.036,w+.118,.111,.276,dark)
 if(detail)each(-w*.5,w*.5,Math.round(w/.403),(u,i)=>{
   F.box(u,y-.449,z+.043,.156,.536,.193,trim)
   F.box(u,y-.127,z+.071,.222,.226,.255,cap)
 })
}
function oculus(g,F,x,y,z,r,detail){
 let n=detail?20:9
 F.disk(x,y,z,r*1.232,trim,n)
 F.disk(x,y,z+.03,r*1.132,dark,n)
 F.disk(x,y,z+.054,r,0x354046,n,-22)
 if(!detail)return
 // Recessed annular glazing with a circular inner sash.
 for(let [size,w,b] of [[r,.076,.114],[r*.466,.116,.089]]){
   for(let i=0;i<n;i++){
     let u=TAU*i/n,v=TAU*(i+1)/n
     let at=(t,j,d)=>F.P(x+j*Math.cos(t),y+j*Math.sin(t),z+d)
     g.quad(at(u,size,b),at(v,size,b),at(v,size+w,b+.013),at(u,size+w,b+.013),19,i%2?cap:light)
     if(size===r)g.quad(at(u,size,b),at(v,size,b),at(v,size,.05),at(u,size,.05),19,recess)
   }
 }
 for(let k of [-1,1]){
   F.panel(x+k*r*.753,y-.043,z+.091,r*.522,.084,cap)
   F.panel(x,y+k*r*.753-r*.262,z+.092,.084,r*.524,cap)
 }
}
function clock(F,detail){
 let y=23.963,r=.867
 F.disk(0,y,.13,r+.174,cap,16)
 F.disk(0,y,.169,r+.055,gold,20)
 F.disk(0,y,.193,r,0x253435,20)
 if(!detail)return
 for(let i=0;i<12;i++){
   let t=i*Math.PI/6,s=Math.sin(t),c=Math.cos(t)
   F.tube([s*r*.687,y+c*r*.687,.206],[s*r*.937,y+c*r*.937,.206],.042,0xf0cd7a,4)
 }
 F.tube([0,y,.23],[-.424,y+.212,.23],.043,gold)
 F.tube([0,y,.242],[.453,y+.526,.242],.032,chalk)
 F.disk(0,y,.267,.089,gold,8)
}
function upperTower(g,F,detail){
 let S=openwork(g,F,detail),w=6.675
 lancet(g,F,S,0,19.998,.912,2.746,detail)
 for(let i=-1;i<2;i++){
   let x=i*1.732,u=i?1.072:1.75,h=i?7.51:8.087
   S.recess(x,25.844,u,h,{b:u*.5,columns:i?1:2,rim:dark,edge:.166,depth:.569,shadow:recess,frame:iron,glass:0x31282a,back:-22})
   if(detail){
       arcDetail(g,F,x,25.852,.039,u+.338,h+.168,2)
       if(i===0){
          F.box(0,25.787,-.184,.192,6.849,.339,cap)
          F.box(0,29.194,-.19,1.722,.174,.307,trim)
          oculus(g,F,0,33.219,-.425,.274,false)
       }
       for(let j=0;j<6;j++)F.panel(x,26.599+j*.985,-.487,u,.084,iron)
   }
 }
 stones(S,-w*.5,w*.5,19.281,37.603)
 clock(F,detail)
 for(let s of [-1,1]){
    buttress(g,F,s*2.844,19.308,-.03,.944,14.113,.579,detail)
    pillar(g,F,s*2.831,33.279,.331,.836,3.557,.366)
    F.box(s*2.831,25.372,.19,1.054,.211,.877,trim)
 }
 for(let y of [22.827,25.117,34.854])F.box(0,y,.019,w+.054,.166,.216,trim)
 frieze(g,F,36.317,w+.329,detail,.116)
 F.box(0,37.208,.073,w+.151,.149,.213,trim)
 F.box(0,37.418,.09,w+.61,.201,.606,0x837061)
}
// Octagonal masonry spire with openwork at the springing, a ring of
// ventilation holes and four small matching corner pinnacles.
function steeple(g,F,detail){
 let C=F.compose(0,-4.983),radius=3.244,base=38.528,H=60.821
 for(let k=0;k<4;k++){
   let T=C.compose(0,0,k*Math.PI*.5)
   upperTower(g,T.compose(0,3.3375),detail)
   if(!k)T.box(0,37.556,0,6.729,1.091,6.72,brick,-31)
   let x=2.991,z=2.991
   T.pole(x,37.491,z,1.637,.431,.355,trim,8)
   T.pole(x,39.088,z,.209,.458,.403,cap,8)
   T.pole(x,39.287,z,3.263,.358,.055,brick,8,-31)
   T.pole(x,42.537,z,.2,.126,.089,trim,6)
   if(detail){
      T.box(0,38.294,3.353,6.661,.132,.314,trim)
      each(-2.87,2.87,7,(u,i)=>T.disk(u,37.991,3.384,.155,dark,8))
   }
 }
 const P=(u,y,r)=>C.P(r*Math.sin(u),y,r*Math.cos(u))
 for(let i=0;i<8;i++){
   let t=i*TAU/8,a=t-Math.PI/8,b=t+Math.PI/8
   let A=P(a,base,radius),B=P(b,base,radius),V=P(a,H,.081),W=P(b,H,.081)
   face(g,[[A,B,W,V]],-31,i%2?brick:0xf0e3d0,2.266)
   if(detail){
      g.bar(A,V,.082,trim,5)
      let y=45.919,r=(radius-(radius-.081)*(y-base)/(H-base))*Math.cos(Math.PI/8)
      let D=C.compose(Math.sin(t)*r,Math.cos(t)*r,-t)
      D.disk(0,y,.073,.472,trim,11)
      D.disk(0,y,.092,.369,0x302a27,11)
   }
 }
 turn(g,C,0,H-.391,0,[[0,.121,.121],[.384,.491,.491,0x644432],[.717,.49,.49,0x948061],[1.005,.177,.177,0x725332],[1.155,.044,.044,gold]],10)
 cross(C,0,H+.653,0,1.79,0x735c37)
}

function entrance(g,F,detail){
 let R=F.compose(0,-.196),S=openwork(g,R,detail)
 S.recess(0,.558,3.951,7.049,{b:1.975,columns:1,rim:red,edge:.174,back:-22,depth:.91,frame:iron})
 lancet(g,R,S,0,10.448,1.053,4.234,detail)
 stones(S,-3.491,3.491,-1.62,19.718)
 for(let s of [-1,1]){
    let x=s*2.888
    buttress(g,R,x,-1.52,-.168,1.013,21.379,.433,detail)
 }
 for(let y of [10.038,15.78,19.183])R.box(0,y,-.021,6.977,.14,.302,trim)
 if(!detail){
    R.box(0,.514,.041,2.351,5.632,.201,iron)
    arcDetail(g,R,0,.341,.502,2.503,6.473,3)
    return
 }
 const P=F.P,Y=5.631
 // The deep entrance portal is built as alternating fillets and stepped
 // concentric archivolts, with continuous returns to a recessed oak door.
 let prior=null
 for(let [r,z,c] of [[1.177,-1.031,dark],[1.177,-.791,trim],[1.306,-.715,red],[1.306,-.54,dark],[1.435,-.503,light],[1.435,-.24,dark],[1.592,-.207,red],[1.592,.019,trim],[1.787,.074,light],[1.787,.269,dark],[1.948,.282,red],[1.948,.481,trim],[2.12,.536,light],[2.122,.346,red],[2.498,.307,red],[2.498,-.21,red]]){
    let shape=[[-r,.529],...crown(0,Y,2*r,r,16),[r,.529]].map(([u,v])=>P(u,v,z))
    if(prior)for(let i=1;i<shape.length;i++)g.quad(prior[i-1],prior[i],shape[i],shape[i-1],19,c)
    prior=shape
 }
 for(let s of [-1,1]){
   let x=2.582*s
   pillar(g,F,x,-.969,.521,.69,9.061,.879)
   F.box(x,.143,.264,.718,1.016,.724,brick,-31)
   F.box(x,5.102,.324,.754,.177,.673,cap)
   F.box(x,7.682,.319,.8,.267,.781,trim)
   F.panel(x,5.439,.554,.471,2.146,red)
   F.panel(x,5.631,.579,.324,1.811,trim)
   for(let v of [1.874,2.045])F.pole(s*v,1.024,.453,4.578,.103,.119,red,8)
 }
 F.relief([[-2.973,8.023],[0,9.46],[2.973,8.023],[2.086,7.556],[1.312,7.871],[0,8.218],[-1.312,7.871],[-2.086,7.556]],.437,-.412,red)
 for(let s of [-1,1]){
   let u=s*2.943
   F.tube([u,8.056,.538],[0,9.429,.538],.123,trim,4)
   F.tube([u,7.859,.541],[0,9.222,.541],.073,light,4)
   F.poly([[u,8.157,.648],[0,9.54,.648],[0,9.54,-.434],[u,8.157,-.434]],slate,-32)
 }
 cross(F,0,9.348,.033,1.215,gold)
 F.panel(0,.597,-1.021,2.25,4.998,0x331d17)
 F.disk(0,Y,-1.021,1.149,0x735034,16,19,0,Math.PI)
 F.disk(0,Y,-.995,1.069,0x765633,16,-19,0,Math.PI)
 for(let j=0;j<=8;j++){
    let t=j*Math.PI/8
    F.tube([0,Y,-.933],[1.122*Math.cos(t),Y+1.123*Math.sin(t),-.933],.046,iron,4)
 }
 F.disk(0,Y,-.884,.459,iron,9,19,0,Math.PI)
 F.disk(0,Y,-.867,.392,0xffcb76,9,-19,0,Math.PI)
 F.box(0,5.467,-.921,2.318,.136,.178,iron)
 for(let s of [-1,1]){
    let x=.561*s
    for(let h of [1.008,2.377,3.757]){
      F.box(x,h,-.959,.861,1.252,.137,0x5e3421)
      F.panel(x,h+.07,-.885,.704,1.041,0x321f18)
    }
    F.box(s*.114,1.844,-.801,.036,.618,.078,gold)
    F.box(s*.975,.498,-.877,.04,3.681,.102,iron)
    F.tube([s*1.281,1.661,-.598],[s*1.611,.822,1.86],.043,iron,5)
    F.pole(s*1.613,.016,1.849,.813,.039,.037,iron,5)
 }
 for(let i=0;i<5;i++){
   let t=.367*i
   F.box(0,-.848,.36+t,4.193+.263*i,1.453-.161*i,2.771-t,0xbbbab2,-34)
 }
}
function narthex(g,F,detail){
 // Twin gable ends of the transverse entrance block.
 for(let s of [-1,1]){
   let w=5.234,x=6.102*s
   let R=F.compose(x,-2.116),A=openwork(g,R,detail)
   A.recess(.271*s,10.284,.614,1.79,{b:.302,columns:1,depth:.313,bar:.042,edge:.109,rim:trim,frame:dark,back:-22})
   stones(A,-w*.5,w*.5,-1.58,19.439)
   for(let y of [1.109,5.114,10.016,14.682])R.box(0,y,.033,w+.062,.143,.226,trim)
   for(let u of [-2.121,2.121])buttress(g,R,u,-1.574,0,1.031,16.314,1.061,detail)
   if(detail)for(let k of [-1,1]){
     let u=k*.773
     R.panel(u,14.869,.017,1.211,3.151,0xeee2cf,-31,.581,1.317)
     cross(R,u,15.607,.121,1.776,trim)
     R.box(u,14.714,.053,1.471,.129,.19,cap)
     for(let j of [-1,1])R.box(u+j*.626,14.8,.063,.071,3.216,.143,trim)
   }
   frieze(g,R,18.907,w,detail)
   if(s>0){
     cross(R,.996,2.238,.079,1.623,gold)
     R.box(.991,1.259,.158,.817,.684,.241,0x793f2f)
     R.panel(.991,1.331,.283,.687,.445,chalk)
   }else R.box(-1.051,2.05,.076,.754,1.14,.167,bronzeColor)
   let T=F.compose(s*3.462,-1.128,-s*Math.PI/2)
   T.panel(0,-1.43,0,1.964,21.061,brick,-31,.873,8.876)
   let G=F.compose(s*8.718,-5.578,-s*Math.PI/2)
   let B=openwork(g,G,detail)
   B.recess(0,.396,2.104,3.976,{b:1.052,columns:2,depth:.417,edge:.163,shadow:dark,rim:trim,frame:iron,back:-22})
   lancet(g,G,B,0,6.647,2.186,6.752,detail,true)
   stones(B,-3.526,3.526,-1.347,19.35)
   archPanel(G,0,.391,-.29,1.941,2.97,.966,0x3f261c)
   G.panel(0,.42,-.266,.088,2.819,bronzeColor)
   for(let u of [-2.711,2.711])buttress(g,G,u,-1.571,-.01,1.025,16.296,.792,detail)
   for(let y of [1.109,5.108,11.891,14.703])if(y>3)G.box(0,y,.046,7.186,.151,.239,trim)
   for(let j=0;j<4;j++)G.box(0,-.823,.543+j*.217,3.133+.268*j,1.204-j*.148,1.877-.25*j,stoneColor,-34)
   G.relief([[-3.628,19.265],[0,20.979],[3.628,19.265]],.086,-5.433,brick,-31)
   oculus(g,G,0,17.332,.079,1.045,detail)
   cross(G,0,20.882,-.141,1.092,gold)
   for(let k of [-1,1]){
      G.tube([k*3.652,19.303,.174],[0,21.061,.174],.152,cap,4)
      G.poly([[k*3.732,19.39,.247],[0,21.156,.247],[0,21.156,-5.454],[k*3.732,19.39,-5.454]],slate,-32)
   }
   R.panel(0,15.437,-6.983,w,3.975,brick,-31,2.486,1.755)
   R.panel(s*2.091,-1.56,-6.981,1.348,17.031,brick,-31,.614,7.44)
   F.poly([[s*3.363,19.43,-1.587],[s*3.363,19.43,-9.084],[s*8.771,19.43,-9.084],[s*8.771,19.43,-1.587]],slate,-32)
 }
}
const stoneColor=0xd2c3ad,bronzeColor=0x5b4129

function octagon(g,F,x,z,R,y,tile,m,detail,wall,slope){
 let B=F.compose(x,z),r=R*Math.tan(Math.PI/8),w=2*r
 for(let k=0;k<8;k++){
    let A=B.compose(0,0,k*Math.PI*.25).compose(0,R)
    wall(A,w,k)
    // Slopes may meet the edge of a lantern or terminate on an apex.
    let [h,top]=slope
    let P=[[-r-.106,y,.184],[r+.106,y,.184],[r*top/R,y+h,top-R]]
    if(top>0)P.push([-r*top/R,y+h,top-R])
    A.poly(P,m,tile,2.573)
    if(detail)A.tube(P[1],P[2],.067,0x444444,4)
 }
}
function transepts(g,F,detail){
 let R=7.526
 for(let s of [-1,1]){
    let u=s*7.706
    octagon(g,F,u,-29.673,R,15.596,-32,slate,detail,(A,w,k)=>{
       if((s===1&&[5,7].includes(k))||(s===-1&&[1,3].includes(k))){
         mullioned(g,A,w,detail)
       }else if(k===(s===1?6:2)){
         mullioned(g,A,w,detail)
       }else if(k===0||k===4){
         A.panel(0,-1.47,0,w,17.066,brick,-31,w/2.29,7.452)
       }else return
       frieze(g,A,15.162,w,detail)
       buttress(g,A,w*.5,-1.43,-.11,.893,14.18,1.385,detail)
    },[4.194,0])
    let T=F.compose(s*7.508,-15.599,-s*Math.PI/2)
    for(let i of [-1,1]){
       let A=T.compose(i*3.312,0)
       mullioned(g,A,6.651,detail,true)
       frieze(g,A,15.177,6.651,detail)
    }
    buttress(g,T,-s*.387,-1.31,-.071,.978,15.512,1.652,detail)
    if(s>0)F.pitch(0,-8.892,-22.843,7.686,15.574,3.346,slate,-32,3.928,zinc)
    F.poly([[s*7.512,15.318,-22.069],[s*7.512,15.318,-37.328],[s*4.178,18.416,-33.538],[s*4.178,18.416,-20.873]],slate,-32)
 }
 // Low connecting sacristies and the five-sided chancel.
 let A=F.compose(0,-37.124)
 for(let s of [-1,1]){
   let T=F.compose(8.92*s,-39.322)
   T.box(0,-1.37,0,3.711,13.037,4.52,brick,-31)
   T.box(0,11.616,0,3.834,.257,4.737,zinc)
   let B=T.compose(1.86*s,0,-s*Math.PI/2)
   for(let j of [-1,1])archPanel(B,j*.617,4.278,.036,.676,2.147,.337,0x594338,-22)
   buttress(g,B,s*1.479,-1.69,.035,.828,12.737,.791,detail)
 }
 octagon(g,A,0,0,7.25,15.322,-32,slate,detail,(B,w,k)=>{
   if(k<2||k>6)return
   let S=openwork(g,B,detail)
   lancet(g,B,S,0,6.637,2.257,6.517,detail,true)
   stones(S,-w*.5,w*.5,-1.237,15.329)
   frieze(g,B,14.965,w,detail)
   buttress(g,B,w*.5,-1.366,-.043,.943,15.171,.994,detail)
 },[3.613,0])
 octagon(g,A,0,-1.726,8.209,6.173,-32,slate,detail,(B,w,k)=>{
   if(k<2||k>6)return
   let S=openwork(g,B,detail)
   each(-w*.5,w*.5,3,(x,i)=>{
      S.recess(x,1.954,.849,2.717,{b:.424,columns:1,depth:.213,edge:.127,rim:trim,frame:dark,back:-22})
   })
   stones(S,-w*.5,w*.5,-1.546,6.197)
   B.box(0,5.866,.035,w+.133,.211,.317,trim)
   B.box(0,.698,.016,w+.092,.176,.261,trim)
 },[2.293,0])
 octagon(g,A,0,-9.586,2.264,5.462,-32,slate,detail,(B,w,k)=>{
   if(k<2||k>6)return
   let S=openwork(g,B,detail)
   S.recess(0,1.959,.887,2.57,{b:.433,columns:1,depth:.259,edge:.139,rim:trim,frame:dark,back:-22})
   stones(S,-w*.5,w*.5,-1.443,5.526)
   B.box(0,5.338,.047,w+.093,.207,.226,trim)
 },[.928,0])
}
function drum(g,F,detail){
 let D=F.compose(0,-29.699)
 // Masonry drum, circular tracery and a shallow eight-sided standing seam cap.
 octagon(g,D,0,0,7.899,26.137,-32,slate,detail,(A,w,k)=>{
    A.panel(0,15.353,0,w,10.807,brick,-31,w/2.29,10.807/2.29)
    oculus(g,A,0,22.764,.04,1.449,detail)
    frieze(g,A,25.839,w,detail)
    A.box(0,19.809,.044,w+.292,.317,.579,trim)
    A.box(0,20.071,.071,w+.316,.147,.654,zinc)
    A.box(0,24.927,.056,w-.091,.13,.256,trim)
    if(detail)each(-w*.5,w*.5,16,(x,i)=>A.box(x,24.641,.048,.172,.315,.178,trim))
    let P=A.compose(w*.5,0,-Math.PI/8)
    buttress(g,P,0,20.082,-.093,.736,4.102,.477,detail)
 },[4.112,.914])
 D.pole(0,30.112,0,1.741,1.047,.973,trim,8)
 if(detail){
    for(let j=0;j<8;j++){
       let A=D.compose(0,0,j*Math.PI*.25+Math.PI/8)
       A.panel(0,30.397,.967,.352,1.171,0xa3b7c3,-21)
    }
 }
 D.pole(0,31.832,0,1.051,1.146,.23,0x625e56,8)
 D.pole(0,32.799,0,.411,.321,.317,0x786548,8)
 cross(D,0,33.032,0,1.736,gold)
}
export function peter(g,d,b,detail){
 let F=frame(g,331.467,-193.876,2.129)
 entrance(g,F,detail)
 narthex(g,F,detail)
 steeple(g,F,detail)
 transepts(g,F,detail)
 drum(g,F,detail)
 square(g,d,detail)
 if(detail){
    for(let s of [-1,1]){
       let R=F.compose(s*4.988,-2.116)
       R.pole(0,-.074,.146,16.642,.063,.071,zinc,6)
       R.tube([0,16.526,.132],[.197*s,19.531,.319],.069,zinc,5)
    }
    for(let [x,z] of [[5.241,-1.903],[-5.454,-1.967]])F.box(x,1.616,z,.645,.454,.131,bronzeColor)
 }
}
