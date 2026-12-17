import {markPart} from "./fittings.js"
// Platform positions in the local railway grid. The long platform edges,
// columns and cross-span supports are generated from the same collision plan.
import {stationFrame} from "./station-hall.js"
const steel=0x5c6973, zinc=0x778698, carbon=0x31343b, silver=0xadb3b4, amber=0xe6be3d, blue=0x194485
const lines=[
 // number, west and east limits, centre line, width, canopy width, style
 [1,-118,82,-16.129,4.234,4.158,0],
 [2,-141,113,-30.114,7.985,6.415,0],
 [3,-119,99,-45.782,6.723,6.567,1],
 [4,-119,99,-71.103,6.738,6.681,1],
 [5,-148,-5.27,-86.628,8.35,7.82,0]
]
const trackZ=(i,x)=>{
 switch(i){
   case 0:return -20.302+Math.max(0,x+8)*.007016
   case 1:return -24.21+Math.min(0,x+28)*.003
   case 2:return -35.55+Math.min(0,x+6.9)*.0103
   case 3:return -40.585+(x+6.7)*.0031
   case 4:return -76.214+x*.00186
   case 5:return -80.446+x*.00436
 }
}
const gantries=[-99.68,-47.47,2.638,49.772,97.591]
const layouts=(lines,fn)=>{
 for(let [n,l,r,z,w,W,period] of lines){
   let a=period?-109.355:n===5?-146.88:-73.586,b=period?34.578:n===5?-5.269:71.593
   let count=period?18:16
   fn(n,l,r,z,w,W,period,a,b,count,z+(n===1?1.197:n===3?-1.697:n===4?1.673:0))
 }
}
// Footprints for waiting benches and freestanding information cabinets.
// Sloped canopies are above the car, only the supports need street contacts.
function waiting(fn){
 for(let [n,l,r,z,w,W,period] of lines){
    let a=period?-109.355:n===5?-146.88:-73.586,b=period?34.578:n===5?-5.269:71.593
    let d=(b-a)/(period?18:16)
    let side=n===1?-1:n===4?-1:1, v=z+(period?-side*1.521:n===1?.71:0)
    for(let i=period?2:1;i<(period?18:16);i+=4){
       let u=a+(i+.453)*d
       fn(u,v,side,i%8<3)
    }
 }
}
const corners=[-67.337,-61.692,-55.556,-49.209]
export function attachPlatforms(d){
 let F=stationFrame(null)
 const post=(u,v,r,kind="słup peronu")=>{
   let [x,,z]=F.P(u,0,v)
   d.obstacle({x,z,r,kind})
 }
 layouts(lines,(n,l,r,z,w,W,period,a,b,c,p)=>{
    for(let s of [-1,1]){
       if((n===3&&s===-1)||(n===4&&s===1))continue
       let [u,,v]=F.P(l,0,z+s*w*.5),[U,,V]=F.P(r,0,z+s*w*.5)
       d.obstacle({x:u,z:v,X:U,Z:V,r:.083,kind:"krawędź peronu"})
    }
    for(let i=0;i<=c;i++)post(a+(b-a)*i/c,p,period?.128:.211)
 })
 waiting((u,v,s,board)=>{
    let [x,,z]=F.P(u-1.11,0,v),[X,,Z]=F.P(u+1.11,0,v)
    d.obstacle({x,z,X,Z,r:.285,kind:"ławka"})
    post(u+1.595,v,.23,"kosz")
    if(board)post(u-2.117,v,.511,"tablica")
 })
 for(let z of corners)post(33.534,z,.13)
 for(let x of gantries){
    for(let z of [-17.331,-43.893,-72.557,-83.546])post(x,z,.144,"słup trakcyjny")
 }
}
function clock(F,x,y,z){
 F.disk(x,y,z,.297,carbon,12)
 F.disk(x,y,z+.024,.269,0xe6ece7,12,-19)
 F.tube([x,y,z+.052],[x+.117,y+.098,z+.052],.017,carbon,4)
 F.tube([x,y,z+.052],[x-.211,y+.035,z+.052],.014,carbon,4)
}
function platform(g,F,K,n,l,r,z,w,W,period,a,b,c,p,detail){
 let x=(l+r)/2,L=r-l,y=.313,h=4.738
 F.box(x,-.623,z,L,y+.619,w,0xa7a29a,14)
 F.poly([[l,y+.005,z-w*.5],[r,y+.005,z-w*.5],[r,y+.005,z+w*.5],[l,y+.005,z+w*.5]],0xd7d1c7,14,2.751)
 for(let s of [-1,1]){
    if((n===3&&s===-1)||(n===4&&s===1)||(n===1&&s===1))continue
    let v=z+s*(w*.5-.548)
    F.box(x,y-.04,v,L,.067,1.083,0x93625a)
    F.box(x,y+.017,v-s*.323,L,.027,.287,amber)
    F.box(x,y+.02,v+s*.499,L,.029,.104,0xd4cdc6)
 }
 // Shallow ridge or long period canopy, cantilevered towards the trains.
 let m=(a+b)*.5,t=b-a
 for(let s of [-1,1]){
    let edge=z+s*W*.5
    F.poly([[a,h+.478,z],[b,h+.478,z],[b,h,edge],[a,h,edge]],0xe1e7eb,-32,4.482)
    F.box(m,h-.171,edge,t+.212,.226,.155,period?carbon:steel)
    if(detail){
       F.box(m,h-.697,edge-s*.146,t,.104,.096,period?carbon:zinc)
       F.box(m,h-.031,edge-s*.178,t,.104,.085,0xc3cfd5)
    }
 }
 for(let i=0;i<=c;i++){
    let u=a+t*i/c
    F.pole(u,y,p,h-y+.34,period?.107:.184,period?.089:.191,period?carbon:zinc,6)
    if(!detail)continue
    F.pole(u,y,p,.422,.198,.16,carbon,6)
    F.box(u,h-.127,z,.116,.111,W,carbon)
    for(let s of [-1,1]){
       let edge=z+s*(W*.5-.177)
       F.tube([u,h-1.024,p],[u,h-.147,edge],.063,steel,4)
       F.tube([u,h-.169,edge],[u,h+.389,z],.081,steel,4)
    }
    if(i===c)continue
    let d=t/c
    if(period){
       let v=n===3?z+W*.5-.141:z-W*.5+.141
       for(let j=0;j<7;j++){
          F.tube([u+d*j/7,h-.661,v],[u+d*(j+1)/7,h-.117,v],.024,carbon,3)
          F.tube([u+d*j/7,h-.117,v],[u+d*(j+1)/7,h-.661,v],.024,carbon,3)
       }
    }
    F.box(u+d*.49,h-.088,z,2.427,.069,.153,0xf2eee6,-19)
    if(i%3===0){
       let q=p+(n===1?-1.214:n===3?1.543:n===4?-1.472:0),X=u+d*.591
       F.box(X,h-1.336,q,.198,.809,2.372,carbon)
       F.box(X,h-.571,q,.184,.517,2.372,steel)
       for(let s of [-1,1]){
          let R=F.compose(X,q,-s*Math.PI*.5)
          R.panel(0,h-1.317,.108,2.299,.748,0xffffff,K.station)
          R.panel(-.879*s,h-.523,.116,.547,.444,0xffffff,K['tor'+n])
          if(i%2===0)clock(R,s*1.301,h-.927,.133)
       }
       F.box(X,h-.571,q,.046,.846,.059,steel)
    }
 }
}
function railLine(g,d,F,i,detail){
 let l=-118,r=112
 for(let j=0;j<gantries.length-1;j++){
    let a=gantries[j],b=gantries[j+1],A=trackZ(i,a),B=trackZ(i,b),m=(a+b)*.5,t=(A+B)*.5
    F.tube([a,5.813,A],[b,5.813,B],.019,carbon,3)
    if(!detail)continue
    F.tube([a,6.959,A],[m,6.522,t],.021,carbon,3)
    F.tube([m,6.522,t],[b,6.959,B],.021,carbon,3)
    F.pole(m,5.814,t,.711,.024,.021,carbon,4)
 }
 if(!detail)return
 // The street layer has the rails. Sleepers are individually fitted
 // to the same ground sample and the mapped track centre line.
 let step=.733
 for(let x=l;x<r;x+=step){
    let z=trackZ(i,x)
    let [u,,v]=F.P(x,0,z),h=d.trackHeight(u,v)-g.base+.022
    g.quad(F.P(x-.117,h,z-1.278),F.P(x+.117,h,z-1.278),F.P(x+.117,h,z+1.278),F.P(x-.117,h,z+1.278),19,0x796f63)
 }
}
function wireSupport(g,F,x,l,r,detail){
 for(let z of [l,r])F.pole(x,-.51,z,8.314,.145,.133,steel,6)
 for(let y of [6.979,7.715])F.box(x,y,(l+r)*.5,.137,.121,r-l,steel)
 if(!detail)return
 let n=Math.round((r-l)/1.811)
 for(let i=0;i<n;i++){
   let z=l+i*(r-l)/n,Z=l+(i+1)*(r-l)/n
   F.tube([x,i%2?7.076:7.734,z],[x,i%2?7.734:7.076,Z],.051,steel,4)
 }
}
function bench(g,F,x,z,s,board,K){
 let first=g.count
 let R=F.compose(x,z,s>0?0:Math.PI),y=.324
 for(let u of [-.821,.821]){
    R.box(u,y,.03,.096,.438,.46,carbon)
    R.box(u,y+.398,-.21,.069,.551,.069,carbon)
 }
 for(let i=0;i<4;i++){
    R.box(0,y+.413,-.144+i*.128,2.351,.061,.118,0x514b44)
    R.box(0,y+.492+i*.112,-.229,2.351,.096,.049,0x514b44)
 }
 for(let u of [-1.063,1.063]){
    R.tube([u,y+.429,.196],[u,y+.638,.196],.023,carbon,4)
    R.tube([u,y+.638,.196],[u,y+.663,-.204],.026,carbon,4)
 }
 markPart(g,first,F,x,z,"bench",null,g.base+y)
 first=g.count
 R.pole(s*1.595,y,.03,.76,.151,.203,carbon,8)
 R.pole(s*1.595,y+.706,.03,.04,.207,.207,silver,8)
 markPart(g,first,F,x+1.595,z,"bin",null,g.base+y)
 if(board){
    let U=R.compose(-s*2.117,0,Math.PI*.5)
    U.box(0,y,0,1.196,2.231,.471,0x153b80)
    for(let i of [0,Math.PI]){
       let T=U.compose(0,0,i)
       T.panel(0,y+1.939,.248,1.129,.232,0xffffff,K.departure)
       T.panel(0,y+1.378,.249,.961,.523,0x1d295a,-19)
       for(let j=0;j<4;j++)T.panel(0,y+1.441+j*.111,.259,.897-j*.039,.023,0xd3cce4,-19)
    }
 }
}
function islandLinks(F,detail){
 // The island building sits directly on its paved platforms. No tactile
 // yellow band between the wall and the passenger circulation area.
 for(let [l,r,z,Z] of [[-50.38,6.12,-51.751,-49.13],[-50.38,6.12,-67.79,-65.764],[26.474,61.182,-67.792,-49.112],[-109.42,-90.81,-67.791,-49.122],[61.15,99,-67.85,-62.526]]){
    F.box((l+r)*.5,-.563,(z+Z)*.5,r-l,.874,Z-z,0xa9a5a1)
    F.poly([[l,.317,z],[r,.317,z],[r,.317,Z],[l,.317,Z]],0xd7d1c7,14,2.751)
 }
 // Historic metalwork returns around the end of the east pavilion.
 for(let [l,r] of [[-50.28,5.981],[26.52,34.575]]){
    let m=(l+r)*.5
    for(let [z,Z] of (l<0?[[-51.591,-48.981],[-67.911,-65.974]]:[[-67.949,-48.994]])){
       F.poly([[l,4.737,z],[r,4.737,z],[r,4.764,Z],[l,4.764,Z]],0xe1e7eb,-32,4.491)
       if(!detail)continue
       let w=(Z-z)*.5
       if(l>0){
          F.box(34.575,4.577,-58.488,.129,.229,19.02,carbon)
          F.box(34.53,4.047,-58.488,.082,.107,19.01,carbon)
          for(let j=0;j<17;j++){
             let a=-67.865+j*1.107
             for(let t of [0,1])F.tube([34.549,4.123+t*.51,a],[34.549,4.633-t*.51,a+1.107],.025,carbon,3)
          }
       }
       for(let u=l+.883;u<r;u+=6.911)F.box(u,4.61,z+w,.107,.116,Z-z,carbon)
    }
 }
 for(let z of corners){
   F.pole(33.534,.332,z,4.452,.123,.116,carbon,7)
   if(detail)for(let t of [-1,1])F.tube([33.534,3.717,z],[33.534,4.627,z+t*1.532],.071,carbon,4)
 }
}
export function platforms(g,d,detail){
 let F=stationFrame(g),K=d.stationSigns||{}
 layouts(lines,(...args)=>platform(g,F,K,...args,detail))
 islandLinks(F,detail)
 if(detail)waiting((x,z,s,board)=>bench(g,F,x,z,s,board,K))
 for(let i=0;i<6;i++)railLine(g,d,F,i,detail)
 for(let x of gantries){
   wireSupport(g,F,x,-43.893,-17.331,detail)
   wireSupport(g,F,x,-83.546,-72.557,detail)
 }
}
