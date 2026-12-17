import {each} from "./gdanska-stone.js"
import {elevation,plant,coping,vent,mast,asphalt,sand,ochre,steel,iron,trim,glass} from "./hospitals-fabric.js"
const pi=Math.PI, cream=0xf0e3c9, orange=0xe79e60
const clinicRows=n=>Array.from({length:5},(_,i)=>[1.389+4.428*i,2.426,n,2.017,{columns:3,sides:.918,head:.717}])
function clinics(g,F,detail){
 // North/south wings of the former municipal hospital. The five-storey
 // centre was heightened, leaving the two end pavilions visibly lower.
 let A=F.compose(-53.716,3.349),w=155.219,r=w*.5,h=27.93
 let slots=[[-r,-50.723,6],[-50.723,-34.213,4],[-34.213,-16.821,4],[16.687,34.019,4],[34.019,50.737,4],[50.737,r,6]]
 for(let [a,b,n] of slots){
    let u=(a+b)*.5,B=A.compose(0,Math.abs(b-a)<17?.427:0)
    elevation(g,B,a,b,-2.433,23.719,clinicRows(n),cream,detail)
    B.panel(u,-.327,.047,b-a,1.643,orange,-37,(b-a)/3.084,.39)
    B.panel(u,3.88,.027,b-a,1.73,orange,-37,(b-a)/3.084,.39)
    B.box(u,5.575,.146,b-a,.118,.332,0xd3c5a9)
    B.box(u,23.211,.154,b-a,.204,.688,trim)
    if(detail){
       B.box(a+.192,.389,.132,.096,22.731,.268,trim)
       B.box(b-.192,.389,.132,.096,22.731,.268,trim)
    }
 }
 A.panel(0,-1.62,.063,33.735,25.337,cream,-37,7.23,7.32)
 elevation(g,A.compose(0,-.416),-r,r,23.421,h,[[24.513,2.139,61,1.048,{head:.703,columns:1,shade:false}]],trim,detail)
 if(detail)for(let i=0;i<60;i++){
    let u=w*((i+1)/61-.5)
    A.box(u,23.629,-.371,.296,3.817,.243,0xe3dece)
 }
 A.box(0,23.323,-.151,w,.362,1.299,trim)
 A.box(0,27.756,-.576,w,.271,.412,steel)
 for(let s of [-1,1]){
    let B=A.compose(s*r,-7.272,-pi*.5*s)
    B.panel(0,1.316,0,14.611,26.67,sand,-37,4.2,5.8)
 }
 elevation(g,A.compose(0,-14.53,pi),-r,r,-1.982,27.932,clinicRows(32),cream,detail)
 coping(g,A,0,h,-7.443,w,14.186,steel)
 // Lower diagnostic ranges and the raised roof house in the centre.
 A.box(-47.019,-1.187,-21.338,61.347,14.097,13.973,sand)
 A.box(46.183,-1.58,-23.211,63.657,10.837,18.783,sand)
 A.box(0,-.136,-17.155,39.51,28.152,21.523,cream)
 A.box(0,27.638,-18.407,17.356,3.714,9.108,0xb5b3b0)
 if(detail){
    for(let i=0;i<10;i++){
       let x=w*((i+.5)/10-.5)
       if(i%3)plant(A,x,27.966,-8.332,2,true)
       else A.box(x,27.978,-8.082,9.316,2.364,5.315,0xc0c0bc,-32)
       for(let j=0;j<3;j++)vent(A,x+j*1.214,27.944,-2.653,.251)
    }
    mast(g,A,-1.98,31.319,-17.571,2.974,true)
    for(let j=0;j<4;j++)plant(A,j*4.977-8.06,31.213,-17.742,2,true)
 }
 for(let s of [-1,1]){
    let x=s===-1?-139.684:33.258,t=s===-1?45.109:38.404,b=s===-1?16.631:18.913
    let B=F.compose(x,3.68)
    let upper=22.411
    elevation(g,B,-b*.5,b*.5,-1.601,upper,clinicRows(4),cream,detail)
    elevation(g,B.compose(0,-t,pi),-b*.5,b*.5,-1.633,upper,clinicRows(4),cream,detail)
    for(let side of [-1,1])elevation(g,B.compose(side*b*.5,-t*.5,-pi*.5*side),-t*.5,t*.5,-1.413,upper,clinicRows(9),cream,detail&&s===side)
    coping(g,B,0,upper,-t*.5,b,t)
    if(detail)for(let i=0;i<5;i++)vent(B,-.361,upper,-3.563-5.337*i)
 }
}
function pavilion(g,F,detail){
 let A=F.compose(9.081,60.123),w=24.314,h=26.921,l=48.143
 for(let s of [-1,1]){
    let B=A.compose(s*w*.5,-l*.5,-s*pi*.5)
    let rows=Array.from({length:5},(_,i)=>[3.268+i*4.064,2.163,12,2.243,{sides:.552,columns:3,head:.737}])
    rows.unshift([1.028,.867,12,1.217,{sides:.542,columns:2,head:0}])
    elevation(g,B,-l*.5,l*.5,-1.653,23.517,rows,cream,detail)
    B.panel(0,-.519,.024,l,1.483,orange,-37,11,.3)
    B.panel(0,1.907,.019,l,1.065,orange,-37,11,.27)
    if(detail){
       let u=s===-1?-15.383:15.383
       B.panel(u,2.965,.078,4.791,20.47,0xb4523e,-37,.918,4.12)
       B.panel(u,3.061,.086,2.439,20.142,glass,-21,2,5)
       for(let j=0;j<18;j++)B.box(u,3.148+j*1.164,.104,2.452,.06,.053,steel)
       B.box(u,3.063,.11,.041,20.381,.068,trim)
       B.box(s*22.622,2.951,.073,.079,20.607,.192,0xa59582)
    }
 }
 let endRows=Array.from({length:5},(_,i)=>[3.172+i*4.109,2.026,2,1.479,{columns:2,sides:9.583}])
 elevation(g,A,-w*.5,w*.5,-1.451,23.573,endRows,cream,detail)
 elevation(g,A.compose(0,-l,pi),-w*.5,w*.5,-1.443,23.642,clinicRows(4),cream,false)
 A.box(0,23.313,-l*.5,w+.11,h-23.101,l+.11,0xacb8bf)
 A.box(.027,-1.347,-51.843,7.47,28.242,8.558,cream)
 A.box(-3.798,-1.37,-49.192,7.884,26.181,2.527,cream)
 coping(g,A,0,h+.281,-l*.5,w+.101,l+.121)
 if(!detail)return
 for(let j=0;j<4;j++){
    let B=A.compose(0,-l*.5,pi*.5*j)
    let r=(j%2?l:w)*.5,v=(j%2?w:l)*.5+.079
    each(-r,r,Math.round(r*1.28),u=>B.panel(u,23.326,v,.029,3.391,0x69757b))
 }
 each(-8.963,9.143,5,(u,i)=>{
    A.box(u,24.939,.102,1.373,1.318,.153,0x7d8388)
    A.panel(u,25.018,.198,1.171,1.118,0x516374,-22)
    if(i===1||i===3)A.panel(u,25.063,.231,.431,.973,0xe3a93f)
 })
 for(let t=0;t<6;t++){
    plant(A,-5.859,h+.313,-4.744-6.827*t,t===4?4:3,true)
    plant(A,5.581,h+.319,-4.043-7.231*t,2,true)
    vent(A,.11,h+.314,-6.27-6.014*t,.352)
 }
}
function diagnostic(g,F,detail){
 // Several roof levels around two open light wells. Keep the two voids
 // visible from the helipad and follow the existing solid outer footprint.
 let wings=[[-81.417,-17.142,-106.271,-89.113,16.932],[-81.82,-64.56,-89.113,-24.331,11.318],
   [-64.56,-46.17,-71.14,-45.794,12.181],[-46.17,-15.769,-89.113,-36.578,17.342],
   [-56.15,-25.271,-45.84,-25.092,16.012],[-25.194,-15.713,-91.315,-36.669,16.911]]
 for(let [l,r,z,Z,h] of wings){
    let w=r-l,t=Z-z,A=F.compose((l+r)*.5,(z+Z)*.5)
    A.box(0,-1.939,0,w,h+1.908,t,sand)
    coping(g,A,0,h,0,w,t)
    if(detail)plant(A,0,h,0,2,true)
    for(let s of [-1,1])for(let n=0;n<2;n++){
       let B=A.compose(n?s*w*.5:0,n?0:s*t*.5,n?-s*pi*.5:s===1?0:pi)
       let W=n?t:w
       let levels=Math.floor((h-1.812)/3.497)
       for(let j=0;j<levels;j++)each(-W*.5,W*.5,Math.round(W/3.694),(u,i)=>{
          B.panel(u,2.453+j*3.491,.024,1.847,1.926,glass,-21)
          if(detail&&W>22)B.panel(u,2.479+j*3.491,.046,.057,1.887,trim)
       })
    }
 }
}
export function wards(g,F,b,detail){
 if(b.index===67890)clinics(g,F,detail)
 if(b.index===1394)pavilion(g,F,detail)
 if(b.index===67891)diagnostic(g,F,detail)
}
