// Mali Odkrywcy on the edge of Skwer 16 Pułku Ułanów Wielkopolskich.
// The 1967 building is empty during the retrofit commissioned in Dec 2026.
// Preserve the glass block return, covered terrace and six surveyed roofs.
import {frame} from './masonry.js'
import {face} from './shell.js'
import {sides} from './gorzFlatsShell.js'
import {openwork,each} from './gdanska-stone.js'
import {line,mass,open,ground,paving,steps,underside} from './gorzHistoryLot.js'
import {overhead,surfacePatch} from './gorzHistoryMzkYard.js'
import {schoolFence,crest,playground,attachPlay} from './gorzHistorySchools.js'
import {pipe} from './gorzHistoryOutdoors.js'
import {bush} from './wood.js'
const F34=g=>frame(g,-2103,851,-.42229)
const base=70.6,cream=0xe5cc9d,honey=0xd4b474,plinth=0x9a8b79,zinc=0xb4b5ad,iron=0x706966,shade=0x4c4943,slate=0x666765,
 red=0x94513d,blue=0x516a72,white=0xe9e5d9
const fence=[[-15.72,-21.683,-6.47,-20.908],[-4.921,-20.763,23.49,-17.719]]
const play=F=>F.compose(-3.728,41.677,.821)
const staging=F=>F.compose(15.076,9.791,-Math.PI/2)
function boundary(g,d,F,detail){
 const B=F.compose(-5.6955,-20.8355,Math.PI+Math.atan2(.145,1.549))
 // The notice is fixed to the last bay on the left. The intercom and
 // handle travel with the narrow leaf, so neither floats over the breach.
 for(let [k,a] of fence.entries()){
   const n=Math.ceil(Math.hypot(a[2]-a[0],a[3]-a[1])/2.63)
   schoolFence(g,d,F,...a,detail,0x485344,1.567,'ogrodzenie',i=>{
     if(k===0&&i===n-1)B.panel(1.944,.707,.068,2.194,.782,0xffffff,d.gorzLabels.retrofit)
   })
 }
 schoolFence(g,d,F,-6.47,-20.908,-4.921,-20.763,detail,0x536152,1.57,'furtka',()=>{
   B.box(-.728,-.071,.103,.119,1.629,.105,shade)
   B.panel(-.728,1.147,.167,.101,.224,0xababab)
   B.box(.586,.875,.076,.188,.034,.077,0xb7b8b2)
   B.tube([-.685,.158,.031],[.722,1.488,.031],.026,0x475343,4)
 })
}
export function attachDmowskiego(d){
 const F=F34(null)
 open(d,F,62,(x,z)=>z>-22.087&&z< -17.394&&x>-14.1&&x<18.644)
 boundary(null,d,F,false)
 line(d,F,-23.943,12.481,-23.943,12.481,.093,'filar')
 line(d,F,-18.427,12.481,-18.427,12.481,.093,'filar')
 line(d,F,-7.635,-.762,-5.572,-.762,.906,'schody')
 line(d,F,-.579,-11.281,-.579,-9.455,.913,'schody')
 line(d,F,13.553,-4.794,13.553,-3.363,.42,'schody')
 line(d,F,-17.621,11.876,14.701,11.876,1.016,'taras')
 line(d,F,15.596,2.218,15.596,9.859,.566,'rusztowanie')
 line(d,F,19.584,-12.558,19.584,-8.742,.638,'materiały')
 overhead(d,F,-24.666,6.413,-17.913,12.803,base,3.713,4.087)
 overhead(d,F,-8.331,-1.839,-4.881,.151,base,3.184,3.474)
 overhead(d,F,14.984,2.122,16.181,9.916,base,2.088,5.104)
 surfacePatch(d,F,[-7.311,-20.848,.519,-20.013,.448,-7.257,-3.832,-7.236,-5.311,-8.395,-7.16,-11.212],'#00ff00')
 surfacePatch(d,F,[13.346,-7.002,21.216,-7.168,35.226,8.335,29.921,12.816,18.212,1.988,13.348,.027],'#00ff00')
 attachPlay(d,play(F),0,0)
}
function door(g,A,W,x,w,h,y,detail){
 W.recess(x,y,w,h,{columns:2,trans:.805,edge:.051,depth:.511,shadow:0xbda577,rim:white,frame:0xe9e2d3,bar:.091,back:-22})
 if(!detail)return
 for(let s of [-1,1]){
    A.panel(x+s*.246*w,y+.087,-.431,.46*w,.543,white)
    A.box(x+s*.103,y+.887,-.383,.039,.398,.119,iron)
 }
 A.box(x-w*.5-.098,y+1.236,.051,.157,.23,.076,shade)
}
function wall(g,d,A,i,w,h,detail){
 // Indices identify the fourteen surveyed ground wall runs of this parcel.
 const W=openwork(g,A,detail)
 const window=(x,b,n=2,y=1.374,t=2.008)=>{
    W.recess(x,y,b,t,{depth:.208,columns:n,trans:.75,edge:0,shadow:0xb9976c,frame:white,bar:.071,back:-22})
    if(!detail)return
    A.box(x,y-.07,.031,b+.151,.071,.192,0xa69b87)
    for(let j=0;j<n;j++){
       let u=x+b*((j+.5)/n-.5)
       A.panel(u,y+.098,-.144,b/n-.149,.463,0xb7b0a1)
       for(let p=0;p<4;p++)A.panel(u+b/n*(.183*p-.267),y+.122,-.132,.047,.431,0xcac0af)
    }
 }
 if(i===1||i===2||i===5||i===6||i===7||i===12){
    let n=[0,3,2,0,0,5,2,1,0,0,0,0,3][i]
    each(.363,w-.363,n,(x,j,b)=>window(x,b*.718,i===5?2:3,i===6?1.856:1.381,i===6?1.421:1.976))
 }
 if(i===3)window(w*.5,6.592,5)
 if(i===4){
    door(g,A,W,6.897,2.118,2.519,.625,detail)
    for(let x of [2.83,10.587])window(x,3.329,3)
    if(detail)steps(g,A,6.897,-.368,2.824,.664,3,1.016)
    else A.box(6.897,0,.721,2.824,.65,1.427,0xaaa79a)
    A.box(6.898,3.211,.897,3.639,.206,1.923,honey)
    underside(g,A,6.897,3.209,.897,3.638,1.923)
    A.panel(6.864,3.413,.067,3.961,.662,0xffffff,d.gorzLabels.explorers)
    if(detail){
       crest(A,5.329,2.141,.088,d.gorzLabels.p34,d.gorzLabels.no11)
       A.box(6.892,3.167,.531,.815,.047,.318,white)
    }
 }
 if(i===8){
    for(let j=0;j<4;j++){
       let u=4.058+j*8.116
       window(u-.647,5.347,4,1.434,2.119)
       door(g,A,W,u+2.754,1.099,2.748,.809,detail)
       if(detail)A.box(u+3.631,.689,.077,.297,3.488,.163,honey)
    }
 }
 if(i===9){
    // Recess the service landing. The last mapped driveway vertex must
    // retain the full turning clearance next to the kitchen door.
    door(g,A,W,4.14,1.698,2.387,.5,detail)
    window(1.411,1.677,2,1.714,1.42)
    A.box(4.128,3.105,.478,2.381,.172,1.159,iron)
    underside(g,A,4.128,3.103,.478,2.381,1.159)
    for(let k=0;k<3;k++)A.box(4.141,-.507,.134+.268*k,1.961,.884-.142*k,.272,0x948a7b)
    A.panel(5.347,1.765,.066,.566,.32,0xffffff,d.gorzLabels.no11)
 }
 if(i===11){
    door(g,A,W,.796,.879,2.53,.61,detail)
    window(2.859,2.321,5,.984,2.633)
    if(detail){
       for(let j=0;j<13;j++)A.panel(.791,.69+.163*j,-.352,.764,.167,0xab7b42)
       for(let j=0;j<12;j++)A.box(2.861,.971+.221*j,-.132,2.321,.034,.078,0x828381)
    }
 }
 if(i===13){
    door(g,A,W,3.631,1.873,2.48,.572,detail)
    window(1.342,1.538)
    window(7.114,3.133,3)
    window(11.262,3.481,3)
    if(detail)steps(g,A,3.629,-.364,2.474,.631,3,1.059)
    else A.box(3.629,0,.759,2.474,.628,1.461,0xaaa79a)
    A.box(3.622,3.157,.641,2.784,.152,1.568,honey)
    underside(g,A,3.622,3.153,.641,2.784,1.568)
    A.panel(2.295,1.795,.071,.831,.388,0xffffff,d.gorzLabels.p34)
 }
 W.wall(0,w,-1.19,h,cream)
 A.panel(w*.5,-.731,.013,w,1.208,plinth,-34,w*.294,.376)
 if(detail)A.box(w*.5,h-.198,.054,w,.174,.207,honey)
 A.box(w*.5,h-.059,.121,w+.033,.072,.237,iron)
 if(detail&&w>4.77)pipe(A,.274,h-.116,.255,.151,0x776b61)
}
function oldTerrace(g,d,F,f,detail){
 // A shallow drop in front of the high clerestory. Separate inclined
 // glass props and mullions span the 32 m long bank of playroom windows.
 let A=F.compose(-1.233,9.126,-.00272)
 each(-15.725,15.912,8,(x,j,b)=>{
    A.box(x,4.716,.053,b-.116,1.109,.086,white)
    A.panel(x,4.783,.106,b-.24,.972,0x55616b,-22,3)
    if(detail)for(let s of [-1,1])A.box(x+b*.159*s,4.761,.119,.067,1.022,.052,white)
 })
 F.box(-1.394,-.322,11.841,32.469,1.117,2.103,0xaaa79b,-34)
 for(let x of [-23.943,-18.427])for(let z of [6.821,12.481]){
    F.pole(x,.012,z,3.98,.062,.062,red,8)
 }
 F.box(-21.291,3.842,9.627,6.752,.173,6.404,white)
 underside(g,F,-21.291,3.839,9.627,6.752,6.404,0xc1bcae)
 if(!detail)return
 for(let z of [6.769,12.558]){
    F.tube([-24.553,3.662,z],[-17.877,3.662,z],.05,red,5)
    for(let i=0;i<16;i++){
       let x=-24.553+i*.417
       F.tube([x,i%2?3.664:3.863,z],[x+.417,i%2?3.864:3.666,z],.026,red,4)
    }
 }
 for(let x of [-10.859,5.512]){
    for(let i=0;i<3;i++)F.box(x,-.063,13.011+.284*i,3.174,.709-.157*i,.293,0xb8ab94)
 }
 for(let s of [-1,1]){
   let x=s===-1?-22.185:-20.447
   for(let z of [9.136,10.091])F.box(x,.237,z,.462,.302,.87,0x9c5e3e)
   if(f)for(let j=0;j<2;j++){
      let [u,,v]=F.P(x,0,9.149+.954*j)
      bush(f,u,g.base+.496,v,.863,.37,4,0x788647,j)
   }
 }
 paving(g,d,F,-24.888,10.149,-17.681,10.149,6.951,50,0xc6beb1,.071)
}
function stagingWorks(g,d,F,detail){
 // Keep the 1967 façade during the first stages of the works.
 let A=staging(F)
 if(!detail){
    for(let i=0;i<4;i++)A.box(i*2.489,-.079,.977,.117,5.114,.102,zinc)
    for(let h of [2.171,4.114])A.box(3.735,h,.543,7.435,.13,1.034,0x987742)
    A.panel(3.676,2.559,1.111,3.047,.687,0xffffff,d.gorzLabels.retrofit)
    return
 }
 for(let i=0;i<=3;i++)for(let v of [.076,.974]){
    let u=i*2.489,h=ground(d,A,u,v,g.base)
    A.box(u,h-.05,v,.276,.124,.324,shade)
    A.pole(u,h+.015,v,5.095-h,.041,.041,zinc,6)
    if(detail)for(let y of [2.182,4.104]){
       A.pole(u,y-.188,v,.162,.062,.062,0xaf6447,6)
       A.tube([u,y,.082],[u,y,.978],.038,zinc,5)
    }
 }
 for(let j of [0,1,2]){
    let u=j*2.489
    for(let y of [2.175,4.109]){
       A.box(u+1.244,y,.518,2.462,.1,.956,0x967454)
       A.box(u+1.247,y+.098,.978,2.451,.156,.056,0xae7a4c)
       A.tube([u,y-.017,1.023],[u+2.489,y-1.955,.991],.041,zinc,5)
       if(!detail)continue
       for(let h of [.61,.987])A.tube([u,y+h,1.027],[u+2.49,y+h,1.027],.031,zinc,5)
    }
 }
 A.box(3.676,2.522,1.048,3.132,.772,.103,0xe4c140)
 A.panel(3.676,2.559,1.111,3.047,.687,0xffffff,d.gorzLabels.retrofit)
 for(let j=0;j<6;j++){
    A.tube([-.013,.054+ j*.291,.144],[.004,.054+j*.291,.881],.031,zinc,5)
 }
 for(let j=0;j<3;j++){
    let z=-12.254+1.521*j,y=ground(d,F,19.584,z,g.base)
    F.box(19.584,y-.084,z,1.05,.211,1.439,0x94704c)
    for(let i=0;i<7-(j%2)*2;i++)F.box(19.584,y+.152+i*.178,z,1.012,.167,1.378,i%3?0xe2dfd2:0xcac9be)
    for(let z0 of [z-.409,z+.41])F.box(19.584,y+.126,z0,1.024,1.291-j%2*.364,.038,0x3d5a74)
 }
}
export function dmowskiego(g,d,b,detail,f){
 const F=F34(g),shape=sides(d,b)
 for(let top of shape.roofs)face(g,top,53,slate,4.161)
 for(let cap of shape.caps)face(g,cap,-37,cream,3.977)
 for(let [i,[x,z,X,Y,h]] of shape.list.entries()){
   wall(g,d,frame(g,x,z,Math.atan2(Y-z,X-x)),i,Math.hypot(X-x,Y-z),h,detail)
 }
 oldTerrace(g,d,F,f,detail)
 stagingWorks(g,d,F,detail)
 if(detail)playground(g,d,play(F),0,0,detail)
 boundary(g,d,F,detail)
 if(!detail)return
 border(g,d,F)
 for(let [x,z,y] of [[-13.145,6.882,5.777],[2.442,6.451,5.817],[7.011,6.872,5.745],[3.322,-10.297,4.843],[9.263,-10.841,4.754]]){
    mass(g,F,x,y-.399,z,.474,.961,.551,0xb0a595)
    F.box(x,y+.541,z,.617,.11,.721,zinc)
    F.pole(x,y+.642,z,.328,.097,.097,slate,7)
 }
 for(let j=0;j<3;j++)if(f){
    each(-21.443,-7.058,9,(u,i)=>{
       let [x,,z]=F.P(u,0,16.227+j*.376)
       bush(f,x,d.ground(x,z),z,1.831,.981+.152*Math.cos(i*j),4,0xb6b677,j*10+i)
    })
 }
 let A=F.compose(-1.877,-10.625,Math.PI*.5)
 A.box(0,.328,0,1.81,.853,.098,0x427054)
 A.panel(0,.414,.061,1.732,.697,0xffffff,d.gorzLabels.eco)
}
function border(g,d,F){
 paving(g,d,F,-5.788,-20.829,-5.463,-.991,1.629,50,0xd4c9b9,.075)
 paving(g,d,F,-6.513,13.481,-6.513,37.182,1.633,50,0xd6c6af,.061)
 paving(g,d,F,9.096,13.581,9.421,30.924,1.698,50,0xcdb89e,.064)
 paving(g,d,F,-19.644,39.349,9.288,39.387,1.644,50,0xc6b191,.062)
}
