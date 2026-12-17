import {frame,along} from "./masonry.js"
import {openwork,ogee} from "./gdanska-stone.js"
import {hip,crown,arched} from "./classic.js"
import {lettering} from "./villaText.js"
import {TAU,lerp} from "./util.js"
// Municipal slaughterhouse on Jagiellońska, preserved outbuildings.
// The datum and the bay spacings fit the original parcels and roof planes.
export const site=g=>frame(g,1196,44,.305)
const brick=0xffece7,bond=0xffecdf,ruby=0x9a4935,red=0xb75f42,shadow=0x653425,oxide=0x7d3529
const plaster=0xfff0ca,light=0xeee9da,timber=0x43332a,dark=0x343233,fern=0x486766
const tin=0x777d7d,zinc=0xb9c2c6,terra=0xffefe3,wood=0x4b3225
const grounds=36
function bulb(g,F,x,y,z,s=.666,r=4.14){
 let [X,,Z]=F.P(x,y,z)
 ;(g.bulbs??=[]).push({x:X,z:Z,y:y+grounds,old:true,radius:r,strength:s})
}
function fan(F,x,Y,w,b,t,count,cream=false){
 const low=crown(x,Y,w,b,count),out=crown(x,Y,w+t*2,t+b,count)
 for(let i=0;i<count;i++){
   let c=cream?(i%2?plaster:0xe9d2a9):i%2?0x9c4631:0xad5943
   F.poly([[...low[i],.058],[...low[i+1],.058],[...out[i+1],.058],[...out[i],.058]],c)
 }
}
function casement(F,O,x,y,w,h,detail,m=light,accent=false,cols=2,grille=false){
 let b=Math.min(.328,w*.273)
 O.recess(x,y,w,h,{b,depth:.198,shadow:shadow,rim:ruby,edge:.107,back:-21,frame:m,bar:.066,columns:cols,sill:.282})
 if(!detail)return
 fan(F,x,y+h-b,w,b,.183,11,accent)
 F.box(x,y-.162,.027,w+.273,.107,.342,shadow)
 F.box(x,y-.096,.083,w+.335,.091,.341,red)
 F.box(x,y+.686*h,-.161,w,.061,.078,m)
 if(cols===2)F.box(x,y+.686*h,-.157,.054,h*.304,.064,m)
 if(grille){
    for(let i=-4;i<=4;i++)F.box(x+i*.097*w,y,-.066,.022,h-b,.035,dark)
    for(let i=1;i<=5;i++)F.box(x,y+(h-b)*i/6,-.074,w,.021,.027,dark)
 }
}
function frieze(F,w,y,detail,tall=false){
 let {box}=F
 box(0,y,-.026,w,.081,.291,shadow)
 box(0,y+.224,-.028,w,.157,.349,brick,-35)
 if(tall)box(0,y+.356,.033,w,.095,.464,tin)
 if(detail){
   let n=Math.ceil(w/.388)
   for(let j=0;j<n;j++){
      let u=w*((j+.5)/n-.5)
      box(u,y+.07,.019,.214,.181,.235,red)
      if(tall)box(u,y+.122,.152,.178,.174,.071,ruby)
   }
 }
}
function gutter(F,x,y,h,detail){
 let z=.124
 F.pole(x,y-.174,z,h+.176,.064,.061,tin,6,-25)
 if(!detail)return
 for(let j=1.02;j<h;j+=2.188)F.pole(x,y+j,z,.054,.084,.085,zinc,6)
 F.pole(x,y+h-.316,z,.239,.123,.164,tin,7)
}
function cap(F,x,y,z,h){
 F.pole(x,y,z,h,.028,.022,dark,5)
 F.pole(x,y+.331*h,z,.067,.111,.111,tin,5)
 F.pole(x,y+.431*h,z,.121,.073,.136,0xe3ddb7,6)
 F.pole(x,y+.431*h+.118,z,.122,.136,.063,0xe3ddb7,6)
}
function gable(F,w,h,r,detail,lightOrnament=false){
 const R=w*.5, e=h+r
 F.relief([[-R,h-.012],[R,h-.012],[0,e]],0,-.644,brick,-31)
 for(let s of [-1,1]){
    let web=s*R
    F.tube([web*1.092,h-.234,.567],[0,e+.206,.567],.093,lightOrnament?light:tin,4)
    F.tube([web*1.069,h-.279,.357],[0,e+.161,.357],.118,timber,4)
    if(!detail)continue
    for(let j=1;j<=6;j++){
       let u=web*j/6
       let H=h+r*(1-j/6)
       F.box(u,H-.274,.222,.12,.246,.684,wood)
       F.tube([u,H-.834,.06],[u,H-.254,.443],.077,timber,4)
    }
    F.tube([0,e-1.355,.379],[s*1.015,e-1.257,.379],.052,timber)
 }
 if(lightOrnament){
    F.disk(0,h+1.278,.037,.531,shadow,16)
    F.disk(0,h+1.278,.059,.399,light,16)
    F.disk(0,h+1.278,.072,.326,dark,16)
 }
 cap(F,0,h+r-.125,.381,1.237)
}
function officeFacade(g,F,detail){
 let {box}=F,O=openwork(g,F,detail)
 const w=26.738
 for(let x of [-10.914,-8.311,-4.133,-1.295,1.476,4.335,8.448,11.148]){
   for(let j=0;j<2;j++)casement(F,O,x,1.776+j*4.947,1.341,2.994,detail)
   O.recess(x,.433,.761,.499,{b:.126,rim:shadow,frame:tin,back:-22})
 }
 O.wall(-w*.5,w*.5,-.681,10.089,brick,-31,0,0,2.456)
 for(let h of [1.341,5.301,5.631,6.105])box(0,h,.024,w,.095,.172,shadow)
 box(0,6.176,.038,w,.147,.283,zinc)
 for(let s of [-1,1]){
   let x=s*9.952
   box(x,1.293,-.027,6.752,.201,.298,brick,-35)
   gable(F.compose(x,.174),6.916,10.085,3.911,detail,true)
   F.pitch(x,.719,-9.285,3.737,10.047,4.073,terra,54,3.488,tin)
   for(let a of [-1,1]){
      const u=x+a*3.293
      box(u,.255,-.022,.436,9.992,.351,brick,-35)
      gutter(F,u-a*.148,.353,9.837,detail)
   }
   bulb(g,F,s*6.66,6.428,.677,.758,4.76)
 }
 frieze(F,13.118,9.613,detail,true)
 if(detail){
    let n=46
    for(let j=0;j<n;j++){
      let x=-13.21+(j+.5)*26.42/n
      F.poly([[x-.181,5.91,.039],[x,6.048,.039],[x+.181,5.91,.039],[x,5.774,.039]],j%2?red:shadow)
    }
 }
}
function tower(g,P,detail){
 const {pole,box}=P,w=3.951,R=w*.5
 box(0,-.423,0,w,18.835,w,brick,-31)
 box(0,18.367,0,3.644,2.668,3.644,brick,-31)
 for(let i=0;i<4;i++){
    let F=P.compose(0,0,i*Math.PI/2).compose(0,R+.012)
    const {box}=F
    if(i===1||i===0){
       arched(F,0,7.672,.03,1.092,2.219,.28,shadow)
       arched(F,0,7.774,.064,.827,1.98,.241,0x434044,-21)
       box(0,7.739,.087,.047,2.209,.067,light)
       box(0,9.388,.092,.929,.062,.067,light)
    }
    arched(F,0,10.977,.043,2.357,4.127,.613,shadow)
    arched(F,0,10.998,.059,2.188,4.056,.461,brick,-31)
    if(i===1||i===3){
       arched(F,0,11.237,.073,.968,3.141,.288,light)
       arched(F,0,11.281,.086,.854,3.019,.244,0x424547,-21)
       box(0,11.317,.097,.067,3.179,.053,light)
       box(0,13.765,.093,.88,.064,.055,light)
    }
    fan(F,0,15.109,2.246,.531,.199,15)
    for(let s of [-1,1]){
       let x=s*1.594
       box(x,14.01,-.092,.394,3.636,.681,bond,-35)
       box(x,14.373,-.028,.432,.327,.736,red)
       box(x,14.224,-.049,.493,.213,.591,ruby)
       if(detail){
          F.tube([x,14.529,.176],[x,15.987,.614],.121,shadow)
          F.tube([x,15.183,.45],[x,16.104,.671],.132,ruby)
       }
    }
    box(0,15.969,.096,4.412,.36,.932,brick,-35)
    frieze(F,4.187,15.67,detail,false)
    for(let j=-5;j<=5;j++){
       let u=j*.364
       box(u,16.272,.29,.196,.746,.411,brick,-31)
       if(detail)box(u,16.637,.296,.236,.146,.414,red)
    }
    box(0,16.959,.251,4.458,.236,.619,tin)
    box(0,17.402,.048,.686,.756,.028,0x211d1c)
    let upper=F.compose(0,-.173)
    upper.watch(0,19.337,.057,.809,0xfffcf3,0x322c27)
    for(let j=0;j<2;j++)upper.box(0,20.602+.22*j,.031,3.815,.144,.348,ruby)
    if(detail)for(let s of [-1,1]){
       upper.box(s*1.752,17.117,.021,.291,3.522,.27,brick,-35)
       upper.tube([s*1.681,20.012,.138],[s*1.878,20.961,.676],.083,wood)
    }
    bulb(g,F,0,17.99,.64,.656,3.679)
 }
 box(0,20.989,0,5.143,.211,5.143,timber)
 box(0,21.173,0,5.442,.101,5.442,zinc)
 for(let i=0;i<4;i++){
   let W=P.compose(0,0,i*Math.PI/2)
   W.poly([[-2.702,21.26,2.702],[2.702,21.26,2.702],[.367,24.67,.367],[-.367,24.67,.367]],0xd7e3ef,-32,2.72)
   W.tube([-2.701,21.269,2.702],[-.367,24.71,.367],.071,zinc,4)
   if(detail){
     W.pitch(0,1.39,2.288,.314,22.128,.679,0xbcbbc0,-32,3.26,zinc)
     W.relief([[-.308,22.098],[.308,22.098],[0,22.741]],2.311,2.12,dark)
   }
 }
 pole(0,24.628,0,.718,.581,.162,tin,5,-25)
 cap(P,0,25.223,0,1.102)
}
function wing(g,F,w,detail,m=light,levels=2,n=4,eave=10.131){
 const {box}=F
 let O=openwork(g,F,detail)
 const dy=(eave-.816)/levels,W=w/n
 for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
   let x=(i+.5-n*.5)*W
   casement(F,O,x,1.634+j*dy,Math.min(1.386,W*.486),dy*.633,detail,m)
 }
 O.wall(-w*.5,w*.5,-.896,eave,brick,-31,0,0,2.517)
 if(levels===2)frieze(F,w,dy+.81,detail,true)
 frieze(F,w,eave-.441,detail)
 box(0,1.123,.023,w,.166,.273,ruby)
 for(let u of [-1,1])box(u*(w*.5-.186),.132,.003,.366,eave-.132,.225,bond,-35)
}
function administration(g,P,detail){
 const F=P.compose(-.412,115.952,-.006)
 officeFacade(g,F.compose(0,8.009),detail)
 wing(g,F.compose(0,-8.009,Math.PI),26.71,detail,light,2,8)
 for(let s of [-1,1]){
    let E=F.compose(s*13.364,0,-s*Math.PI/2)
    wing(g,E,16.028,detail,light,2,5)
 }
 hip(F,0,0,27.038,16.349,10.119,3.988,terra,54,3.73,[.419,.419],tin)
 tower(g,P.compose(14.029,116.404),detail)
 for(let q of [-1,1]){
    let S=P.compose(14.131,116.4+q*3.657)
    S.box(0,.098,0,4.056,4.661,3.421,brick,-31)
    S.box(0,4.663,0,4.342,.157,3.801,tin)
    S.box(0,4.921,0,3.837,.328,3.352,brick,-35)
    hip(S,0,0,4.02,3.73,5.213,.338,zinc,-32,2.742)
    for(let side of [-1,1]){
       let A=S.compose(0,0,side===1?-Math.PI/2:q===1?0:Math.PI).compose(0,side===1?2.036:1.75)
       for(let i of [-1,1]){
         let x=.886*i
         arched(A,x,1.541,.033,1.114,1.862,.231,light)
         arched(A,x,1.613,.056,1.048,1.766,.164,0x495258,-21)
         A.box(x,1.611,.062,.066,1.973,.061,light)
         A.box(x,2.991,.067,1.044,.067,.06,light)
       }
    }
 }
 const D=P.compose(16.079,116.438,-Math.PI*.5)
 D.box(0,.083,0,2.348,3.411,.206,wood)
 for(let s of [-1,1])D.panel(.514*s,.653,.114,.914,2.513,0x383432,-22)
 for(let j=0;j<3;j++)D.box(0,j*.171,.568-j*.173,2.661,.181,1.388-j*.349,0xccb8a7,-34)
 lettering(g,D,"RESTAURACJA",0,3.729,.166,.29,light,.056)
}
function hall(g,F,detail){
 let {box}=F, W=12.577,t=6.362
 let O=openwork(g,F,detail)
 O.wall(-t,t,-.686,8.195,brick,-31,0,0,2.638)
 F.relief([[-t,8.133],[-4.438,9.12],[-.845,12.266],[.845,12.266],[4.438,9.12],[t,8.133]],.018,-.654,bond,-31)
 arched(F,0,2.846,.082,9.864,2.816,4.474,plaster)
 const a=crown(0,5.649,9.832,4.405,14)
 for(let j=1;j<a.length;j++)F.tube([...a[j-1],.121],[...a[j],.121],.122,ruby,4)
 for(let s of [-1,1]){
    let u=s*5.962
    box(u,.281,.079,.631,9.021,.705,bond,-35)
    box(u,9.252,.079,.713,.136,.735,tin)
    box(s*.917,9.24,.043,.384,3.702,.649,bond,-35)
    box(s*.917,12.822,.055,.447,.151,.702,tin)
    F.tube([s*5.678,8.143,.042],[s*.934,12.339,.042],.097,ruby,4)
    if(detail){
       for(let j=0;j<2;j++)box(s*(2.578+j*1.534),9.2-j*.972,.117,.17,1.248-j*.334,.194,ruby)
       arched(F,s*.449,8.838,.161,.763,.712,.201,light)
    }
 }
 F.disk(0,10.855,.128,.739,plaster,20)
 let front=[[ -3.649,.065],[-3.457,1.214],[-1.418,2.754],[1.369,2.754],[3.457,1.214],[3.649,.065]]
 for(let j=1;j<front.length;j++){
    const [x,z]=front[j-1],[X,Z]=front[j]
    let E=F.compose(.5*(x+X),.5*(z+Z),Math.atan2(Z-z,X-x)),w=Math.hypot(X-x,Z-z)
    let o=openwork(g,E,detail)
    if(j!==1&&j!==5)casement(E,o,0,2.531,1.369,2.742,detail,wood,true,3,true)
    o.wall(-w/2,w/2,-.711,6.607,brick,-31,0,0,2.541)
    frieze(E,w,6.144,detail,true)
    E.box(0,2.224,.013,w,.104,.284,shadow)
    F.poly([[x,6.587,z],[X,6.587,Z],[X*.623,8.677,Z*.067],[x*.623,8.677,z*.067]],terra,54,3.74)
    F.tube([X,6.591,Z],[X*.623,8.702,Z*.067],.068,tin)
 }
 for(let s of [-1,1]){
    let S=F.compose(s*t,-11.157,-s*Math.PI*.5)
    let o=openwork(g,S,detail)
    for(let i=0;i<5;i++){
      let u=(i-2)*4.429
      casement(S,o,u,2.367,2.411,4.174,detail,wood,true,3,true)
      S.box(u,1.612,.026,2.748,.598,.091,brick,-35)
      for(let q of [-1,1]){
        S.box(u+1.414*q,1.509,.1,.187,4.836,.213,plaster)
      }
      S.box(u-2.057,.211,.024,.319,7.939,.249,bond,-35)
    }
    o.wall(-11.157,11.157,-.726,8.23,bond,-31)
    frieze(S,22.314,7.723,detail,true)
    gutter(S,10.82*s,.147,7.964,detail)
 }
 F.pitch(0,-.013,-22.243,6.742,8.177,3.996,terra,54)
 let back=F.compose(0,-22.281,Math.PI)
 wing(g,back,W,detail,wood,1,5,8.218)
 gable(back,12.713,8.217,3.896,detail)
 bulb(g,F,0,6.44,3.421,.513,5.832)
}
function arcade(g,P,detail){
 // Enclosed side wing with a brick arcade joining the two surviving offices.
 let l=[[-23.89,131.08],[-19.511,131.03],[-19.224,128.744],[-18.266,126.29],[-15.307,123.518],[-13.71,122.99],[-13.811,107.821],[-22.39,107.647],[-23.828,109.031]]
 P.poly(l.map(([x,z])=>[x,6.17,z]),0xab9990,-32)
 for(let j=0,k=l.length-1;j<l.length;k=j++){
    let [x,z]=l[k],[X,Z]=l[j],F=P.compose((x+X)*.5,(z+Z)*.5,Math.atan2(Z-z,X-x)),w=Math.hypot(X-x,Z-z)
    let O=openwork(g,F,detail),n=Math.max(1,Math.floor(w/1.76))
    if(w>1.561)for(let i=0;i<n;i++){
      let u=(i+.5-n*.5)*w/n
      if(j===4){
        O.recess(0,.29,2.761,4.101,{depth:.298,b:1.027,back:0})
        arched(F,0,.259,-.281,2.867,3.276,1.085,0x236553)
        F.box(0,1.488,-.255,2.406,1.604,.142,0x274448,-21)
        F.box(0,.276,-.138,.118,4.006,.276,fern)
        F.disk(0,4.971,.137,.341,shadow)
        break
      }else casement(F,O,u,2.006,.931,2.447,detail,wood,true,2,true)
    }
    O.wall(-w/2,w/2,-.616,6.277,brick,-31)
    frieze(F,w,5.849,detail,false)
    if(j!==0&&j!==5){
      F.box(-w/2,.116,-.037,.494,6.97,.553,bond,-35)
      F.box(-w/2,7.028,-.031,.561,.12,.714,tin)
    }
 }
}
function gabledOffice(g,P,detail){
 let {box}=P
 let O=openwork(g,P,detail)
 for(let j=0;j<2;j++)for(let i=0;i<2;i++)casement(P,O,-3.447+i*2.412,1.815+j*4.211,1.226,2.798,detail,j?light:wood)
 for(let i=0;i<3;i++)casement(P,O,3.142+i*1.094,1.872,.777,2.432,detail,wood,true)
 O.wall(-5.914,5.914,-.714,10.132,plaster,-37)
 let gableTop=[[-5.948,10.131],[5.948,10.131],[0,16.562]]
 P.relief(gableTop,.031,-.921,plaster,-37)
 P.pitch(0,.421,-16.735,6.352,10.103,6.614,terra,54,3.66,terra)
 let C=P.compose(0,-8.351)
 for(let s of [-1,1]){
    wing(g,C.compose(s*5.957,0,-s*Math.PI*.5),16.834,detail,wood,2,5,10.102)
    gutter(P,s*5.859,.239,9.994,detail)
    for(let j=0;j<3;j++)box(s*5.894,1.972+j*3.114,.012,.207,.19,.261,shadow)
 }
 let B=P.compose(0,-16.482,Math.PI)
 wing(g,B,11.759,detail,wood,2,3)
 B.relief(gableTop,0,-.446,plaster,-37)
 box(2.348,1,.382,3.913,8.789,1.579,plaster,-37)
 for(let s of [-1,1]){
    let E=P.compose(2.348,.52)
    E.poly([[s*2.08,9.691,1.144],[s*2.08,9.691,-5.779],[0,13.964,-5.779],[0,13.964,1.144]],terra,54)
    box(2.348+s*.912,3.073,1.193,1.02,2.481,.19,0x384657,-22)
    box(2.348+s*.992,7.178,1.193,1.093,1.882,.19,0x484755,-21)
 }
 P.relief([[.295,9.607],[4.391,9.607],[2.348,14.006]],1.644,1.001,brick,-31)
 box(2.359,11.27,1.669,.726,.926,.129,fern)
 box(-1.859,.044,-22.003,7.402,9.682,11.062,brick,-31)
 P.pitch(-1.86,-16.362,-26.994,4.151,9.714,4.256,terra,54)
 box(-.693,.028,-29.622,8.654,5.72,5.029,plaster,-37)
 bulb(g,P,.608,6.219,2.671)
}
function brickVilla(g,F,detail,s){
 for(let q of [-1,1]){
   let E=F.compose(0,q*5.559,q===1?0:Math.PI)
   wing(g,E,13.854,detail,timber,2,4,9.633)
   for(let j=-1;j<2;j++)E.box(3.43*j,.435,.047,.631,.419,.072,0x3c3934)
   let G=F.compose(q*6.927,0,-q*Math.PI*.5)
   wing(g,G,11.121,detail,timber,2,3,9.629)
   gable(G,11.152,9.62,3.188,detail)
   if(q!==s){
     let D=G.compose(0,.163)
     arched(D,0,.315,0,2.393,2.984,.422,wood)
     D.box(0,1.386,.021,1.815,1.61,.083,0x484449,-21)
     D.box(0,1.103,.091,.088,2.023,.081,wood)
   }
 }
 hip(F,0,0,15.872,12.191,9.631,3.291,terra,54,3.336,[0,0],tin)
 let T=F.compose(7.356*s,0,-s*Math.PI*.5)
 T.box(0,.152,-.17,5.719,9.403,1.037,bond,-31)
 gable(T.compose(0,.61),5.734,9.562,3.245,detail)
 T.pitch(0,1.017,-2.678,3.119,9.462,3.442,terra,54)
 const W=T.compose(0,.61),O=openwork(g,W,detail)
 for(let j=0;j<2;j++)casement(W,O,0,1.511+4.41*j,1.171,2.851,detail,wood)
 O.wall(-2.866,2.866,-.312,9.563,brick,-31)
 T.box(0,9.849,.649,.482,1.09,.041,dark,-21)
 for(let u of [-1,1])T.box(u*.777,9.849,.641,.489,1.159,.046,dark,-21)
 F.box(s*2.847,11.747,1.316,1.062,2.111,.876,bond,-35)
 F.box(s*2.847,13.856,1.316,1.278,.118,1.032,ruby)
}
export function legacy(g,d,b,detail){
 g.base=grounds
 let P=site(g)
 if(b.index===934)administration(g,P,detail)
 else if(b.index===933)hall(g,P.compose(-30.193,132.09,-.008),detail)
 else if(b.index===23423)arcade(g,P,detail)
 else if(b.index===932)gabledOffice(g,P.compose(38.013,121.876),detail)
 else if(b.index===930)brickVilla(g,P.compose(65.681,112.029),detail,-1)
 else if(b.index===931)brickVilla(g,P.compose(93.944,112.212),detail,1)
}
