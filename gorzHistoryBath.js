import {fittedFence} from './fittedFence.js'
// The former Łaźnia Miejska at Ks. Skorupki 2. A ground-floor projecting
// pavilion bisects the angle between two separate street grids. Above it
// the four tall lights and the city gate emblem sit on a recessed wall.
import {frame,along} from './masonry.js'
import {face} from './shell.js'
import {openwork,each,mould} from './gdanska-stone.js'
import {line,mass,open,paving} from './gorzHistoryLot.js'
import {overhead,parking,surfacePatch} from './gorzHistoryMzkYard.js'
import {pipe} from './gorzHistoryOutdoors.js'
const site=g=>frame(g,-639,849,-.84039),base=71.16,PI=Math.PI,R=PI/2
const west=9.541,roof=10.601,belt=4.504,cap=8.717,tower=11.643
const render=0xd6c6ab,trim=0xe6d6bc,ground=0xdecfb5,grey=0x9a8d7e,foot=0xb6a695,ash=0xbeb3a4,
      metal=0x585350,iron=0x333333,zinc=0x8e8f8a,ink=0x201e1c,pearl=0xf1eddf,gold=0xdcb561
const cars=[[-7.752,16.146,0,1],[3.559,16.131,PI,2],[-12.232,10.239,R,0],[-12.211,7.011,R,2]]
const vent=[[2.117,-3.66,12.723,1.016,1.352,.415],[5.273,-8.617,11.372,.742,.621,.415],[-.718,-10.751,11.464,.66,.974,.414],[5.088,-3.883,11.821,.596,.747,.424],[-2.906,8.118,11.185,.712,.626,0],[-6.141,5.273,11.114,.621,.608,0],[2.962,7.59,11.21,.757,.479,0]]
const flanks=[[5.302,20.352,9.849,20.384,2],[9.849,20.384,9.887,18.386,1],[9.887,18.386,13.43,2.639,6],[13.43,2.639,13.769,1.013,1],[13.769,1.013,17.716,-16.665,7],[17.716,-16.665,13.807,-18.385,2]]
function facade(g,b,i,j=(i+1)%(b[3].length/2)){
 let x=b[3][i*2],z=b[3][i*2+1],X=b[3][j*2],Z=b[3][j*2+1]
 return [along(g,x,z,X,Z),Math.hypot(X-x,Z-z)]
}
export function attachBath(d){
 const b=d.buildings[6527],F=site(null)
 b.origin=base;b[1]=roof*10;b.rise=0
 const [A,w]=facade(null,b,14,17)
 overhead(d,A,-w*.5,-.415,w*.5,.028,base,roof-.045,tower-.513)
 overhead(d,A,-1.233,-.422,1.233,.051,base,roof-.01,tower)
 for(let [x,z,h,w,t,a] of vent){
  let P=F.compose(x,z,a)
  overhead(d,P,-w*.5,-t*.5,w*.5,t*.5,base,west-.062,h)
 }
 parking(null,d,F,cars)
 for(let x of [-3.256,-2.015,-.773])line(d,F,x,13.11,x,16.691,.455,'schody')
 // Exchange the mapped park railing for its own ironwork and posts in
 // exactly the same bays, including the short return gates on both ends.
 open(d,F,32,(x,z)=>(x>7.144&&x<17.824&&z>-17.841&&z<20.474))
 railing(null,d,F,false)
 surfacePatch(d,F,[-9.449,12.644,5.557,12.725,5.511,21.008,-9.491,20.611],'#00ff00')
 surfacePatch(d,F,[-15.202,4.647,-9.572,5.011,-9.433,18.303,-16.928,17.923],'#00ff00')
}
function sash(A,W,x,y,w,h,detail,o={}){
 let {vertical=4,rows=5,bars=false,trans=.61}=o
 W.recess(x,y,w,h,{depth:.208,columns:vertical,bar:.034,trans,frame:pearl,shadow:grey,edge:0})
 if(!detail)return
 A.box(x,y-.067,.019,w+.053,.066,.188,zinc)
 for(let i=1;i<rows;i++)if(Math.abs(i/rows-trans)>.039)A.panel(x,y+h*i/rows,-.169,w,.027,pearl)
 if(!bars)return
 each(x-w*.5,x+w*.5,5,(u,i,b)=>{
    A.panel(u,y,-.021,.021,h,metal)
    if(i===2)A.box(u,y,-.036,.022,h,.042,metal)
 })
 for(let t of [.206,.627,.817])A.panel(x,y+h*t,-.014,w,.025,metal)
}
function level(g,A,w,detail,y=belt,m=trim){
 if(detail){
  A.box(0,y-.08,.043,w,.104,.161,grey)
  mould(g,A,0,y,0,w+.062,[0,-.071,0,.088,.086,.165,.092,.218,.173,.218,.173,-.065],m)
  A.box(0,y+.162,.077,w+.077,.047,.287,metal)
 }else A.box(0,y,.057,w,.171,.187,m)
}
function elevation(g,d,A,w,i,detail){
 let ext=i>=12,side=i===13||i===17,main=i===12,orla=i===18,l=-w*.5,r=w*.5,windows=[]
 let H=ext?roof:west
 if(side)windows=i===13?[r-2.968,r-1.339]:[l+1.348,l+2.982]
 else if(orla)windows=[l+1.28,l+3.263,l+5.293,r-3.414,r-1.498]
 else if(main)windows=[-6.282,-4.358,-2.379,2.378,4.363,6.278]
 else if(w>2.611)each(l+.328,r-.328,Math.max(1,Math.floor(w/2.132)),x=>windows.push(x))
 let W=openwork(g,A,detail)
 const down=main?1.31:1.602
 if(w>3.815)for(let x of windows)if(!side&&(i!==11||x<-.53)){
    W.recess(x,.662,.746,.511,{depth:.146,frame:zinc,columns:3,bar:.026,edge:0,trans:0,glass:0x282620,back:-22})
 }
 W.wall(l,r,-1.81,down,foot,-37)
 for(let x of windows){
    if(i===11&&x<l+2.651){
       W.recess(x,1.066,1.414,2.798,{depth:.206,frame:metal,columns:2,trans:.803,edge:.068,rim:ash})
       if(detail)A.panel(x,1.121,-.119,1.351,.727,0x76513a)
       continue
    }
    let y=i===18&&x===windows[1]?1.866:2.367
    sash(A,W,x,y,.987,3.951-y,detail,{bars:ext})
 }
 if(main)W.recess(0,1.401,1.954,2.833,{back:0,edge:0,depth:.225,shadow:ash})
 W.wall(l,r,down,belt,ground,-37,.418,0xa29381)
 level(g,A,w,detail)
 for(let x of windows){
   let y=5.872
   if(orla&&x>0||i===11&&x===windows[1])continue
   sash(A,W,x,y,1.007,1.568,detail)
   if(detail){
      A.panel(x,belt+.219,.013,1.001,y-belt-.259,0xcdbca3,-37,.264,.321)
      A.panel(x-.506,belt+.21,.018,.025,y-belt-.239,0xab9b84)
   }
 }
 if(main)for(let x of [-.395,.395])sash(A,W,x,5.314,.663,2.324,detail,{vertical:2,trans:.69,rows:6})
 W.wall(l,r,belt,H,render)
 if(ext){
   A.panel(0,7.836,.009,w,.05,grey)
   level(g,A,w,detail,cap)
   A.box(0,H-.075,.013,w+.033,.077,.176,metal)
 }
 if(detail){
   if(i===11||i===5||orla||main)pipe(A,l+.193,H,.988,.156,zinc)
   if(side||main)A.panel(r-.114,belt+.234,.021,.022,H-belt-.239,0xb4a591)
   if(orla){
      A.box(r-3.668,5.297,.071,4.475,.99,.109,ink)
      A.panel(r-3.668,5.315,.138,4.414,.943,0xffffff,d.gorzLabels.bathClinic)
   }
 }
}
function heraldry(g,A,w,detail){
 A.relief([[-w*.5,roof-.026],[-w*.5,tower-.846],[-w*.5+.171,tower-.846],[-w*.5+.171,tower-.723],[0,tower],[w*.5-.171,tower-.723],[w*.5-.171,tower-.846],[w*.5,tower-.846],[w*.5,roof-.026]],0,-.39,render,-37)
 for(let s of [-1,1]){
    let u=s*(w*.5-.159)
    A.tube([0,tower,-.19],[u,tower-.723,-.19],.212,metal,4)
    if(detail)A.tube([0,tower,.027],[u,tower-.724,.027],.044,iron,4)
 }
 A.panel(0,9.772,.016,2.273,1.112,0xd1c1a8,-37)
 let shape=[[-.484,10.855],[-.451,10.157],[0,9.825],[.451,10.157],[.484,10.855]]
 A.relief(shape,.031,.176,0xd5d3c8,19,grey)
 if(!detail)return
 // Simplified gate on the sculpted white shield, with three rising merlons.
 A.box(0,10.809,.179,.998,.112,.187,grey)
 for(let i=-1;i<=1;i++){
   let x=i*.299,y=11.196+(i===0?.139:0)
   A.box(x,10.885,.166,.233,y-10.885,.246,ash)
   A.panel(x,10.931,.295,.088,y-11.018,grey)
   A.relief([[x-.157,y],[x,y+.135],[x+.157,y]],.029,.302,0xd8d5ca,19,grey)
 }
 A.relief([[-.193,9.954],[-.193,10.353],[0,10.498],[.193,10.353],[.193,9.954],[0,9.812]],.177,.194,ash)
 for(let i=0;i<4;i++)A.tube([-.183,10.014+i*.108,.209],[0,10.15+i*.109,.211],.014,grey,4)
 A.tube([0,9.816,.219],[0,10.506,.219],.021,grey,4)
 A.box(-.16,8.973,.091,.039,.614,.086,zinc)
}
function court(g,b,detail){
 for(let i=14;i<=16;i++){
   const [A,w]=facade(g,b,i),W=openwork(g,A,detail),l=-w*.5,r=w*.5
   if(i===15)for(let x of [-.758,.758])W.recess(x,.679,.744,.497,{depth:.156,edge:0,bar:.036,columns:6,trans:0,frame:metal})
   W.wall(l,r,-1.658,1.607,foot)
   if(i===15)for(let x of [-.84,.84])sash(A,W,x,2.348,1,1.627,detail,{bars:true})
   W.wall(l,r,1.607,4.717,ground,-37,.415,0xa29381)
   level(g,A,w,detail,4.717)
   A.box(0,4.869,-.062,w+.061,.088,.398,iron)
 }
 const [A,w]=facade(g,b,14,17),W=openwork(g,A,detail)
 for(let i of [-1.5,-.5,.5,1.5])sash(A,W,i*.587,5.119,.448,2.714,detail,{vertical:2,rows:8,trans:.684})
 W.wall(-w*.5,w*.5,4.712,roof,render)
 A.panel(0,7.836,.011,w,.046,grey)
 level(g,A,w,detail,cap)
 face(g,[[14,15,16,17].map(i=>[b[3][i*2],4.831,b[3][i*2+1]])],53,metal,4.13)
 heraldry(g,A,w,detail)
}

