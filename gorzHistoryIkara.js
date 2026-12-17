// The corner of Ikara and Szubińska, including the club and the former
// hotel. Roof planes come from the national 3D building register. The
// three public approach gates, courtyard and workshop apron share one scale.
import {frame} from './masonry.js'
import {face} from './shell.js'
import {openwork,each} from './gdanska-stone.js'
import {elevation} from './hospitals-fabric.js'
import {line,mass,paving,underside} from './gorzHistoryLot.js'
import {overhead,parking,surfacePatch} from './gorzHistoryMzkYard.js'
import {pipe,bars} from './gorzHistoryOutdoors.js'
import {bush} from './wood.js'
const PI=Math.PI,R=PI/2
const club=g=>frame(g,-2431,1152,-.44099),apollo=g=>frame(g,-2457,1223,1.1289)
const pale=0xe6e5df,dust=0xd4d3cc,white=0xeae9e2,ash=0xa79d91,slate=0x5d6164,
   ink=0x3f454b,zinc=0x999e9d,brick=0x8c4a3e,graphite=0x494848,bronze=0x655947
const X=-34.658,L=-22.071,M=17.882,E=30.462,V=10.934,N=-9.648,T=.696,Z=-15.674,
  P=-17.531,C=15.112,D=18.451,B=68.48
