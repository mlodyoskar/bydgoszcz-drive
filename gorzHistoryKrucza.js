import {fittedFence} from './fittedFence.js'
// Krucza 5a, ZS 32. The 2024 city survey shows the existing panel
// joints, raised peach-coloured porch and the two different gym sides.
import {frame} from './masonry.js'
import {each,openwork} from './gdanska-stone.js'
import {elevation,coping} from './hospitals-fabric.js'
import {mass,underside,ground,open,line,paving,steps,flagStaff,park} from './gorzHistoryLot.js'
import {rails,schoolFence,crest,door,flowerbed} from './gorzHistorySchools.js'
import {pipe,schoolLamp,lowBench,bars,woodDoor} from './gorzHistoryOutdoors.js'
const school=g=>frame(g,-1344,1267,1.139),R=Math.PI*.5,H=13.143
const zinc=0x6a737c,plaster=0xb3b6b8,shadow=0x8c8d8a,patch=0x828580,green=0x2d7258,
      pale=0xe7e6df,peach=0xe4b287,iron=0x3e4447,basement=0xa7a7a4,beam=0x856149
const parked=[[-37.91,-11.762,0,2],[-9.516,-12.753,Math.PI,0],[-6.825,-12.741,Math.PI-.036,4],[-3.918,-12.612,.043,2],[4.723,-12.81,Math.PI+.09,1],[12.723,-12.819,-.014,0],[16.117,-12.741,Math.PI,3],[19.023,-12.917,Math.PI-.016,0],[22.09,-12.554,-.012,4]]
const fence=[[-15.975,-9.207],[-7.603,17.684],[19.327,48.923]]
function fixtures(g,d,F){
 for(let z of [16.583,23.658,30.612,37.741])lowBench(g,d,F.compose(-8.942,z,R),0,0,green,2.894)
 schoolLamp(g,d,F,-26.317,-13.159,5.119)
 schoolLamp(g,d,F,-9.237,27.529,7.595)
 park(g,d,F,parked)
}
function boundary(g,d,F,detail){
 for(let [l,r] of fence)schoolFence(g,d,F,-48.406+l*.006,l,-48.406+r*.006,r,detail,green)
 fittedFence(g,d,F,-36.039,-15.573,-24.12,-15.609,4,.52,(i,a,b)=>{
   const x=-36.039+11.919*a,z=-15.573-.036*a
   F.box(x,-.503,z,.077,.969,.065,green)
   F.box(x+1.49,.424,z-.004,2.98,.079,.077,green)
   if(i===3)F.box(-24.12,-.503,-15.609,.077,.969,.065,green)
 },{radius:.056,strength:.41})
}
export function attachKrucza(d){
 let F=school(null)
 open(d,F,74,(u,v)=>u>-48.81&&u< -47.88&&v>-16.15&&v<49.112)
 boundary(null,d,F,false)
 for(let [l,z,r,Z,w,m] of [[-30.222,-7.156,-13.319,-7.156,1.124,'budynek'],[10.624,-7.294,13.858,-7.294,1.159,'klatka schodowa'],[-15.898,-9.219,-15.898,-12.891,1.226,'schody'],[-29.834,-9.248,-14.116,-9.248,.902,'podest'],[-43.034,-4.081,-43.857,-4.114,.923,'schody']])line(d,F,l,z,r,Z,w,m)
 fixtures(null,d,F)
}
function courses(g,A,l,r,rows,detail,m){
 let width=2.238,cell=(r-l)/Math.max(1,Math.round((r-l)/width))
 let count=Math.round((r-l)/cell),args={sides:0,ink:pale,head:.238,columns:1,edge:.181,shadow}
 elevation(g,A,l,r,-.896,H,rows.map(([y,h])=>[y,h,count,1.547,args]),m,detail)
 A.panel((l+r)*.5,-.563,.017,r-l,.754,basement)
 if(!detail)return
 each(l,r,count,(x,i)=>{
    let a=x-cell*.5
    A.panel(a,.125,.019,.063,H-.171,patch,-37,1,H*.357)
    for(let [y,h] of rows){
      // A narrower opening sash, projecting head and drip rail.
      A.box(x,y+h+.021,.027,1.694,.055,.074,patch)
      A.panel(x-.004,y-.061,.028,1.695,.091,0xafafaa)
      A.panel(x+.309,y+h*.235,-.101,.057,h*.733,pale)
      if(i%4===0)A.panel(x,y-.154,.031,.74,.067,0x999994)
      let q=Math.sin(i*3.47+y*1.621),e=.34+.31*q
      g.quad(A.P(a-.05,y-.171,.024),A.P(a+.022,y-.147,.024),A.P(a+.048*e,y+e,.024),A.P(a-.089-.028*q,y+.224,.024),-37,0x828381)
      if(y>1)g.quad(A.P(x-.665,y-.112,.029),A.P(x-.63+e,y-.109,.029),A.P(x-.615+e*.49,y-.144,.029),A.P(x-.587,y-.227-.063*e,.029),-37,0x979795)
    }
 })
 for(let y of [1.773,5.33,8.739,12.211])A.panel((l+r)*.5,y,.022,r-l,.064,patch)
}
function entrance(g,d,F,detail){
 let A=F.compose(-21.457,-8.282,Math.PI),S=openwork(g,A,detail)
 // Offset main entrance to the left of the adjacent preschool windows.
 let x=-5.533
 for(let u of [-7.518,-3.074,-.856,1.385,3.682,5.892,8.102]){
    S.recess(u,2.594,1.548,2.051,{depth:.195,sill:.2,shadow:0xba8667,rim:0xe9c9ad,frame:pale,edge:.029,bar:.072,trans:.235})
    if(detail)bars(A,u,2.563,.054,1.538,2.064,0x8c8d7f)
 }
 S.recess(x,1.747,1.589,2.352,{back:detail?0:-22,depth:.213,edge:.076,rim:0x9c704c})
 S.wall(-8.968,8.975,-.632,5.273,peach)
 A.box(0,5.145,1.108,18.028,.168,2.495,beam)
 underside(g,A,0,5.145,1.108,18.028,2.495,0x846855)
 A.box(0,5.197,2.31,18.237,.144,.123,iron)
 for(let s of [-1,1])A.box(8.935*s,-.761,-1.053,.145,5.963,2.211,peach)
 A.box(-7.329,-.483,.839,3.349,2.228,1.882,0x807f79)
 A.panel(1.634,-.277,.112,14.536,1.934,0x55514d)
 for(let u of [-5.611,-2.433,.609,3.617,6.212,8.754])A.box(u,-.56,1.614,.185,2.218,.268,0x6a6964)
 A.box(0,1.617,.878,17.894,.13,1.913,0xbbafa4)
 if(!detail)return
 woodDoor(A,x,1.745,-.139,1.531,2.291)
 steps(g,A,x,1.647,2.537,1.749,10,.281,0x878785,green)
 for(let [a,b] of [[-8.912,x-1.153],[x+1.151,8.937]]){
    rails(A,a,1.739,b,1.739,1.743,1.743,green)
    each(a,b,Math.round((b-a)/.147),u=>A.panel(u,1.751,1.764,.018,1.061,green))
 }
 for(let s of [-1,1]){
    let u=x+s*1.153
    each(0,1,18,v=>A.tube([u,1.746-1.7*v,1.93+v*3.204],[u,2.728-1.7*v,1.93+v*3.204],.013,green,4))
    A.box(x+s*.963,4.676,.057,.835,.293,.074,0xa41818)
    A.panel(x+s*.963,4.731,.099,.797,.166,0xffffff,s<0?d.gorzLabels.sp61:d.gorzLabels.p24)
 }
 crest(A,x,4.283,.034,d.gorzLabels.zs32)
 A.panel(-8.671,4.562,.04,.441,.277,0xffffff,d.gorzLabels.no5a)
 A.box(-4.449,3.923,.063,.428,.357,.066,0x9e9592)
 A.panel(-4.449,3.946,.1,.327,.256,pale)
 A.box(x,4.973,1.653,.836,.08,.251,pale,-27)
 flagStaff(A,-4.324,4.237,.134,-1)
}
function staircase(g,F,detail){
 let A=F.compose(12.139,-8.378,Math.PI),m=0xd4dae2
 for(let s of [-1,1])A.box(s*2.514,-.693,-1.074,.133,14.334,2.218,m)
 for(let x of [false,true]){
    let B=x?F.compose(-17.05,6.712):A
    elevation(g,B,-2.564,2.564,x?4.738:-.723,x?H:13.578,(x?[5.108,8.732]:[.742,4.813,8.855]).map(y=>[y,x?3.238:3.451,1,3.92,{head:.39,columns:4,edge:.227}]),x?plaster:m,detail)
    for(let y of x?[5.108,8.732]:[.742,4.813,8.855])B.box(0,y+2.231,-.123,3.94,.075,.089,pale)
 }
 A.box(0,13.51,-1.11,5.29,.194,2.401,zinc)
}
function grounds(g,d,F,detail,f){
 boundary(g,d,F,detail)
 if(!detail)return
 for(let [u,v,U,V,w,t,c] of [[-39.212,-12.427,26.06,-12.451,7.376,50,0xaba7a2],[-44.879,-10.475,-35.405,-14.145,2.051,50,0xd3cfc6],[-35.901,-14.541,-12.163,-14.472,2.08,50,0xd8cdbe],[-15.922,-8.193,-15.93,-15.489,3.141,50],[-6.256,12.916,-6.239,42.537,8.035,50,0xd0ceca],[-35.046,9.738,-34.715,25.322,22.404,50,0xb7b8b2]])paving(g,d,F,u,v,U,V,w,t,c,.047)
 fixtures(g,d,F)
 flowerbed(g,d,F,f,-23.547,-11.847,4.075,2.618,0xa3958d)
}
export function school61(g,d,b,detail,f){
 let F=school(g),front=F.compose(0,-6.213,Math.PI),back=F.compose(0,6.683)
 let upper=[[6.079,1.978],[9.568,1.957]],lower=[[.206,1.234],[2.539,2.028],...upper]
 courses(g,front,-32.157,-14.669,lower,detail,plaster)
 courses(g,front,-9.599,12.477,lower,detail,plaster)
 courses(g,front,12.477,30.412,upper,detail,plaster)
 courses(g,back,-30.417,-19.58,lower,detail,0xcec3a9)
 courses(g,back,-14.521,32.148,lower,detail,0xcec3a9)
 for(let s of [-1,1]){
    let A=F.compose(s<0?-30.401:32.143,.238,-R*s)
    A.panel(0,-.796,0,12.951,H+.797,plaster,-37,3,3.27)
    for(let j of [-3.627,0,3.627])A.panel(j,.258,.019,.053,H-.274,patch)
 }
 coping(g,F,.874,H,.238,62.567,12.896,iron)
 entrance(g,d,F,detail)
 staircase(g,F,detail)
 if(detail){
    for(let A of [front,back])for(let u of [-29.823,-18.201,-1.211,9.035,24.263,30.261]){
       if(A===front&&u>30.1)continue
       pipe(A,u,H+.039,A===front&&u>11?5.326:.283,.128,zinc)
    }
    for(let [u,v,w,h] of [[-25.091,.39,1.051,1.871],[-29.697,-4.424,.867,1.527],[11.668,-4.318,.701,.456],[13.497,-4.627,.711,.466],[-8.336,.561,1.209,.613],[23.224,3.479,.921,.535]]){
       mass(g,F,u,H,v,w,h,.772,0xaaa79f)
       F.box(u,H+h,v,w+.181,.135,.904,iron)
    }
 }
 grounds(g,d,F,detail,f)
}

