// Former department store, Gdańska 15 / Dworcowa. The upper window bays
// are bowed in plan. Their three facets each have independent recessed joinery.
import {along} from "./masonry.js"
import {face} from "./shell.js"
import {crown} from "./classic.js"
import {each,turn,ogee,openwork,bronze} from "./gdanska-stone.js"
import {room} from "./gdanska-room.js"
const plaster=0xefe9e0, stone=0xdbcdbb, ivory=0xf5eee4, ochre=0xb99f79,
  gray=0x8e8477, walnut=0x633729, sienna=0x773628, shadow=0xb4a68f
const H=19.393,entrance=-1.477,width=3.823
function statue(g,F,x,y,z,i){
 let s=i%2?1:-1
 F.box(x,y,z,.782,.14,.609,stone)
 // Draped statues at the head of the portico.
 turn(g,F,x,y+.139,z,[
   [0,.329,.221],[.251,.316,.231,stone],[.952,.252,.198,ivory,.027*s,.028],
   [1.207,.264,.198,stone,.026*s],[1.359,.179,.137,ivory,.068*s],
   [1.663,.244,.191,stone,.054*s,.031],[1.779,.261,.151,ivory,.036*s],
   [1.861,.104,.096,stone],[1.922,.097,.083,stone]],9)
 for(let j=-2;j<=2;j++){
    let u=x+.101*j
    F.tube([u+.015*s,y+.194,z+.212-.011*j*j],[u+.056*s,y+1.229,z+.164-.007*j*j],.029,j%2?stone:ivory,4)
 }
 for(let j=0;j<3;j++)F.tube([x-.206*s,y+1.058+j*.127,z+.109],[x+.221*s,y+1.288+j*.124,z+.147],.049,plaster,4)
 turn(g,F,x,y+1.96,z+.041,[
   [0,.062,.1],[.122,.141,.139,stone,-.024*s,.014],
   [.246,.148,.154,stone,-.047*s,.012],[.344,.116,.112,shadow,-.03*s],
   [.371,0,0,stone]],8)
 F.pole(x-.044*s,y+2.057,z+.196,.098,.029,.017,ivory,5)
 F.tube([x-.194*s,y+1.86,z],[x-.326*s,y+1.489,z+.132],.078,stone,6)
 F.tube([x-.326*s,y+1.489,z+.132],[x+.013*s,y+1.411,z+.263],.064,stone,6)
 let u=x+.416*s,h=y+1.718-.132*i
 F.tube([x+.224*s,y+1.856,z],[x+.321*s,y+1.56,z+.119],.082,stone,6)
 F.tube([x+.321*s,y+1.56,z+.119],[u,h,z+.231],.064,stone,6)
 F.pole(u,h-.065,z+.227,.121,.076,.063,stone,6)
 if(i===3){
   F.tube([u,y+.158,z+.23],[u,y+2.335,z+.24],.026,ochre)
   F.pole(u,y+2.266,z+.238,.154,.064,.005,stone,5)
   F.pole(x,y+2.218,z+.043,.108,.188,.104,ochre,8)
   F.box(x,y+2.267,z+.021,.056,.21,.286,stone)
 }else if(i===2){
   F.pole(x,y+2.239,z+.04,.159,.118,.181,ochre,8)
   F.pole(u,y+.151,z+.208,1.55,.028,.026,stone,5)
   F.disk(u,y+1.688,z+.225,.084,stone,6)
 }else if(i===1){
   turn(g,F,u,h+.045,z+.227,[[0,.03,.03],[.058,.096,.092,ochre],[.129,.071,.089,ochre],[.139,0,0,stone]],7)
 }else{
   F.disk(u,h+.071,z+.238,.111,shadow,9)
   F.disk(u,h+.079,z+.251,.087,ivory,8)
 }
}
function mask(g,F,x,y,z){
 F.box(x,y-.687,z-.069,.291,.699,.161,stone)
 for(let j=-1;j<2;j++)F.panel(x+.078*j,y-.426,z+.057,.033,.356,gray)
 turn(g,F,x,y,z,[[0,.031,.047],[.152,.118,.119,stone],[.284,.169,.161,shadow],[.417,.158,.118,stone],[.472,.083,.061,ochre]],7)
 F.box(x,y+.135,z+.162,.041,.107,.041,ivory)
 F.box(x,y+.431,z,.314,.087,.257,stone)
}
// Recessed portico with four plate-girder columns clad in ribbed limestone.
function portico(g,F,l,r,detail,K){
 let a=openwork(g,F.compose(0,-1.908),detail)
 each(l,r,3,(x,i,w)=>{
   a.recess(x,.194,w-.603,3.588,{b:.578,columns:3,frame:walnut,bar:.101,back:"clear",glass:0x735e4e})
   a.recess(x,5.336,w-.746,2.573,{b:0,frame:walnut,bar:.116,rim:ivory,columns:3})
   if(!detail)return
   F.box(x,3.571,-1.758,w-.691,.61,.144,sienna)
   F.panel(x,3.683,-1.676,w-.894,.41,0xffffff,K.jedynak)
   for(let s of [-1,1])F.box(x+s*.457,1.308,-1.936,.041,.719,.072,ochre)
 })
 a.wall(l,r,-3,10.02,stone,-37,.771,shadow)
 F.poly([[l,9.98,-1.926],[r,9.98,-1.926],[r,9.98,.435],[l,9.98,.435]],stone)
 for(let x of [l,r])F.poly([[x,-2,-1.962],[x,-2,.458],[x,10.012,.458],[x,10.012,-1.962]],plaster,-37)
 for(let i=0;i<4;i++){
    let x=l+(r-l)*i/3
    F.box(x,-2,-.057,1.025,10.471,1.016,plaster,-37)
    F.box(x,-2,-.022,1.071,2.31,1.062,stone,-34)
    F.box(x,8.059,.019,1.083,.165,1.124,stone)
    F.box(x,8.423,-.033,1.015,1.555,1.137,ivory)
    if(!detail)continue
    for(let j=-3;j<4;j++){
       F.panel(x+j*.129,.339,.462,.035,7.665,shadow)
       F.panel(x+j*.129,8.684,.544,.051,.906,shadow)
    }
    for(let s of [-1,1]){
       let p=x+s*.378
       F.relief([[p-.05,8.427],[p+.066,8.427],[p+.155,9.778],[p-.15,9.778]],.674,.497,stone)
       F.disk(p,9.609,.684,.166,ivory,9)
       F.disk(p,9.609,.697,.103,shadow,8)
       F.disk(p,9.609,.711,.061,plaster,7)
    }
    statue(g,F,x,11.153,.498,i)
 }
 F.box(entrance,9.922,.085,r-l+1.319,1.279,1.036,plaster)
 ogee(g,F,entrance,9.932,.311,r-l+1.398,.227,.514,ivory)
 F.box(entrance,11.108,.311,r-l+1.437,.111,.803,ivory)
 if(detail&&g.panes)room(F.compose(0,-1.902),l,r,.017,4.271,6.6,plaster,stone)
 for(let i=0;i<3;i++)F.box(entrance,-.374,.284-.74*i,r-l-1,.387+i*.103,.934,stone,-34)
}
// Uplighters, street-level display windows and stocked retail shelving.
function shop(F,l,r,y,n,side){
 room(F,l,r,y,4.217,4.816,0xf5ede4,0xcac1b2)
 each(l,r,n,(x,i,w)=>{
   F.box(x,y+3.284,-1.121,w-.678,.098,.137,0xffdb9e,-19)
   F.box(x,y+.275,-3.577,w-.617,2.191,.323,0x645953)
   F.box(x,y+2.387,-3.323,w-.582,.157,.259,0xa03332)
   for(let h of [.48,1.147,1.813]){
     F.box(x,y+h,-3.294,w-.574,.093,.494,0xe3ded3)
     each(x-w*.347,x+w*.347,8,(u,j)=>{
       let c=[0xb55744,0xd3c58f,0x78966c,0x498c8c,0xf3ebd7][(j+i+Math.floor(h*13))%5]
       F.box(u,y+h+.094,-3.253,.201,.291+(j%3)*.061,.144,c)
     })
   }
   if(side)return
   F.box(x,y+.271,-1.017,1.67,.588,.791,0xe8c5a1)
   F.box(x,y+.849,-1.017,1.746,.074,.812,ivory)
   for(let k=0;k<6;k++){
     let u=x+(k-2.5)*.24
     F.pole(u,y+.924,-1.086,.264+(k%2)*.072,.083,.064,k%2?0xa64c54:0x517573,6)
     F.pole(u,y+1.189+(k%2)*.072,-1.086,.071,.034,.033,ivory,5)
   }
 })
}
function lower(g,F,l,r,n,detail,K,part){
 let cut=openwork(g,F,detail),side=part===2,corner=part===3,w=r-l,m=(r+l)/2
 let y=[.351,.716,1.143,.901][part],base=y-.53
 if(detail&&g.panes&&!corner)shop(F,l+.024,r-.022,base,n,side)
 each(l,r,n,(x,i,b)=>{
   let opening=b-(corner?1.027:.982),h=4.072-y
   cut.recess(x,y,opening,h,{rim:stone,edge:.078,depth:.174,back:corner?-21:"clear",glass:0x665246,bar:.086,columns:2,frame:sienna,trans:.664})
   if(detail){
     F.box(x,y-.038,.03,opening+.237,.087,.366,stone)
     F.box(x,3.51,-.071,opening,.526,.145,sienna)
     F.panel(x,3.571,.012,opening-.159,.411,0xffffff,K.retail)
     F.box(x,4.109,.086,b-.154,.116,.439,stone)
     for(let v of [-1,1]){
       F.box(x+b*.5*v,-2,.074,.921,2+y-.021,.274,0x989287,-34)
       F.box(x+b*.5*v,y-.018,.077,.801,3.94-y,.246,plaster,-37)
     }
     if(!corner)F.panel(x-.901,y-.397,.052,.551,.172,0x352c28)
   }
   if(corner||part===1&&i===n-1)return
   cut.recess(x,5.019,opening-.052,2.715,{b:.542,columns:3,edge:.093,rim:stone,frame:walnut,depth:.257,bar:.09,glass:0x655156,back:-22})
   if(!detail)return
   F.box(x,4.874,.077,opening+.116,.136,.307,ivory)
   if(part===1&&i===1)F.panel(x,4.331,.068,opening-.187,.447,0xffffff,K.retail)
   let points=crown(x,7.192,opening+.172,.642,9)
   for(let j=0;j<points.length;j++){
     let [u,v]=points[j],U=u+(u-x)*.131
     F.tube([u,v,.014],[U,8.261,.017],.012,shadow,4)
   }
 })
 if(corner){
   cut.wall(l,r,-2,4.181,plaster)
   return
 }
 if(part===1){
   let x=r-w/(2*n)
   cut.recess(x,5.033,w/n-.931,2.694,{columns:3,bar:.093,edge:.047,frame:sienna})
   for(let v of [-1,1])F.box(x+v*.506,4.26,.044,.138,4.369,.242,ivory)
 }
 cut.wall(l,r,-2,8.457,plaster,-37,.631,0xcfc3b0)
 if(detail)for(let i=0;i<=n;i++){
   let x=l+w*i/n
   if((part===0&&i===n)||(part===1&&i===0))continue
   F.box(x,.123,.088,.395,7.104,.254,plaster)
   if(part!==1||i<n)mask(g,F,x,7.201,.216)
 }
 ogee(g,F,m,8.194,.036,w+.178,.258,.321,stone)
}
function bow(g,F,l,r,y,detail,corner=false){
 const center=(l+r)/2,w=r-l
 let wing=corner?.522:.327,thick=corner?.44:.351,pts=[]
 for(let j=0;j<4;j++){
   let t=j/3
   pts.push([l+w*t,Math.sin(t*Math.PI)*wing])
 }
 if(!detail){
    F.panel(center,y,.013,w,H-y,plaster)
    for(let v of [4.766,8.771,12.442,16.073])if(v>=y)F.panel(center,v,.072,w-.779,2.379,0x453e3b,-22)
    return
 }
 for(let i=0;i<3;i++){
    let [x,z]=pts[i],[X,Z]=pts[i+1],b=Math.hypot(X-x,Z-z)
    let R=F.compose((x+X)*.5,(z+Z)*.5,Math.atan2(Z-z,X-x))
    let S=openwork(g,R,detail),width=b-(i===1?.193:.381)
    for(let v of [4.766,8.771,12.442,16.073])if(v>=y-.08){
      let h=v<8?2.893:2.477
      S.recess(0,v,width,h,{columns:1,depth:.226,frame:walnut,edge:.038,bar:.061,trans:.632,back:-22})
      R.box(0,v-.117,.021,b+.046,.103,.188,ivory)
    }
    S.wall(-b*.5,b*.5,y,H,plaster)
    R.poly([[-b*.5,H,0],[b*.5,H,0],[b*.5,H,-.97],[-b*.5,H,-.97]],ivory)
    if(i===0)continue
    F.box(x,y,z-.014,.156,H-y,.35,ivory)
 }
 for(let [x,z] of [pts[0],pts[3]]){
    F.box(x,y,z-.024,thick,H-y,.373,plaster)
    F.box(x,y,z+.082,thick-.091,H-y,.234,ivory)
 }
 F.poly(pts.map(([x,z])=>[x,y,z]),stone)
}

