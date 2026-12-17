// Biedaszkowo. Original static aircraft stationed at the two club
// aprons. Coordinates are relative to the wing spar. The engine is -Z.
// Sections are z, half-beam, keel height, crown height, canopy opening.
import {ground} from './gorzHistoryLot.js'
import {lerp} from './util.js'
const PI=Math.PI,R=PI/2,tau=PI*2
const white=0xefece1,steel=0xa9aeb0,alloy=0xc6c7c2,ink=0x2d3539,tire=0x232528,
 orange=0xe0611c,red=0xb5332e,gold=0xe8a328,blue=0x255085,sky=0x4c9ac5
const trainer=[
 [-2.143,.085,1.122,1.332],[-2.033,.344,.938,1.469],[-1.85,.435,.833,1.509],
 [-1.22,.479,.695,1.554],[-.985,.505,.661,1.582],[-.797,.544,.616,1.735,.928],
 [-.441,.584,.615,2.088,1.237],[-.24,.586,.608,2.181,1.287],
 [.294,.58,.621,2.178,1.286],[.783,.535,.69,2.068,1.215],[1.121,.496,.761,1.827,.31],
 [1.32,.437,.807,1.695],[2.617,.302,1.009,1.525],[4.326,.149,1.113,1.398],
 [4.886,.112,1.126,1.345],[5.049,.011,1.21,1.244]
]
const glider=[
 [-3.022,.025,.621,.672],[-2.907,.155,.487,.774],[-2.655,.296,.351,.892],
 [-2.363,.359,.243,.988,.347],[-1.876,.422,.181,1.251,1.083],[-1.476,.456,.167,1.373,1.242],
 [-.823,.463,.152,1.398,1.255],[-.167,.463,.149,1.445,1.251],[.334,.441,.197,1.452,1.23],
 [.829,.348,.331,1.317,.478],[1.12,.299,.454,1.213],[1.773,.221,.617,1.119],
 [3.342,.133,.733,1.003],[5.388,.091,.804,.993],[5.761,.046,.848,.963],[5.941,.008,.921,.936]
]
const tug=[
 [-2.519,.063,1.44,1.584],[-2.451,.421,1.106,1.998],[-2.069,.533,1.004,2.077],
 [-1.382,.57,.931,2.108],[-1.131,.58,.921,2.169],[-.741,.606,.874,2.543,1.021],
 [-.447,.629,.806,2.643,1.209],[.341,.632,.728,2.516,1.233],[1.057,.592,.651,2.26,1.109],
 [1.358,.529,.617,2.051],[2.512,.38,.536,1.67],[4.833,.16,.396,1.061],
 [5.36,.117,.37,.904],[5.802,.017,.504,.611]
]
const biplane=[
 [-3.761,.658,1.381,3.073],[-3.544,.843,1.193,3.278],[-2.951,.904,1.119,3.38],
 [-2.65,.891,1.092,3.368],[-2.39,.979,1.053,3.477],[-2.213,1.044,1.046,3.588,.545],
 [-1.932,1.097,1.025,3.935,.979],[-1.376,1.132,1.014,4.145,1.121],
 [-.66,1.118,1.013,4.106,1.081],[-.37,1.084,1.023,3.893,.32],[-.161,1.08,1.013,3.862],
 [.578,1.086,.978,3.81],[2.636,1.048,.899,3.477],[4.625,.828,.785,2.87],
 [6.545,.556,.657,2.243],[7.99,.284,.571,1.663],[8.842,.176,.692,1.39],[9.055,.019,1.074,1.111]
]
function segment(d,A,u,v,U,V,r,kind,height,y){
 let [x,,z]=A.P(u,0,v),[X,,Z]=A.P(U,0,V)
 d.obstacle({x,z,X,Z,r,kind,height,y})
}
function airframe(g,A,stations,k,detail,livery){
 let glazing=detail&&g.panes
 let colors=livery||(k===1?[white,blue,white,sky,white]:k===2?[orange,orange,white,ink,orange]:
    k===3?[white,blue,sky,blue,white]:[white,gold,red,blue,white])
 const bands=detail?[0,.321,.631,.91,1.13,1.338,1.482,1.585,1.656,1.791,2.112,2.47,2.802,PI]:[0,.725,1.413,1.662,1.871,2.517,PI]
 const first=g.count
 for(let s of [-1,1]){
    // The paint stripe stays straight along the longeron as the oval
    // cabin narrows into the boom. The same transform moves the canopy.
    let point=(q,t,off=0)=>{
       let z=q[0],mid=(q[3]+q[2])*.5,height=(q[3]-q[2])*.5
       let belt=k===0?1.137+.018*z:k===1?.731+.033*z:k===2?1.094-.087*z:2.387-.135*z
       let seam=Math.acos(Math.max(-.593,Math.min(.598,(belt-mid)/height)))
       let a=t<=R?t*seam/R:seam+(PI-seam)*(t-R)/R
       return [s*(q[1]+off)*Math.sin(a),mid+(height+off)*Math.cos(a),z]
    }
    for(let i=1;i<stations.length;i++){
       let a=stations[i-1],b=stations[i],u=a[4]||0,v=b[4]||0
       for(let j=1;j<bands.length;j++){
          let t=bands[j-1],T=bands[j],c=colors[T<=1.413?0:T<=1.491?1:T<=1.608?2:T<=1.8?3:4]
          if(k===1&&b[0]>.512||k===0&&b[0]>2.754)c=white
          let first=Math.max(t,u),last=Math.max(t,v)
          if(first>=T&&last>=T)continue
          g.quad(A.P(...point(a,first)),A.P(...point(b,last)),A.P(...point(b,Math.max(v,T))),A.P(...point(a,Math.max(u,T))),-25,c)
       }
       if(!(u||v))continue
       let target=glazing||g,n=detail?6:2
       for(let j=0;j<n;j++){
          let l=j/n,r=(j+1)/n
          target.quad(A.P(...point(a,l*u)),A.P(...point(b,l*v)),A.P(...point(b,r*v)),A.P(...point(a,r*u)),-22,glazing?0x59798d:0x344c61)
       }
       if(!detail)continue
       A.tube(point(a,u,.013),point(b,v,.013),k===3?.04:.018,ink,5)
       if(!u)continue
       let cross=k===0?[6,8]:k===1?[6]:k===2?[6,8]:[6,7,8]
       if(cross.includes(i-1))for(let j=0;j<5;j++)A.tube(point(a,u*j/5,.014),point(a,u*(j+1)/5,.014),k===3?.037:.015,k===1?ink:colors[0],5)
       if(k!==1)A.tube(point(a,0,.017),point(b,0,.017),.024,white,5)
    }
 }
 if(detail)(g.curves??=[]).push([first,g.count])
 // Cockpit floor, headrests, seats and instrument hood show through
 // the transparent, sectioned canopy instead of being painted on it.
 if(detail){
    let high=[1.086,.518,1.236,2.42][k],w=[.805,.637,.909,1.664][k],z=[-.008,-.773,-.102,-1.286][k]
    A.box(0,high-.097,z,w,.071,k===1?2.871:1.415,0x535c65)
    let seats=k===1?[[0,-1.521],[0,-.309]]:k===3?[[-.436,-1.325],[.436,-1.325]]:[[-.224,.01],[.224,.01]]
    for(let [x,v] of seats){
       let u=k===3?.507:.314,p=k===3?.757:k===1?.423:.597
       A.box(x,high,v,u,.118,.415,k===1?0xa13d28:0x3e4650)
       A.box(x,high+.058,v+.211,u,p,.118,k===1?0x683422:0x38414a)
       A.box(x,high+p,v+.221,u*.69,.103,.119,ink)
       A.tube([x,high-.01,v-.339],[x,high+.263,v-.291],.023,ink,5)
    }
    let h=k===3?high+.558:high+.233
    A.box(0,h,z-(k===1?1.222:.613),w,.146,.204,ink)
    if(k===1)A.box(0,h,z+.053,.495,.161,.137,ink)
 }
}
// Wrap the registration, door moulding and each porthole on the
// tapered fuselage. Offsets follow the actual semi-elliptical section.
function onHull(stations,z,h,pad=.012){
 let upper=1
 while(upper<stations.length-1&&stations[upper][0]<z)upper++
 let a=stations[upper-1],b=stations[upper],t=(z-a[0])/(b[0]-a[0])
 let w=lerp(a[1],b[1],t),low=lerp(a[2],b[2],t),high=lerp(a[3],b[3],t)
 return w*Math.sqrt(Math.max(.01,1-((2*h-high-low)/(high-low))**2))+pad
}
function registration(g,A,stations,s,z,y,w,h,mark){
 if(!mark)return
 const p=(u,v)=>{
   let a=z-s*w*(u-.5),b=y+v*h
   return A.P(s*onHull(stations,a,b),b,a)
 }
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    let u=i/5,v=j/3
    g.quad(p(u,v),p(u+.2,v),p(u+.2,v+1/3),p(u,v+1/3),mark,0xffffff,.2,1/3,v,u)
 }
}
function wing(g,A,span,z,y,chord,detail,tip,options={}){
 let {sweep=.146,lift=.151,thin=.118,end=.62,lights=false,tail=false,label=null}=options
 const first=g.count
 for(let s of [-1,1]){
   const stations=detail?[0,.19,.427,.671,.913,.967,.988,.998,1]:[0,.917,1]
   function p(v,t,h){
      let ease=v<.96?1:Math.sqrt(Math.max(.00041,1-((v-.96)/.04)**2))
      let width=chord*lerp(1,end,v)*ease,c=z+sweep*v
      let py=y+lift*v+width*(Math.sin(t*PI)*.012+h*thin*.51*Math.pow(Math.sin(Math.pow(t,.756)*PI),.691))
      return [v*s*span*.5,py,c+width*(t-.427)]
   }
   let shape=detail?[0,.046,.147,.374,.694,.781,.912,1]:[0,.326,1]
   for(let i=1;i<stations.length;i++)for(let j=1;j<shape.length;j++){
      let a=stations[i-1],b=stations[i],u=shape[j-1],v=shape[j]
      for(let sgn of [-1,1]){
         let m=a>=.967?tip:tail&&a>=.911?tip:white
         if(tip===orange)m=a>=.968?white:orange
         g.quad(A.P(...p(a,u,sgn)),A.P(...p(b,u,sgn)),A.P(...p(b,v,sgn)),A.P(...p(a,v,sgn)),-25,m)
      }
   }
   if(!detail)continue
   for(let i=1;i<stations.length-2;i++){
      let a=stations[i-1],b=stations[i],z0=p(a,.777,1),z1=p(b,.777,1)
      if(!tail&&i>=2)A.tube(z0,z1,.0085,0x6a7072,4)
      if(!tail&&i>=2&&i<=4)A.tube(p(b,.777,1),p(b,1,1),.008,0x74787b,4)
   }
   if(label&&s>0){
      const U=.321,V=.201,du=.504/6,dv=.441/5
      const L=(a,b)=>{let [x,y,z]=p(a,b,1);return A.P(x,y+.008,z)}
      for(let j=0;j<6;j++)for(let k=0;k<5;k++){
         let a=U+j*du,b=V+k*dv
         g.quad(L(a,b+dv),L(a+du,b+dv),L(a+du,b),L(a,b),label,0xffffff,1/6,1/5,(4-k)/5,j/6)
      }
   }
   if(lights){
      let [x,Y,Z]=p(.989,.36,1)
      A.pole(x,Y,Z,.044,.032,.011,s===1?0x269449:0xb92034,6)
   }
 }
 if(detail)(g.curves??=[]).push([first,g.count])
}
function tyre(g,A,x,z,r,detail){
 let B=A.compose(x,z,-R),n=detail?16:8,w=r*.294
 // The three wheel contacts sit independently on sampled terrain.
 let base=g.base
 g.base=A.contact(x,z)
 for(let s of [-1,1]){
    B.disk(0,r,s*w,r,tire,n)
    if(detail){
       B.disk(0,r,s*(w+.006),r*.624,0x5d6164,11)
       B.disk(0,r,s*(w+.012),r*.531,alloy,9)
       B.disk(0,r,s*(w+.016),r*.172,iron,7)
    }
 }
 let p=(a,h)=>B.P(Math.sin(a)*r,r*(1+Math.cos(a)),h)
 for(let i=0;i<n;i++){
    let a=tau*i/n,b=tau*(i+1)/n
    g.quad(p(a,w),p(b,w),p(b,-w),p(a,-w),19,tire)
 }
 g.base=base
}
const iron=0x505962
function propeller(g,A,y,z,r,blades,angle,m,detail,radial){
 let F=A.compose(0,z,PI)
 if(radial){
    let w=r*.416
    F.disk(0,y,-.217,w,0x313439,detail?24:11)
    if(detail){
       for(let i=0;i<9;i++){
          let t=tau*i/9
          F.tube([0,y,-.196],[w*.904*Math.cos(t),y+w*.904*Math.sin(t),-.179],r*.052,iron,7)
          for(let d of [.631,.732,.813])F.tube([w*(d-.032)*Math.cos(t),y+w*(d-.032)*Math.sin(t),-.17],[w*d*Math.cos(t),y+w*d*Math.sin(t),-.17],r*.061,steel,7)
       }
    }
 }
 for(let i=0;i<blades;i++){
    let a=angle+i*tau/blades
    let x=Math.cos(a)*r,v=Math.sin(a)*r
    let p=(b,w,e)=>[x*b-v*w,y+v*b+x*w,e]
    let profile=[[.07,.024],[.27,.064],[.627,.057],[.936,.041],[1,.021]]
    for(let j=1;j<profile.length;j++){
       let [u,w]=profile[j-1],[U,W]=profile[j]
       F.poly([p(u,w,.024),p(U,W,.023),p(U,-W,-.027),p(u,-w,-.032)],j===4?gold:ink,-25)
    }
 }
 F.tube([0,y,-.193],[0,y,.031],r*.119,steel,detail?12:7)
 F.disk(0,y,.035,r*.12,m,detail?12:7)
 if(detail){
    let p=(u,t)=>F.P(Math.cos(t)*r*.124*(1-u*u),y+Math.sin(t)*r*.124*(1-u*u),.031+.251*u)
    for(let i=0;i<10;i++)for(let j=0;j<3;j++){
       let t=tau*i/10,T=tau*(i+1)/10
       g.quad(p(j/3,t),p(j/3,T),p((j+1)/3,T),p((j+1)/3,t),-25,m)
    }
 }
}
const paintSets=[
 [white,gold,red,blue,white],
 [white,red,white,red,white],
 [white,blue,sky,blue,white],
 [white,0x446352,0xb5b899,0x7d8f6e,white],
 [white,0xb86739,0xcd945c,0x80483e,white]
]
function trainerPlane(g,A,detail,label,scheme=0){
 let paint=paintSets[scheme],cap=paint[2]===white?red:paint[2]
 airframe(g,A,trainer,0,detail,paint)
 wing(g,A,10.197,.025,2.126,1.54,detail,cap,{end:.634,lift:.134,lights:true})
 wing(g,A,3.127,4.312,1.315,.979,detail,cap,{end:.68,lift:.017,tail:true})
 let tail=A.compose(0,0,R)
 tail.relief([[3.139,1.374],[3.742,1.596],[4.25,2.614],[4.973,2.611],[4.911,1.211]],.047,-.047,scheme?white:gold,-25)
 for(let s of [-1,1]){
    let x=s*.821
    A.tube([s*.417,.811,.22],[x,.173,.486],.044,white,5)
    A.tube([s*.427,.816,-.573],[s*3.003,2.149,-.091],.042,white,5)
    tyre(g,A,x,.473,.186,detail)
    let F=A.compose(0,0,-s*R)
    F.poly([[-s*3.647,1.632,.051],[-s*3.889,1.867,.051],[-s*4.947,1.629,.051],[-s*4.929,1.415,.051]],paint[3],-25)
    F.poly([[-s*3.903,1.862,.054],[-s*4.017,2.094,.054],[-s*4.947,1.826,.054],[-s*4.944,1.648,.054]],paint[2],-25)
    if(!detail)continue
    let point=(z,y,off=.006)=>[s*onHull(trainer,z,y,off),y,z]
    for(let z of [-.557,.376]){
       for(let j=0;j<5;j++){
          let h=.854+j*.121
          A.tube(point(z,h),point(z-.016,h+.121),.009,steel,4)
       }
    }
    A.tube(point(-.557,.854),point(.376,.854),.009,steel,4)
    A.tube(point(.177,1.219,.019),point(.308,1.219,.019),.016,ink,5)
    A.tube([s*.139,.911,-1.623],[s*.165,.715,-1.512],.038,iron,5)
    A.tube([s*.638,.57,.324],[s*.757,.224,.487],.033,steel,5)
    A.tube([s*.854,.193,.469],[s*.783,.201,.469],.033,iron,6)
    if(s===-1){
       A.tube([s*.531,.744,.318],[s*.799,.531,.376],.019,iron,4)
       A.box(-.802,.497,.364,.21,.03,.232,steel)
    }
    registration(g,A,trainer,s,2.143,1.121,1.356,.257,label)
 }
 A.tube([0,.863,-1.562],[0,.144,-1.68],.043,alloy,6)
 tyre(g,A,0,-1.682,.141,detail)
 if(detail){
    let N=A.compose(0,-2.064,PI)
    for(let s of [-1,1]){
       N.disk(.197*s,1.276,.046,.128,ink,12,19,0,tau,.067)
       N.panel(.197*s,1.271,.052,.247,.013,steel)
    }
    A.pole(.066,2.228,.454,.287,.014,.006,steel,5)
    A.tube([0,2.166,.717],[0,2.443,.894],.017,white,5)
    A.tube([0,2.423,.887],[0,2.47,1.024],.012,white,5)
 }
 propeller(g,A,1.235,-2.16,.906,2,-.512+.35*scheme,white,detail,false)
}
function sailplane(g,A,detail,label){
 airframe(g,A,glider,1,detail)
 wing(g,A,16.684,.011,.987,1.286,detail,sky,{end:.317,sweep:.494,lift:.533,thin:.124})
 wing(g,A,3.164,5.164,1.503,.762,detail,sky,{sweep:.251,end:.66,lift:.043,tail:true})
 let B=A.compose(0,0,R)
 B.relief([[4.389,.944],[4.701,1.243],[4.886,2.026],[5.723,2.083],[5.871,.783]],.041,-.041,white,-25)
 B.relief([[4.837,1.891],[4.886,2.026],[5.723,2.083],[5.743,1.949]],.046,-.046,sky,-25)
 for(let s of [-1,1]){
    let F=A.compose(0,0,-s*R)
    F.panel(-s*5.282,1.606,.049,.336,.097,red)
    F.panel(-s*5.282,1.702,.049,.336,.096,white)
    if(detail)registration(g,A,glider,s,2.238,.809,1.021,.17,label)
 }
 tyre(g,A,0,.151,.185,detail)
 tyre(g,A,0,-1.925,.119,detail)
 if(detail)A.tube([0,.823,5.483],[0,.683,5.648],.035,iron,6)
}
function towPlane(g,A,detail,label){
 airframe(g,A,tug,2,detail)
 wing(g,A,12.436,.048,2.551,1.892,detail,orange,{end:.792,lift:.024,lights:true,label})
 wing(g,A,3.729,4.917,.961,1.154,detail,orange,{lift:.029,end:.69,tail:true})
 let B=A.compose(0,0,R)
 B.relief([[3.541,1.334],[3.943,1.598],[4.314,2.002],[4.813,2.238],[5.338,2.197],[5.671,1.976],[5.849,1.419],[5.831,.541],[5.416,.467]],.051,-.051,orange,-25)
 for(let s of [-1,1]){
    for(let v of [-.411,.622])A.tube([s*.44,.972,-.683],[s*3.576,2.49,v],.039,ink,6)
    for(let v of [-1.184,.633])A.tube([s*.373,.887,v],[s*.894,.282,-.823],.051,ink,6)
    tyre(g,A,s*.921,-.823,.286,detail)
    if(detail){
       let C=A.compose(s*.943,-.823,-s*R)
       C.disk(0,.286,.093,.149,orange,10,-25)
       C.disk(0,.286,.099,.071,alloy,8)
       registration(g,A,tug,s,2.976,.863,1.279,.261,label)
    }
 }
 A.tube([0,.477,5.091],[0,.137,5.414],.034,iron,5)
 tyre(g,A,0,5.419,.121,detail)
 propeller(g,A,1.566,-2.738,1.151,2,1.148,alloy,detail,true)
}
function transport(g,A,detail,label){
 airframe(g,A,biplane,3,detail)
 wing(g,A,18.176,.068,3.783,2.498,detail,blue,{end:.897,sweep:.098,lift:.193,lights:true,label})
 wing(g,A,14.265,.882,1.239,2.244,detail,blue,{end:.949,sweep:.166,lift:.382})
 wing(g,A,6.468,7.596,1.478,1.632,detail,blue,{end:.773,sweep:.392,lift:.156,tail:true})
 let B=A.compose(0,0,R)
 B.relief([[5.722,2.031],[6.215,2.439],[6.718,3.225],[7.232,3.679],[7.743,3.707],[8.329,3.502],[8.784,3.019],[9.063,2.266],[9.137,1.167],[8.782,1.034]],.097,-.097,white,-25)
 for(let s of [-1,1]){
    let F=A.compose(0,0,-s*R)
    if(detail)for(let z of [.118,1.008,1.851,2.754,3.593]){
       let h=2.624-.119*z
       const P=(r,a,q=.019)=>{
          let u=z-s*Math.cos(a)*r,y=h+r*Math.sin(a)
          return A.P(s*onHull(biplane,u,y,q),y,u)
       }
       for(let j=0;j<14;j++){
          let a=j*tau/14,b=a+tau/14
          g.quad(P(.246,a),P(.246,b),P(.213,b),P(.213,a),19,ink)
          g.tri(P(0,0,.033),P(.213,a),P(.213,b),-22,0x496579)
       }
    }
    F.panel(-s*8.006,2.691,.104,1.252,.199,red)
    F.panel(-s*8.006,2.887,.106,1.251,.194,white)
    if(detail)registration(g,A,biplane,s,5.234,1.578,1.963,.439,label)
    for(let v of [-.353,1.027])A.tube([s*5.673,1.571,v+.655],[s*6.034,3.871,v],.076,blue,6)
    for(let v of [-1.88,.563])A.tube([s*.806,1.413,v],[s*1.825,.408,-.987],.099,blue,7)
    A.tube([s*.536,1.226,-.869],[s*1.785,.458,-.992],.108,ink,7)
    tyre(g,A,s*1.871,-.978,.412,detail)
    if(!detail)continue
    for(let v of [-.376,1.017]){
       A.tube([s*5.679,1.536,v+.65],[s*1.052,3.686,v],.012,iron,4)
       A.tube([s*6.016,3.886,v],[s*.825,1.231,v+.745],.012,iron,4)
    }
    A.tube([s*5.673,1.571,.269],[s*6.034,3.871,1.027],.067,blue,6)
    A.tube([s*3.082,1.573,8.088],[s*.251,1.137,7.47],.044,alloy,5)
    if(s===-1){
       let edge=(z,h)=>[s*onHull(biplane,z,h,.029),h,z]
       for(let z of [2.364,3.163])for(let i=0;i<8;i++){
          let h=1.264+i*.212
          A.tube(edge(z,h),edge(z,h+.212),.017,iron,4)
       }
       for(let h of [1.264,2.96])A.tube(edge(2.364,h),edge(3.163,h),.017,iron,4)
       A.tube(edge(2.929,1.902),edge(3.091,1.902),.034,steel,4)
    }
 }
 A.tube([0,.792,7.947],[0,.181,8.365],.096,blue,6)
 tyre(g,A,0,8.373,.194,detail)
 propeller(g,A,2.23,-4.014,1.683,4,.67,alloy,detail,true)
}
// The actual apron spaces and headings were measured on the orthophoto.
// Aircraft in the open hangar and the liveries are representative.
const stands={
 9063:[[-83.162,-29.89,-1.413,3,'an2'],[-39.872,-40.521,.15,0,0,1],[-31.093,-39.711,-2.393,1,'puchacz'],[-30.65,-29.531,-.046,0,'cessna'],[-12.882,-34.117,-1.511,2,'yak'],[-7.435,-65.91,-R,0,0,2]],
 9062:[[-92.469,47.139,-1.407,2],[-94.637,64.157,-1.472,0,0,3],[-96.788,81.97,-1.485,0,0,4]]
}
export function aircraft(g,d,F,site,detail,shade){
 let base=g?.base,glass=g?.panes?.base
 for(let [x,z,t,k,id,scheme] of stands[site]||[]){
    let A=F.compose(x,z,t)
    if(!g){
       let [nose,tail,r,h,semi,H]=[[2.04,4.89,.52,2.57,5.074,2.196],[2.86,5.81,.441,2.047,8.293,1.341],[2.458,5.522,.617,2.612,6.117,2.55],[3.657,8.838,1.062,4.103,7.128,1.562]][k]
       let kind=k===1?'szybowiec':'samolot'
       segment(d,A,0,-nose,0,tail,r,kind,h)
       if(k===3||k===1){
          segment(d,A,-semi,k===1?.426:1,semi,k===1?.426:1,k===1?.428:.892,kind,H)
          segment(d,A,k===1?-1.553:-3.193,tail-.673,k===1?1.553:3.193,tail-.673,.315,kind,k===1?1.604:1.784)
       }
       for(let s of [-1,1]){
          if(k===0||k===2)segment(d,A,s*.428,-.593,s*1.858,-.224,.171,kind,H)
          if(k===3)segment(d,A,s*.812,-1.266,s*1.819,-.914,.383,kind,1.393)
       }
       if(k===0||k===2){
          let w=k===0?1.471:1.721
          segment(d,A,-w,tail-.562,w,tail-.562,.298,kind,k===0?1.392:1.176)
       }
       if(k!==1){
          // High wings clear cars. Low wings and loaded struts remain
          // solid. Field elevations here range from 70.0 to 70.3 m.
          let w=k===3?8.987:semi
          segment(d,A,-w,.13,w,.13,k===3?1.122:k===2?.801:.594,'skrzydło',k===3?.493:.026,70.15+(k===3?3.665:2.675))
          let span=k===3?1.37:.863
          segment(d,A,-span,-nose,span,-nose,.171,kind,h)
       }
       continue
    }
    g.base=ground(d,A,0,0,0)
    A.contact=(u,v)=>{
       let [X,,Z]=A.P(u,0,v)
       if(detail&&shade?.drape){
          let w=k===3?.441:.263,h=w*1.436
          shade.quad(A.P(u-w,.035,v-h),A.P(u+w,.035,v-h),A.P(u+w,.035,v+h),A.P(u-w,.035,v+h))
       }
       return d.drawY(X,Z)-.004
    }
    if(g.panes)g.panes.base=g.base
    ;[trainerPlane,sailplane,towPlane,transport][k](g,A,detail,id?d.gorzLabels[id]:null,scheme)
 }
 if(g){
    g.base=base
    if(g.panes)g.panes.base=glass
 }
}
