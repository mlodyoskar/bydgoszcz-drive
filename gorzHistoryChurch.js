import {fittedFence} from './fittedFence.js'
// NMP Matki Kościoła, Jaskółcza 39. The 1981–83 hall, the low
// asymmetric aisles and the raised west face follow distinct roof levels.
import {frame} from './masonry.js'
import {openwork,each} from './gdanska-stone.js'
import {elevation,coping} from './hospitals-fabric.js'
import {mass,underside,park,open,line,steps,flagStaff,paving} from './gorzHistoryLot.js'
import {overhead} from './gorzHistoryMzkYard.js'
import {bush} from './wood.js'
const wall=0xdedbd4,shaft=0xd3cfc6,chancel=0xd6cfc3,shadow=0x9b9790,
 zinc=0x737572,iron=0x46454a,steel=0x959b99,silver=0xbbc0bd,light=0xf0eee7,oak=0x7d4828,
 deep=0x493122,glass=0x43434a,black=0x2a292c,stone=0xbeb9b0,yellow=0xc4a469
const L=-11.443,R=3.411,B=-18.512,N=14.983,T=14.617,C=-4.021
const gates=[[-19.41,-5.921],[-2.393,10.638],[15.148,19.373]]
const cars=[[1.183,26.317,-.005,1],[7.234,26.613,3.094,0],[16.643,21.624,1.507,5]]
export const churchFrame=g=>frame(g,-1686,1409,2.695)
export function attachChurch(d){
 let F=churchFrame(null)
 // The city model assigns a single height to both aisles, the nave and
 // the bell tower. Resolve these separately for the helicopter skids.
 const datum=70.233,c=Math.cos(F.a),s=Math.sin(F.a),b=d.buildings[5768]
 b.origin=datum
 b.roofSurface={max:datum+20.806,height(x,z){
    let u=(x+1686)*c+(z-1409)*s,v=(z-1409)*c-(x+1686)*s
    if(v>N&&Math.abs(u-C)<6.096)return datum+(Math.abs(u-C)<2.56?19.497:u>C?20.806:20.688)
    if(u>L&&u<R&&v<N)return datum+T+.337*(1-Math.abs(u-C)/7.427)
    if(u>6.199&&v>14.982)return datum+4.767
    return datum+4.283
 }}
 overhead(d,F,L-.053,B,R+.056,N,datum,4.267,T+.026)
 overhead(d,F,C-6.029,N,C-2.561,19.321,datum,4.261,20.688)
 overhead(d,F,C+2.561,N,C+6.029,19.321,datum,4.261,20.806)
 overhead(d,F,C-2.561,N,C+2.561,18.863,datum,4.261,19.497)
 overhead(d,F,-15.327,-11.474,-11.359,12.473,datum,2.21,4.171)
 overhead(d,F,C-3.799,18.375,C+3.799,22.128,datum,3.825,4.647)
 const cross=(a,v,h,y,w,r)=>{
   let [x,,z]=F.P(a,0,v),[l,,t]=F.P(a-w*.5,0,v),[X,,Z]=F.P(a+w*.5,0,v)
   d.obstacle({x,z,r,y:datum+y,height:h,kind:'krzyż'})
   d.obstacle({x:l,z:t,X,Z,y:datum+y+.762*h,height:r*2,r,kind:'krzyż'})
 }
 cross(C,17.369,8.229,19.182,3.792,.134)
 cross(-12.918,24.392,6.078,-.091,2.394,.166)
 for(let dir of [-1,1])for(let sign of [-1,1]){
    let [x,,z]=F.P(C+dir*6.258,0,17.191+sign*1.593)
    d.obstacle({x,z,r:.149,y:datum+18.336,height:3.519,kind:'maszt'})
 }
 // The generic hedge followed the whole plot, closing both entrances.
 open(d,F,49,(u,v)=>u>-19.51&&u<23.99&&v>29.485&&v<30.7)
 fence(null,F,d,false)
 line(d,F,-7.55,21.897,-.523,21.897,1.865,'schody')
 line(d,F,-11.208,21.52,-8.417,21.52,.919,'podjazd')
 line(d,F,2.05,17.586,6.305,17.586,1.005,'schody')
 // The laser survey includes a low side chapel not in the nave outline.
 line(d,F,-13.343,-10.668,-13.343,12.473,1.973,'ściana')
 park(null,d,F,cars)
}
function timberCross(F,x,y,z,h,w,m,b){
 F.box(x,y,z,b,h,b,m)
 F.box(x,y+h*.762,z,w,b,b+.021,m)
}
// Leaded glass is a relief made of individually coloured planar elements.
// The dark blue surround, halo, veil and infant are fitted in the recess.
function icon(g,F){
 const z=18.222,base=11.681,x=C
 const A=F.compose(x,z)
 A.panel(0,base,0,3.011,4.259,0x263344,-22)
 let cols=[0x283c62,0x1d2c49,0x28456e,0x344c6d,0x323d57,0x243b51]
 for(let j=0;j<20;j++){
    let p=i=>{
       let a=Math.PI*2*i/20,c=Math.cos(a),s=Math.sin(a),r=Math.min(1.462/Math.abs(c),2.057/Math.abs(s))
       return [c*r,base+2.123+s*r,.013]
    }
    g.tri(A.P(0,base+2.201,.012),A.P(...p(j)),A.P(...p(j+1)),19,cols[(j*7+Math.trunc(j/5))%6])
 }
 const disk=(u,v,d,r,h,m)=>A.disk(u,base+v,d,r,m,17,19,0,Math.PI*2,h)
 disk(.201,2.713,.033,.868,.862,0x655238)
 disk(.206,2.712,.035,.804,.821,0x26263b)
 const slice=(q,r,m)=>A.poly(q.map(([u,v])=>[u,base+v,r]),m)
 slice([[-1.171,.111],[-1.395,1.121],[-.642,2.052],[-.489,2.994],[.249,3.569],[.883,2.919],[1.381,.097]],.041,0x161f34)
 slice([[-1.112,.111],[-1.251,1.106],[-.463,2.028],[-.429,2.909],[.206,3.459],[.819,2.82],[1.301,.101]],.047,0x2b4469)
 disk(.17,2.621,.058,.361,.495,0x41302a)
 disk(.123,2.626,.067,.267,.397,0x89553a)
 slice([[-.921,.099],[-.546,2.09],[-.116,2.245],[.607,1.294],[.429,.103]],.068,0x542a36)
 disk(-.73,2.019,.08,.473,.497,0x856837)
 disk(-.735,2.014,.084,.425,.449,0x4c2832)
 disk(-.762,2.019,.089,.242,.311,0x8c5c3b)
 slice([[-1.031,1.661],[-.452,1.816],[.16,.518],[-.932,.725]],.091,0x853936)
 for(let i=1;i<4;i++)A.panel((i-2)*.752,base,.097,.022,4.265,black)
 for(let i=1;i<6;i++)A.panel(0,base+.707*i,.099,3.04,.022,black)
}
function tower(g,F,detail){
 let t=19.321,z=18.863,peak=20.652,low=19.456
 // Deep cheeks return on angled jambs into the central bay.
 for(let s of [-1,1]){
    let a=C+2.561*s,w=3.468,b=a+s*w,x=(a+b)*.5
    let H=peak+((s+1)*.059)
    mass(g,F,x,-.89,(t+N)*.5,w,H+.89,t-N,shaft)
    F.box(x,H-.058,(t+N)*.5,w+.108,.094,t-N+.119,zinc)
    F.relief([[a,low-.012],[a,H],[a-1.388*s,low]],z,t,shaft,-37,zinc)
    F.panel(a-.186*s,low-.488,z+.012,.508,.517,shaft,-37)
    let o=F.compose(b,17.191,-s*Math.PI*.5)
    o.panel(0,16.418,.018,1.663,2.643,black)
    if(!detail)continue
    for(let i=0;i<17;i++)o.box(0,16.453+.151*i,.044,1.668,.054,.099,iron)
    for(let d of [-1,1]){
      o.box(.862*d,16.344,.017,.089,2.793,.168,shadow)
      let u=d*1.593
      o.pole(u,18.336,.229,3.519,.044,.035,steel,6)
      o.box(u,18.679,.424,.412,1.966,.186,d<0?0xc0b4a1:0x714e43)
      for(let j of [18.975,20.24])o.box(u,j,.209,.242,.046,.45,zinc)
      o.tube([u,18.872,.413],[u+.056,18.275,.171],.016,iron)
      o.tube([u+.056,18.275,.171],[u,18.571,.012],.016,iron)
    }
    for(let j=0;j<2;j++)F.pole(x+(j-.5)*2,H,t-.179,.807,.018,.014,steel,4)
 }
 const Q=F.compose(C,z),S=openwork(g,Q,detail)
 S.recess(0,11.667,3.043,4.274,{depth:.688,edge:0,back:detail?0:-22,glass:0x273446,shadow})
 S.recess(0,.381,4.721,3.159,{depth:.697,edge:.037,rim:shadow,back:detail?0:-22,shadow:0x989182})
 S.wall(-2.569,2.569,-.79,low,shaft)
 Q.box(0,low-.061,-1.877,5.196,.102,3.854,zinc)
 F.panel(C,-.294,N+.013,5.293,low+.277,shaft,-37)
 for(let s of [-1,1]){
    let x=C+2.562*s
    g.quad(F.P(x,-.3,z),F.P(x,-.3,t),F.P(x,peak,t),F.P(x,low,z),-37,0xa6a098,.196,3.996)
    F.tube([x,low,z],[x-s*1.368,low,z],.044,zinc,4)
    F.tube([x,peak,t],[x-s*1.382,low,t],.049,zinc,4)
 }
 timberCross(F,C,19.182,17.369,8.229,3.792,0x493a31,.231)
 if(!detail)return
 icon(g,F)
 for(let s of [-1,1]){
    F.tube([C+1.548*s,11.677,z],[C+1.549*s,10.993,z+.143],.021,zinc)
    F.tube([C+1.549*s,10.993,z+.143],[C+1.549*s,4.183,z+.124],.021,zinc)
 }
}
function nave(g,F,detail){
 // Seven ribbed bays. Each buttress contributes an individual shadow
 // edge and a folded zinc cap. The three-high openings alternate sides.
 for(let s of [-1,1]){
    let x=s<0?L:R,D=N-B,A=F.compose(x,(N+B)*.5,s<0?Math.PI/2:-Math.PI/2)
    let S=openwork(g,A,detail)
    for(let j=0;j<8;j++){
       let u=(j/7-.5)*D
       mass(g,A,u,3.689,.366,.422,T-3.405,1.073,wall)
       A.box(u,T+.257,.398,.574,.082,1.207,zinc)
       if(!detail||j===7)continue
       A.panel(u+2.37,13.858,.021,.163,.173,iron)
    }
    each(-D*.5,D*.5,7,(v,j)=>{
       let u=v+((j%2?1:-1)*s)*1.199
       for(let i=0;i<3;i++){
          let y=4.222+i*2.941,h=2.607
          S.recess(u,y,1.031,h,{depth:.31,edge:0,columns:2,trans:.5,bar:.042,frame:deep,shadow,glass,back:-22})
          if(detail)for(let k=1;k<7;k++)A.panel(u,y+k*h/7,-.252,1.015,.034,oak)
       }
    })
    S.wall(-D*.5,D*.5,-.88,T,wall)
    A.box(0,T-.043,.039,D+.019,.104,.191,zinc)
    if(detail)for(let j of [1,5])A.pole((j/7-.5)*D+.317,3.285,.194,T-3.297,.063,.071,zinc,6)
 }
 F.panel(C,-.878,N-.029,R-L,T+.883,wall,-37,3.16,3.557)
 let back=F.compose(C,B,Math.PI)
 back.panel(0,-.741,0,R-L,T+.739,wall,-37,3.112,3.539)
 for(let x of [-7.21,7.21])back.box(x,0,.146,.338,T+.142,.412,chancel)
 let P=F.P
 for(let x of [L,R])g.quad(P(x,T,B),P(x,T,N),P(C,T+.337,N),P(C,T+.337,B),55,0xd7d4ca,7.539,2.191)
 F.box(C,T-.013,B,R-L,.162,.291,zinc)
}
function doors(g,F,d,detail){
 let K=d.gorzLabels
 // Oak folding leaves, transom and segmented canopy over the steps.
 F.box(C,3.825,20.248,7.416,.741,3.589,shaft)
 F.box(C,4.542,20.248,7.598,.105,3.753,zinc)
 for(let s of [-1,1])F.box(C+2.921*s,.21,20.06,.693,3.816,1.861,wall)
 if(!detail)return
 underside(g,F,C,3.826,20.248,7.416,3.589)
 steps(g,F,C,18.273,6.712,.619,3,3.651,0x92725f,zinc)
 let A=F.compose(C,18.218)
 A.panel(0,.394,0,4.728,3.196,deep)
 each(-2.307,2.307,4,(x,i,w)=>{
    A.box(x,.599,.055,w-.039,2.361,.098,oak)
    for(let s of [-1,1]){
       let u=x+s*(w*.227)
       for(let [y,h] of [[.752,.418],[1.274,1.502]]){
         A.box(u,y,.113,w*.37,h,.027,0x5c361f)
         A.box(u,y+.041,.139,w*.328,h-.076,.034,i%2?0x905637:0x865132)
       }
    }
    A.panel(x,2.989,.083,w-.082,.474,glass,-21)
    for(let s of [-1,1])A.tube([x+s*.345,3.025,.105],[x,3.408,.105],.017,steel,4)
    if(i===1||i===2){
       let u=x+(i===1?.381:-.381)
       A.box(u,1.526,.203,.041,.378,.129,yellow)
    }
 })
 for(let s of [-1,1]){
    flagStaff(F,C+3.157*s,4.038,22.079,s)
    F.box(C+3.239*s,.216,21.114,.397,3.685,.394,wall)
    F.pole(C+s*3.59,.094,21.838,3.936,.054,.06,zinc,6)
 }
 F.box(C,3.741,20.699,.657,.082,.177,0xffdbac,-19)
 F.panel(C-2.311,1.334,19.357,.529,.867,steel)
 F.panel(C-2.311,1.416,19.362,.422,.713,light)
 let G=F.compose(.984,19.406)
 G.box(0,1.238,0,.443,1.967,.119,0xd4bb95)
 G.box(0,2.64,.008,1.269,.302,.126,0xd4bb95)
 G.panel(0,2.669,.081,1.188,.24,0xffffff,K.mass)
 for(let i=0;i<6;i++)G.panel(0,2.429-.145*i,.077,.247,.037,0x6a543f)
 // Wheelchair ramp, handrails and platform return.
 for(let s of [-1,1]){
    let z=21.466+s*.941,u=-11.927
    for(let k=0;k<4;k++)F.pole(u+k*1.632,.064,z,1.041+k*.166,.024,.024,iron,5)
    for(let a of [.586,.92,1.078])F.tube([u,a,z],[-7.031,a+.498,z],.026,iron,5)
 }
 F.relief([[-11.964,-.655],[-11.964,.087],[-7.03,.582],[-7.03,-.657]],20.548,22.396,stone)
}
function aisles(g,F,d,detail){
 const E=11.412,t=16.993,D=-15.717,A=F.compose(E,.638,-Math.PI/2)
 let S=openwork(g,A,detail)
 each(-12.436,11.803,8,x=>S.recess(x,1.166,1.673,1.746,{bar:.066,depth:.192,frame:light,rim:shadow,edge:.038,glass,trans:0}))
 S.wall(-16.355,16.355,-.896,4.233,0xdfd7d1)
 A.box(0,.044,.022,32.704,.442,.063,shadow)
 A.box(0,4.19,.031,32.771,.125,.208,zinc)
 for(let u of [-15.566,-2.564,15.857])A.pole(u,.011,.094,4.221,.067,.067,iron,6)
 mass(g,F,8.806,-.968,16.019,5.201,5.729,2.048,wall)
 F.panel(6.676,-.603,D,15.27,4.826,wall,-37,3.491,1.18)
 coping(g,F,7.331,4.266,.617,7.996,32.791)
 mass(g,F,11.091,-.864,-11.893,5.903,5.034,7.559,wall)
 mass(g,F,5.74,-.889,-17.058,5.244,5.073,3.13,wall)
 // Attenuated glazing on the recessed sacristy.
 let Z=F.compose(4.104,14.934)
 Z.panel(0,-.725,0,4.27,4.934,wall,-37)
 Z.panel(.788,.512,.083,1.117,2.081,deep)
 Z.box(0,3.376,1.064,4.338,.438,2.451,wall)
 Z.box(0,3.783,1.064,4.526,.096,2.568,zinc)
 underside(g,Z,0,3.376,1.064,4.338,2.451)
 F.box(8.829,4.717,16.977,5.296,.113,.226,zinc)
 mass(g,F,-13.343,-.93,.491,3.968,5.101,23.931,chancel)
 for(let u of [-14.013,-12.686]){
    F.panel(u,1.215,12.473,.689,1.832,glass,-22)
    F.panel(u,1.214,12.486,.041,1.831,steel)
 }
 if(!detail)return
 for(let u of [7.651,8.816])F.pole(u,4.227,12.364,1.121,.133,.121,steel,7)
 let side=F.compose(-15.354,.377,Math.PI/2)
 for(let i=0;i<6;i++)side.panel(i*3.353-8.207,1.43,.011,1.534,1.567,glass,-22)
 Z.box(-.311,2.907,.127,1.549,.292,.219,black)
 Z.panel(-.311,2.953,.247,1.456,.189,0xffffff,d.gorzLabels.enter)
 Z.box(.937,1.321,.109,.047,.357,.101,silver)
 steps(g,F,4.141,14.955,4.269,.538,3,2.462)
 for(let s of [-1,1])F.box(4.141+s*2.091,-.237,16.461,.219,1.396,2.816,stone)
 F.box(8.972,1.469,17.119,2.747,1.846,.129,iron)
 F.panel(8.972,1.531,17.192,2.602,1.737,0x234363)
 F.panel(8.68,2.771,17.217,1.769,.322,0xffffff,d.gorzLabels.parish)
 for(let s of [0,1,2])F.panel(8.252+s*.679,1.796,17.207,.609,.87,s===2?0xe1d0b1:light)
}
function fence(g,F,d,detail){
 const z=29.887
 for(let [l,r] of gates){
    let n=Math.ceil((r-l)/2.936)
    if(g)F.box((l+r)*.5,-.439,z,r-l,.57,.181,shadow)
    fittedFence(g,d,F,l,z,r,z,n,1.706,(i,a,b)=>{
      const x=l+(r-l)*a,X=l+(r-l)*b
      for(let y of [.292,1.283])F.box((x+X)*.5,y,z,X-x,.044,.05,silver)
      for(let u of i===n-1?[x,X]:[x]){
        F.box(u,-.19,z,.087,1.741,.091,silver)
        F.pole(u,1.551,z,.155,.069,0,silver,4)
      }
      if(!detail)return
      each(x,X,13,(u,j,w)=>{
       F.box(u,.171,z,.018,1.301,.018,silver)
       if(!((i+j)%3)){
         F.panel(u,1.462,z+.006,.173,.018,silver)
         F.panel(u,1.472,z+.008,.026,.097,silver)
       }
       if(!(j%2))return
       for(let sign of [-1,1])for(let H of [.448,1.054]){
          let q=(s,y)=>[u+s*w*sign,y,z+.031]
          let points=[q(0,H-.131),q(.69,H),q(.581,H+.133),q(.191,H+.078)]
          for(let k=1;k<4;k++){
            let a=points[k-1],b=points[k]
            g.quad(F.P(...a),F.P(...b),F.P(b[0],b[1]+.027,b[2]),F.P(a[0],a[1]+.027,a[2]),19,silver)
          }
       }
      })
    },{radius:.089,strength:1.13})
 }
 for(let [x,z,D] of [[-5.927,29.845,1.443],[-2.389,29.839,1.518],[10.644,29.824,1.711],[15.138,29.851,1.732]]){
   fittedFence(g,d,F,x,z-D,x,z,1,1.51,()=>{
     for(let y of [.281,1.279])F.box(x,y,z-D*.5,.062,.047,D,silver)
     each(z-D,z,9,v=>F.box(x,.123,v,.023,1.387,.022,silver))
   },{kind:'brama',strength:.79})
 }
}
export function church(g,d,b,detail,f){
 let F=churchFrame(g)
 nave(g,F,detail);tower(g,F,detail);doors(g,F,d,detail);aisles(g,F,d,detail)
 timberCross(F,-12.918,-.091,24.392,6.078,2.394,0x613d29,.207)
 fence(g,F,d,detail)
 if(!detail)return
 for(let [u,v,U,V,w] of [[-16.395,24.703,18.964,24.703,10.631],[13.88,27.017,13.88,-7.977,5.164],[-3.837,29.62,-3.837,32.463,3.481],[12.879,29.65,12.879,32.462,4.512],[5.074,17.224,5.074,19.862,6.917]])paving(g,d,F,u,v,U,V,w,50,0xd2c6b7)
 park(g,d,F,cars)
 if(f)for(let [x,v,w,h] of [[-14.376,15.494,3.914,8.021],[-16.893,18.263,3.21,6.734],[18.976,6.723,2.76,4.966],[18.743,3.602,2.38,4.038],[18.974,.842,2.423,4.346]]){
    let [u,,z]=F.P(x,0,v)
    bush(f,u,d.ground(u,z)-.164,z,w,h,6,0xb1be9f)
 }
}
export function presbytery(g,d,b,detail){
 let F=churchFrame(g),x=19.694,z=-16.825
 for(let s of [-1,1]){
    let A=F.compose(x,z+s*10.969,s===1?0:Math.PI),B=F.compose(x+s*5.58,z,s===1?-Math.PI/2:Math.PI/2)
    for(let [a,w,n] of [[A,11.168,3],[B,21.94,6]]){
      elevation(g,a,-w*.5,w*.5,-.646,8.071,[[1.192,1.528,n,1.733],[4.819,1.448,n,1.733]],0xe3dbd7,detail)
      a.box(0,.042,.027,w,.419,.072,0xa69e95)
      if(detail)for(let u of [-w*.5+.191,w*.5-.191])a.pole(u,.084,.093,7.836,.068,.063,zinc,6)
    }
 }
 coping(g,F,x,8.089,z,11.319,21.949)
 F.box(x+.663,8.093,z-.92,.872,.667,.488,stone)
}
export function keeper(g,d,b,detail){
 let F=churchFrame(g)
 mass(g,F,21.411,-.546,25.612,4.021,3.858,7.578,0xd2cabb)
 F.box(21.411,3.278,25.612,4.158,.148,7.849,zinc)
 F.box(21.411,1.191,29.431,2.473,1.6,.096,light)
 F.panel(21.411,1.289,29.492,2.316,1.421,glass,-22)
 F.panel(21.411,1.277,29.508,.081,1.447,light)
 F.panel(21.411,2.863,29.491,2.487,.298,0xffffff,d.gorzLabels.cemetery)
 F.box(21.411,2.688,29.626,2.819,.079,.481,iron)
 let S=F.compose(23.478,25.612,-Math.PI/2)
 S.panel(.884,.137,0,1.087,2.068,deep)
 S.panel(-1.283,1.086,0,1.334,1.126,glass,-21)
}