function cornerPlaque(g,F,w,detail){
 let h=4.104
 let pattern=[[-1.88,0],[-1.817,.18],[-1.552,.347],[-1.266,.758],[-1.02,1.012],[0,1.422],[1.02,1.012],[1.266,.758],[1.552,.347],[1.817,.18],[1.88,0]]
 let path=pattern.map(([x,y])=>[x,h+y])
 F.relief(path,.551,-.102,stone)
 if(!detail)return
 for(let j=1;j<path.length;j++){
    F.tube([...path[j-1],.58],[...path[j],.58],.063,gray,5)
    F.tube([path[j-1][0],path[j-1][1]-.073,.58],[path[j][0],path[j][1]-.073,.58],.053,plaster,4)
 }
 F.box(0,h-.031,.217,w+.182,.14,.907,ivory)
 // Messenger in a medallion over the chamfered corner.
 F.disk(0,h+.637,.571,.579,ochre,17)
 F.disk(0,h+.636,.584,.532,ivory,17)
 let medal=0x9d7954
 let paths=[
   [[-.155,.83],[.07,.659],[-.206,.493],[.113,.328]],
   [[.07,.659],[.176,.494],[.177,.198]],
   [[-.096,.782],[-.241,.697],[-.396,.908]],
   [[-.086,.808],[.135,.852],[.198,1.037]],
   [[-.419,1.011],[-.184,.489]]
 ]
 for(let p of paths)for(let j=1;j<p.length;j++){
   let [u,v]=p[j-1],[a,b]=p[j]
   F.tube([u,h+v,.62],[a,h+b,.62],j===1?.061:.043,medal,5)
 }
 F.disk(-.111,h+.985,.643,.118,medal,8)
 F.disk(.192,h+1.062,.653,.062,medal,7)
 for(let s of [-1,1]){
    let x=s*(w*.5-.212)
    F.disk(.932*s,h+.467,.569,.135,ochre,8)
    F.disk(.932*s,h+.464,.59,.056,ivory,7)
    F.box(x,4.211,.141,.327,2.117,.423,stone)
    for(let j=-1;j<2;j++)F.box(x+j*.113,4.298,.313,.052,1.94,.131,ivory)
    F.box(x,6.118,.211,.506,.19,.567,stone)
    turn(g,F,x,6.297,.213,[[0,.209,.198],[.377,.215,.181,stone],[.572,.189,.179,stone],[.819,.301,.214,ivory],[.921,.112,.14,stone],[1.119,.143,.157,stone],[1.227,0,0,stone]],7)
    for(let j of [-1,1])F.tube([x+j*.237,7.114,.219],[x+j*.206,6.726,.458],.074,ivory,6)
 }
}
function atrium(g,F,detail){
 let x=2.835,z=-15.202,w=4.792,y=H+.722,h=3.814
 let corners=[[-w,-w],[w,-w],[w,w],[-w,w]]
 let top=F.P(x,y+h,z)
 for(let i=0;i<4;i++){
   let [a,b]=corners[i],[c,d]=corners[(i+1)%4]
   let A=F.P(x+a,y,z+b),B=F.P(x+c,y,z+d)
   g.quad(A,B,F.P(x+c,H-.01,z+d),F.P(x+a,H-.01,z+b),-32,0xb5b0a7)
   g.tri(A,B,top,-21,0x596a76,5,4)
   if(!detail)continue
   for(let j=0;j<7;j++){
     let t=j/7
     F.tube([x+a*(1-t)+c*t,y,z+b*(1-t)+d*t],[x,y+h,z],j?.042:.069,0x55514f,4)
   }
   for(let t of [.261,.519,.772,1])F.tube([x+a*t,y+h*(1-t),z+b*t],[x+c*t,y+h*(1-t),z+d*t],.043,0x615d58,4)
 }
 F.box(-12.459,H-.032,-23.856,6.429,3.664,9.938,stone,-37)
 F.box(-12.459,H+3.551,-23.856,6.736,.119,10.253,gray)
 F.box(-13.172,H+3.638,-23.781,3.453,2.044,5.417,gray,-32)
 F.box(-13.172,H+5.598,-23.781,3.71,.172,5.683,0x514b46)
}
function coping(F,w,detail){
 F.poly([[-w*.5-.428,H-.006,.948],[w*.5+.428,H-.006,.948],[w*.5+.428,H-.006,-.324],[-w*.5-.428,H-.006,-.324]],ivory)
 F.box(0,H-.018,.305,w+.861,.207,1.284,stone)
 F.box(0,H+.153,.359,w+.99,.127,1.342,0x503932)
 if(!detail)return
 F.box(0,H+1.078,.696,w,.031,.034,0x403935)
 each(-w*.5,w*.5,Math.round(w/1.697),(x,i)=>F.box(x,H+.276,.697,.028,.821,.034,0x403935))
}
export function jedynak(g,d,b,detail){
 let F=along(g,223.9,-85.6,233.2,-114.9),A=along(g,233.2,-114.9,231.5,-118.3),D=along(g,231.5,-118.3,211,-125.5)
 let w=Math.hypot(9.3,29.3),cw=Math.hypot(1.7,3.4),dw=Math.hypot(20.5,7.2)
 let l=entrance-1.5*width,r=entrance+1.5*width,K=d.gdanskaLabels||{}
 let top=[],p=b[3]
 for(let j=0;j<=12;j++){
    let i=j*2,x=p[i],z=p[i+1],X=p[i+2],Z=p[i+3]
    top.push([x,H,z])
    if(j===12)break
    let len=Math.hypot(X-x,Z-z)
    g.wall(x,z,X,Z,-3,H,-37,stone,len/3.2,H/3.2)
    if(len>=3.87&&j<10){
       let R=along(g,x,z,X,Z)
       each(-len*.5,len*.5,Math.round(len/3.27),(v)=>{
          for(let t of [5.93,9.58,13.441,16.882])R.panel(v,t,.033,1.062,1.883,0x776b5b,-22)
       })
       R.box(0,H-.11,.048,len,.182,.34,gray)
    }
 }
 top.push([233.2,H,-114.9],[231.5,H,-118.3])
 face(g,[top],55,0xb1aaa2,3.87)
 atrium(g,F,detail)
 let R=F.compose(0,.248),S=D.compose(0,.196),T=A.compose(0,.049)
 lower(g,R,-w*.5,l,2,detail,K,0)
 lower(g,R,r,w*.5,3,detail,K,1)
 lower(g,S,-dw*.5,dw*.5,6,detail,K,2)
 lower(g,T,-cw*.5,cw*.5,1,detail,K,3)
 portico(g,R,l,r,detail,K)
 for(let [L,U,n,y] of [[-w*.5,l,2,8.448],[l,r,3,11.156],[r,w*.5,3,8.448]]){
    each(L,U,n,(x,i,h)=>bow(g,R,x-h*.5,x+h*.5,y,detail))
 }
 each(-dw*.5,dw*.5,6,(x,i,h)=>bow(g,S,x-h*.5,x+h*.5,8.448,detail))
 bow(g,T,-cw*.5,cw*.5,4.168,detail,true)
 cornerPlaque(g,T,cw,detail)
 for(let [P,h] of [[R,w],[S,dw],[T,cw]]){
   coping(P,h,detail)
   for(let s of [-1,1])P.box(s*(h*.5-.042),-2,-.01,.473,H+2.01,.701,plaster)
 }
 if(!detail)return
 // Dworcowa street plate, civic number and the copper downpipe.
 let x=w*.5-.101
 R.panel(x,3.457,.353,.676,.177,0xffffff,K.gdanska)
 R.panel(x,3.174,.356,.261,.203,0xffffff,K.no15)
 S.panel(-dw*.5+.914,3.374,.351,.932,.198,0xffffff,K.dworcowa)
 T.pole(cw*.5-.047,.366,.321,H-.355,.058,.061,0x816352,7)
 T.pole(cw*.5-.047,.351,.333,1.531,.079,.077,0x78462e,7)
}