const frontCar=[[-25.666,-15.754,-.676,2],[-22.717,-15.782,-.676,0],[-13.179,-15.86,-.677,0],[-7.766,-15.748,-.668,1],[13.233,14.141,-R,2]]
const southCar=[[-10.123,-20.56,PI,2],[-7.379,-20.639,PI,0],[-4.791,-20.465,-.027,0],[.716,-20.478,.074,2],[5.917,-20.497,PI,1],[8.614,-20.548,PI,0]]
const gates=[-15.56,-4.05,7.598]
const shafts=[[-31.424,4.36,12.284],[-18.146,-3.419,12.064],[-12.288,-3.294,12.11],[-12.281,-.743,12.191],[-2.231,-3.047,12.22],[2.194,-3.345,12.147],[12.417,-2.631,12.231],[19.853,4.191,12.315],[19.886,-4.566,12.379],[19.884,-12.1,12.028],[24.648,-12.177,12.179]]
const apron='#00ff00'
const stacks=Array.from({length:11},(_,i)=>[-23.385+4.557*i,i])
export function attachIkara(d){
 const F=club(null),A=apollo(null)
 d.buildings[63735].origin=B
 d.buildings[977].origin=68.72
 parking(null,d,F,frontCar)
 parking(null,d,A,southCar)
 for(let x of gates){
   let span=x===gates[1]?2.542:1.476
   overhead(d,F,x-span,-11.446,x+span,N+.017,B,4.784,4.991)
   line(d,F,x-span+.346,-10.511,x+span-.346,-10.511,.701,'schody')
 }
 line(d,F,22.764,11.599,25.58,11.599,.734,'schody')
 overhead(d,F,22.136,V,26.398,12.614,B,4.118,4.416)
 for(let [x,z,h] of shafts)overhead(d,F,x-.563,z-.379,x+.563,z+.379,B,10.369,h)
 line(d,A,-2.981,-8.302,2.973,-8.302,.516,'podest')
 line(d,A,-28.271,-.987,-28.271,.639,.415,'schody')
 overhead(d,A,-3.163,-8.801,3.073,-7.696,68.72,4.017,4.154)
 for(let [x] of stacks)for(let z of [-1.214,1.106])overhead(d,A,x-.388,z-.311,x+.388,z+.311,68.72,7.982,8.84)
 for(let [x,z,w,t] of supplies)line(d,A,x-w*.5+t*.32,z,x+w*.5-t*.32,z,t*.425,'palety')
 surfacePatch(d,F,[-35.147,-13.711,-30.526,-18.767,13.966,-18.123,13.966,-14.442,-27.317,-14.341,-34.969,-10.086],apron)
 surfacePatch(d,A,[-31.938,-12.48,-20.546,-22.098,13.515,-22.967,17.716,-14.173,28.763,-10.502,26.251,-7.617,-27.298,-7.615],apron)
}
function slab(g,d,b,m){
 for(let ring of d.shape(b).roof)face(g,ring,53,m,5.756)
}
function glassDoor(A,x,y,w,z=-.18){
 for(let s of [-1,1]){
    let u=x+s*w*.245
    A.panel(u,y+.105,z,w*.442,.394,ink)
    A.box(x+s*.11,y+.877,z+.095,.049,.692,.051,zinc)
    A.panel(u,y+1.411,z+.015,w*.416,.061,0xf6d9ac)
 }
}
function porch(g,d,A,y,w,detail,primary=true){
 let H=y+(primary?2.708:2.516),m=primary?ink:slate
 A.box(0,y-.418,.451,w-.385,.406,.928,ash)
 A.box(0,y-.062,.439,w-.361,.071,.951,0xb9b0a5)
 A.box(0,y-.546,1.096,w-.366,.374,.363,ash)
 A.box(0,y-.765,1.407,w-.373,.389,.326,ash)
 A.box(0,H,.79,w,.153,1.774,m)
 A.box(0,H+.152,.79,w+.021,.056,1.791,zinc)
 underside(g,A,0,H-.007,.792,w,1.774,0xcacbc6)
 if(!detail)return
 for(let s of [-1,1]){
    let x=s*(w*.5-.361)
    A.pole(x,y-.154,.82,1.081,.029,.029,ink,6)
    A.pole(x,y-.412,1.415,.944,.029,.029,ink,6)
    for(let i=0;i<2;i++){
      A.tube([x,y+.441+.477*i,.062],[x,y+.441+.477*i,.829],.028,ink,5)
      A.tube([x,y+.441+.477*i,.829],[x,y+.061+.477*i,1.446],.028,ink,5)
    }
    let U=s*(w*.5-.233)
    A.tube([U,H-.733,.067],[U,H-.041,1.232],.043,m)
 }
 for(let x of [-.792,.792])A.box(x,H-.069,.825,.569,.062,.141,0xffdda3,-19)
 if(primary){
   A.box(0,H+.251,.087,4.682,.777,.118,brick)
   A.panel(0,H+.281,.164,4.584,.721,0xffffff,d.gorzLabels.logistyk)
   A.box(w*.403,y+1.353,.072,.739,.427,.083,brick)
   A.panel(w*.403,y+1.372,.121,.718,.391,0xffffff,d.gorzLabels.brygada)
   let [X,,Z]=A.P(0,0,1.086)
   ;(g.bulbs??=[]).push({x:X,z:Z,y:g.base+H-.376,radius:5.046,strength:.657})
 }
}
function hall(g,d,A,l,r,top,n,detail,entry=false){
 let W=openwork(g,A,detail)
 each(l+.495,r-.495,n,(u,i,w)=>{
    if(entry&&i===1){
       W.recess(u,1.631,2.167,2.351,{depth:.241,bar:.075,edge:.066,rim:slate,frame:ink,trans:.768})
       if(detail)glassDoor(A,u,1.632,2.167)
    }else{
       W.recess(u,2.291,Math.min(w*.526,1.844),1.966,{columns:2,trans:.716,edge:0})
    }
    W.recess(u,6.488,Math.min(w*.524,1.872),2.153,{columns:2,trans:.72,edge:0})
 })
 W.wall(l,r,-.863,top-.072,pale)
 let w=r-l,x=(l+r)*.5
 A.panel(x,-.471,.012,w,1.956,ash,-34,w*.321,.721)
 A.box(x,top-.091,.017,w,.109,.189,slate)
 A.panel(x,5.116,.016,w,.111,dust)
 if(detail)pipe(A,l+.225,top,1.363,.144)
}
function ikaraWall(g,d,F,detail){
 let A=F.compose(0,V)
 hall(g,d,A,X,L,11.081,3,detail)
 hall(g,d,A,M,E,11.09,3,detail,true)
 porch(g,d,A.compose((E+M)*.5,0),1.631,4.262,detail,false)
 // Lower volume facing the common green. A shallow roof falls away from
 // the upper hall, and a continuous set of divided windows faces Ikara.
 let opt={sides:.628,edge:.217,columns:3,head:.716,ink:white}
 elevation(g,A,L,M,-.711,7.147,[[2.242,2.367,14,2.101,opt]],dust,detail)
 A.panel((L+M)*.5,-.621,.016,M-L,2.125,ash,-34,11.381,.652)
 A.box((L+M)*.5,7.074,.042,M-L,.124,.168,slate)
 A.box((L+M)*.5,5.16,.037,M-L,.1,.104,white)
 if(detail)for(let x of [L+.258,M-.247,-2.122])pipe(A,x,7.14,1.301,.127)
 let B=F.compose(0,T)
 B.panel((L+M)*.5,7.484,0,M-L,3.321,dust,-37,9.688,.784)
 B.box((L+M)*.5,10.694,.023,M-L,.127,.144,zinc)
 if(detail)for(let x of [-18.717,-11.661,-4.598,2.464,9.521,16.586]){
   B.box(x,8.941,.044,1.096,.521,.098,slate)
   for(let j=0;j<4;j++)B.panel(x,9.008+j*.113,.099,1.018,.037,zinc)
 }
 for(let x of [L,M]){
    let D=F.compose(x,T,x===L?-R:R),q=x===L?T-V:V-T
    D.poly([[0,7.393,0],[q,6.931,0],[q,11.069,0],[0,10.821,0]],pale,-37)
    D.poly([[0,10.714,.054],[q,10.993,.054],[q,11.123,.054],[0,10.834,.054]],slate)
 }
}
function foyer(g,A){
 A.panel(0,1.987,-4.314,5.117,3.073,0xcbbb9e,-37)
 A.box(0,1.926,-2.262,5.117,.151,4.118,0xad977f,-33)
 underside(g,A,0,4.733,-2.271,5.128,4.123,0xd3cbbc)
 for(let s of [-1,1]){
    A.box(s*2.559,2.064,-2.261,.113,2.71,4.15,ash,-37)
    A.box(s*1.737,2.076,-2.779,1.284,.474,.571,0x964f39,-33)
    A.box(s*1.737,2.551,-3.061,1.278,.439,.065,0x7f4030)
 }
 for(let x of [-1.579,0,1.579]){
    A.box(x,3.258,-4.212,1.061,1.129,.077,bronze)
    A.panel(x,3.321,-4.154,.964,1.002,0xb8c9c4)
    A.panel(x,3.355,-4.141,.886,.388,0x526e63)
    A.box(x,4.632,-2.298,.757,.105,.113,0xffddb4,-19)
 }
}
function szubinskaWall(g,d,F,detail){
 const A=F.compose(0,N,PI),W=openwork(g,A,detail),l=-C,r=-X,ext=10.609
 // The three cut-outs in the low boundary rail mark the access bays
 // serving the northern façade. Secondary entrances carry smaller hoods.
 let spans=[l,-gates[2]-1.984,-gates[2]+1.984,-gates[1]-2.674,-gates[1]+2.674,-gates[0]-1.966,-gates[0]+1.966,r]
 for(let i=0;i<7;i++){
    let left=spans[i],right=spans[i+1],x=(left+right)*.5,w=right-left
    if(i%2){
       let main=i===3,b=main?2.725:1.883
       W.recess(x,2.076,b,2.571,{depth:.247,bar:.073,edge:.074,frame:ink,rim:slate,columns:main?4:2,trans:.819,back:main?'clear':-21,glass:0x5f787f})
       W.recess(x,6.187,b,2.651,{depth:.202,bar:.071,edge:.068,frame:white,rim:dust,columns:main?3:2,trans:.661})
       if(detail){glassDoor(A,x,2.076,b);if(main)foyer(g,A.compose(x,0))}
       porch(g,d,A.compose(x,0),2.076,main?5.071:2.944,detail,main)
       if(detail)for(let s of [-1,1])A.box(x+s*(b*.5+.188),1.934,.057,.183,7.133,.182,0xc1bfb6,-37)
    }else{
       let n=i===6?6:2
       each(left+.172,right-.172,n,(u,j,w)=>{
         for(let h of [2.945,6.847])W.recess(u,h,Math.min(1.954,w*.718),2.131,{depth:.231,bar:.068,edge:0,frame:white,columns:2,trans:.717,style:((i+j)%3===1)?1:0})
         if(detail)for(let h of [2.945,6.847])A.box(u,h-.072,.049,Math.min(1.989,w*.753),.084,.173,zinc)
       })
    }
 }
 W.wall(l,r,-.632,ext,pale)
 A.panel((l+r)*.5,-.573,.017,r-l,2.54,ash,-34,(r-l)*.31,.722)
 A.box((l+r)*.5,ext-.069,.014,r-l,.094,.146,slate)
 if(!detail)return
 for(let u of [l+.235,r-.199,17.579,-5.671])pipe(A,u,ext,2.019,.15,zinc)
 // Direction board inside the pedestrian gate.
 A.box(3.873,5.943,.064,1.564,.203,.093,slate)
 A.panel(3.873,5.947,.123,1.526,.191,0xffffff,d.gorzLabels.s101)
 for(let x of gates)paving(g,d,F,x,-13.984,x,N,2,50,0xbeb0a2,.074)
}
function shortFront(g,d,F,detail){
 let A=F.compose(0,Z,PI)
 hall(g,d,A,-E,-D,10.499,3,detail)
 let B=F.compose(0,P,PI)
 elevation(g,B,-D,-C,-.468,10.413,[[2.114,2.928,1,1.807,{head:.766}],[6.862,2.171,1,1.805]],dust,detail)
 B.box(-(C+D)*.5,10.285,.031,D-C,.136,.181,zinc)
 B.panel(-(C+D)*.5,.117,.012,D-C,1.894,ash,-34,1,.571)
 B.box(-(C+D)*.5,5.6,.107,1.16,.649,.127,brick)
 B.panel(-(C+D)*.5,5.624,.179,1.129,.598,0xffffff,d.gorzLabels.s101)
 for(let [x,n,x2,b,y,t] of [[X,N,V,R,10.627,11.044],[E,Z,V,-R,10.504,11.112],[C,P,N,R,10.448,10.661],[D,P,Z,-R,10.448,10.516]]){
   let A=F.compose(x,0,b),s=b===R?1:-1,w=x2-n,l=s===1?n:-x2,r=l+w
   let windows=w>17?Math.round(w/3.441):w>4?2:0
   let rows=windows?[[2.591,1.931,windows,1.631],[6.641,2.032,windows,1.633]]:[]
   elevation(g,A,l,r,-.727,10.256,rows,dust,detail)
   let Y=s===1?y:t,H=s===1?t:y
   A.poly([[l,10.256,0],[r,10.256,0],[r,H,0],[l,Y,0]],dust,-37)
   A.poly([[l,Y-.09,.019],[r,H-.09,.019],[r,H+.033,.019],[l,Y+.033,.019]],slate)
   A.panel((l+r)*.5,.102,.017,w,1.638,ash,-34,w*.315,.567)
 }
}
function roofworks(F,detail){
 for(let [x,z,h] of shafts){
    F.box(x,10.286,z,1.009,h-10.443,.624,ash)
    F.box(x,h-.17,z,1.142,.17,.778,zinc)
    if(detail)F.box(x,h-.385,z,.784,.151,.647,ink)
 }
 if(!detail)return
 for(let i=0;i<16;i++){
   let x=X+2.335+3.954*i
   F.pole(x,10.526,-7.912,.42,.089,.092,slate,6)
   F.pole(x,10.942,-7.912,.063,.151,.026,zinc,6)
 }
}
export function logistyk(g,d,b,detail,f){
 const F=club(g)
 slab(g,d,b,0x84827c)
 ikaraWall(g,d,F,detail)
 szubinskaWall(g,d,F,detail)
 shortFront(g,d,F,detail)
 roofworks(F,detail)
 parking(g,d,F,frontCar,detail)
 if(!detail)return
 paving(g,d,F,-34.711,12.371,30.284,12.43,1.482,50,0xb1a99c,.065)
 paving(g,d,F,-27.172,-15.813,12.423,-16.048,4.763,50,0xaf8173,.061)
 paving(g,d,F,-37.753,-24.313,-37.718,13.759,1.661,50,0xb4a99e,.073)
 if(f)for(let i=0;i<22;i++){
    let u=-30.676+2.023*i
    if(gates.some(x=>Math.abs(x-u)<1.959))continue
    let [x,,z]=F.P(u,0,-11.317)
    bush(f,x,d.ground(x,z),z,2.271,1.177+.304*Math.sin(i),4,0x768944,i)
 }
}

