// Filharmonia Pomorska. Five glazed bays on Szwalbego, flanked by
// double colonnades and the seven-window ensemble facing the park.
// A separate pitched lantern follows the ridge measured above the hall.
import {openwork,each,ogee} from "./gdanska-stone.js"
import {room} from "./gdanska-room.js"
const cream=0xf5ebd8, pearl=0xfff9ea, ecru=0xe7d5b8, shade=0xa9977a, gold=0xb59664,
      sandstone=0xc4ad8c, shadow=0x9b8d7a, grey=0x827669, iron=0x413b32, zinc=0x777370
const deck=6.565,ceiling=12.831,sky=15.766
// The plinth winds around each recessed side wing. The third number on
// each point names the type of bay on the following edge.
const outline=[
 [-19.62,-1.406],[-16.353,-1.406],[-16.353,.653],[-9.337,.653],[-9.337,.021,1],
 [9.337,.021],[9.337,.653],[15.623,.653],[15.623,-1.255],[18.666,-1.255,2],
 [18.666,-12.459],[17.013,-12.459,3],[17.013,-42.967],[18.854,-42.967,2],
 [18.854,-54.102],[15.309,-54.102],[15.309,-57.738],[9.268,-57.738],
 [9.268,-56.987,4],[-10.551,-56.987],[-10.551,-57.738],[-16.431,-57.738],
 [-16.431,-54.104],[-19.944,-54.104,2],[-19.944,-42.964],[-18.021,-42.964,3],
 [-18.021,-12.478],[-19.62,-12.478,2]
]
function lettering(F){
 const P=[[[0,0],[0,1],[.474,1],[.625,.894],[.657,.723],[.61,.574],[.467,.501],[0,.501]]]
 const strokes={
    F:[[[0,0],[0,1],[.68,1]],[[0,.531],[.522,.531]]],
    I:[[[.347,0],[.347,1]]],
    L:[[[0,1],[0,0],[.648,0]]],
    H:[[[0,1],[0,0]],[[.694,0],[.694,1]],[[0,.514],[.694,.514]]],
    A:[[[0,0],[.393,1],[.779,0]],[[.172,.414],[.59,.414]]],
    R:[...P,[[.307,.503],[.698,0]]],
    M:[[[0,0],[0,1],[.484,.181],[.972,1],[.972,0]]],
    O:[Array.from({length:15},(_,j)=>[.392+.392*Math.cos(Math.PI*j/7),.502+.503*Math.sin(Math.PI*j/7)])],
    N:[[[0,0],[0,1],[.723,0],[.723,1]]],
    P,
    S:[[[.672,.858],[.476,.998],[.234,.995],[.084,.897],[.032,.782],[.064,.647],[.193,.568],[.532,.446],[.684,.329],[.706,.187],[.596,.058],[.423,0],[.19,.015],[0,.157]]],
    K:[[[0,0],[0,1]],[[.673,1],[0,.41]],[[.231,.602],[.732,0]]]
 }
 let text="FILHARMONIA POMORSKA"
 for(let j=0;j<text.length;j++){
    let paths=strokes[text[j]]
    if(!paths)continue
    for(let path of paths){
       let p=([u,y])=>[(j-(text.length-1)*.5)*.903+(u-.349)*.563,13.119+y*.476,.501]
       for(let i=1;i<path.length;i++)F.tube(p(path[i-1]),p(path[i]),.028,iron,5)
    }
 }
}
function shaft(F,x,detail){
 let y=deck,z=.084
 F.box(x,y,z,.754,.101,.74,ecru)
 F.pole(x,y+.101,z,.148,.367,.318,sandstone,detail?10:5)
 F.pole(x,y+.223,z,ceiling-y-.435,.32,.271,pearl,detail?17:8,-37)
 F.pole(x,ceiling-.227,z,.121,.317,.38,ecru,10)
 F.box(x,ceiling-.118,z,.785,.132,.781,pearl)
 if(detail){
    F.pole(x,y+.149,z,.063,.389,.39,pearl,14)
    F.pole(x,y+.236,z,.052,.356,.355,ecru,14)
    F.pole(x,ceiling-.29,z,.067,.31,.309,cream,14)
    F.pole(x,ceiling-.148,z,.047,.386,.402,pearl,14)
 }
}
function floral(F,x,y,z,w){
 F.box(x,y,z,w,.223,.261,0x6e5136)
 F.box(x,y+.171,z,w+.077,.081,.303,0x60412b)
 each(x-w*.5,x+w*.5,16,(u,j)=>{
   let a=Math.sin(j*3.77),b=Math.cos(j*2.39),q=y+.348+a*.079
   F.pole(u,y+.19,z+b*.071,.148,.069,.112,0x3f5824,5)
   F.disk(u,q,z+.172+b*.059,.087+a*.019,[0xb3282c,0xa72221,0xd0222a,0x8c1d34][j%4],6)
 })
}
function grille(F,x,y,z,w,detail,top=false,plant=false){
 let h=top?.837:.794
 F.box(x,y-.032,z,w+.089,.072,.149,iron)
 F.box(x,y+h,z,w+.098,.053,.113,iron)
 if(!detail)return
 each(x-w*.5,x+w*.5,7,(u,j,b)=>{
    F.box(u,y,z,.032,h,.034,iron)
    if(top){
       F.tube([u-b*.384,y+.187,z],[u,y+.031,z],.017,iron,4)
       F.tube([u+b*.384,y+.187,z],[u,y+.031,z],.017,iron,4)
    }else{
       F.pole(u,y+.127,z,.116,.058,.044,iron,5)
       F.pole(u,y+.531,z,.091,.044,.058,iron,5)
    }
 })
 if(plant)floral(F,x,y+h-.092,z+.009,w)
}
function entrance(F,x,K){
 F.box(x,1.076,.042,1.727,.068,.547,sandstone)
 for(let s of [-1,1]){
    let u=x+s*.376
    F.box(u,1.156,-.177,.728,.196,.091,gold)
    F.box(x+s*.054,1.962,-.114,.042,.696,.074,gold)
    for(let y of [2.251,3.456])F.box(u,y,-.244,.733,.033,.077,cream)
 }
 F.box(x,4.417,.014,1.881,.151,.199,sandstone)
 F.panel(x,4.523,.026,1.771,.346,cream)
}
function poster(F,x,K,i){
 let w=1.647
 F.box(x,1.536,.101,w+.077,2.526,.195,shade)
 F.panel(x,1.607,.203,w-.049,2.411,0xe9e0ca)
 F.panel(x,3.609,.213,1.489,.298,0xffffff,K.list)
 for(let j of [-1,1]){
    let u=x+j*.375
    F.panel(u,1.746,.219,.663,1.691,j*i===1?0x204359:0x934135)
    F.disk(u,2.729,.227,.232,0xe7ba6e,10)
    F.disk(u-.066,2.731,.236,.214,j*i===1?0x24465f:0x793123,10)
    for(let k=0;k<4;k++)F.panel(u,2.092+k*.064,.231,.458-.042*k,.029,pearl)
    F.panel(u,3.028,.24,.648,.147,0xffffff,j*i===1?K.symfonia:K.chopin)
 }
 F.box(x,4.006,.169,w+.123,.047,.17,gold)
}
function vestibule(F){
 room(F,-7.16,7.16,1.113,4.14,6.021,0xf3ddad,cream)
 F.box(0,1.112,-4.857,13.795,.037,2.089,0x84292c)
 for(let x of [-5.347,-1.791,1.791,5.347]){
   F.pole(x,1.121,-3.473,3.987,.207,.191,sandstone,10,-34)
   F.pole(x,4.863,-3.473,.169,.241,.266,gold,9,-34)
 }
 for(let x of [-3.627,0,3.627]){
   F.box(x,1.171,-5.921,2.18,2.967,.117,0x5d4934)
   for(let s of [-1,1])F.panel(x+s*.504,1.651,-5.849,.876,2.317,0x362925,-22)
   F.pole(x,4.636,-2.338,.619,.023,.023,gold,6)
   F.pole(x,4.454,-2.338,.224,.426,.323,0xffcb74,10,-19)
 }
}
function ground(g,F,K,w,mode,n,detail){
 let S=openwork(g,F,detail),r=w*.5,front=mode===1,side=mode===3,back=mode===4
 let rows=front?[-3.627,0,3.627]:Array.from({length:n},(_,i)=>(i-(n-1)*.5)*(w-(side?4.728:1.757))/n)
 let door=(j)=>front||side||(back&&(j===0||j===n-1))
 rows.forEach((x,j)=>{
    let y=door(j)?1.113:1.828,b=front?1.664:side?1.691:1.408
    S.recess(x,y,b,4.324-y,{frame:front?gold:cream,edge:.071,trans:front?0:.611,depth:.32,rim:sandstone,columns:front?4:2,bar:.055,shadow:shadow,back:front?"clear":-22,glass:front?0x536779:0x46525b})
    if(detail){
       if(front)entrance(F,x,K)
       else{
          F.box(x,y-.113,.018,b+.227,.116,.195,sandstone)
          F.box(x,4.337,.017,b+.168,.121,.171,pearl)
       }
    }
 })
 S.wall(-r,r,-1.274,5.37,cream,-37,.502,0xb6ab99)
 F.box(0,-1.287,.014,w+.003,2.356,.155,sandstone,-34)
 if(!n&&detail)for(let y=1.228;y<5.354;y+=.502)F.panel(0,y,.031,w,.027,0xb6ab99)
 if(front&&detail){
    vestibule(F)
    for(let s of [-1,1])poster(F,s*7.288,K,s)
    F.box(-1.819,2.674,.041,1.086,.892,.099,sandstone,-34)
    F.panel(-1.819,2.915,.095,.913,.257,0xffffff,K.placard)
    for(let j=0;j<3;j++)F.panel(-1.819,2.77+j*.042,.097,.603-j*.044,.018,grey)
 }
 return rows
}
function upper(g,F,w,mode,rows,detail){
 let front=mode===1,side=mode===3,back=mode===4,r=w*.5
 let depth=front?1.238:side?.974:.067
 let R=F.compose(0,-depth),S=openwork(g,R,detail)
 let xs=front?[-7.254,...rows,7.254]:rows
 F.box(0,5.327,-.399,w,.287,1.847,sandstone)
 F.box(0,5.568,-.533,w,.263,1.863,pearl)
 if(detail&&front)F.box(0,5.618,.416,w-.19,.041,.046,0xdfb66f,-19)
 ogee(g,F,0,5.273,.091,w+.058,.157,.602,cream)
 let prev=-r
 for(let [j,u] of xs.entries()){
   let k=front?1.317:1.212,bar=front?1.639:1.443
   S.recess(u,6.051,k,2.998,{frame:pearl,edge:.052,rim:gold,columns:2,bar:.063,trans:.631,depth:.248,back:-21})
   S.recess(u,10.392,k,1.389,{frame:cream,edge:.052,rim:gold,columns:2,bar:.057,trans:0,depth:.238,back:-22})
   if(detail){
     for(let q of [-1,1])R.box(u+q*.846,5.967,.024,.094,6.006,.246,front?gold:sandstone)
     R.box(u,9.092,.039,1.602,1.274,.189,front?sandstone:ecru,-34)
     R.box(u,9.248,.144,1.335,.971,.064,front?shade:sandstone)
     R.box(u,9.313,.154,1.203,.809,.069,front?gold:ecru)
     R.box(u,11.876,.057,1.758,.113,.28,front?gold:pearl)
     R.panel(u,7.581,-.184,k-.043,.039,cream)
   }
   if(front||side||back){
      let end=u-.5*bar
      if(end>prev)F.box((prev+end)*.5,5.799,-.388,end-prev,deck-5.8,1.511,cream,-37)
      grille(F,u,5.791,.327,bar,detail,false,front&&j>0&&j<4)
      prev=u+.5*bar
   }
   if(front||side)for(let q of [-1,1])shaft(F,u+q*1.35,detail)
   if(side&&j<xs.length-1){
      let x=(u+xs[j+1])*.5
      F.box(x,deck,-depth+.217,1.603,ceiling-deck,.466,cream,-37)
   }
 }
 if(prev<r)F.box((prev+r)*.5,5.798,-.334,r-prev,deck-5.798,1.401,cream,-37)
 S.wall(-r,r,5.567,ceiling+.088,front?0xc0a37c:cream,-37)
 F.box(0,ceiling,-.423,w+.07,.898,1.707,pearl,-37)
 F.poly([[-r,ceiling,-1.347],[r,ceiling,-1.347],[r,ceiling,.445],[-r,ceiling,.445]],cream)
 if(front&&detail)lettering(F)
 if(mode){
   for(let s of [-1,1])F.box(s*(r-.05),5.724,-depth*.51,.145,7.686,depth+.34,cream)
 }
}
function coping(g,F,w,mode,detail){
 let r=w*.5
 if(!mode){
   F.box(0,5.298,.093,w+.023,.157,.286,sandstone)
   F.box(0,5.454,.132,w+.046,.157,.481,cream)
   F.panel(0,5.37,0,w,8.483,cream,-37,w/3.5,2.386)
   F.box(0,6.585,.034,w,.082,.176,pearl)
 }
 ogee(g,F,0,13.666,.039,w+.227,.341,.534,pearl)
 F.box(0,14.007,-.082,w,.349,.817,sandstone)
 F.box(0,14.169,-.078,w+.648,.188,1.117,cream)
 F.box(0,14.318,-.016,w,sky-14.318,.411,cream,-37)
 F.box(0,sky-.126,.039,w+.137,.174,.716,pearl)
 F.box(0,sky+.027,.044,w+.218,.064,.765,zinc)
 if(mode===1){
    for(let j=-2;j<=2;j++){
       let x=j*3.623
       grille(F,x,14.612,.375,1.779,detail,true)
       if(detail&&j<2)F.box(x+1.811,14.792,.236,.527,.573,.101,pearl)
    }
 }
}
function lantern(g,F,detail){
 let C=F.compose(-.721,-27.918)
 C.box(0,sky-.089,0,23.906,7.527,32.467,cream,-37)
 C.box(0,22.756,0,24.065,.182,32.734,pearl)
 C.box(0,22.926,0,24.526,.232,32.966,ecru)
 C.pitch(0,-16.512,16.516,12.277,23.123,.616,0x868387,-32,3.153,grey)
 for(let [s,z,h] of [[1,-11.672,18.126],[-1,-44.169,17.713]]){
    let A=F.compose(-.721,z,s<0?Math.PI:0)
    A.relief([[-11.956,23.076],[0,23.692],[11.956,23.076]],.015,-.281,cream,-37)
    A.box(0,15.706,2.161,20.441,h-15.673,4.343,ecru,-37)
    A.box(0,h-.136,2.413,20.767,.185,4.231,pearl)
    A.box(0,h+.033,2.371,20.843,.045,4.37,zinc)
    if(!detail)continue
    A.box(0,18.239,.069,17.418,.139,.161,sandstone)
    for(let t of [-1,1]){
       A.box(t*8.637,18.261,.09,.134,3.874,.16,pearl)
       A.box(t*8.938,18.132,.047,.108,4.243,.127,sandstone)
       A.tube([0,22.519,.094],[t*8.752,22.11,.094],.068,pearl,4)
       A.tube([0,22.784,.104],[t*8.942,22.366,.104],.062,sandstone,4)
    }
 }
 for(let t of [-1,1]){
    C.box(t*11.957,18.166,0,.159,.143,32.366,pearl)
    C.box(t*11.983,22.131,0,.171,.089,32.452,ecru)
 }
}
export function hall(g,F,K,detail){
 for(let j=0;j<outline.length;j++){
   let [x,z,mode=0]=outline[j],[X,Z]=outline[(j+1)%outline.length]
   let A=F.compose((x+X)*.5,(z+Z)*.5,Math.atan2(Z-z,X-x)),w=Math.hypot(X-x,Z-z)
   let n=mode===1?3:mode===2?3:mode===3?5:mode===4?7:0
   let rows=ground(g,A,K,w,mode,n,detail)
   if(mode)upper(g,A,w,mode,rows,detail)
   coping(g,A,w,mode,detail)
 }
 F.poly(outline.map(([x,z])=>[x,sky-.019,z]),0xbcb7ac,-32,4.775)
 lantern(g,F,detail)
}
