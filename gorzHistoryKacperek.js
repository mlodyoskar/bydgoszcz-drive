// Abrahama 1. Two offset bars with a blue steel canopy, lower hedges and
// white and grey horizontal window bands. Paved terraces face the garden.
import {frame} from './masonry.js'
import {openwork,each} from './gdanska-stone.js'
import {bush} from './wood.js'
import {line,mass,paving,underside} from './gorzHistoryLot.js'
import {overhead,surfacePatch} from './gorzHistoryMzkYard.js'
import {pipe} from './gorzHistoryOutdoors.js'
import {coping} from './hospitals-fabric.js'
import {playground,attachPlay} from './gorzHistorySchools.js'
import {chalk} from './gorzHistoryKids.js'
const school=g=>frame(g,-1682,637,2.78216)
const L=-15.861,M=1.733,U=18.044,N=1.55,Z=-9.62,V=9.091,T=2.814,W=-3.476,H=7.205,base=70.061,R=Math.PI*.5
const white=0xe6e1d7,plaster=0xd7d4cb,shadow=0xbcbdb7,slate=0x8e96a4,grey=0x727d8e,
 dark=0x463d38,zinc=0xb1b5b3,blue=0x395490,iron=0x404a4e,red=0xb24b39,green=0x346443,yellow=0xd8b33d
