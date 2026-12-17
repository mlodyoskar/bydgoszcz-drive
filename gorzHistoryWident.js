// Szubińska 93–95. The small gable on the 1930 front and the new glass
// corner share a pavement, but the consulting rooms behind step down twice.
import {frame} from './masonry.js'
import {openwork,each} from './gdanska-stone.js'
import {elevation,vent} from './hospitals-fabric.js'
import {lettering} from './hospitals-type.js'
import {bush} from './wood.js'
import {ground,line,steps,mass,underside,open,paving} from './gorzHistoryLot.js'
import {pipe} from './gorzHistoryOutdoors.js'
import {overhead,surfacePatch} from './gorzHistoryMzkYard.js'
const pi=Math.PI,R=pi*.5
const clinic=g=>frame(g,-2136,1007,2.712)
const bone=0xe0d5c1,cream=0xe2d6c6,sand=0xcfba93,plinth=0x9b9187,slate=0x62676e,iron=0x383c41,steel=0xa7b0b4,white=0xf2eee3,blue=0x36557d
const front=15.401,base=70.395,ridge=9.79,eave=10.034,peak=13.552,left=-12.046,joint=2.267,right=14.446
export function attachWident(d){
 let F=clinic(null),modern=d.buildings[22078]
 // A short generic iron fence used to seal the entrance between two
 // fragments of the public footpath. The surveyed approach is open.
 open(d,F,32,(u,v)=>u>1.45&&u<4.96&&v>23.44&&v<24.07)
 modern.origin=base
 modern[1]=46.37
 overhead(d,F,-5,-19.7,right,4.027,base,4.613,8.514)
 overhead(d,F,2,-21.326,6,-18.635,base,4.613,8.784)
 overhead(d,F,-4.982,-2.16,2.341,3.892,base,8.44,9.713)
 overhead(d,F,joint,-2.16,right,4.115,base,8.421,10.03)
 for(let j=0;j<10;j++){
   let x=joint+j*(right-joint)*.1
   overhead(d,F,x,-2.148,x+(right-joint)*.1,4.078,base,9.857,12.535-Math.abs(x+.617-8.341)*.46)
   let z=4+j*1.14
   overhead(d,F,joint,z,right,z+1.14,base,4.611,peak-Math.abs(z+.57-ridge)*.612)
 }
 overhead(d,F,4.244,15.383,11.741,16.627,base,7.218,12.236)
 overhead(d,F,-7.775,14.873,-1.936,15.642,base,9.346,12.972)
 overhead(d,F,-6.238,15.627,-3.501,17.356,base,2.942,3.227)
 for(let [x,z,X,Z,r] of [[-10.87,18.77,9.123,18.77,.847],[5.077,16.639,13.787,16.639,1.214],[9.939,18.939,13.916,18.939,.942],[8.419,19.927,13.923,19.927,.283]]){
    line(d,F,x,z,X,Z,r,'schody')
 }
 surfacePatch(d,F,[-14.982,15.24,right,15.24,right,21.08,-14.982,21.19],'#00ff00')
}
// Original bent metal channel outlines. The two-colour initial and the
// smaller lower-case lettering follow the walls around the corner.
const rounded=[[49,54],[38,68],[19,68],[7,60],[1,43],[1,24],[7,9],[20,0],[36,1],[49,13]]
const paths=[
 [21,[[10,0,10,66],[10,86,10,98]]],
 [56,[[49,0,49,100],rounded.flat()]],
 [56,[[4,35,54,35,52,51,43,64,28,69,13,66,2,53,0,36,3,17,14,4,30,0,45,5,51,13]]],
 [54,[[3,0,3,68],[3,51,17,66,32,69,45,65,52,51,52,0]]],
 [36,[[13,94,13,11,22,2,35,3],[0,62,34,62]]]
]
function word(g,A,x,y,h,detail){
 let F=A.compose(x-2.147*h,0)
 const c=0x365679
 let pts=[[0,1.038],[.267,1.038],[.551,.261],[.854,1.038],[1.113,1.038],[.716,0],[.389,0]]
 for(let [dx,v,m] of [[0,.107,0x259f98],[.216,.143,c]]){
    F.relief(pts.map(([u,t])=>[(dx+u)*h,y+t*h]),v,.011,m)
 }
 let q=1.431
 for(let [w,strokes] of paths){
   for(let p of strokes)for(let j=2;j<p.length;j+=2){
      let a=h*(q+p[j-2]/100),b=y+h*p[j-1]/100,U=h*(q+p[j]/100),V=y+h*p[j+1]/100
      let r=.079*h/Math.hypot(U-a,V-b),u=r*(U-a),v=r*(V-b)
      let path=[[a-v-u*.25,b+u-v*.25],[a+v-u*.25,b-u-v*.25],[U+v+u*.25,V-u+v*.25],[U-v+u*.25,V+u+v*.25]]
      let face=path.map(p=>F.P(...p,.117))
      g.quad(...face,19,c)
      if(!detail)continue
      for(let k=0;k<4;k++){
         let l=(k+1)%4
         g.quad(face[k],face[l],F.P(...path[l],.003),F.P(...path[k],.003),19,0x36414c)
      }
   }
   q+=w/100+.186
 }
 if(detail)lettering(g,'PRYWATNA KLINIKA',i=>[F.compose(i+h*2.236,0),y-.472*h,.057],4.398*h,.244*h,0x26456c,false,.074,32)
}
const dates={
 1:[0,83,28,100,28,0],2:[0,79,6,92,21,99,44,96,55,83,55,69,43,53,1,0,57,0],
 3:[0,84,12,98,36,100,55,88,53,65,24,52,48,45,57,27,51,10,30,1,9,4,0,17],
 9:[0,5,28,1,44,9,55,35,55,75,47,94,23,100,5,88,0,66,14,49,34,44,55,55],
 0:[27,100,8,90,1,67,1,29,9,8,28,0,46,8,54,29,54,67,46,90,27,100]
}
function dateStone(A,x,y){
 for(let [year,v] of [['1930',y],['2000',y-.845]]){
   for(let i=0;i<4;i++){
      let path=dates[year[i]],p=(j)=>[x+(i-1.855)*.249+path[j]*.002952,v+path[j+1]*.00329,.116]
      for(let j=2;j<path.length;j+=2)A.tube(p(j-2),p(j),.0157,0x645443,4)
   }
 }
}
function gable(g,d,A,detail){
 // Shallow ridge over the plastered, dated tablet.
 let x=-4.742
 A.relief([[x-2.975,8.643],[x-2.975,10.547],[x,13.11],[x+2.975,10.547],[x+2.975,8.643]],.074,-3.721,bone,-37)
 A.box(x,8.549,.064,3.327,.098,.212,sand)
 for(let s of [-1,1]){
    let k=x+2.321*s
    A.box(k,8.481,.091,1.16,1.582,.076,sand)
    A.box(x+1.133*s,.05,.059,.658,8.494,.136,sand)
    A.tube([x+3.098*s,10.567,.107],[x,13.277,.107],.173,white,4)
    let p=(a,y)=>A.P(x+s*a,y,.285)
    g.quad(p(3.09,10.601),p(0,13.371),A.P(x,13.371,-5.585),A.P(x+s*3.09,10.601,-.945),-32,slate,1.3,1.35)
 }
 if(!detail)return
 for(let j=0;j<=16;j++){
   let p=t=>[x-1.738*Math.cos(t*pi/16),10.086+1.947*Math.sin(t*pi/16),.143]
   if(j)A.tube(p(j-1),p(j),.082,sand,4)
 }
 A.box(x,8.62,.091,1.512,1.24,.014,0xded1bb)
 dateStone(A,x,10.327)
 A.box(x,2.653,.264,1.516,4.347,.13,steel)
 A.panel(x,6.148,.335,1.404,.705,0xffffff,d.gorzLabels.wident)
 for(let [j,label] of ['stoma','implant','laryng','usg','ortho','surgery'].entries()){
    A.panel(x,5.595-j*.558,.335,1.406,.527,0xffffff,d.gorzLabels[label])
 }
 for(let s of [-1,1]){
    A.tube([x+s*.512,7.141,.053],[x+s*.512,7.141,.759],.032,iron)
    A.box(x+s*.512,7.013,.694,.169,.162,.204,iron)
    A.box(x+s*.512,6.998,.693,.154,.019,.16,0xffedcd,-19)
 }
}
function side(g,A,n,w,height,m,detail,count=3){
 let rows=Array.from({length:count},(_,j)=>[.991+j*(height-.61)/count,Math.min(1.71,(height-.6)/count-.851),n,1.41,{head:.744,sides:.592}])
 elevation(g,A,0,w,-1,height,rows,m,detail)
 A.panel(w*.5,-.681,.013,w,1.122,plinth,-34,w/3.91,.344)
}
function classicWing(g,d,F,detail){
 let A=F.compose(0,front),H=openwork(g,A,detail)
 for(let [u,w] of [[-10.689,1.311],[-8.75,.738],[-.843,.738],[.685,1.226]]){
    for(let j=0;j<3;j++)H.recess(u,1.13+j*3.198,w,j===2?1.735:1.88,{columns:1,depth:.226,edge:0,rim:white,shadow:0xb8ae9c,trans:0,sill:detail?.143:0})
 }
 H.wall(left,joint,-1,eave+.025,bone)
 A.panel((joint+left)*.5,-.881,.031,joint-left,1.336,plinth,-34,3,.323)
 for(let s of [-1,1]){
    A.box(-10.744+s*.929,-.276,.407,.138,3.385,.855,bone)
    A.box(-10.744+s*.683,.618,.784,.105,2.373,.117,white)
 }
 A.box(-10.744,2.981,.44,2.191,.247,1.038,sand)
 underside(g,A,-10.744,2.98,.44,2.191,1.035,0x927c65)
 A.panel(-10.744,.415,.845,1.311,2.559,0x445667,-22)
 side(g,F.compose(left,3.965,R),4,front-3.965,eave,cream,detail)
 side(g,F.compose(joint,3.965,pi),3,joint-left,eave,bone,detail)
 A.poly([[left,10.01,0],[left,10.01,-11.436],[left,peak,-5.611]],bone,-37)
 A.poly([[joint,10.01,0],[joint,10.01,-11.436],[joint,peak,-5.611]],bone,-37)
 gable(g,d,A,detail)
 roofMain(g,F,left-.227,joint,slate,detail)
 if(!detail)return
 for(let x of [-11.873,1.786]){
    pipe(A,x,eave-.278,.372,.16,iron)
    A.tube([x,eave-.32,.16],[x,eave,.55],.073,iron,7)
 }
 for(let [x,z] of [[-10.41,8.111],[-7.816,8.841],[-2.038,10.876],[-.526,7.932]]){
   let h=peak-.614*Math.abs(z-ridge)
   mass(g,F,x,h-.55,z,.767,1.613,.649,0xbc7751,-30,0xa49982)
   F.box(x,h+1.041,z,.917,.091,.758,plinth)
   F.pole(x,h+1.099,z,.404,.119,.122,steel,7)
 }
}
function roofMain(g,F,l,r,m,detail){
 for(let [v,s] of [[3.563,-1],[15.997,1]]){
    let h=peak-Math.abs(v-ridge)*.612
    // The street-side gutter stops on each side of the two dormers.
    let [a,b]=l<0?[-7.717,-1.767]:[2.934,13.056]
    let sections=s<0?[[l,r,v]]:[[l,a,v],[a,b,15.292],[b,r,v]]
    for(let [L,H,z] of sections){
       let y=peak-Math.abs(z-ridge)*.612
       g.quad(F.P(L,y,z),F.P(H,y,z),F.P(H,peak,ridge),F.P(L,peak,ridge),-32,m,(H-L)/3.932,1.917)
    }
    if(!detail)continue
    for(let x of [l,r])F.tube([x,h-.082,v],[x,peak-.083,ridge],.136,iron,4)
    for(let [L,H,z] of sections){
       if(z!==v)continue
       F.box((L+H)*.5,h-.22,v-.133*s,H-L,.242,.256,iron)
       F.tube([L,h-.055,v],[H,h-.055,v],.089,iron,8)
       g.quad(F.P(L,h-.166,v),F.P(H,h-.166,v),F.P(H,h+.285,v-s*.763),F.P(L,h+.285,v-s*.763),19,0x655f59)
    }
 }
 if(detail)F.tube([l,peak,ridge],[r,peak,ridge],.082,iron,6)
}

