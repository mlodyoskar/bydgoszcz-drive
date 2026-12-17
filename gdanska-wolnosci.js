// Plac Wolności 1. The unequal street wings meet under a ribbed copper
// cupola. The projecting oriels are joined by wave-shaped balcony decks.
import {along} from "./masonry.js"
import {face} from "./shell.js"
import {crown} from "./classic.js"
import {each,turn,ogee,mould,openwork,bronze,gallery} from "./gdanska-stone.js"
import {room} from "./gdanska-room.js"
const sand=0xf6daa1, ochre=0xeec889, apricot=0xe6a66f, linen=0xfff0ce,
      light=0xfff7e6, creme=0xffe6bc, umber=0x9c7d52, shade=0xc39b64,
      black=0x332e2c, wood=0x6a4833, brass=0xb99056, metal=0x655956,
      red=0x86453a, oxide=0x67332d, ruby=0x9c574c, slate=0xa59383
const tau=2*Math.PI, ledge=17.792, flat=21.891
function oval(g,F,x,y,z,w,h,m,n=11){
 let q=[-.499,-.305,0,.303,.498]
 turn(g,F,x,y,z,q.map(d=>[h*d,w*Math.sqrt(.25-d*d),w*Math.sqrt(.25-d*d)*.713,m]),n)
}
function shell(g,F,x,y,z,r){
 // Shell-and-scroll cartouches. Raised flutes lead to the centre bead.
 for(let s of [-1,1]){
    let u=x+.626*r*s
    F.relief([[x,y+.41*r],[x+.271*r*s,y+.481*r],[u,y+.217*r],[x+.941*r*s,y+.239*r],[u,y+.063*r],[x+.21*r*s,y+.219*r]],z+.073,z-.017,creme)
    F.disk(u,y+.041*r,z+.122,.176*r,shade,7)
    F.disk(u,y+.034*r,z+.132,.127*r,linen,7)
    F.disk(u,y+.033*r,z+.143,.056*r,shade,6)
 }
 for(let i=-2;i<=2;i++){
   let c=Math.cos(.427*i),s=Math.sin(.427*i)
   F.tube([x+.068*r*s,y-.079*r,z+.103],[x+.338*s*r,y+.472*c*r,z+.174],.072*r,i%2?creme:linen,4)
 }
 F.disk(x,y-.091*r,z+.164,.127*r,linen,8)
 if(r>.79){
    for(let s of [-1,1]){
       let a=x+s*r*.419
       F.relief([[a,y+.119*r],[a+s*.098*r,y-.204*r],[a-s*.087*r,y-.097*r],[a-s*.166*r,y+.217*r]],z+.148,z+.053,creme)
       F.tube([a-s*.21*r,y+.361*r,z+.129],[a+s*.056*r,y+.627*r,z+.186],.069*r,linen,5)
    }
    F.disk(x,y+.495*r,z+.207,.196*r,linen,7)
    F.disk(x,y+.492*r,z+.219,.104*r,shade,7)
 }
}
function pilaster(F,x,h,detail,c=linen){
 F.box(x,9.292,.136,.303,h-9.322,.326,c)
 if(!detail)return
 for(let y of [9.293,15.804,h-.417]){
   F.box(x,y,.173,.351,.287,.367,creme)
   F.box(x,y+.231,.191,.421,.123,.446,linen)
 }
 F.panel(x,9.971,.309,.031,5.328,shade)
 for(let s of [-1,1])F.disk(x+s*.129,h-.361,.384,.092,shade,7)
}
// Curved Dutch gables and the smaller attic dormers between them.
function gable(g,F,x,detail,big=true){
 let y=18.603,s=big?1:.541,r=2.161*s,z=big?.237:.196
 let path=[
   [-2.338,0],[-2.174,.447],[-1.892,1.027],[-1.712,1.612],[-1.623,2.351],
   [-1.583,4.622],[-1.844,5.069],[-1.421,5.059],[-1.017,5.151],[-.586,5.371],[-.254,5.728],[0,5.839]
 ]
 let outline=path.concat(path.slice(0,-1).reverse().map(([u,v])=>[-u,v])).map(([u,v])=>[x+u*s,y+v*s])
 F.relief(outline,z,-.75,ochre,-37)
 let w=big?1.307:.878,h=big?1.599:1.034,b=w*.493
 let R=F.compose(x,z)
 R.panel(0,y+.021,.018,w,h,0x514839,-22)
 R.disk(0,y+h,.021,b,0x494549,10,-22,0,Math.PI)
 if(!detail)return
 let rail=outline.slice(5,outline.length-5)
 for(let i=1;i<rail.length;i++){
    let [u,v]=rail[i-1],[U,V]=rail[i]
    F.tube([u,v,z+.068],[U,V,z+.068],.127*s,linen,4)
    if(i>1&&i<rail.length-1)F.tube([u,v-.263*s,z+.032],[U,V-.263*s,z+.032],.079*s,creme,4)
 }
 let c=crown(0,y+h,w+.106,b+.053,9)
 for(let i=1;i<c.length;i++)R.tube([...c[i-1],.074],[...c[i],.074],.077*s,linen,4)
 for(let j of [-1,1]){
    R.box(j*(w*.5+.053),y,.042,.127*s,h,.142,linen)
    if(big)R.box(j*1.387,y+1.144,.029,.153,2.974,.211,creme)
 }
 R.panel(0,y,.041,.067,h,light)
 R.panel(0,y+h-.056,.046,w,.081,light)
 let p=big?3.126:1.917
 shell(g,R,0,y+p,.129,big?1.381:.746)
 R.pole(0,y+5.746*s,.014,.512*s,.163*s,.121*s,linen,7)
 oval(g,R,0,y+6.196*s,.018,.411*s,.468*s,linen,6)
 if(big){
    R.disk(0,y+4.179,.092,.442,shade,12)
    R.disk(0,y+4.163,.117,.342,linen,10)
    oval(g,R,0,y+4.197,.182,.431,.48,creme,7)
    for(let s of [-1,1]){
       let p=R.compose(s*1.287,.039)
       p.tube([0,y+3.696,0],[-.674*s,y+4.151,.092],.094,linen,5)
       p.tube([-.674*s,y+4.151,.092],[-1.296*s,y+4.737,.113],.079,linen,5)
    }
 }
}
function bay(g,F,w,detail,kind=0,pairs=1){
 const box=kind===1, returns=kind===2, link=kind===3, tower=kind===4
 let A=openwork(g,F,detail)
 let xs=Array.from({length:pairs},(_,i)=>w*((i+.5)/pairs-.5))
 for(let i=0;i<3;i++){
   let L=[4.756,9.242,13.783][i],U=[9.242,13.783,ledge][i]
   let top=[8.416,12.644,16.827][i]
   for(let x of xs){
      let side=returns||w/pairs<1.774
      let width=side?w*.504:Math.min(w/pairs*.663,box?1.778:tower?1.436:link?1.558:1.313)
      let y=L+(link?.217:.776),b=width*(side?.493:tower?.474:.322)
      A.recess(x,y,width,top-y,{b,rim:linen,frame:light,columns:side?1:box?3:2,depth:.187,bar:.066,sill:.281,style:!side&&i>0,edge:.105,glass:i%2?0x686661:0x626671})
      if(!detail)continue
      if(!side)F.panel(x,top-b-.498,-.123,width-.091,.081,light)
      if(!side&&box)for(let s of [-1,1]){
    let u=x+s*(width*.5+.132)
    F.box(u,top-b,.089,.242,.112,.233,linen)
    F.panel(u,y+.053,.061,.071,top-b-y,creme)
   }
      if(!side&&!i){
         F.box(x,top-.11,.048,.193,.299,.187,linen)
         F.disk(x,top+.018,.161,.132,creme,7)
      }
      if(!(link||side)&&i<2){
         F.panel(x,L+.226,.031,width-.063,.352,shade)
         each(x-width*.5,x+width*.5,7,u=>F.panel(u,L+.195,.048,.092,.395,linen))
      }
      if(i===1&&!side&&!link)shell(g,F,x,top+.494,.166,Math.min(width*.716,1.11))
      if(i===2&&box)shell(g,F,x,top+.496,.153,1.11)
   }
   stones(A,w,L,U,!i?ochre:sand,!i?.363:0)
 }
 if(!detail){
    F.box(0,ledge-.171,.046,w,.244,.446,linen)
    return
 }
 ogee(g,F,0,8.981,.067,w+.09,.264,.321,linen)
 F.box(0,13.533,.016,w+.042,.156,.232,creme)
 F.box(0,ledge-.41,.041,w+.106,.333,.352,creme)
 ogee(g,F,0,ledge-.12,.071,w+.169,.218,.348,linen)
 each(-w*.5,w*.5,Math.round(w/.457),u=>F.box(u,ledge-.372,.184,.174,.306,.274,linen))
 F.box(0,ledge,-.031,w+.131,.822,.513,ochre)
 F.box(0,18.598,.047,w+.151,.124,.533,linen)
 F.panel(0,18.081,.236,w-.162,.452,shade)
 each(-w*.5+.144,w*.5-.144,Math.ceil(w/.241),u=>F.panel(u,18.07,.253,.107,.479,creme))
 if(box||tower){
   for(let s of [-1,1])pilaster(F,s*(w*.5-.203),ledge-.173,detail,tower?light:creme)
   if(box){
     for(let s of [-1,1]){
       let x=s*(w*.5-.321)
       F.pole(x,16.912,.162,.951,.133,.123,creme,7)
       F.tube([x,17.941,.219],[s*.567,18.194,.218],.109,linen,5)
     }
     shell(g,F,0,18.13,.301,.883)
   }
 }
}
function stones(A,w,L,U,m,joints){A.wall(-w*.5,w*.5,L,U,m,-37,joints,shade)}
function arcBay(g,F,x,w,detail,level=.956){
 let r=w*.5,h=1.169,p=Math.hypot(level,h)
 bay(g,F.compose(x,level),2*(r-h),detail,1)
 for(let s of [-1,1]){
    let u=x+s*(r-h*.5)
    bay(g,F.compose(u,level*.5,-s*Math.atan2(level,h)),p,detail,2)
 }
 let path=[[x-r,0],[x+r,0],[x+r-h,level],[x-r+h,level]]
 for(let Y of [4.739,18.672])F.poly(path.map(([u,z])=>[u,Y,z]),Y>5?slate:umber)
 let R=F.compose(x,0)
 ogee(g,R,0,4.529,.041,w,.239,.278,linen)
 if(detail){
    for(let s of [-1,1]){
      F.box(x+s*.828,4.479,.341,.214,.322,.74,shade)
      F.tube([x+s*.828,4.257,.157],[x+s*.828,4.636,.761],.121,creme,5)
    }
 }
 gable(g,F,x,detail,true)
}
// Three superposed balcony fronts, traced as shallow compound curves.
function wave(g,F,x,w,detail){
 let r=w*.5,W=w+1.237
 for(let y of [4.696,9.242,13.727]){
   let pts=Array.from({length:15},(_,j)=>{
     let t=j/14-.5
     return [x+t*W,1.178+.214*Math.cos(4*Math.PI*t)-.807*Math.pow(t*2,8)]
   })
   F.poly([[x-r,y,0],...pts.map(([u,z])=>[u,y,z]),[x+r,y,0]],umber)
   F.poly([[x-r,y+.191,0],...pts.map(([u,z])=>[u,y+.191,z]),[x+r,y+.191,0]],creme)
   for(let j=1;j<pts.length;j++){
      let [u,z]=pts[j-1],[v,t]=pts[j],h=j<5||j>10?.89:.207
      g.quad(F.P(u,y,z),F.P(v,y,t),F.P(v,y+h,t),F.P(u,y+h,z),19,h>.4?ochre:creme)
      if(!detail)continue
      F.tube([u,y+.16,z],[v,y+.16,t],.049,linen,4)
      F.tube([u,y+.903,z],[v,y+.903,t],h>.4?.059:.031,h>.4?linen:black,4)
      if(h>.4)continue
      for(let k=0;k<2;k++){
         let U=u+(v-u)*k/2,Z=z+(t-z)*k/2,V=U+(v-u)/2,T=Z+(t-z)/2
         F.box(U,y+.179,Z,.022,.714,.028,black)
         let a=F.P((U+V)*.5,y+.43,(Z+T)*.5),b=F.P((U+V)*.5,y+.69,(Z+T)*.5)
         for(let p of [a,b])for(let q of [F.P(U,y+.56,Z),F.P(V,y+.56,T)])g.bar(p,q,.017,black,3)
      }
   }
 }
}
function frontage(g,F,len,peaks,detail){
 for(let [x,W] of peaks)arcBay(g,F,x,W,detail)
 let L=0
 for(let k=0;k<=peaks.length;k++){
   let pair=peaks[k],R=pair?pair[0]-pair[1]*.5:len,h=R-L,x=(L+R)/2
   if(h>.58){
      let link=k===1,n=Math.max(1,Math.round(h/3.033))
      bay(g,F.compose(x,0),h,detail,link?3:0,n)
      if(link)wave(g,F,x,h,detail)
      if(h>1.63)each(L,R,n,u=>gable(g,F,u,detail,false))
   }
   if(pair)L=pair[0]+pair[1]*.5
 }
 // Lead-capped mansard pitch behind the silhouettes.
 F.poly([[0,17.763,.034],[len,17.763,.034],[len,flat,-1.724],[0,flat,-1.724]],slate,-32)
 F.box(len*.5,flat-.084,-1.73,len,.159,.201,metal)
}

