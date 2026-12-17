import {markPart} from "./fittings.js"
import {turn} from "./gdanska-stone.js"
import {lay} from "./masonry.js"
import {bush} from "./wood.js"
const granite=0xa9a5a1, bronze=0x5c5142, iron=0x383731, plinth=0xbcb7aa
const pi=Math.PI
const figures=[[-13.35,13.26,-1.147,0],[11.9,14.28,1.167,1],[-3.78,45.85,pi+.291,2],[-26.48,-47.63,-1.961,3],[15.67,-65.251,2.892,3],[-16.441,-65.176,3.368,3]]
const lamps=[[-17.396,8.483],[17.654,8.397],[-14.486,25.199],[15.326,25.632],[-13.169,50.57],[15.773,50.889],[-13.686,72.267],[15.985,72.417],[-23.366,-20.218],[21.806,-32.682],[-17.769,-63.133],[17.919,-63.097]]
const pillar=[-16.56,19.734]
const walkways=[[0,.38,0,18.251,5],[-18.021,-27.722,pi*.5,22.29,1],[17.013,-27.713,-pi*.5,22.291,5],[-.65,-57.015,pi,21.364,5]]
function steps(F,w,count,detail){
 let h=1.108,y=1.373,z=2.756
 let lowest=h-count*.147
 F.box(0,-1.312,y,w-.246,h+1.314,z,granite,-34)
 for(let j=1;j<=count;j++){
    let Y=h-j*.147
    F.box(0,-1.122,z+.181,w+j*.129,Y+1.121,.394,granite,-34)
    if(detail)F.box(0,Y-.059,z+.373,w+j*.129,.052,.054,0xd7d3ce)
    z+=.372
 }
 for(let s of [-1,1]){
    let u=s*(w*.5-.42)
    F.pole(u,h,.423,.791,.028,.028,bronze,6)
    F.pole(u,h,2.635,.791,.029,.029,bronze,6)
    F.pole(u,lowest,z-.087,.79,.029,.029,bronze,6)
    F.tube([u,h+.784,.39],[u,h+.784,2.635],.041,bronze,7)
    F.tube([u,h+.784,2.635],[u,lowest+.788,z-.087],.04,bronze,7)
 }
}
export function attachGrounds(F,d){
 const edge=(A,u,v,U,V,r,kind)=>{
    let [x,,z]=A.P(u,0,v),[X,,Z]=A.P(U,0,V)
    d.obstacle({x,z,X,Z,r,kind})
 }
 for(let [u,v,r] of [...lamps.map(([x,z])=>[x,z,.137]),...figures.map(([x,z,a,i])=>[x,z,i===2?.355:.876]),[...pillar,.656]]){
    let [x,,z]=F.P(u,0,v)
    d.obstacle({x,z,r,kind:r<.19?"latarnia":r===.656?"słup ogłoszeniowy":"pomnik"})
 }
 for(let [x,z,a,w,n] of walkways){
    let A=F.compose(x,z,a),q=2.749+.372*n,r=w*.5+n*.065
    edge(A,-r,q,r,q,.104,"schody")
    for(let s of [-1,1])edge(A,r*s,.072,r*s,q,.117,"schody")
 }
}
export function grounds(g,F,d,detail,f){
 for(let [x,z,a,w,n] of walkways)steps(F.compose(x,z,a),w,n,detail)
 park(g,F,d,detail,f)
 for(let u of [-8.535,-4.885,-1.215,1.215,4.885,8.535]){
   let [x,y,z]=F.P(u,11.685,.231)
   ;(g.bulbs??=[]).push({x,z,y:y+g.base,old:true,strength:1.027,radius:4.888})
 }
}