// Ikara 18 retains the two narrow end windows, paired sashes, clinker
// strip at the stair, and red paved court of the former Apollo. A new
// low roof and materials behind it are visible on the latest orthophoto.
const AL=-27.74,AR=27.433,AT=-7.734,AV=7.087,AH=7.888
const supplies=[[16.32,21.082,3.588,2.273],[21.965,23.243,3.148,2.734],[24.722,17.716,3.172,2.377],[15.787,18.42,2.356,1.56]]
function apolloWall(g,d,F,detail,front){
 let A=front?F.compose(0,AT,PI):F.compose(0,AV),l=front?-AR:AL,r=front?-AL:AR
 let W=openwork(g,A,detail)
 const middle=front?-.237:.237
 for(let k=0;k<2;k++){
   let y=2.118+k*3.012
   for(let s of [-1,1]){
     let start=s<0?.117:-.06
     for(let j=0;j<10;j++){
       let x=s*(4.171+2.493*j+start),width=j>=8?.582:1.298
       if(j===9)x-=s*.29
       W.recess(x,y,width,1.427,{depth:.168,columns:j>=8?1:2,trans:0,edge:0,bar:.055,shadow:0xa6a196,frame:white})
       if(detail){
          A.box(x,y-.05,.019,width+.09,.051,.172,zinc)
          if(!k&&(j+s)%4===1)A.panel(x,y+.059,-.119,width-.093,1.307,0xb79571,-33,.527,.637)
          if(!k&&j===0)bars(A,x,y,-.021,width,1.425,zinc)
          if(j===2||j===7){
             A.panel(x-.154,y-.531,.021,.146,.436,0xbab5a8,-37)
             A.panel(x+.027,y-.267,.027,.221,.204,0xc3bfb6,-37)
          }
       }
     }
   }
   if(k===1||!front)W.recess(middle,y,2.372,1.416,{columns:3,trans:0,bar:.066,depth:.174,edge:0,frame:white})
   else W.recess(middle,1.503,2.08,2.369,{columns:2,trans:.476,depth:.192,bar:.079,edge:.079,rim:ash})
 }
 W.wall(l,r,-.415,AH,dust)
 if(front){
   for(let s of [-1,1]){
     A.panel(middle+2.105*s,4.163,.015,1.692,3.594,brick,-30,.545,1.148)
     A.panel(middle+2.196*s,1.612,.016,2.024,2.449,0xbeaa8c,-37,.684,.789)
     A.panel(middle+s*.484,1.573,-.127,.906,2.236,0xb39671,-33,.424,.821)
     A.box(middle+s*.102,2.257,-.057,.05,.498,.045,zinc)
   }
   A.panel(middle,4.163,.014,2.527,.963,brick,-30,.823,.31)
   A.panel(middle,6.566,.014,2.522,1.197,brick,-30,.818,.387)
   A.box(middle,4.017,.544,6.237,.124,1.126,slate)
   underside(g,A,middle,4.012,.548,6.24,1.107,ash)
   A.box(middle,.787,.357,5.879,.707,.831,brick)
   A.box(middle,1.44,.357,5.917,.061,.849,ash)
   A.box(middle,.72,.89,5.92,.632,.325,brick)
   A.box(middle,.664,1.201,5.906,.537,.325,ash)
   if(detail){
     for(let s of [-1,1]){
       let x=middle+s*2.821
       A.pole(x,1.47,.626,.894,.032,.032,zinc,6)
       A.pole(x,1.14,1.277,.882,.032,.032,zinc,6)
       A.tube([x,2.343,.083],[x,2.338,.63],.029,zinc)
       A.tube([x,2.338,.63],[x,2.009,1.281],.029,zinc)
       A.tube([x,3.557,.046],[x,4.011,.922],.039,zinc,5)
     }
     A.box(middle+1.611,2.723,.082,.518,.402,.084,slate)
     g.quad(A.P(middle+1.362,2.739,.132),A.P(middle+1.861,2.739,.132),A.P(middle+1.861,3.111,.132),A.P(middle+1.362,3.111,.132),d.gorzLabels.ikara18,0xffffff,.422,1,0,.289)
   }
 }
 A.panel((r+l)*.5,-.106,.013,r-l,1.511,slate,-34,(r-l)*.31,.514)
 A.box((r+l)*.5,AH-.147,.033,r-l+.086,.151,.261,metallic)
 if(detail)for(let x of [-21.113,-3.18,20.941])pipe(A,x,AH,1.101,.122,zinc)
}
const metallic=0x6a6b69
function apolloEnds(g,F,detail){
 for(let side of [-1,1]){
   let near=side<0,x=near?AL:AR,A=F.compose(x,0,-R*side),W=openwork(g,A,detail)
   let l=near?AT:-AV,r=near?AV:-AT
   if(near){
     W.recess(-.175,1.391,1.412,2.342,{depth:.179,frame:white,edge:.042,columns:1,trans:.351})
     if(detail)A.panel(-.175,1.477,-.112,1.303,2.106,0xc1a582,-33,.428,.792)
     for(let i=0;i<3;i++)A.box(-.177,.555,.192+.289*i,1.815,.844-.161*i,.315,brick)
   }
   for(let k=0;k<2;k++){
      let y=2.118+3.012*k
      for(let u of [-2.397,1.886])W.recess(u,y,.624,1.441,{columns:1,trans:0,edge:0,depth:.173,frame:white})
      if(k===1||!near)W.recess(-.213,y,1.415,1.45,{columns:2,trans:0,edge:0})
   }
   W.wall(l,r,-.179,AH,dust)
   A.panel((r+l)*.5,.131,.018,r-l,1.09,slate,-34,(r-l)*.328,.372)
   A.box((r+l)*.5,AH-.1,.027,r-l+.102,.102,.259,metallic)
   if(detail&&near){
     // Shallow variations in the old render left where the sign stood.
     A.panel(4.531,4.722,.014,3.984,1.552,0xd3cfc5,-37,1.361,.516)
     for(let u of [3.219,5.746]){
       A.tube([u,7.752,.098],[u,7.919,.621],.025,zinc)
       A.box(u,7.856,.623,.251,.108,.174,graphite)
     }
   }
 }
}
function suppliesYard(g,d,F,detail){
 for(let [x,z,w,t] of supplies){
   let [u,,v]=F.P(x,0,z),y=d.ground(u,v)-g.base
   F.box(x,y,z,w,.128,t,0x897150)
   F.box(x,y+.132,z,w-.132,1.248,t-.134,z>22?0xb68557:0xd9d3c4)
   if(!detail)continue
   for(let j of [-1,1])F.box(x+j*w*.291,y+.11,z,.067,1.304,t-.048,0x7d7a70)
   for(let j=1;j<5;j++)F.box(x,y+.149+j*.225,z,w-.111,.026,t-.121,ash)
 }
}
export function ikara18(g,d,b,detail,f){
 const F=apollo(g)
 slab(g,d,b,0x8c8b87)
 apolloWall(g,d,F,detail,true)
 apolloWall(g,d,F,detail,false)
 apolloEnds(g,F,detail)
 for(let [x,i] of stacks){
   for(let z of [-1.214,1.106]){
     if(!detail&&i%2)continue
     F.box(x,7.981,z,.634,.769,.476,ash)
     F.box(x,8.729,z,.775,.111,.612,zinc)
     if(detail)F.box(x,8.473,z,.456,.136,.487,graphite)
   }
 }
 parking(g,d,F,southCar,detail)
 suppliesYard(g,d,F,detail)
 if(!detail)return
 paving(g,d,F,-26.91,-8.827,26.572,-8.808,1.485,50,0x9b6551,.066)
 paving(g,d,F,-15.571,-20.56,13.348,-20.527,5.718,50,0xa68777,.079)
 for(let i=0;i<12;i++){
   let u=-15.528+2.622*i
   paving(g,d,F,u,-22.968,u,-18.231,.081,19,0xe0d4c7,.104)
 }
 if(!f)return
 for(let x of [-23.451,-20.911,-18.43,-11.859,8.869,10.433,17.414]){
    let [u,,v]=F.P(x,0,-8.512)
    bush(f,u,d.ground(u,v),v,1.927,1.167+.276*Math.cos(x),4,0x597346,x)
 }
}
