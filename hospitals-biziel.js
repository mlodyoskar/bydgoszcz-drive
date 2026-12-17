import {each} from "./gdanska-stone.js"
import {elevation,plant,coping,vent,mast,asphalt,sand,ochre,steel,iron,trim,glass,dark} from "./hospitals-fabric.js"
import {lettering} from "./hospitals-type.js"
import {windsock} from "./hospitals-deck.js"
const pi=Math.PI, cream=0xf1dfcb, yellow=0xe6b369, gold=0xf0c07a, pale=0xefd39a,
      green=0x38525b, base=0x8c4c36, silver=0x8b9ba2, graphite=0x42484f
const courses=(n,broad=false)=>{
 const options={columns:4,pair:2,head:.771,sides:.791,shade:true}
 return [[.304,1.139,n,1.848,{columns:2,head:0,shade:false}],
     [3.752,1.961,n,broad?2.708:2.432,options],[7.471,2.035,n,broad?2.708:2.432,options]]
}
function services(A,x,y,z,n){
 for(let j=0;j<n;j++){
    let u=x+j*.843
    A.box(u,y,z,.772,.56,.365,0xdfdfdf)
    A.disk(u,y+.288,z+.199,.221,0x798387,10)
    for(let i=0;i<5;i++)A.panel(u,y+.143+.074*i,z+.212,.359,.013,0xc0c6c7)
    for(let s of [-1,1])A.box(u+s*.254,y-.044,z,.062,.047,.448,iron)
 }
}
function riser(A,x,y,z){
 A.box(x,y,z,1.146,.847,.801,0xecce89)
 A.box(x,y+.792,z,1.343,.177,.924,base)
 for(let s of [-1,1])A.box(x+s*.241,y+.938,z,.308,.342,.387,0x683e33)
}
function clinicTower(g,F,detail){
 // The earlier ochre slab runs down the centre of the plan. Clinical
 // floors face east/west. A separate lift tower steps out on its west side.
 const A=F.compose(-50.991,4.846),w=17.846,t=92.497,h=27.724
 for(let s of [-1,1]){
    let B=A.compose(s*w*.5,0,-s*pi*.5)
    let rows=Array.from({length:7},(_,i)=>[2.616+i*3.51,1.944,25,2.111,{columns:2,head:.731,sides:1.398}])
    elevation(g,B,-t*.5,t*.5,-1.936,h,rows,gold,detail)
    let C=A.compose(0,s*t*.5,s===1?0:pi)
    let end=Array.from({length:7},(_,i)=>[2.694+i*3.524,1.967,1,2.278,{columns:2,head:.706,sides:7.39}])
    elevation(g,C,-w*.5,w*.5,-1.948,h,end,yellow,detail)
    for(let j=0;j<7;j++){
       C.panel(0,4.653+3.516*j,.022,2.239,j===6?1.961:1.487,cream,-37,.872,.563)
    }
    if(!detail)continue
    for(let i=0;i<8;i++){
       let x=-37.393+10.617*i
       let y=4.872+3.51*((i*3)%6)
       services(B,x,y,.177,i%2?2:1)
    }
    if(s===1){
       services(C,-3.18,13.269,.168,2)
       C.tube([-2.503,13.476,.311],[-3.034,12.232,.189],.024,iron)
       C.box(2.831,16.407,.041,.826,.384,.118,steel)
       for(let j=0;j<4;j++)C.panel(2.831,16.432+.079*j,.108,.736,.026,dark)
    }
 }
 coping(g,A,0,h,0,w,t,0x897d6d)
 A.box(-15.463,1.158,1.788,13.219,29.868,16.316,yellow)
 A.box(-16.053,1.608,3.664,14.387,29.579,9.362,0xeebc79)
 A.box(-20.549,1.893,4.262,4.678,28.963,8.782,0x9e9b91,53)
 A.box(-22.291,2.695,3.168,2.059,28.882,8.78,0xb7b8b2)
 coping(g,A,-15.521,31.336,1.831,13.214,16.727)
 if(!detail)return
 for(let i=0;i<10;i++){
    let v=-39.927+8.54*i
    plant(A,-2.935,h+.015,v,i%3?2:3,true)
    if(i%2)plant(A,3.917,h+.032,v,1,true)
    vent(A,4.038,h,3.289+v,.399)
 }
 A.box(-.188,h+.057,-2.385,.861,.998,83.074,iron)
 A.box(-.184,h+1.068,-2.417,.941,.137,83.134,steel)
 A.box(-2.774,h+.049,40.186,7.621,3.027,6.244,cream)
 for(let i=0;i<5;i++){
    let x=i%2?-6.613:4.021,z=[-38.522,-25.271,-9.434,16.745,36.57][i]
    mast(g,A,x,h,z,6.941+i*.482)
 }
 mast(g,A,-16.164,31.437,2.264,7.681)
 windsock(g,A,-.047,h,39.306,6.875,true)
}
// Two rows of broad, recessed, four-light windows with yellow dividing piers.
function emergencyFront(g,F,d,detail){
 const A=F.compose(-48.661,59.978,-.007),r=48.766
 let rows=courses(24,true)
 rows[0][3]=1.803
 rows[1][4].field=pale
 elevation(g,A,-r,r,-1.977,12.413,rows,cream,detail)
 A.panel(0,-.856,.021,2*r,1.134,base,-37,24,.261)
 A.panel(0,1.46,.029,2*r,2.248,base,-37,24,.521)
 A.panel(0,5.722,.029,2*r,1.738,cream,-37,24,.43)
 A.box(0,12.332,.023,2*r+.119,.133,.269,0x845d49)
 if(detail){
    each(-r+.791,r-.791,24,(u,i,w)=>{
       A.panel(u,3.683,.051,2.728,.051,0x84634f)
       A.panel(u,7.392,.041,2.761,.068,0x84634f)
       if(i%4===0){
          A.box(u-w*.5,.248,.082,.107,12.097,.126,0x978878)
          A.box(u-w*.5,11.876,.085,.219,.463,.193,0x847970)
       }
       if(i===2||i===7||i===19||i===21)services(A,u,6.221,.219,1)
    })
 }
 let name=(word,u,y,w,h,t)=>{
    lettering(g,word,x=>[A.compose(x+u,0),y,.184],w,h,graphite,detail,t,24)
 }
 name("SOR",-2.719,9.939,5.796,1.891,.105)
 for(let [word,y,w] of [["SZPITALNY",11.342,3.858],["ODDZIAŁ",10.634,3.272],["RATUNKOWY",9.975,4.463]])name(word,.834+w*.5,y,w,.471,.077)
 A.box(-21.133,10.392,.066,.829,1.121,.194,0x234586)
 lettering(g,"1c",x=>[A.compose(-21.133+x,0),10.741,.191],.484,.527,trim,false,.061,26)
 for(let s of [-1,1]){
    let B=F.compose(-50.034+s*11.965,59.984)
    B.box(0,2.913,.127,2.658,2.839,.387,0x45535d)
    B.panel(0,2.978,.338,2.337,2.638,glass,-21,2,1)
    B.box(0,2.967,.377,.074,2.652,.074,trim)
    B.box(0,5.079,.383,2.381,.074,.072,trim)
    B.box(0,5.787,.744,3.062,.137,1.689,steel)
    if(detail)B.panel(0,5.295,.448,1.485,.351,0xffffff,d.hospitalNames.emergencyRoom)
 }
}
// Original bay spans the footprint cutout at x -57...-43. The surveyed
// through lane at y 71.61 passes beneath the roof and the adjacent two bays.
function ambulanceHall(g,F,d,detail){
 let A=F.compose(-46.727,69.053,-.007)
 const l=-10.396,r=10.457,b=2.886
 let support=0x61737c,skin=0xdedbc8
 A.box(-3.409,2.554,-5.593,13.846,.341,7.274,0xaba9a4)
 A.box(-3.409,-.858,-7.001,13.317,6.853,4.913,0x969493)
 A.box(-3.38,2.88,-3.239,13.362,3.894,2.458,iron)
 A.panel(-3.382,2.978,-1.993,13.132,3.733,0xd1d2cd)
 A.panel(-3.382,5.831,-1.935,4.818,.623,0xffffff,d.hospitalNames.emergencyRoom)
 each(l,r,6,(x,i,w)=>{
    let L=x-w*.5,R=x+w*.5
    let B=A.compose(x,0)
    B.box(0,b,3.11,w,4.216,1.981,i<4?skin:0xe9ebed)
    B.panel(0,3.078,4.123,w-.262,3.911,i<4?0xb8bbac:0xd9dce1)
    B.box(0,7.052,.423,w,.228,8.734,graphite)
    B.box(0,7.222,.388,w,.067,8.761,0x636b72)
    B.box(0,7.028,4.697,w,.436,.117,0xc3c7c7)
    B.box(0,6.931,4.749,w,.093,.132,iron)
    if(!detail)return
    for(let j=0;j<4;j++)B.panel(0,3.961+j*.829,4.138,w-.222,.019,0x929e9d)
    B.panel(0,3.076,4.173,.053,3.921,0xb8bfbd)
    B.box(0,6.951,0,1.277,.112,.313,0xffedcc,-19)
    for(let j=0;j<13;j++)B.panel(w*(j/13-.5),7.076,4.761,.044,.379,0x8c999d)
    if(i<4){
       B.box(0,b,-1.997,w-.177,2.876,.156,0xced1d2)
       for(let j=1;j<24;j++)B.panel(0,b+.115*j,-1.891,w-.183,.016,0xb7baba)
       B.box(0,3.343,-1.887,w-.176,.099,.063,0xa54a3c)
    }
 })
 for(let j=0;j<=6;j++){
    let x=l+(r-l)*j/6
    A.box(x,2.866,4.246,.164,4.366,.247,support)
    A.box(x,7.281,.331,.197,.475,8.89,support)
    A.box(x,7.703,.321,.244,.092,8.938,0x72818a)
    A.box(x,2.893,2.225,.17,4.182,.215,support)
    A.box(x,2.883,-2.149,.168,4.163,.226,support)
    if(!detail)continue
    A.tube([x,6.743,4.326],[x,7.093,4.877],.051,iron)
    A.box(x,2.78,4.337,.346,.273,.369,0x425862)
 }
 A.box(0,2.439,3.812,r-l,.484,1.587,0x818e95)
 A.panel(-5.65,2.449,4.629,7.277,.409,0xffffff,d.hospitalNames.hearing)
 A.panel(2.579,2.449,4.635,8.922,.409,0xffffff,d.hospitalNames.medic)
 for(let s of [-1,1]){
    let B=A.compose(s<0?l:r,0,-s*pi*.5)
    B.panel(0,6.939,.066,8.993,.332,0x5d665f)
    B.panel(0,6.977,.149,2.004,.27,0xffffff,d.hospitalNames.height)
    B.box(1.789*s,2.973,.142,.182,1.166,.149,0xdfb146)
    B.box(-1.829*s,2.974,.139,.171,1.166,.146,0xdfb146)
    if(!detail)continue
    let [x,y,z]=B.P(0,6.683,0)
    ;(g.bulbs??=[]).push({x,z,y:y+g.base,old:false,radius:8.61,strength:1.291})
 }
}
function lowWings(g,F,detail){
 // Keep both courtyards open along the profiles of the ward blocks.
 const sections=[[-129.88,-113.12,-40.163,53.42,11.273],[-97.861,-79.688,-40.164,52.399,12.294],[-18.321,-.492,5.812,52.422,12.107]]
 for(let [l,r,z,Z,h] of sections){
    let A=F.compose((l+r)*.5,(z+Z)*.5),w=r-l,t=Z-z
    for(let s of [-1,1]){
       let B=A.compose(w*.5*s,0,-s*pi*.5)
       let n=Math.round(t/4.142)
       let rows=courses(n)
       elevation(g,B,-t*.5,t*.5,-1.362,h,rows,gold,detail)
       B.panel(0,1.47,.019,t,2.262,l<-60?base:pale,-37,t/4.183,.496)
       if(detail){
          B.box(0,6.511,.067,t,.074,.153,0xeecc93)
          each(-t*.5,t*.5,5,u=>B.box(u,.184,.076,.114,h-.018,.152,0x8c6e4c))
       }
       let C=A.compose(0,t*.5*s,s===1?0:pi)
       elevation(g,C,-w*.5,w*.5,-1.362,h,courses(3),cream,detail)
    }
    coping(g,A,0,h,0,w,t,0x835744)
    if(!detail)continue
    for(let i=0;i<t-6;i+=6.324){
       riser(A,-4.674,h,-t*.5+3.079+i)
       riser(A,4.812,h,-t*.5+3.079+i)
       if(l<-110){
          for(let s of [-1,1]){
             let v=i-t*.5+3.221
             A.box(s*1.713,h+.021,v,1.967,.372,5.712,0x81878d)
             for(let j=0;j<6;j++){
                let q=j*pi/6,Q=q+pi/6
                let P=(u,m)=>A.P(s*1.713+1.056*Math.cos(u),h+.326+.692*Math.sin(u),v+m)
                g.quad(P(q,-2.864),P(Q,-2.864),P(Q,2.864),P(q,2.864),-25,0xc1b8aa)
             }
          }
       }else if(i>10&&i<34)plant(A,.301,h,i-t*.5,2,true)
    }
 }
 F.box(-105.621,1.236,11.054,15.486,9.525,2.889,cream)
 F.box(-69.611,1.212,13.433,20.36,6.355,9.294,0xe4c181)
 F.box(-30.369,1.163,10.712,24.365,6.27,10.447,cream)
 F.box(-50.936,1.506,-51.246,17.619,6.991,23.338,cream)
 F.box(-77.773,1.424,-74.163,69.23,6.654,24.149,pale)
 coping(g,F,-77.773,8.148,-74.163,69.23,24.149,0x91694c)
 for(let s of [-1,1])for(let [x,z,r] of [[-77.782,s===1?-62.027:-86.254,34.579],[-30.368,s===1?15.96:5.446,12.417]]){
    let B=F.compose(x,z,s===1?0:pi)
    each(-r,r,Math.round(r*.592),u=>{
       B.panel(u,3.413,.046,1.96,2.149,glass,-21)
       if(detail){
          B.panel(u,3.436,.064,.073,2.179,trim)
          B.panel(u,5.041,.071,1.897,.063,trim)
       }
    })
 }
}
export function oldBiziel(g,F,d,detail){
 clinicTower(g,F,detail)
 emergencyFront(g,F,d,detail)
 ambulanceHall(g,F,d,detail)
 lowWings(g,F,detail)
 let A=F.compose(-48.693,56.097,-.007)
 A.box(0,12.211,-.074,97.3,.183,7.828,asphalt,53)
 for(let s of [-1,1])A.box(48.57*s,-1.238,0,.152,13.591,7.814,cream)
 elevation(g,A.compose(0,-3.914,pi),-48.629,48.629,-1.476,12.342,courses(22),cream,detail)
 if(!detail)return
 for(let i=0;i<15;i++){
    let x=-44.291+i*6.124
    riser(A,x,12.351,-1.252)
    if(i%3===0)plant(A,x,12.397,1.293,2,true)
 }
 A.box(0,12.321,.024,12.233,1.378,5.239,0xd8ad78)
 A.box(0,13.652,.02,12.434,.149,5.338,base)
 A.box(-4.121,12.632,2.813,67.829,.491,.648,steel)
}