// Slit on the corner, double-storey curtain wall, actual fittings behind
// the panes including the yellow dental unit and jointed operating light.
function corner(g,F,detail){
 let frames=[[10.755,front,13.775,front,2],[13.775,front,right,14.735,1],[right,14.735,right,12.074,2]]
 const rail=0x706f6f
 for(let [x,z,X,Z,n] of frames){
    let A=F.compose(x,z,Math.atan2(Z-z,X-x)),w=Math.hypot(X-x,Z-z)
    if(!detail){
       A.panel(w*.5,-.156,0,w,7.61,0x354763,-22)
       continue
    }
    for(let i=0;i<n;i++){
       let a=i*w/n,b=(i+1)*w/n
       for(let [low,high] of [[.893,3.519],[3.541,4.644],[4.677,5.691],[5.723,7.443]]){
         let tint=high<4?0x314453:0x435972
         if(g.panes)g.panes.quad(A.P(a,low,0),A.P(b,low,0),A.P(b,high,0),A.P(a,high,0),19,tint)
         else A.panel((a+b)*.5,low,0,b-a,high-low,tint,-22)
       }
    }
    A.box(w*.5,-.527,0,w,1.426,.125,plinth)
    for(let y of [.86,3.391,4.612,5.654,7.377])A.box(w*.5,y,0,w,y===3.391?.25:.097,.134,rail)
    for(let i=0;i<=n;i++)A.box(i*w/n,.898,0,.097,6.59,.138,rail)
    if(x===10.755){
       A.box(w*.5,.915,.082,2.553,.099,.098,rail)
       for(let i of [-1,0,1])A.box(w*.5+i*1.217,.921,.062,.054,2.457,.093,rail)
       for(let s of [-1,1])A.box(w*.5+s*.125,1.731,.183,.035,.843,.049,steel)
       for(let j=0;j<21;j++)A.panel(.071+j*.142,5.721,-.136,.069,1.646,j%2?0x969da4:0x899096)
    }
    if(x===right)for(let j=0;j<18;j++)A.panel(.072+j*.147,5.721,-.148,.069,1.646,j%2?0xc1b8a7:0x97918a)
 }
 if(!detail)return
 const A=F.compose(10.731,front)
 for(let y of [.649,3.528,7.221]){
    A.box(1.779,y,-2.548,3.627,.289,4.127,0x988875)
    underside(g,A,1.779,y,-2.548,3.627,4.127,0xb7b2a1)
 }
 A.box(-.017,.584,-2.158,.127,6.873,4.45,0xc0ad81)
 A.box(1.789,.584,-4.43,3.821,6.873,.186,0xa08d62)
 A.box(.921,1.05,-2.329,1.675,.92,.534,0xc5c1a8)
 A.box(.926,2.574,-2.483,.942,.122,.221,0xffdb94,-19)
 A.box(.291,4.033,-2.408,.479,1.024,2.472,0x9f9e96)
 A.box(.351,5.762,-2.399,.414,1.138,2.551,0xccc6a6)
 A.box(1.977,6.962,-1.7,1.147,.155,.527,0xffe6bc,-19)
 underside(g,A,1.977,6.953,-1.7,1.147,.527,0xfff0cc)
 // Cast pedestal, upholstered chair, padded head rest and delivery tray
 let yellow=0xdc9b22
 A.pole(1.979,3.758,-1.964,.538,.285,.157,white,8)
 A.box(1.98,4.243,-1.979,.691,.191,1.427,yellow)
 A.tube([1.98,4.297,-1.385],[1.98,4.875,-.884],.344,yellow,4)
 A.box(1.98,4.807,-.821,.475,.235,.372,yellow)
 A.pole(2.675,3.769,-1.586,1.846,.067,.067,white,6)
 A.tube([2.675,5.603,-1.586],[2.484,6.286,-1.782],.057,white,6)
 A.tube([2.484,6.286,-1.782],[1.73,5.674,-1.632],.053,white,6)
 A.box(1.73,5.47,-1.632,.331,.236,.218,white)
 A.box(1.225,4.618,-2.014,.463,.183,.711,0xc9be94)
}
function arc(g,A,x,y,w,detail){
 let prev,now
 for(let j=0;j<=16;j++){
    let q=j/8-1
    now=[x+q*w*.5,.112+1.236*(1-q*q)]
    let [u,v]=now
    if(j){
       let [U,V]=prev
       for(let h of [y,y+.191])g.quad(A.P(u,h,0),A.P(U,h,0),A.P(U,h,V),A.P(u,h,v),19,h===y?0x9e8d76:sand)
       g.quad(A.P(u,y,v),A.P(U,y,V),A.P(U,y+.19,V),A.P(u,y+.19,v),19,0xc0ad8e)
       if(detail)for(let h of [.236,.418,.607,.799,.982,1.199])A.tube([u,y+h,v],[U,y+h,V],h===1.199?.031:.013,steel,4)
    }
    if(detail&&!(j%2))A.pole(u,y+.182,v,1.03,.024,.024,steel,5)
    prev=now
 }
}
function modernWing(g,d,F,detail){
 let A=F.compose(0,front),H=openwork(g,A,detail)
 const window={columns:1,depth:.213,edge:0,rim:white,shadow:0xb8ae9c,trans:0,sill:detail?.143:0}
 for(let u of [3.649,6.351,9.083]){
    H.recess(u,1.658,1.441,1.933,{...window,trans:.754})
    H.recess(u,5.008,1.441,1.687,window)
 }
 H.wall(joint,10.755,-1,7.445,bone)
 A.panel(6.52,-.65,.017,8.456,1.22,plinth,-34,2.72,.412)
 word(g,A,6.1,4.022,.699,detail)
 let U=openwork(g,A,detail)
 for(let u of [4.363,11.816])U.recess(u,7.776,2.011,1.738,{...window,columns:2})
 U.recess(8.099,7.768,4.128,2.114,{...window,columns:3,trans:.647})
 U.wall(joint,right,7.443,eave+.025,bone)
 const dormer=[[2.916,9.931],[2.916,10.274],[8.143,12.314],[13.069,10.274],[13.069,9.931]]
 A.relief(dormer,.096,-3.824,bone,-37)
 for(let s of [-1,1]){
    let x=s===1?13.151:2.781
    A.tube([x,10.247,.111],[8.143,12.436,.111],.086,iron,4)
    g.quad(A.P(x,10.241,.111),A.P(8.143,12.445,.113),A.P(8.143,12.445,-4.53),A.P(x,10.247,-.422),-32,slate,1.416,1.396)
 }
 if(detail){
    for(let x of [4.361,11.811]){
      for(let j=0;j<13;j++)A.panel(x-.914+j*.153,7.873,-.133,.075,1.581,j%2?0xafa79c:0xb5b0a7)
    }
    for(let x of [3.114,4.843,7.701,10.366])A.box(x,3.687,.112,.131,.237,.153,0xf5ddb7,-19)
    for(let [y,w,h,m] of [[1.184,.216,.318,iron],[1.682,.55,.907,0xbeaf7c],[2.789,.801,.374,white]]){
       A.box(10.348,y,.098,w,h,.109,m)
    }
    A.panel(10.348,2.813,.16,.753,.315,0xffffff,d.gorzLabels.caution)
    pipe(A,2.391,eave-.288,.359,.151,iron)
    A.tube([2.391,eave-.306,.151],[2.391,eave,.543],.069,iron)
 }
 arc(g,A,8.138,7.213,7.735,detail)
 corner(g,F,detail)
 let B=F.compose(right,front,-R)
 let L=openwork(g,B,detail)
 for(let x of [8.518,10.464]){
    L.recess(x,1.622,1.123,1.938,window)
    L.recess(x,5.137,1.123,1.714,window)
 }
 L.wall(front-12.074,front-3.939,-1,7.447,cream)
 word(g,B,5.587,5.927,.881,detail)
 L.recess(3.972,7.628,1.532,2.217,{...window,trans:.292})
 L.recess(6.584,7.628,1.432,2.217,{...window,trans:.292})
 L.wall(0,front-3.939,7.445,eave+.029,cream)
 B.poly([[0,eave,0],[ridge-4.18,peak,0],[front-3.939,eave,0]],cream,-37)
 for(let x of [2.77,7.975]){
    B.poly([[x,9.133,.016],[x,10.453,.016],[x+(x<5?-1.549:1.524),9.133,.016]],0x586371,-22)
    if(detail)B.tube([x,10.5,.04],[x+(x<5?-1.549:1.524),9.142,.04],.042,white,4)
 }
 if(detail)pipe(B,3.428,eave+.06,.291,.116,iron)
 B.tube([.071,7.441,.012],[3.408,7.441,.012],.041,iron)
 B.tube([.114,9.967,.049],[3.461,7.519,.049],.061,iron)
 roofMain(g,F,joint,right+.496,0x7d8383,detail)
}
function access(g,d,F,detail,f){
 let A=F.compose(0,front)
 steps(g,A,11.221,0,5.447,.935,5,2.87,0x9d9585,steel)
 A.box(6.794,-.582,1.361,3.434,1.519,2.644,plinth)
 const rise=u=>.149+(u+11.631)*.04616
 let l=-11.63,r=5.164
 for(let s of [-1,1]){
    let v=3.246+.76*s
    g.quad(A.P(l,-.234,v),A.P(r,-.234,v),A.P(r,rise(r),v),A.P(l,rise(l),v),-34,plinth,4.388,.296)
    if(!detail)continue
    for(let j=0;j<=12;j++){
       let x=l+(r-l)*j/12
       A.pole(x,rise(x),v,.994,.027,.027,steel,5)
    }
    for(let h of [.141,.598,.959])A.tube([l,rise(l)+h,v],[r,rise(r)+h,v],.029,steel,5)
 }
 g.quad(A.P(l,rise(l),2.486),A.P(r,rise(r),2.486),A.P(r,rise(r),4.006),A.P(l,rise(l),4.006),-34,0xb0a899,5.024,.527)
 A.box(6.823,-.336,3.232,3.438,1.272,1.611,0xaaa18c)
 for(let j=0;j<=3;j++)A.pole(5.197+j*1.101,.931,4.023,.986,.037,.037,steel,5)
 for(let h of [1.124,1.593,1.892])A.tube([5.19,h,4.023],[8.513,h,4.023],.031,steel,5)
 if(detail){
    for(let j=0;j<4;j++)A.tube([8.614,.148+.234*j,4.464-.401*j],[8.614,.342+.234*j,4.073-.401*j],.028,steel)
    A.box(13.831,.113,2.612,1.011,.293,4.604,0x544d39)
    for(let i=0;i<5;i++){
       let x=13.86-.042*i,v=4.313-.844*i
       let H=3.541+.199*Math.sin(i*7.54),[X,,Z]=A.P(x,0,v)
       A.pole(x,.341,v,H,.219,.018,0x254632,8)
       if(!f)continue
       for(let j=0;j<6;j++){
          let h=H*j*.143,w=1.168-.032*j*j
          bush(f,X,g.base+.214+h,Z,w,1.403-h*.119,4,[0x567354,0x5c815b,0x6a8a62,0x68845b][(j+i)%4],i*24+j)
       }
    }
    for(let i=0;i<12&&f;i++){
       let [u,,v]=A.P(-10.06+i*1.178,0,1.647)
       bush(f,u,d.ground(u,v)+.059,v,1.562,.962+.094*Math.sin(i*1.403),4,0x9ca46a,i)
    }
    paving(g,d,F,-15.023,22.17,14.611,21.944,1.861,49,0x737170,.057)
 }
}