// Architectural studies for the static granite and patinated bronze
// monuments lining the square. No scanned or photographic faces.
function monument(g,F,k,detail){
 let seat=k<2,small=k===2
 let T=(rings,n)=>turn(g,F,0,0,0,rings,n||(detail?10:5))
 let stone=k===0?0xc1baad:k===1?0xcfc8b6:0xaca89e
 if(small){
    F.pole(0,-.239,0,.316,.449,.439,bronze,10)
    for(let s of [-1,1]){
       let x=.119*s
       F.box(x,.054,.072,.149,.112,.341,bronze)
       F.tube([x,.111,0],[x-.025*s,.972,.031],.096,bronze,6)
    }
    T([[.754,.238,.177,bronze],[1.129,.226,.194,bronze],[1.393,.247,.168,bronze],[1.503,.127,.144,bronze],[1.537,.113,.144,bronze,0,.037],[1.707,.119,.149,bronze,0,.044],[1.768,0,0,bronze,0,.033]])
    F.tube([-.186,1.366,0],[-.289,1.082,.041],.073,bronze)
    F.tube([-.289,1.082,.041],[-.328,.99,.266],.069,bronze)
    F.tube([-.325,.985,.263],[-.365,.044,.291],.019,bronze,5)
    F.tube([.189,1.361,0],[.263,.823,.072],.081,bronze)
    return
 }
 F.box(0,-.253,0,1.634,.421,1.741,plinth,-37)
 F.box(0,.154,0,1.511,1.232,1.647,0xada99f,-37)
 F.box(0,1.344,0,1.593,.108,1.705,0xa9a79c,-37)
 F.panel(0,.807,.836,.758,.267,bronze)
 if(detail)for(let i=0;i<2;i++)F.panel(0,.876+i*.103,.851,.537-i*.112,.038,0xcac1b2)
 T([[1.421,.698,.759,stone],[1.621,.703,.743,stone],[2.718,.625,.726,stone,0,-.051],[2.982,.617,.672,stone,-.024,-.045],[3.147,.542,.503,stone,-.063,-.192],[3.719,.567,.393,stone,-.083,seat?.013:-.184],[3.791,.533,.392,stone,-.084,.013],[3.954,.257,.245,stone,-.071,.069],[4.069,.211,.217,stone,-.061,.132],[4.106,.201,.232,stone,-.043,.272],[4.198,.271,.283,stone,-.047,.195],[4.351,.296,.319,stone,-.053,.183],[4.511,.289,.302,stone,-.064,.143],[4.633,.204,.238,stone,-.051,.109],[4.685,.104,.123,stone,-.049,.135],[4.704,0,0,stone,-.043,.129]])
 if(!detail)return
 for(let s of [-1,1]){
    let u=s*.526,x=s*.609
    T([[3.059,.138,.141,stone,x,seat?.34:.171],[3.178,.184,.185,stone,x,seat?.301:.154],[3.626,.178,.227,stone,u,.042],[3.762,.134,.185,stone,u-.042*s,.048],[3.837,0,0,stone,u-.127*s,.046]],7)
    F.tube([x,3.127,seat?.339:.17],[.382*s,2.973,seat?.654:.219],.156,stone,7)
    T([[2.809,.098,.101,stone,.372*s,.49],[2.951,.144,.163,stone,.394*s,seat?.643:.359],[3.082,0,0,stone,.403*s,.411]],6)
    if(seat){
       F.tube([.246*s,2.784,.564],[.277*s,1.675,.561],.229,stone,7)
       F.tube([.274*s,1.594,.349],[.287*s,1.583,.713],.155,stone,5)
    }
    // Chiselled folds and turned collars read in side light from the drive.
    for(let j=0;j<4;j++){
       F.tube([.35*s-j*.055*s,3.855,.247+j*.034],[.083*s,3.416+j*.039,.421],.036,stone,4)
       F.tube([.512*s-j*.037*s,2.849,.467+j*.059],[.403*s-j*.09*s,1.626,.648+j*.042],.041,stone,5)
    }
    let hair=k===0?0xaaa597:0xbab4a7
    for(let j=0;j<5;j++){
       let v=.381-j*.121,u=.301*s-.059-.077*s*(v/.437)**2
       F.tube([u*.72,4.633,v*.617+.079],[u,4.409,v+.027],.071,hair,6)
       F.tube([u,4.409,v+.027],[u-.035*s,k===1?3.891:4.193,v-.159],.078,hair,6)
    }
    F.tube([-.049,4.379,.511],[-.041+.187*s,4.341,.456],.047,stone,5)
    F.tube([-.05+.051*s,4.307,.502],[-.032+.136*s,4.315,.481],.023,0x928b79,4)
 }
 F.poly([[-.109,4.213,.487],[-.043,4.219,.577],[-.042,4.374,.492]],stone)
 F.poly([[.024,4.213,.486],[-.043,4.219,.577],[-.042,4.374,.492]],stone)
 F.tube([-.123,4.164,.493],[.017,4.168,.493],.019,0x918978,4)
}
function lamp(g,F,detail){
 const base=g.base
 const startPart=g.count
 F.pole(0,-.276,0,.554,.207,.184,iron,7)
 F.pole(0,.223,0,.431,.155,.13,iron,6)
 F.pole(0,.644,0,4.118,.104,.082,iron,8)
 F.pole(0,4.695,0,.148,.168,.139,iron)
 for(let s of [-1,1]){
    F.tube([0,4.574,0],[.976*s,4.168,0],.061,iron,5)
    if(detail){
       F.tube([0,4.424,0],[.716*s,4.132,0],.032,iron,4)
       F.tube([.727*s,4.121,0],[.988*s,4.165,0],.038,iron,4)
    }
    F.pole(s*.98,3.993,0,.236,.062,.047,iron,5)
    F.pole(s*.98,3.862,0,.146,.251,.086,iron,9)
    F.pole(s*.98,3.642,0,.204,.156,.198,0xffedde,8,-19)
    F.pole(s*.98,3.562,0,.086,.091,.156,0xfcf1db,8,-19)
    F.pole(s*.98,3.526,0,.047,.061,.113,iron,6)
 }
 let [x,y,z]=F.P(0,3.766,0)
 ;(g.bulbs??=[]).push({x,z,y:y+base,old:true,strength:.811,radius:6.713})
 markPart(g,startPart,F,0,0,"lamp",g.bulbs.at(-1),base)
}
function column(F,K){
 F.pole(0,-.194,0,.371,.782,.74,iron,12)
 F.pole(0,.173,0,2.773,.674,.674,0xd1c4a4,12)
 F.pole(0,2.907,0,.171,.806,.766,0x3e6048,12)
 F.pole(0,3.074,0,.418,.769,.15,0x446353,12)
 F.pole(0,3.475,0,.174,.148,.041,iron)
 for(let j=0;j<6;j++){
   let R=F.compose(0,0,j*pi/3)
   R.panel(0,.756,.679,.614,1.704,j%2?0x793123:0x24465f)
   R.panel(0,2.514,.681,.628,.248,0xffffff,K.program)
   R.panel(0,2.209,.693,.512,.167,0xffffff,j%2?K.chopin:K.symfonia)
   R.disk(0,1.587,.699,.238,0xecc78d,10)
   R.disk(-.066,1.571,.706,.211,j%2?0x793123:0x24465f,10)
   for(let q=0;q<4;q++)R.panel(0,1.021+.068*q,.714,.399-q*.028,.028,0xdfd5c7)
 }
}
function park(g,F,d,detail,f){
 let base=g.base
 const set=(u,v,a=0)=>{
    let [x,,z]=F.P(u,0,v)
    g.base=d.ground(x,z)
    return F.compose(u,v,a)
 }
 for(let [x,z,a,i] of figures)monument(g,set(x,z,a),i,detail)
 if(detail){
    for(let [x,z] of lamps)lamp(g,set(x,z,.928),detail)
    column(set(...pillar),d.concertTitles||{})
 }
 g.base=base
 // Slightly raised paving at the foot of the entrance.
 F.box(0,-.329,6.845,24.544,.667,5.494,0xddd4c6,14)
 F.poly([[-12.272,.352,4.037],[12.272,.352,4.037],[12.272,.352,9.582],[-12.272,.352,9.582]],0xe3dbce,14,2.881)
 for(let i=0;i<2;i++)F.box(0,-.391,9.707+i*.344,24.631+i*.126,.636-i*.121,.347,granite,-34)
 if(!detail)return
 const path=(x,z,X,Z,width=2.19)=>{
   let [l,,v]=F.P(x,0,z),[r,,t]=F.P(X,0,Z)
   lay(g,d,l,v,r,t,width,.031,14,0xd7d0bc,2.738,2.43)
 }
 for(let s of [-1,1]){
    path(s*13.171,53.561,s*13.171,78.881,4.42)
    path(s*22.566,4.124,s*22.57,-48.483,2.589)
    path(s*20.982,-62.896,s*20.894,-49.611,2.953)
 }
 path(-11.081,52.391,11.187,52.391,4.185)
 path(-10.447,81.278,11.717,81.278,3.037)
 path(-20.913,-63.118,20.911,-63.118,3.014)
 if(!f)return
 let old=f.base,dr=f.drape
 f.base=0;f.drape=null
 function bed(u,v,w,h=1.054,kind=4,k=0){
    let [x,,z]=F.P(u,0,v)
    bush(f,x,d.ground(x,z)-.079,z,w,h,kind,k%2?0xafc08d:0xc9dba1,k)
 }
 for(let s of [-1,1]){
    for(let i=0;i<33;i++){
       bed(s*(13.193+.263*Math.sin(1.735*i)),16.13+i*.789,1.913,.851+.294*Math.cos(i*1.319),4,i)
       if(i%3===0)bed(s*12.361,16.914+i*.727,.835,.511,5,i)
    }
    for(let i=0;i<12;i++){
       bed(s*(15.421+i*.426),2.048+.74*Math.cos(i),2.66,1.821+.273*Math.cos(1.264*i),4,i)
       bed(s*(17.115+i*.412),-57.949,2.384,1.544+.423*Math.cos(1.414*i),4,i)
    }
    for(let i=0;i<16;i++)bed(s*(15.737+.264*Math.cos(i)),55.12+i*1.641,2.824,2.212+.381*Math.sin(i),4,i)
 }
 f.base=old;f.drape=dr
}