function brass(A,x,y,z,w,h,side){
 // Curled highlights on the gilded wrought-iron grille. The door is
 // recessed 22 cm, so the scrolls do not intersect the opening reveals.
 let p=[x,y,z]
 const add=(a,b)=>{let q=[x+side*a*w,y+b*h,z+.022*a];A.tube(p,q,.011,gold,4);p=q}
 for(let [a,b] of [[.031,.16],[.27,.53],[.33,.704],[.271,.848],[.154,.908],[.032,.818],[.1,.753],[.16,.814]])add(a,b)
 p=[x+side*.192*w,y+.426*h,z]
 for(let [a,b] of [[.328,.394],[.348,.247],[.291,.145],[.149,.139],[.126,.238],[.195,.299],[.24,.232]])add(a,b)
}
function door(g,d,A,detail){
 const y=1.401
 A.box(0,y,-.248,1.958,2.833,.079,ink)
 A.panel(0,3.892,-.181,1.854,.248,0x514839,-22)
 for(let s of [-1,1]){
    let x=s*.48
    A.box(x,y+.031,-.191,.898,2.282,.073,0x24211e)
    A.panel(x,y+.843,-.137,.556,1.154,0xafaaa0,-21)
    if(!detail)continue
    for(let i of [-1,1]){
      brass(A,x,y+.844,-.097,.606,1.149,i)
      let u=x+i*.31
      A.box(u,y+.799,-.109,.061,1.31,.064,iron)
      A.box(u,y+.119,-.107,.046,.591,.069,iron)
      A.panel(u,y+.162,-.066,.015,.496,metal)
      A.box(u,3.405,-.102,.122,.073,.082,iron)
    }
    for(let v of [.116,.683,.763,2.029,2.097,2.232])A.box(x,y+v,-.109,.692,.054,.072,iron)
    A.relief([[x-.241,y+.187],[x-.192,y+.554],[x,y+.638],[x+.196,y+.547],[x+.24,y+.182]],-.135,-.084,metal)
    A.panel(x,y+.223,-.069,.341,.293,ink)
    A.disk(x,y+2.146,-.071,.248,ink,11,19,0,PI,.128)
    A.box(s*.063,y+.177,-.081,.049,1.996,.069,iron)
    for(let X of [s*.064,s*.088])A.box(X,y+1.052,-.015,.035,.186,.06,gold)
    A.tube([s*.086,y+1.185,-.016],[s*.243,y+1.22,.021],.019,gold)
 }
 if(detail){
    A.box(0,3.751,-.091,1.929,.094,.186,iron)
    for(let i=0;i<5;i++){
       let x=(i-2)*.361
       A.tube([x-.17,4.104,-.125],[x+.17,3.921,-.125],.012,gold,4)
       A.tube([x-.17,3.921,-.125],[x+.17,4.104,-.125],.012,gold,4)
    }
 }
 let x=-1.477
 A.box(x,2.122,.087,.848,1.597,.098,ink)
 for(let [name,v,h] of [['bathName',2.241,.154],['bathHealth',2.442,.192],['bathCentre',2.637,.188]]){
   A.panel(x,v,.148,.804,h,0xffffff,d.gorzLabels[name])
 }
 A.disk(x,3.209,.151,.233,gold,18)
 A.disk(x,3.199,.166,.137,ink,18)
 for(let j=0;j<11;j++){
   let a=PI*j/10,e=Math.cos(a),r=Math.sin(a)
   A.tube([x+.243*e,3.209+.243*r,.178],[x+.297*e,3.209+.297*r,.179],.012,gold,4)
 }
 A.box(1.381,2.921,.038,.364,.416,.081,metal)
 g.quad(A.P(1.209,2.936,.088),A.P(1.553,2.936,.088),A.P(1.553,3.319,.088),A.P(1.209,3.319,.088),d.gorzLabels.bath2,0xffffff,.306,1,0,.347)
 if(detail){
    A.box(1.113,2.376,.057,.168,.247,.131,zinc)
    A.box(0,4.355,.118,.397,.077,.249,metal)
    A.box(0,4.302,.115,.331,.056,.234,0xffdca1,-19)
    let [X,,Z]=A.P(0,0,.556)
    ;(g.bulbs??=[]).push({x:X,z:Z,y:g.base+4.213,radius:5.152,strength:.73})
    A.panel(1.113,2.426,.129,.135,.126,ink)
    for(let i=0;i<3;i++)A.box(0,3.745+i*.037,-.047,1.962,.039,.079+i*.031,metal)
    // Double-sided oval enamel plate hanging at right angles to the street.
    let B=A.compose(-1.914,.686,R)
    B.box(0,4.243,0,1.302,.041,.048,iron)
    B.tube([-.603,3.952,0],[.27,4.232,0],.025,iron)
    for(let i of [-1,1]){
       let C=i<0?B:B.compose(0,0,PI)
       C.box(.217,3.989,0,.027,.275,.023,ink)
       C.disk(0,3.814,.022,.532,ink,18,19,0,2*PI,.244)
       C.panel(0,3.764,.037,.849,.193,0xffffff,d.gorzLabels.bathName)
       C.panel(0,3.631,.037,.328,.118,0xffffff,d.gorzLabels.bathYear)
    }
 }
 A.box(0,.162,.976,3.317,1.239,2.134,grey)
 A.box(0,1.282,.976,3.375,.119,2.148,ash)
 for(let j=0;j<7;j++){
    let h=1.398-.163*(j+1),v=2.178+.286*j
    A.box(0,-.483,v,3.335,h+.483,.296,foot)
    A.box(0,h-.049,v+.017,3.351,.061,.302,ash)
 }
 for(let s of [-1,1]){
    let x=s*1.584
    for(let [h,z] of [[1.399,.271],[1.399,2.018],[.276,3.98]])A.pole(x,h-.087,z,.992,.034,.034,iron,6)
    for(let v of [.396,.887]){
       A.tube([x,v+1.399,.243],[x,v+1.399,2.021],.032,iron)
       A.tube([x,v+1.399,2.021],[x,v+.276,4.033],.032,iron)
    }
 }
 if(!detail)return
 for(let x of [-1.469,1.348]){
    A.pole(x,1.396,.344,.301,.143,.199,metal,7)
    for(let i=0;i<6;i++){
      let u=x+Math.sin(i*1.83)*.113,v=.344+Math.cos(i*1.83)*.114
      A.pole(u,1.696,v,.208,.082,.026,0x597733,4)
      A.disk(u,1.966,v,.073,i%2?0xa03233:0xd54d3d,6)
    }
 }
}
function railing(g,d,F,detail){
 for(let [u,v,U,V,n] of flanks){
   let [x,,z]=F.P(u,0,v),[X,,Z]=F.P(U,0,V),A=along(g,x,z,X,Z),w=Math.hypot(U-u,V-v)
   const h=i=>d.ground(x+i*(X-x),z+i*(Z-z))-base
   const post=(a,y)=>{
     A.box(a,y-.075,0,.087,1.699,.085,iron)
     if(!detail)return
     A.box(a,y+1.571,0,.236,.062,.141,ink)
     for(let s of [-1,1])A.box(a+s*.087,y-.037,0,.026,1.614,.039,iron)
   }
   fittedFence(g,d,F,u,v,U,V,n,1.642,(i,l,r)=>{
     const a=w*(l-.5),b=w*(r-.5),x=(a+b)*.5,y=h(l),Y=h(r)
     post(a,y)
     if(i===n-1)post(b,Y)
     for(let dy of [.141,1.339,1.547])A.tube([a,y+dy,0],[b,Y+dy,0],.024,iron,4)
     if(!detail)return
     const count=Math.floor(w/n/.16),mid=h((l+r)*.5)
     for(let j=1;j<count;j++){
       if(j===count*.5)continue
       A.panel(a+(b-a)*j/count,h((i+j/count)/n)+.142,0,.021,1.424,iron)
     }
     for(let s of [-1,1])for(let q of [-1,1])A.tube([x+s*.139,mid+.751,.028],[x,mid+.751+q*.151,.028],.014,iron,4)
   },{radius:.077,strength:1.02})
 }
}
function planters(A,x,y,w,z=.496){
 A.box(x,y,z,w,.412,.397,ash)
 A.box(x,y+.343,z,w+.041,.071,.456,grey)
 each(x-w*.5+.054,x+w*.5-.064,Math.round(w/.183),(u,i)=>{
    A.pole(u,y+.414,z,.117,.127,.072,0x527137,4)
    A.disk(u,y+.541+.053*Math.cos(i),z+.142,.089,i%2?0x9b2135:0xb94039,5)
 })
}
function plot(g,d,F,b,detail){
 parking(g,d,F,cars,detail)
 railing(g,d,F,detail)
 if(!detail)return
 let [C]=facade(g,b,15),[S]=facade(g,b,17)
 planters(C,-.805,.526,.914);planters(C,.784,.488,.937);planters(S,.151,.486,6.108)
 paving(g,d,F,8.813,1.014,17.921,2.593,2.622,50,0xc5b894,.057)
 paving(g,d,F,9.383,-2.899,12.434,-10.193,1.213,50,0xc5b894,.059)
 paving(g,d,F,-1.993,16.908,-2.027,21.214,3.115,50,0xb7ac9f,.064)
 paving(g,d,F,5.971,3.111,6.219,12.733,1.192,50,0xc5b894,.067)
}
export function bath(g,d,b,detail){
 let F=site(g),p=b[3],top=[]
 for(let i=0;i<p.length*.5;i++){
   if(i!==15&&i!==16)top.push([p[2*i],west,p[2*i+1]])
   if(i>=14&&i<=16)continue
   let [A,w]=facade(g,b,i)
   elevation(g,d,A,w,i,detail)
   if(i===12)door(g,d,A,detail)
 }
 face(g,[top],53,0x8c8987,4.257)
 court(g,b,detail)
 for(let [x,z,h,w,t,a] of vent){
    let A=F.compose(x,z,a)
    mass(g,A,0,west-.025,0,w,h-west-.108,t,foot)
    A.box(0,h-.133,0,w+.118,.133,t+.115,metal)
    if(detail)A.box(0,h-.419,0,w*.71,.177,t+.024,iron)
 }
 plot(g,d,F,b,detail)
}