function surgery(g,F,detail){
 // Treatment block behind both houses. The lower storey to the east
 // ends beside the neighbouring service court at a separate eave line.
 side(g,F.compose(right,3.94,-R),6,21.934,8.514,bone,detail,2)
 side(g,F.compose(-4.977,-19.671,R),5,17.521,8.514,bone,detail,2)
 side(g,F.compose(11.942,-19.705,pi),6,16.92,8.514,bone,detail,2)
 side(g,F.compose(right,-17.994,-R-.9765),1,3.033,8.514,bone,detail,2)
 side(g,F.compose(-4.977,-19.671,R+.709),1,2.991,8.514,bone,detail,2)
 F.poly([[-4.977,8.45,3.951],[right,8.45,3.951],[right,8.45,-17.994],[11.942,8.45,-19.705],[-4.977,8.45,-19.671]],0x787777,53)
 mass(g,F,3.989,-.871,-20.359,3.93,9.653,2.006,bone)
 for(let z of [1.223,4.538]){
   F.compose(3.989,-21.362,pi).panel(0,z,.026,1.825,2.4,0x596573,-21,2)
 }
 mass(g,F,-10.105,-.853,-9.736,10.392,5.49,15.137,0xbbb19f)
 F.box(-10.105,4.605,-9.736,10.507,.093,15.249,steel)
 let A=F.compose(-15.304,-17.306,R)
 each(0,15.13,5,x=>{
   A.panel(x,1.272,.014,1.688,1.981,white)
   A.panel(x,1.334,.026,1.533,1.825,0x35485b,-22)
   if(detail)A.panel(x,1.331,.035,.077,1.832,white)
 })
 F.box(-1.368,8.431,.933,7.218,1.285,6.135,bone)
 F.box(8.381,8.435,.961,12.103,1.463,6.049,bone)
 F.pitch(8.381,-2.433,3.913,6.467,9.732,2.803,0x848682,-32)
 for(let z of [-2.143,3.838]){
    F.poly([[1.944,9.792,z],[14.738,9.792,z],[8.381,12.519,z]],cream,-37)
 }
 if(!detail)return
 for(let x of [-4.848,8.36,12.03])vent(F,x,8.454,-16.337,.221)
 for(let x of [-.171,2.435,7.816,9.971,13.19])vent(F,x,8.454,-8.137,.19)
 F.box(6.133,8.448,-13.795,2.659,.246,4.691,0xb7af9e)
 for(let j=0;j<3;j++){
    F.box(6.134,8.687,-15.253+1.452*j,2.217,.092,1.392,0x425061,-22)
    F.box(6.135,8.762,-15.253+1.452*j,.073,.042,1.471,steel)
 }
 for(let z of [-17.824,-4.053,3.428])pipe(F.compose(right,z,-R),0,8.443,.234,.114,iron)
 let P=F.compose(8.184,.639,0)
 for(let j=0;j<3;j++){
    let z=-2.055+j*1.651
    g.quad(P.P(1,12.139,z),P.P(2.893,11.31,z),P.P(2.893,11.31,z+1.597),P.P(1,12.139,z+1.597),-22,0x293d54)
 }
}
export function wident(g,d,b,detail,f){
 let F=clinic(g)
 if(b.index===22077)classicWing(g,d,F,detail)
 else{
    modernWing(g,d,F,detail)
    access(g,d,F,detail,f)
    surgery(g,F,detail)
 }
}