const sandpit=F=>F.compose(5.14,-31.103,.174)
const gym=F=>F.compose(-26.518,14.642,-.276)
const patios=[[-1.535,-6.812,6.12,6.837],[-19.136,-.183,6.69,7.621]]
export function attachKacperek(d){
 let F=school(null),b=d.buildings[9112]
 b.origin=base;b[1]=H*10
 overhead(d,F,-4.233,V,1.746,11.548,base,2.824,3.319)
 for(let u of [-4.012,1.552])line(d,F,u,11.341,u,11.341,.069,'filar')
 line(d,F,-3.961,9.546,1.412,9.546,.471,'podest')
 line(d,F,18.447,-6.817,18.447,-4.965,.542,'stopień')
 for(let [x,z,w,t] of patios){
   for(let a of [-1,1])for(let b of [-1,1]){
      let u=x+a*(w*.5-.367),v=z+b*(t*.5-.361)
      line(d,F,u,v,u,v,.067,'filar')
   }
   overhead(d,F,x-w*.5,z-t*.5,x+w*.5,z+t*.5,base,3.031,3.351)
 }
 let A=sandpit(F)
 for(let x of [-1.527,1.527])line(d,A,x,-2.62,x,2.62,.158,'piaskownica')
 for(let z of [-2.661,2.661])line(d,A,-1.553,z,1.553,z,.156,'piaskownica')
 line(d,F,-19.449,19.131,-16.528,19.131,.468,'huśtawka')
 attachPlay(d,gym(F),0,0)
 surfacePatch(d,F,[19.272,-9.6,25.236,-10.264,25.484,2.276,22.857,3.717,18.026,.918,18.031,-8.714],'#00ff00')
}
function wall(g,A,w,n,detail,entrance=-1,shadeStart=0){
 const W=openwork(g,A,detail)
 for(let h of [0,1]){
    let left=.42,right=w-.437,step=(right-left)/n
    for(let i=0;i<n;i++){
       let x=left+(i+.5)*step,y=1.044+h*3.211,b=step*.719
       if(entrance===i&&!h){
          W.recess(x,.311,b,2.366,{columns:2,trans:.781,depth:.19,edge:.071,frame:white,rim:slate})
          if(detail){
             for(let s of [-1,1]){
                A.box(x+.057*s,1.011,-.102,.037,.521,.092,zinc)
                A.panel(x+s*b*.244,.414,-.132,b*.449,.593,white)
             }
          }
          continue
       }
       if(!h&&entrance===i-1&&shadeStart===1)continue
       W.recess(x,y,b,1.934,{columns:2,trans:.744,edge:0,depth:.192,shadow:0x9a9488,frame:0xe9e9de,bar:.06})
       if(!detail)continue
       A.box(x,y-.07,.023,b+.162,.072,.149,dark)
       if(!h&&i%3===1)chalk(A,x,y,-.132,b,i)
       if((h+i)%3===1){
          A.panel(x,y+.126,-.122,b-.151,.52,0xc0bcab)
          for(let t=0;t<6;t++)A.panel(x+(t-2.5)*b/6.92,y+.131,-.109,.037,.507,0x95978c)
       }
    }
    if(!detail)continue
    for(let i=1;i<n;i++){
       if(!h&&shadeStart===1&&i>=entrance&&i<=entrance+1)continue
       let span=step*.27
       A.panel(left+i*step,1.013+h*3.211,.035,span,1.965,slate,-37,.271,.562)
    }
 }
 W.wall(0,w,-.973,H,plaster)
 A.panel(w*.5,-.781,.016,w,1.071,grey,-34,w*.263,.341)
 A.panel(w*.5,3.192,.016,w,.104,0xb7b8b2)
 A.panel(w*.5,6.512,.017,w,.119,white)
 if(detail&&w>7.23)pipe(A,.128,H,.217,.132,grey)
}
function entrance(g,A,d,detail){
 let x=-1.227
 A.box(x,.082,.384,5.966,.242,.869,0xb4afa0)
 A.box(x,2.833,1.16,6.031,.434,2.433,blue)
 A.box(x,3.253,1.16,6.083,.076,2.488,0x788db3)
 underside(g,A,x,2.828,1.16,6.012,2.411,shadow)
 for(let u of [-4.012,1.552])A.pole(u,-.276,2.251,3.118,.055,.055,blue,7)
 A.box(.116,1.624,.075,1.184,.883,.088,0x5888ad)
 A.panel(.116,1.664,.132,1.141,.267,0xffffff,d.gorzLabels.kac)
 A.panel(-1.033,1.923,.09,.826,.421,0xffffff,d.gorzLabels.publicKindergarten)
 if(!detail)return
 // The circular blue sign and little raised sun sit beside the red
 // registered name on the white wall.
 A.disk(.122,2.184,.146,.159,0xe3aa71,11)
 for(let j=0;j<9;j++){
    let q=j*2*Math.PI/9
    A.tube([.121+.199*Math.cos(q),2.184+.199*Math.sin(q),.153],[.121+.258*Math.cos(q),2.184+.258*Math.sin(q),.157],.013,yellow,4)
 }
 A.box(-1.665,2.391,.104,.085,.214,.118,iron)
 A.pole(-1.666,2.462,.197,.177,.066,.094,0xffde9a,7,-19)
 A.pole(-1.666,2.636,.197,.14,.132,.029,iron,7)
 A.box(-1.758,1.437,.151,.148,.249,.087,iron)
 for(let j=0;j<4;j++)A.box(x+(j-1.5)*1.534,2.968,2.383,.074,.047,.175,iron)
 for(let x of [-3.836,-1.572,.486])A.box(x,2.782,1.249,.134,.05,.583,0xffdeb1,-19)
}
function terraces(g,F,detail){
 for(let [x,z,w,t] of patios){
    for(let a of [-1,1])for(let b of [-1,1]){
       let u=x+a*(w*.5-.367),v=z+b*(t*.5-.361)
       F.pole(u,-.159,v,3.398,.076,.076,(a*b>0)?yellow:green,7)
    }
    F.box(x,3.044,z,w,.263,t,red)
    F.box(x,3.273,z,w+.095,.078,t+.075,0xb95e48)
    underside(g,F,x,3.04,z,w,t,0xb3997d)
    if(!detail)continue
    for(let i=0;i<5;i++)F.box(x,3.003,z+t*(i-2)/4.267,w,.073,.096,0x805548)
 }
}
function garden(g,d,F,detail,f){
 playground(g,d,gym(F),0,0,detail)
 if(!detail)return
 let B=sandpit(F)
 B.box(0,-.114,0,3.417,.257,5.57,0xbca270)
 for(let x of [-1.527,1.527])B.box(x,.122,0,.382,.154,5.648,yellow)
 for(let z of [-2.661,2.661])B.box(0,.122,z,2.741,.155,.323,yellow)
 let S=F.compose(-17.913,19.131)
 S.pole(0,-.241,0,.78,.073,.073,green,8)
 S.tube([-1.427,.161,0],[1.428,.816,0],.061,red,7)
 for(let a of [-1,1]){
    S.box(a*1.137,.514+a*.252,0,.412,.046,.265,yellow)
    S.pole(a*.774,.504+a*.16,0,.224,.029,.029,green,6)
    S.box(a*.774,.708+a*.16,0,.047,.046,.437,green)
 }
 paving(g,d,F,-2.217,9.236,-1.698,23.784,3.614,50,0x9a968d,.077)
 paving(g,d,F,17.963,-5.921,21.352,-5.917,2.483,50,0xcec4b8,.071)
 for(let [x,z] of [[-1.54,-6.687],[-19.136,-.184]])paving(g,d,F,x,z-3.082,x,z+3.077,6.517,50,0xc97f67,.086)
 if(!f)return
 for(let [l,v,r,V] of [[.424,11.872,6.355,11.785],[-13.231,12.181,-4.762,11.933],[.648,19.617,.142,12.47],[-4.31,18.731,-4.44,12.109],[6.768,7.037,16.476,6.812]]){
    let n=Math.ceil(Math.hypot(r-l,V-v)/.715)
    for(let i=0;i<=n;i++){
       let [u,,t]=F.P(l+(r-l)*i/n,0,v+(V-v)*i/n)
       bush(f,u,d.ground(u,t),t,1.213,.918+.12*Math.cos(i),4,0x94a25b,i)
    }
 }
 for(let x of [-4.376,.694,1.188]){
    let [u,,v]=F.P(x,0,9.982)
    bush(f,u,d.ground(u,v),v,1.377,x<0?2.283:1.04,4,0x728a4a,x)
 }
}
export function kacperek(g,d,b,detail,f){
 let F=school(g)
 wall(g,F.compose(L,V),M-L,6,detail,4,1)
 wall(g,F.compose(M,V,-R),V-T,2,detail)
 wall(g,F.compose(M,T),U-M,5,detail)
 wall(g,F.compose(U,T,-R),T-Z,4,detail,2)
 wall(g,F.compose(U,Z,Math.PI),U-N,5,detail)
 wall(g,F.compose(N,Z,R),W-Z,2,detail,0)
 wall(g,F.compose(N,W,Math.PI),N-L,5,detail)
 wall(g,F.compose(L,W,R),V-W,4,detail,1)
 coping(g,F,(M+L)*.5,H,(V+W)*.5,M-L,V-W,zinc)
 coping(g,F,(U+N)*.5,H+.022,(T+Z)*.5,U-N,T-Z,zinc)
 entrance(g,F.compose(0,V),d,detail)
 terraces(g,F,detail)
 if(detail){
    let A=F.compose(U,-5.12,-R)
    A.box(0,-.396,.502,2.354,.711,1.058,shadow)
    A.box(0,2.836,.498,2.432,.158,1.202,grey)
    underside(g,A,0,2.831,.498,2.432,1.203)
    for(let [x,z] of [[-10.546,.982],[-10.573,4.522],[5.41,-5.492],[8.013,-3.88],[12.169,-3.943],[14.78,-1.744]]){
       mass(g,F,x,H-.027,z,.927,.806,.511,shadow)
       F.box(x,H+.746,z,1.068,.108,.693,zinc)
       F.box(x,H+.457,z,.787,.154,.521,grey)
    }
 }
 garden(g,d,F,detail,f)
}