// East wall has ten gridded full-height lights. West wall facing
// Jaskółcza has high clerestory lights above the internal backboards.
function hall(g,F,detail){
 let A=F.compose(-17.008,31.274,-.006),l=5.766,t=11.464,h=6.874
 let top=6.592
 for(let s of [-1,1]){
    let B=A.compose(s*l,0,-s*R),C=A.compose(0,s*t,s>0?0:Math.PI),S=openwork(g,B,detail)
    let y=s<0?4.278:2.273,height=s<0?1.641:3.251
    each(-10.804,10.804,10,(x,i)=>{
      S.recess(x,y,1.475,height,{edge:.041,rim:0xc2bbb1,shadow,columns:2,trans:s<0?.49:.66,frame:pale,back:detail?'clear':-21,depth:.282})
      if(detail&&s>0){
        B.panel(x,y+height*.329,-.211,1.477,.059,pale)
        bars(B,x,y,.074,1.467,height,0x726f67)
      }
    })
    S.wall(-t,t,-.639,top,0xcac1ae)
    C.panel(0,-.719,0,2*l,h+.72,0xc3bbaa,-37,3,2)
    B.panel(0,-.377,.028,2*t,2.447,0xdedbd4,-37,5,1)
    C.box(0,6.737,0,2*l+.211,.191,.185,iron)
    C.box(l-.07,-.41,0,.191,h+.436,.224,0x9f9993)
    if(s>0){
       C.box(3.012,.351,.049,1.289,2.273,.114,zinc)
       C.panel(3.012,.411,.113,1.138,2.139,pale)
       C.box(2.492,1.452,.17,.103,.057,.063,iron)
       C.box(3.012,-.231,.266,1.567,.638,.574,0x929192)
    }
    if(detail)for(let u of [-10.994,10.996])pipe(B,u,top+.176)
 }
 coping(g,A,0,top,0,l*2,t*2,zinc)
 if(!detail)return
 // Court, backboards and perforated steel beams visible through the glazing.
 A.box(0,.419,0,11.488,.078,22.871,0xb8895b,-33)
 underside(g,A,0,6.433,0,11.462,22.774,0xc9c6be)
 for(let s of [-1,1]){
    let B=A.compose(0,t*s,s>0?Math.PI:0)
    B.box(0,3.719,.786,1.88,1.083,.062,pale)
    B.box(0,3.906,.815,.642,.447,.045,0x8e5147)
    B.box(0,3.956,.857,.548,.349,.029,0xe7dcd0)
    B.box(0,3.711,1.193,.531,.074,.494,0x9e442a)
    B.box(0,.519,.23,3.852,2.246,.366,0x773b38)
    B.box(0,.499,3.781,3.106,.02,6.842,0x714338)
 }
 for(let z=-10.117;z<10.465;z+=2.267){
    A.box(0,5.866,z,11.472,.545,.154,pale)
    A.box(0,5.84,z,11.486,.068,.299,pale)
    each(-5.448,5.448,14,x=>{
       for(let s of [-1,1])A.disk(x,6.125,z+s*.082,.182,0x888884,8)
    })
 }
}
export function school61Annex(g,d,b,detail){
 let F=school(g)
 if(b.index===5832)return hall(g,F,detail)
 let west=b.index===5830
 let A=west?F.compose(-36.189,-3.013,.003):F.compose(-17.18,13.139,-.006)
 let w=west?11.699:9.928,t=west?10.866:13.373,h=west?5.363:4.786
 for(let s of [-1,1]){
    let B=A.compose(s*.5*w,0,-s*R),C=A.compose(0,t*.5*s,s<0?Math.PI:0)
    let m=west?plaster:0xd9d3ba
    if(west&&s<0){
       elevation(g,B,-t/2,-2.631,-.781,h,[[2.415,1.837,1,1.659]],m,detail)
       elevation(g,B,.241,t/2,-.781,h,[[2.415,1.837,2,1.628]],m,detail)
       B.panel(-1.203,-.781,0,2.89,h+.781,m,-37)
       woodDoor(B,-1.206,.572,.043,1.692,2.246)
       B.box(-1.206,3.278,.757,2.603,.156,1.787,iron)
       underside(g,B,-1.206,3.278,.757,2.603,1.787)
       steps(g,B,-1.202,.021,1.926,.548,3,1.447,0x999890,green)
       if(detail)crest(B,.143,1.678,.061,d.gorzLabels.p24)
    }else if(!west){
       elevation(g,B,-t/2,t/2,-.745,h,[[1.617,1.778,5,1.622,{head:.257}]],m,detail)
       let x=s<0?5.169:-5.176
       B.box(x,.217,.092,2.849,3.28,.327,m)
       door(B,x,.398,.27,1.699,2.372,green)
       B.box(x,3.183,.827,3.009,.155,1.747,zinc)
       underside(g,B,x,3.183,.827,3.009,1.747)
    }
    if(west)elevation(g,C,-w/2,w/2,-.718,h,[[.345,.953,4,1.217],[2.619,1.824,5,1.569,{head:.241}]],m,detail)
    if(detail)pipe(B,-t*.5+.171,h)
 }
 coping(g,A,0,h,0,w,t,zinc)
}
