import {frame,along,flag,coping,lay} from "./masonry.js"
import {bush} from "./wood.js"
import {face} from "./shell.js"
import {clamp,lerp,TAU,rng} from "./util.js"
// West porch, nave, lower chancel and belfry have different ridge axes.
// Use one local grid for masonry, leaded lights and roof junctions.
const ivory=0xfff9e9,cap=0x5c514b,slate=0x696768,clay=0xffe6d9,
      oak=0x73432a,skirt=0xa5523a,brass=0xb39c6e
function lancet(F,x,y,z,w,h,top,detail){
 const {relief,box,panel,tube}=F
 let q=w/2
 const outline=(a)=>[[x-q-a,y-a],[x+q+a,y-a],[x+q+a,y+h],[x,y+h+top+a*1.35],[x-q-a,y+h]]
 relief(outline(.14),z,z+.095,0xa29580,19)
 relief(outline(.068),z+.098,z+.098,0x443b33)
 relief(outline(0),z+.105,z+.105,0x445661,-22)
 if(!detail)return
 box(x,y-.13,z+.096,w+.37,.09,.38,slate)
 const n=w>2?4:w>1.3?2:1,lead=0x36302a
 for(let i=1;i<n;i++){
   let f=2*i/n-1,X=x+q*f
   box(X,y,z+.13,.045,h+(1-Math.abs(f))*top,.044,lead)
 }
 for(let k=1;k*.81<h+top;k++){
  let d=w*(k*.81<h?1:1-(k*.81-h)/top)
  box(x,y+k*.81,z+.135,d,.039,.037,lead)
 }
}
export function parish(g,d,detail,f){
 g.base=95.3
 const F=frame(g,2384.15,-6123.34,.02),{P,box,pole,tube,relief,pitch}=F
 box(0,-.8,14.02,16.71,6.21,28.04,ivory,6)
 box(0,-.85,14.02,16.79,1.56,28.12,skirt)
 // Light walls below the red-tiled roof, split at the bellcast.
 const profile=[[-8.37,5.25],[-8.37,5.5],[-5.47,6.43],[0,11.86],[5.47,6.43],[8.37,5.5],[8.37,5.25]]
 relief(profile,0,22.94,ivory,6)
 pitch(0,.01,23.2,5.64,6.39,5.6,clay)
 for(let s of [-1,1]){
  const u=s*8.74
  g.quad(P(u,5.39,-.07),P(u,5.39,22.7),P(5.47*s,6.52,22.7),P(5.47*s,6.52,-.07),54,clay,6.4,1.09)
  tube([u,5.39,-.11],[u,5.39,22.71],.103,cap)
  tube([s*8.42,.51,.47],[s*8.42,5.5,.47],.064,cap)
 }
 relief([[-8.52,-.45],[-8.52,6.25],[-5.91,6.7],[0,12.39],[5.91,6.7],[8.52,6.25],[8.52,-.45]],-.13,.18,ivory,6)
 for(let i of [-1,1])tube([0,12.39,-.035],[i*5.96,6.68,-.035],.21,slate,4)
 // Receding stepped end.
 const end=[[-6.93,-.62],[-6.93,4.87],[-6.04,4.87],[-5.08,5.93],[-5.08,6.77],[-4.32,6.77],[-3.4,7.79],[-3.4,8.52],[-2.76,8.52],[0,10.45]]
 const crest=[...end,...end.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
 relief([[-6.72,-.44],[-6.72,3.54],[0,9.81],[6.72,3.54],[6.72,-.44]],-5.73,-.091,ivory,6)
 pitch(0,-5.84,-.09,6.98,3.52,6.47,clay)
 relief(crest,-6.15,-5.77,ivory,6)
 for(let i=2;i<crest.length-1;i++){
   let [x,y]=crest[i-1],[X,Y]=crest[i]
   if(X>x)tube([x,y,-5.96],[X,Y,-5.96],.265,slate,4)
 }
 const N=F.compose(0,-6.15,Math.PI)
 lancet(N,0,2.4,.01,3.87,3.21,1.95,detail)
 for(let i of [-1,1]){
   for(let j=0;j<2;j++)lancet(N,i*(4.4+j*1.46),1.81,.015,.61,1.8-j*.76,.43,detail)
   box(i*3.82,-.21,-6.19,.47,7.93,.33,ivory,6)
 }
 // Four paired dormers. Each has a triangular hood and a long, narrow opening.
 for(let s of [-1,1]){
   for(let j=0;j<4;j++){
    const v=2.28+3.45*j,D=F.compose(s*8.34,v,-s*Math.PI/2)
    D.relief([[-.87,.69],[-.87,6.12],[0,7.28],[.87,6.12],[.87,.69]],-.88,.6,ivory,6)
    D.pitch(0,-3.83,.56,1,6.12,1.29,clay)
    D.relief([[-1.11,5.23],[-1.11,6.15],[0,7.64],[1.11,6.15],[1.11,5.23],[.79,5.23],[.79,6.03],[0,7.03],[-.79,6.03],[-.79,5.23]],.44,.78,ivory,6)
    for(let i of [-1,1]){
     D.tube([0,7.64,.626],[i*1.135,6.13,.626],.215,slate,4)
     D.box(i*.72,.66,.667,.25,5.55,.44,ivory,6)
    }
    lancet(D,0,1.96,.625,.56,3.78,.53,detail)
   }
 }
 // Transept and the west entrance.
 const W=F.compose(-11.19,21.97,Math.PI/2)
 W.relief([[-6.02,-.88],[-6.02,6.24],[0,11.57],[5.92,6.27],[5.92,-.88]],-19.64,.02,ivory,6)
 W.pitch(0,-19.94,.37,6.32,6.24,5.58,clay)
 const W2=F.compose(-8.86,17.29,Math.PI/2)
 W2.relief([[-2.43,.2],[-2.43,8.64],[0,10.99],[2.43,8.64],[2.43,.2]],-17.24,.15,ivory,6)
 W2.pitch(0,-17.35,.17,2.56,8.71,2.45,clay)
 for(let i of [-1,1]){
  W.relief([[i*6.06,-.32],[i*6.06,9.35],[i*5.05,9.35],[i*4.12,10.44],[i*4.12,11.47],[i*3.33,11.47],[0,12.75],[0,-.32]],.03,.42,ivory,6)
  W.box(i*4.25,.04,.5,.5,10.57,.44,ivory,6)
  W.box(i*2.88,.04,.83,.44,10.85,.56,ivory,6)
  W.tube([i*6.09,9.36,.21],[i*5.05,9.36,.21],.25,slate,4)
  W.tube([i*4.17,11.46,.21],[i*3.33,11.46,.21],.25,slate,4)
 }
 W.relief([[-2.7,.34],[-2.7,10.62],[0,13.43],[2.7,10.62],[2.7,.34]],.44,.91,ivory,6)
 for(let s of [-1,1])W.tube([s*2.82,10.59,.66],[0,13.5,.66],.324,slate,4)
 for(let i of [1.73,1.48]){
  let y=10.62-(1.73-i),t=i===1.73?.913:.936
  W.relief([[-i,4.82],[-i,y],[0,y+1.67],[i,y],[i,4.82]],t,t+.018,i===1.73?0xcfc4ac:0xfdf6e4,6)
 }
 W.box(0,-.32,.483,12.19,1.05,.17,skirt)
 W.panel(0,.63,.94,2.59,2.07,0x4d3021)
 W.disk(0,2.68,.939,1.299,0x49332b,20,19,0,Math.PI)
 for(let s of [-1,1]){
  W.box(.612*s,.66,.98,1.165,1.95,.1,oak)
  if(detail)for(let k=0;k<5;k++)W.box((.18+k*.212)*s,.78,1.04,.157,1.76,.033,0x895032)
  W.box(s*.085,1.41,1.067,.046,.388,.092,brass)
 }
 if(detail){
  for(let i=1;i<8;i++){
   let t=i*Math.PI/8
   W.tube([0,2.69,.99],[Math.cos(t)*1.21,2.69+Math.sin(t)*1.21,.99],.042,0x98633b)
  }
  for(let i of [-1,1]){
    W.tube([i*2.29,1.5,1.13],[i*2.29,1.5,2.1],.035,0x35312e)
    W.tube([i*2.29,1.5,2.1],[i*2.29,.94,3.61],.035,0x35312e)
    for(let j=0;j<6;j++)W.pole(i*2.29,.5-.107*j,2.1+j*.29,1,.023,.023,0x39362e,4)
  }
 }
 for(let i=0;i<5;i++)W.box(0,-.23,1.49+i*.397,5.32+i*.208,.918-.108*i,i===0?1.36:.73,i%2?0xa88875:0xba9785,53)
 // Clock and a real opening between the four piers for a cast bell.
 const T=F.compose(-9.18,23.82,Math.PI/2)
 T.box(0,7.86,0,2.69,6.35,2.69,ivory,6)
 T.box(0,14.17,0,2.99,.23,2.99,slate)
 T.box(0,14.4,0,2.83,.19,2.83,ivory)
 for(let j=0;j<4;j++){
  const S=T.compose(0,0,j*Math.PI/2)
  S.watch(0,13.08,1.36,.805,0x28251f,0xcdc0a3)
  S.box(1.11,14.5,1.11,.535,2.1,.535,ivory)
  S.relief([[-1.39,16.27],[-1.39,16.78],[0,18.05],[1.39,16.78],[1.39,16.27],[0,17.43]],.96,1.39,ivory)
  for(let s of [-1,1]){
   S.poly([[0,18.16,1.58],[1.59*s,16.69,1.58],[0,18.16,0]],slate,55)
   S.tube([0,18.15,1.54],[1.59*s,16.69,1.54],.095,cap)
  }
 }
 T.box(0,16.32,0,.17,.22,2.68,cap)
 T.box(0,16.47,0,2.31,.1,2.31,0xb5967e)
 T.pole(0,15.22,0,1.09,.53,.296,0xab844d,13)
 T.pole(0,15.11,0,.19,.66,.49,0x705238,13)
 T.pole(0,14.89,0,.24,.062,.1,0x362e27,7)
 T.pole(0,17.61,0,2.5,.038,.029,0x5f5647,6)
 T.box(0,19.36,0,1.28,.074,.057,0x645743)
 W.box(5.5,.065,1.68,.22,7.3,.22,0x71412b)
 W.box(5.5,5.78,1.7,2.42,.215,.23,0x71412b)
 // East gable and south aisle.
 const E=F.compose(8.43,21.97,-Math.PI/2)
 lancet(E,0,2.5,.04,4.92,4.18,2.17,detail)
 for(let i=0;i<3;i++){
   let x=-5.4+4.49*i,S=F.compose(x,28.09)
   S.relief([[-1.26,.59],[-1.26,6.42],[0,8.21],[1.26,6.42],[1.26,.59]],-.3,.4,ivory,6)
   S.pitch(0,-2.62,.49,1.37,6.39,1.98,clay)
   lancet(S,0,2.1,.423,.96,4.15,.84,detail)
 }
 if(!detail)return
 lay(g,d,2361.79,-6101.71,2371.96,-6101.5,6.96,.081,50,0xe29d88,3.9)
 lay(g,d,2354.8,-6104.42,2363.26,-6103.77,2.49,.064,50,0xe3aa91,3.9)
 lay(g,d,2362.94,-6132.55,2361.01,-6077.73,2.59,.05,50,0xe3aa91,3.9)
 g.drape=null
 for(let i=0;i<17;i++){
   let z=-6134+3.28*i
   if(z<-6098&&z>-6107)continue
   let x=2357.83-(z+6134)*.0363
   bush(f,x,d.ground(x,z)-.13,z,1.76,3.64+i%4*.19,6,0xb6bf9e)
 }
 for(let k of [-1,1])for(let i=0;i<14;i++){
   const [x,,z]=W.P(k*3.67,0,3.81+.41*i)
   bush(f,x,d.ground(x,z)-.087,z,.58,.54,4)
 }
 for(let j=0;j<6;j++){
   let [x,,z]=W.P(4.7+j*.32,0,1.87)
   bush(f,x,d.ground(x,z)-.092,z,1.07,.62,5)
 }
}
const brick=0xfffafa, cream=0xfef1d8,white=0xe6e5e0,metal=0xa9aed0
const gate=[[[2213.53,-6355],[2210.98,-6335.74]],[[2209.88,-6326.1],[2209.04,-6318.9]],[[2208.45,-6314.22],[2204.1,-6281.9]]]
export function attachNiemcz(d){
 for(let [[x,z],[X,Z]] of gate){
  let wall={x,z,X,Z,kind:"ogrodzenie",r:.056,flags:1,gate:0,green:true}
  d.obstacle(wall)
  ;(d.at(x,z).edges??=[]).push(wall)
 }
}
function schoolFace(F,len,h,detail,entrance,gym,old){
 const {panel,box,tube,pole}=F
 let pbr=old?0xeed6aa:cream
 panel(0,-1.2,0,len,h+1.2,pbr,6,len/3.15,h/3.15)
 if(!old)for(let [y,high] of [[-.85,1.81],[h-1.98,1.98],...(h>8.3?[[4.19,1.39]]:[])]){
    panel(0,y,.009,len,high,brick,-30,len/1.94,high/2.29)
 }
 if(len<2.6)return
 let n=Math.max(1,Math.floor((len-.6)/(old?2.45:3.26)))
 let bay=(len-.64)/n,w=Math.min(old?1.49:2.55,bay*.743)
 let lvls=old?[1.48]:gym?[4.04]:h<6.2?[1.21]:[1.82,6.42]
 let center=Math.max(1,Math.round(n*.68)),win=0x465b68
 for(let j=0;j<n;j++){
   let x=(j-(n-1)*.5)*bay
   for(let y of lvls){
    const door=entrance&&j===center&&y===lvls[0]
    let low=door?.78:y,H=door?2.61:gym?1.56:old?1.73:h<6?1.51:1.946
    panel(x,low-.061,.028,w+.2,H+.171,0x927c66)
    panel(x,low,.047,w+.11,H+.082,door?0xe3e6ee:white)
    panel(x,low+.09,.051,w-.07,H-.063,win,-21)
    if(!detail)continue
    box(x,low+.055,.087,.086,H-.004,.071,white)
    box(x,low+.69*H-.405,.089,w,.085,.063,white)
    box(x,low,.08,w+.28,.068,.296,0xb2b1ab)
    if((j+3)%5===0&&!door&&!gym&&h>8)panel(x-w*.25,low+H*.61,.075,w*.41,H*.35,0xd3c0a3)
    if(door){
      box(x,low+H+.118,1.13,w+1.285,.176,2.38,0xcac7b4)
      panel(x,low+H+.442,.039,3.54,.793,0xfffcf4,91)
      for(let s of [-1,1]){
        pole(x+s*(w*.5+.35),.47,1.99,H+.44,.051,.056,0x484742)
        pole(x+s*.18,1.61,.149,.49,.032,.031,0x75797c)
      }
      for(let k=0;k<4;k++)box(x,-.3,1+k*.34,w+1.27+k*.21,1.089-k*.126,1.92,0xb4a899,53)
    }
   }
 }
 if(!detail||len<7)return
 let count=Math.ceil(len/13.5)
 for(let j=0;j<count;j++){
   let x=-len*.5+.22+j*len/count
   if(entrance&&Math.abs(x-(center-(n-1)*.5)*bay)<1.9)x+=3.18
   pole(x,.42,.122,h-.25,.083,.073,0x9d9690,6)
   box(x,h-.16,.118,.296,.32,.246,0x7d7a75)
   for(let k=2;k<h;k+=2.8)pole(x,k,.123,.064,.104,.104,0x5c5b5d,5)
 }
}
export function school(g,d,b,detail,f){
 const id=b.index
 g.base=id===68157?93.04:id===41258?93.58:92.47
 function wing(p,h,gym=false,old=false){
   let roof=[],M=0
   for(let j=0,i=p.length-2;j<p.length;i=j,j+=2){
    M+=p[i]*p[j+1]-p[j]*p[i+1]
    roof.push([p[j],h,p[j+1]])
   }
   for(let j=0,i=p.length-2;j<p.length;i=j,j+=2){
     const x=p[M<0?i:j],z=p[(M<0?i:j)+1],X=p[M<0?j:i],Z=p[(M<0?j:i)+1]
     let length=Math.hypot(X-x,Z-z)
     let F=along(g,x,z,X,Z)
     let entrance=id===39531&&length>27
     schoolFace(F,length,h,detail,entrance,gym,old)
   }
   face(g,[roof],53,0xaaaead,3.94)
   coping(g,p,h,.129,old?cap:0x514b47)
 }
 if(id===41258){
  wing(b[3],3.72,false,true)
  const F=frame(g,2192.12,-6266.31,.119)
  F.pitch(0,-8.32,8.52,5.32,3.7,4.52,clay)
  F.relief([[-5.04,3.67],[0,8.192],[5.04,3.67]],-8.14,8.14,cream,6)
  F.box(1.65,5.98,-6,.62,2.21,.69,0xf6ded4,56)
  return
 }
 if(id===39531){
  let p=b[3]
  const front=[...p.slice(0,12),2185.68,-6291.48,2199.78,-6289.98,...p.slice(-4)]
  const old=[2185.68,-6291.48,...p.slice(12,-4),2199.78,-6289.98]
  wing(front,10.38)
  wing(old,6.11,false,true)
  const F=frame(g,2194.812,-6279.98,.118)
  F.relief([[-6.19,6.06],[0,11.39],[6.19,6.06]],-4.1,5.99,cream,6)
  F.pitch(0,-4.29,6.36,6.69,5.986,5.69,0xefdfdd,55)
  F.box(-1.16,9.87,.91,.857,2.39,.74,0xffdcc2,56)
  F.box(-1.16,12.25,.91,.998,.184,.871,slate)
  for(let i=0;i<5;i++){
    let A=F.compose(-6.34+i*2.75,-6.8,-Math.PI/2)
    A.box(0,6.05,0,6.13,.345,1.26,0xa69b95,53)
  }
  flag(frame(g,2207.33,-6320.2,.11),0,.41,0,7.19,1.84)
  if(detail){
   lay(g,d,2201.7,-6316.65,2210.4,-6315.59,4.89,.058,50,0xdedbc8)
   lay(g,d,2206.28,-6281,2212.89,-6339,2.26,.051,50,0xe3d8c8)
   for(let i=0;i<12;i++){
    let z=-6292-i*1.73,x=2203.05-.117*(z+6292)
    bush(f,x,d.ground(x,z)-.06,z,1.89,1.14,4,0xccdaac)
   }
  }
 }else if(id===39943){
  wing([2163.5,-6331.7,2176.47,-6330.26,2179.7,-6354.7,2166.7,-6356.3],7.94,true)
  wing([2166.0,-6331.5,2165.1,-6324.2,2193.2,-6320.7,2193.6,-6324.2,2184.8,-6325.2,2186.4,-6337.8,2177.5,-6338.9,2176.47,-6330.27],4.22)
  if(detail)field(g,d)
 }else wing(b[3],id===68157?4.1:10.38)
 if(!detail||id===39054)return
 for(let [x,z,a,h] of id===39649?[[2194.46,-6351.88,.11,10.38],[2195.12,-6341.55,.11,10.38]]:id===39531?[[2196,-6311,.11,10.38],[2194.92,-6294.85,.11,10.38]]:id===68157?[[2169,-6266,.12,4.1]]:[] ){
   let F=frame(g,x,z,a)
   F.box(0,h,0,2.11,1.14,1.78,0xb3afaa,53)
   for(let i=0;i<5;i++)F.box(0,h+.25+i*.14,.894,1.78,.057,.086,0x4c4946)
   F.box(0,h+1.1,0,2.24,.103,1.89,0x787777)
   F.pole(1.43,h,1.89,1.05,.121,.121,0x7d7e81)
   F.pole(1.43,h+1.04,1.89,.13,.215,.185,0x878384)
 }
}
function field(g,d){
 const F=frame(g,2175.45,-6302.86,.119)
 const from=(x,z)=>{let [a,,b]=F.P(x,0,z);return [a,b]}
 const stroke=(x,z,X,Z,w=.08,m=0xf4edcf,y=.111,k=19)=>lay(g,d,...from(x,z),...from(X,Z),w,y,k,m,3.21,1.3)
 stroke(0,-16.78,0,16.78,16.296,0x80a76e,.053,53)
 for(let i of [-1,1]){
   stroke(-7.3,i*15.46,7.3,i*15.46)
   stroke(i*7.3,-15.46,i*7.3,15.46)
   stroke(i*3.13,-15.45,i*3.13,-12.1)
   stroke(i*3.13,15.45,i*3.13,12.1)
   stroke(-3.13,i*12.1,3.13,i*12.1)
   let h=0
   for(let s of [-1,1]){
     let [x,z]=from(s*1.51,i*15.46)
     let a=d.ground(x,z)-g.base
     F.pole(s*1.51,a,i*15.46,2.16,.057,.057,0xf2f1e8)
     h+=a*.5
   }
   F.tube([-1.51,h+2.146,i*15.46],[1.51,h+2.146,i*15.46],.057,0xe7e6dc)
 }
 stroke(-7.3,0,7.3,0)
 for(let i=0;i<28;i++){
   let a=i*TAU/28,b=a+TAU/28
   stroke(2.42*Math.cos(a),2.42*Math.sin(a),2.42*Math.cos(b),2.42*Math.sin(b))
 }
 lay(g,d,2164.88,-6321.16,2157.12,-6261.4,2.68,.041,53,0xde8479)
 lay(g,d,2164.88,-6321.16,2157.12,-6261.4,.069,.083,19,0xffffff)
}
