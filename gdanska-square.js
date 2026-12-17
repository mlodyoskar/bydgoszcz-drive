// Plac Wolności. The patterned promenade and five steel flower stands
// follow the layout after the refurbishment. Frame origin at the west door.
import {frame,lay} from './masonry.js'
import {arch} from './gothic.js'
import {each} from './gdanska-stone.js'
const flowerStands=[-17.86,-12.447,-7.034,7.034,12.447]
const canopy=0x342f2e,steel=0x595352,copper=0x8c7967
const plan=()=>frame(null,331.467,-193.876,2.129)
const standRow=8.14
export function attachGdanska(d){
 let F=plan()
 function line(u,v,U,V,kind,r){
   let [x,,z]=F.P(u,0,v),[X,,Z]=F.P(U,0,V)
   d.obstacle({x,z,X,Z,kind,r})
 }
 // Each wall uses the same local datum and dimensions as its mesh.
 for(let x of flowerStands){
   let r=1.838,y=standRow,m="kwiaciarnia"
   for(let j of [-1,1]){
     line(x-r,y+r*j,x+r,y+r*j,m,.064)
     line(x+r*j,y-r,x+r*j,y+r,m,.064)
   }
 }
 line(-2.401,2.125,2.401,2.125,"schody",.098)
 for(let s of [-1,1]){
   line(2.404*s,.32,2.404*s,2.146,"schody",.082)
   line(s*10.562,-3.645,s*10.562,-7.575,"schody",.091)
 }
 let C=frame(null,357.35,-261.3,Math.atan2(5,1.1))
 let [a,,b]=C.P(-2.039,0,1.743),[A,,B]=C.P(2.039,0,1.743)
 d.obstacle({x:a,z:b,X:A,Z:B,kind:"schody",r:.111})
 // Projecting column bases in front of Hotel Pod Orłem.
 let E=frame(null,250.25,-99.9,Math.atan2(31.2,-17.1))
 for(let s of [-1,1]){
   let [x,,z]=E.P(-4.14+s*1.386,0,.206)
   d.obstacle({x,z,kind:"kolumna",r:.456})
 }
}
// Hand-built posies. The open blossoms tilt outwards from the centre.
function bouquet(g,F,x,y,z,r,i,detail){
 let pink=[0xdf5362,0xf6c161,0xcf3640,0xf2e5de,0xd387ad,0xe29d3f]
 F.pole(x,y,z,.281,r*.51,r*.71,i%2?0x644531:0x9d7355,6)
 F.pole(x,y+.248,z,.063,r*.746,r*.756,0xb18a68,6)
 F.pole(x,y+.291,z,.218,r*.623,r*.957,0x405725,6)
 if(!detail)return
 for(let j=0;j<7;j++){
    let t=j*2.39,c=Math.cos(t),s=Math.sin(t),a=x+r*.759*c,b=z+r*.759*s
    let h=y+.534+.047*Math.cos(t*2),m=pink[(i+Math.floor(j/5))%pink.length]
    g.tri(F.P(x,y+.319,z),F.P(a+r*s*.523,h-.085,b-r*c*.502),F.P(a+.121*c,h+.022,b+.14*s),19,j%2?0x697731:0x535f32)
    let o=F.P(a,h+.078,b)
    for(let n=0;n<4;n++){
       let q=n*Math.PI*.5
       g.tri(o,F.P(a+.089*Math.cos(q),h,b+.089*Math.sin(q)),F.P(a-.089*Math.sin(q),h,b+.089*Math.cos(q)),19,m)
    }
 }
}
function flowerShop(g,F,i,detail){
 let h=2.686,r=1.824,w=r*2
 F.box(0,-.498,0,3.8,.603,3.813,0xbbb2a4,-34)
 F.box(0,.098,0,3.746,.078,3.733,copper)
 F.box(0,.183,-1.62,w,2.616,.342,0x564744)
 F.box(0,.189,.489,w-.252,.732,.647,0x553832)
 F.box(0,.913,.493,w-.185,.104,.741,copper)
 F.box(0,h,.019,w+.512,.142,w+.531,canopy)
 F.box(0,3.852,.011,.926,.096,.921,steel)
 F.poly([[-1.93,h,-1.935],[-1.93,h,1.935],[1.93,h,1.935],[1.93,h,-1.935]],steel)
 for(let j=0;j<4;j++){
    let Q=F.compose(0,0,j*Math.PI/2),A=Q.compose(0,r)
    Q.poly([[-2.176,h+.117,2.176],[2.176,h+.117,2.176],[.543,3.576,.543],[-.543,3.576,.543]],0xbcbfc2,-32,3.848)
    Q.tube([-2.176,h+.117,2.176],[-.543,3.576,.543],.039,canopy,4)
    Q.box(0,3.552,.528,1.093,.055,.067,canopy)
    Q.box(.446,3.549,.44,.037,.339,.039,canopy)
    A.box(-r,.116,0,.151,h,.154,canopy)
    A.box(0,h-.121,0,w,.136,.146,canopy)
    if(!detail){
      A.panel(0,.154,-.027,w,h-.171,0x604e46,-22,3,1)
      continue
    }
    if(j===2){
       A.panel(0,.164,.021,w,h-.152,canopy)
       for(let n=0;n<17;n++)A.panel(n*.208-1.653,.187,.041,.039,h-.329,steel)
       continue
    }
    each(-r,r,3,(x,b,u)=>{
       let a=x-u*.5,e=x+u*.5
       A.box(a,.188,0,.073,h-.17,.078,steel)
       A.box(a,1.835,0,.121,.121,.118,copper)
       A.box(a,.828,0,.106,.066,.109,copper)
       A.box(x,.948,0,u,.064,.071,steel)
       if(g.panes){
         g.panes.quad(A.P(a,.167,-.037),A.P(e,.167,-.037),A.P(e,h,-.037),A.P(a,h,-.037),19,0x7d7772)
       }else A.panel(x,.171,-.028,u,h-.251,0x67605b,-22)
       let p=arch(x,1.862,u*.5,.733,4),q=arch(x,1.862,u*.5-.079,.621,4)
       for(let k=1;k<p.length;k++)g.quad(A.P(...p[k-1],.014),A.P(...p[k],.014),A.P(...q[k],.027),A.P(...q[k-1],.027),19,steel)
    })
 }
 if(!detail)return
 F.box(0,2.524,0,1.333,.128,.537,0xf1d1a7,-19)
 F.box(0,.824,-1.41,3.33,.142,.713,0x704734)
 for(let j=0;j<5;j++)bouquet(g,F,.636*(j-2),1.007,.591,.248,i*3+j,true)
 for(let s of [-1,1]){
   F.box(1.34*s,.242,1.38,.71,.302,.71,0x5d4535)
   bouquet(g,F,s*1.335,.537,1.37,.327,i+(s<0?2:6),true)
 }
}
export function square(g,d,detail){
 if(!d.drawY)return
 let F=frame(g,331.467,-193.876,2.129)
 let X=(u,v)=>{let [x,,z]=F.P(u,0,v);return [x,z]}
 let base=g.base,pane=g.panes?.base
 if(detail){
   // Track the exact terrain under the sloping apron. The inlays are
   // dimensioned in paving modules, centred on the two principal axes.
   let stone=(u,v,U,V,w,t=.063,m=0xf5ebdf,k=14,s=1.16)=>lay(g,d,...X(u,v),...X(U,V),w,t,k,m,3.433,s)
   stone(-57,17.598,20,17.598,15.084)
   stone(-28.638,4.93,15.914,4.93,10.231)
   stone(-10.618,-2.628,10.651,-2.628,5.621)
   for(let s of [-1,1])stone(10.731*s,-8.948,10.731*s,.021,3.985)
   stone(-32.657,-41.936,-32.657,10.343,8.314)
   const ink=(u,v,U,V,w=.264)=>stone(u,v,U,V,w,.116,0x797875,14,.749)
   for(let v of [10.977,24.247])ink(-56.064,v,18.614,v,.173)
   for(let x of [-56.064,18.614])ink(x,10.914,x,24.311,.173)
   const motif=(x,z,r)=>{
     let d=r*.551,t=Math.min(.312,r*.116)
     for(let i of [-1,1])for(let j of [-1,1]){
       let a=x+d*.691*i,b=z+d*.691*j,h=d*.99
       for(let s of [-1,1]){
         ink(a+s*(h+t*.31),b-s*i*j*t*.31,a-s*t*.31,b+s*i*j*(h+t*.31),t)
         ink(a+s*(h+t*.31),b+s*i*j*t*.31,a-s*t*.31,b-s*i*j*(h+t*.31),t)
       }
     }
   }
   for(let [x,r] of [[-48.717,2.26],[-32.658,3.827],[-14.518,2.569],[.043,3.218],[13.091,1.979]])motif(x,17.582,r)
   for(let v of [-10.572,-30.887])motif(-32.648,v,2.6)
 }
 for(let [i,x] of flowerStands.entries()){
   let y=-Infinity
   for(let a of [-1,1])for(let b of [-1,1])y=Math.max(y,d.drawY(...X(x+1.79*a,standRow+1.79*b)))
   g.base=y+.012
   if(g.panes)g.panes.base=g.base
   flowerShop(g,F.compose(x,standRow),i,detail)
 }
 g.base=base
 if(g.panes)g.panes.base=pane
}