function cupola(g,F,y,detail){
 let profile=[[0,1.725],[.35,1.657],[.66,1.704],[1.028,1.934],[1.582,2.088],[2.043,1.996],[2.476,1.706],[2.945,1.269],[3.283,.984],[3.626,.796],[3.866,.824],[4.034,1.019],[4.186,.938]]
 let rings=(p,v)=>turn(g,F,0,y+v,0,p.map(([h,r],i)=>[h,r,r,i%3?red:ruby]),detail?16:9)
 rings(profile,0)
 F.pole(0,y+4.132,0,.139,.96,.76,oxide,12)
 for(let j=0;j<8;j++){
    let T=F.compose(0,0,j*Math.PI/4)
    T.pole(0,y+4.214,.612,1.215,.096,.067,oxide,7)
    if(!detail)continue
    for(let i=1;i<profile.length;i++){
       let [u,r]=profile[i-1],[v,t]=profile[i]
       T.tube([0,y+u,r],[0,y+v,t],.035,oxide,4)
    }
    if(j%2)continue
    T.disk(0,y+1.689,2.083,.501,oxide,12)
    T.disk(0,y+1.689,2.113,.413,ruby,12)
    T.disk(0,y+1.689,2.133,.347,0x56372e,12)
    T.tube([-.478,y+1.938,2.036],[0,y+2.308,1.989],.059,oxide,5)
    T.tube([.478,y+1.938,2.036],[0,y+2.308,1.989],.059,oxide,5)
 }
 rings([[0,.641],[.101,.829],[.267,.677],[.59,.639],[.912,.392],[1.143,.164],[1.349,.257],[1.536,.113]],5.386)
 F.pole(0,y+6.903,0,2.963,.082,.021,bronze,8)
 for(let j=0;j<3;j++)oval(g,F,0,y+7.019+.91*j,0,.292,.293,bronze,7)
 F.tube([-.342,y+9.376,0],[.325,y+9.129,.057],.047,bronze,5)
 F.relief([[-.293,y+9.22],[-.356,y+9.664],[.08,y+9.229],[.349,y+9.559],[.292,y+9.176],[0,y+9.068]],.043,-.063,bronze)
}
function corner(g,F,w,detail,K){
 let r=w*.5,mid=w*.278,z=.832
 let A=openwork(g,F,detail)
 A.recess(0,.27,1.991,3.376,{b:.964,frame:black,bar:.118,depth:.381,edge:.154,rim:sand,shadow:umber,back:"clear",glass:0x57504a})
 A.wall(-r,r,-1.34,4.783,apricot)
 if(detail){
    if(g.panes){
       room(F,-r+.01,r-.01,.284,4.46,3.79,0xcfa26e)
       F.box(0,.302,-3.736,3.151,2.833,.177,wood)
       F.box(0,.408,-3.574,2.251,2.399,.181,black)
       for(let s of [-1,1]){
          F.panel(s*.544,.935,-3.477,.895,1.729,0xa47c59,-19)
          F.pole(s*1.272,2.118,-2.208,.269,.111,.134,0xffdea2,6,-19)
       }
    }
    for(let j=0;j<4;j++)F.box(0,-.974,.293+j*.359,3.472+j*.337,1.275-.112*j,1.318-j*.187,0xdedbcf,-34)
    for(let s of [-1,1]){
       let x=s*1.572
       F.box(x,-.247,.044,.762,3.967,.318,apricot)
       F.box(x,-.275,.114,.831,.656,.363,0xb7b7b2,-34)
       F.box(s*.873,1.043,-.256,.058,1.041,.079,metal)
       F.box(s*1.219,.288,.471,.669,.419,.51,black)
       for(let i=0;i<5;i++){
          let u=s*1.218+(i-2)*.128
          F.pole(u,.671,.47,.242+Math.cos(i)*.089,.073,.154,i%2?0x4b653a:0x5b763e,6)
       }
    }
    for(let j=0;j<12;j++){
       let m=.542,t=tau*j/12,u=t+tau/12
       F.tube([m*Math.cos(t),1.409+m*Math.sin(t),-.202],[m*Math.cos(u),1.409+m*Math.sin(u),-.202],.037,black,4)
    }
    F.box(0,2.703,-.249,1.943,.168,.135,black)
    F.box(0,3.738,.011,w,.952,.341,ochre)
    ogee(g,F,0,3.667,.131,w+.183,.151,.208,linen)
    F.panel(0,3.891,.189,3.389,.683,0xffffff,K.crepes)
    for(let x of [-1.693,1.693])F.panel(x,2.794,.224,.459,.299,0xffffff,K.no1)
 }
 bay(g,F.compose(0,z),2*mid,detail,4)
 for(let s of [-1,1]){
    let u=s*(mid+r)*.5
    bay(g,F.compose(u,z*.5,-s*Math.atan2(z,r-mid)),Math.hypot(r-mid,z),detail,2)
 }
 F.poly([[-r,4.756,0],[-mid,4.756,z],[mid,4.756,z],[r,4.756,0]],shade)
 F.poly([[-r,18.632,0],[-mid,18.632,z],[mid,18.632,z],[r,18.632,0]],slate)
 if(detail)for(let y of [4.752,9.288])gallery(g,F,0,y,.702,2.033,.389)
 let T=F.compose(0,-.614),R=1.909
 T.pole(0,17.711,0,1.014,R+.213,R+.131,sand,12)
 T.pole(0,18.683,0,.124,R+.275,R+.262,creme,12)
 for(let j=0;j<8;j++){
    let G=T.compose(0,0,Math.PI*j/4).compose(0,R)
    let w=2*R*Math.tan(Math.PI/8)
    let S=openwork(g,G,detail)
    if(!(j%2))S.recess(0,18.862,1.105,2.263,{b:.552,columns:2,frame:light,rim:linen,depth:.196})
    S.wall(-w*.5,w*.5,18.712,21.774,sand)
    if(detail){
       G.box(-w*.5,18.713,.036,.218,2.933,.247,linen)
       G.box(-w*.5,21.303,.072,.326,.219,.292,creme)
       for(let s of [-1,1])G.box(s*.418,21.456,.113,.142,.252,.274,linen)
    }
 }
 T.pole(0,21.623,0,.239,R+.2,R+.478,creme,16)
 T.pole(0,21.846,0,.14,R+.466,R+.478,metal,16)
 T.pole(0,21.963,0,.146,R+.391,1.738,oxide,16)
 cupola(g,T,22.079,detail)
}
// Small tables, banquette, bentwood stools and pendant shades visible
// through the street windows of the corner crêperie.
function cafe(F,l,r,y,n){
 room(F,l,r,y,4.044,5.02,0xd8bc98)
 each(l,r,n,(x,i,w)=>{
    F.box(x,y+.153,-3.306,w,.571,.679,wood)
    F.box(x,y+.621,-3.567,w,1.007,.172,0x704831)
    F.box(x,y+1.573,-3.557,w,.066,.226,brass)
    F.box(x,y+.723,-1.674,1.413,.094,.743,0x93654a)
    F.box(x,y+.018,-1.674,.179,.726,.147,black)
    F.box(x,y+.053,-1.674,.622,.072,.41,black)
    F.pole(x,y+.821,-1.674,.246,.089,.057,0x9b7663,6)
    F.pole(x,y+2.283,-1.674,1.714,.019,.018,black,4)
    F.pole(x,y+2.004,-1.674,.321,.311,.069,black,8)
    F.pole(x,y+1.949,-1.674,.089,.217,.227,0xffdb9b,7,-19)
    for(let s of [-1,1]){
       let u=x+s*.441
       F.pole(u,y+.345,-1.079,.163,.264,.216,wood,7)
       for(let j of [-1,1])F.box(u+.146*j,y,-.929,.046,.832,.057,wood)
       F.box(u,y+.757,-.912,.349,.172,.051,wood)
       F.box(u,y+.849,-1.633,.239,.027,.169,light)
    }
    F.panel(x,y+2.049,-4.917,w*.616,.947,bronze)
    F.panel(x,y+2.119,-4.901,w*.525,.813,i%2?0xb47250:0x9d8b63)
 })
}
function base(g,F,w,detail,farSide,K){
 let S=openwork(g,F,detail),n=farSide?6:9
 let row=Math.floor(n*.49)
 if(detail&&g.panes){
   cafe(F,.021,farSide?w-.02:w*.352,.277,farSide?n:3)
   if(!farSide){
      room(F,w*.574,w-.031,.133,4.027,6.422,0xe2d6c4)
      each(w*.577,w-.038,4,(x,i,b)=>{
        F.box(x,.169,-2.268,2.518,.986,.773,0x964f42)
        F.box(x,1.103,-2.272,2.568,.133,.899,0xd4c0a9)
        F.box(x,1.171,-2.138,.65,.496,.057,black)
        F.box(x,3.031,-1.689,1.762,.073,.292,0xe4cc99,-19)
        F.box(x,1.311,-6.203,1.774,.981,.095,0x865952)
      })
   }
 }
 each(0,w,n,(x,i,b)=>{
   let glass=farSide||i<3||i>4,gate=!farSide&&i===row
   let y=gate?.118:farSide?.911:.682,W=gate?2.387:farSide?2.468:i%3===0?1.629:1.858
   S.recess(x,y,W,3.691-y,{back:glass?"clear":-22,frame:gate?black:wood,bar:.094,columns:gate?2:W<1.713?1:2,glass:0x62584d,rim:shade,edge:.049,trans:.731})
   if(!detail)return
   F.box(x,y-.129,.032,W+.182,.126,.331,gate?metal:shade)
   F.box(x,-1.261,.023,b-.012,gate?1.389:1.857,.177,0xbab9b4,-34)
   if(gate){
      for(let j=-7;j<=7;j++)F.box(x+.149*j,.336,-.089,.033,3.27,.048,black)
      for(let j=-3;j<=3;j++)F.disk(x+.294*j,3.044,-.051,.109,brass,8)
      F.box(x,3.998,.066,2.578,.497,.236,linen)
      F.panel(x,4.022,.192,2.37,.444,0xffffff,K.square)
   }else if(!farSide&&i===7){
      F.box(x,3.919,.089,2.887,.633,.212,0x793235)
      F.panel(x,3.948,.217,2.76,.536,0xffffff,K.bank)
      F.box(x-b*.5,.357,.066,.829,1.729,.374,0x87333a)
      F.box(x-b*.5,1.376,.223,.519,.468,.096,black)
      F.panel(x-b*.5,1.464,.288,.392,.261,0x8db0ce,-19)
      F.box(x-b*.5,1.228,.301,.564,.049,.223,metal)
   }else if(farSide&&i===3){
      F.box(x,3.919,.089,3.229,.771,.24,ochre)
      F.panel(x,3.966,.227,3.03,.609,0xffffff,K.crepes)
   }
   if((i===0&&!farSide)||(i===n-1&&farSide)){
     F.panel(x+(farSide?1:-1)*1.411,2.661,.116,.777,.184,0xffffff,farSide?K.gdanska:K.square)
   }
 })
 S.wall(0,w,-2.14,4.766,apricot,-37,.487,0xb3764e)
 F.box(w*.5,3.684,.011,w,.991,.117,ochre)
 ogee(g,F,w*.5,3.681,.019,w,.134,.217,linen)
 ogee(g,F,w*.5,4.584,.019,w,.174,.339,creme)
}
function attic(g,F,G,b,detail){
 let p=b[3],rings=[],W=Math.hypot(27.2,16.8),W2=Math.hypot(12.9,20.4)
 let top=[G.P(0,flat,-1.724),G.P(W2,flat,-1.724),F.P(0,flat,-1.724),F.P(W,flat,-1.724),[p[8],flat,p[9]]]
 for(let j of [3,4]){
   let i=j*2,u=(i+2)%p.length
   let A=[p[i],flat,p[i+1]],B=[p[u],flat,p[u+1]]
   face(g,[[A,B,[B[0],-2,B[2]],[A[0],-2,A[2]]]],-37,sand)
 }
 for(let ring of b[4]||[]){
    let loop=[]
    for(let i=0;i<ring.length;i+=2){
       let j=(i+2)%ring.length,x=ring[i],z=ring[i+1],X=ring[j],Z=ring[j+1]
       loop.push([x,flat,z])
       let W=Math.hypot(X-x,Z-z)
       g.wall(x,z,X,Z,-1.87,flat,-37,0xe3c691,W/3.2,7.56)
       if(detail&&W>2.76){
         let R=along(g,x,z,X,Z)
         each(-W*.5,W*.5,Math.round(W/2.888),u=>{
           for(let y of [1.341,5.726,10.223,14.671,18.483]){
             R.panel(u,y,.037,1.209,2.181,0x483e38,-22)
             R.panel(u,y,.061,.076,2.181,creme)
             R.panel(u,y+1.543,.079,1.174,.081,creme)
           }
         })
       }
    }
    rings.push(loop)
 }
 face(g,[top,...rings],55,0xb3a38e,3.967)
 F.poly([[0,flat,-1.724],[3.737,flat,-1.724],[3.737,flat,-5],[-3.083,flat,-4.479],[-3.414,flat,-1.857]],slate,-32)
 if(!detail)return
 for(let x of [3.523,11.948,20.91,28.034]){
    F.box(x,flat-.192,-5.071,.781,1.717,1.113,0xead6c5,-31)
    F.box(x,flat+1.42,-5.071,.912,.142,1.27,metal)
    for(let s of [-1,1])F.pole(x,flat+1.518,-5.071+s*.241,.382,.123,.119,wood,6)
 }
}
export function wolnosci(g,d,b,detail){
 let K=d.gdanskaLabels||{}
 let w=Math.hypot(27.2,16.8),t=Math.hypot(12.9,20.4)
 let F=along(g,357.9,-258.8,385.1,-242).compose(-w*.5,0)
 let G=along(g,369.7,-284.2,356.8,-263.8).compose(-t*.5,0)
 let C=along(g,356.8,-263.8,357.9,-258.8)
 attic(g,F,G,b,detail)
 base(g,F,w,detail,false,K)
 base(g,G,t,detail,true,K)
 frontage(g,F,w,[[6.441,5.349],[17.904,5.468],[29.113,5.131]],detail)
 frontage(g,G,t,[[8.921,5.413],[19.344,5.359]],detail)
 corner(g,C,Math.hypot(1.1,5),detail,K)
}
