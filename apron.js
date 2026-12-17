import {lay} from './masonry.js'
import {TAU,lerp,clamp} from './util.js'
import {lettering} from './villaText.js'
// Two parked, fictional regional airliners. All surfaces are swept sections,
// from the intake lips and thrust cones to the airfoil and cockpit eyebrow.
const cream=0xf5f2e7,tire=0x1e1f23,glass=0x1c344b,chrome=0xc4c9ca,steel=0x75797c
const night=0x102345,red=0xe6382b,yellow=0xffbb27,blu=0x146e9b,cyan=0x54cdd8
const stands=[[21.468,-76.803,false],[-68.259,-77.424,true]]
function shell(g,F,axis,sections,n=24){
 const {P}=F
 let vertex=([a,b,r],t)=>P(axis+r*Math.sin(t),b+r*Math.cos(t),a)
 for(let i=1;i<sections.length;i++){
    let left=sections[i-1],right=sections[i],m=right[3],k=right[4]||19
    for(let j=0;j<n;j++){
       let a=j/n*TAU,b=(j+1)/n*TAU
       g.quad(vertex(left,a),vertex(left,b),vertex(right,b),vertex(right,a),k,typeof m==="function"?m(Math.cos((a+b)*.5),j,n):m)
    }
 }
}
function tyres(F,x,y,z,r,dx,detail,n=2){
 for(let side of n===1?[0]:[-1,1]){
    let v=x+side*dx*.63
    F.tube([v-dx*.46,y,z],[v+dx*.46,y,z],r,tire,detail?14:7)
    if(!detail)continue
    for(let s of [-1,1]){
       let p=v+s*dx*.46
       F.tube([p,y,z],[p+s*.037,y,z],r*.547,steel,11)
       F.tube([p+s*.03,y,z],[p+s*.066,y,z],r*.38,chrome,9)
       F.tube([p+s*.046,y,z],[p+s*.081,y,z],r*.21,tire,8)
    }
 }
}
function turbine(g,F,x,y,z,detail){
 const {tube,disk}=F,n=detail?30:14
 shell(g,F,x,[
  [z-2,y,.011],[z-1.773,y,.235,steel],[z-1.349,y,.399,0x353434],[z-1.35,y,.63,0x141419],
  [z-.784,y,.778,steel],[z-.822,y,.99,0x1c2736],[z-.168,y,1.103,night],[z+1.106,y,1.145,night],
  [z+1.39,y,1.098,chrome,-25],[z+1.551,y,1.036,chrome,-25],[z+1.594,y,.968,chrome,-25],
  [z+1.55,y,.938,chrome,-25],[z+1.028,y,.895,0x454954],[z+1.019,y,.033,tire]
 ],n)
 if(detail)for(let j=0;j<20;j++){
    const L=(da,r,t=1.069)=>[x+Math.sin(j/20*TAU+da)*r,y+Math.cos(j/20*TAU+da)*r,z+t]
    F.poly([L(0,.121),L(.149,.512,1.161),L(.104,.871),L(.318,.872),L(.287,.474,1.087),L(.187,.12)],0x515965,-25)
 }
 shell(g,F,x,[[z+1.052,y,.184],[z+1.255,y,.106,steel],[z+1.31,y,.014,chrome]],12)
 disk(x,y,z+1.337,.047,cream,8)
}
function screw(g,F,x,y,z,detail){
 let n=detail?24:12
 shell(g,F,x,[[z-4.612,y,.02],[z-4.226,y,.342,steel],[z-3.23,y,.508,night],[z+.826,y,.62,blu],[z+1.292,y,.53,cream],[z+1.49,y,.444,chrome],[z+1.585,y,.078,night]],n)
 for(let i=0;i<6;i++){
    let t=i*TAU/6+.174
    const L=(u,a)=>[x+Math.sin(t)*u+Math.cos(t)*a,y+Math.cos(t)*u-Math.sin(t)*a,z+1.662+.416*a]
    F.poly([L(.132,-.04),L(1.598,-.209),L(1.887,-.17),L(1.858,.028),L(1,.132),L(.342,.082)],tire)
    F.poly([L(1.899,-.173),L(1.933,-.096),L(1.896,.008),L(1.851,.039),L(1.845,-.17)],yellow)
 }
 shell(g,F,x,[[z+1.566,y,.299],[z+1.831,y,.226,steel],[z+2.023,y,.018,chrome]],n)
}
function wing(g,F,s,sections,detail,mark=night){
 // Stations are span, leading edge, chord, height and thickness.
 let get=([span,z,c,y,h],f)=>F.P(s*span,y+f[1]*h,z-c*f[0])
 const poly=[[0,-.061],[.022,.19],[.123,.43],[.339,.55],[.633,.366],[.816,.209],[1,0],[.707,-.194],[.266,-.45],[.064,-.311],[0,-.061]]
 for(let j=1;j<sections.length;j++){
    let l=sections[j-1],r=sections[j]
    for(let i=1;i<poly.length;i++){
       let p=poly[i-1],q=poly[i],m=i<3?chrome:i===6?0x999e9d:i<7?0xc0c5c6:0x9ca5ab
       g.quad(get(l,p),get(r,p),get(r,q),get(l,q),i<3?-25:19,m)
    }
    if(!detail)continue
    for(let i of [2,5])g.bar(get(l,poly[i]),get(r,poly[i]),.013,steel,4)
    for(let v of [.33,.667,1]){
       let p=l.map((z,i)=>lerp(z,r[i],v))
       g.bar(get(p,[.622,.01]),get(p,[1.077,-.37]),.102,chrome,6)
    }
 }
 let end=sections.at(-1),[span,z,c,y]=end
 g.bar(get(end,[.013,0]),get(end,[.331,0]),.071,s>0?0xfd5736:0x96edab,6)
}
function aircraft(g,F,d,turboprop,detail){
 const {box,poly,pole,tube}=F
 let lean=turboprop,sc=lean?.704:1,m=lean?blu:night,w=lean?cyan:yellow
 let height=lean?2.395:3.119,R=1.934*sc,Y=t=>height+t*sc
 const paint=u=>u<-.586?m:u<-.488?w:u<-.412?m:cream
 const body=[[-18.79,.673,.012],[-18.422,.622,.243,steel],[-17.361,.586,.474,m],[-15.026,.472,.949,m],[-11.357,.166,1.569,paint],[-9.462,.026,1.898,paint],[-7.785,0,1.934,paint],[11.643,0,1.934,paint],[13.213,-.032,1.902,paint],[14.437,-.165,1.738,paint],[15.725,-.413,1.442,paint],[16.512,-.511,1.165,paint],[17.31,-.553,.937,paint],[18.045,-.552,.614,paint],[18.459,-.462,.348,paint],[18.672,-.368,.031,cream]]
 shell(g,F,0,body.map(([z,y,r,t])=>[sc*z,Y(y),r*sc,t]),detail?44:22)
 let L=(s,p)=>[s*p[0]*sc,Y(p[1]),p[2]*sc]
 for(let s of [-1,1]){
    // Glazing sections follow the changing nose radius.
    const wind=(z,a)=>{
      let k=body.findIndex(section=>section[0]>=z),[z1,h1,r1]=body[k-1],[z2,h2,r2]=body[k]
      let e=(z-z1)/(z2-z1),h=lerp(h1,h2,e),r=lerp(r1,r2,e)+.022
      return L(s,[r*Math.sin(a),h+r*Math.cos(a),z])
    }
    function wrap(left,right){
      const N=4
      for(let j=0;j<N;j++)for(let k=0;k<N;k++){
         const pt=(u,v)=>{
           let [w,b,z,c]=left.map((q,i)=>lerp(q,right[i],u))
           return wind(lerp(w,z,v),lerp(b,c,v))
         }
         const a=pt(j/N,k/N),b=pt((j+1)/N,k/N),c=pt((j+1)/N,(k+1)/N),r=pt(j/N,(k+1)/N)
         g.quad(F.P(...a),F.P(...b),F.P(...c),F.P(...r),-21,glass)
         if(k===0)tube(a,b,.016*sc,steel,4)
         if(j===0)tube(a,r,.022*sc,steel,4)
         if(k===N-1)tube(r,c,.018*sc,steel,4)
         if(j===N-1)tube(b,c,.015*sc,steel,4)
      }
    }
    wrap([15.372,.033,16.142,.035],[15.027,.61,15.77,.679])
    wrap([14.969,.659,15.719,.721],[14.346,.984,14.569,1.173])
    wrap([14.274,1.009,14.463,1.214],[13.288,1.082,13.418,1.369])
    const S=F.compose(s*R,0,-s*Math.PI*.5)
    let points=(x,v,w,h)=>[[-.5,-.257],[-.391,-.421],[-.212,-.5],[.212,-.5],[.391,-.421],[.5,-.257],[.5,.257],[.391,.421],[.212,.5],[-.212,.5],[-.391,.421],[-.5,.257]].map(([u,y])=>[x+u*w,v+y*h])
    for(let i=0;i<31;i++){
      if(lean&&i%3===0)continue
      const x=-s*(-8.242+i*.614)
      if(detail){
       const w=lean?.436:.321
       for(let [W,H,d,c,k] of [[w+.072,.526,.026,chrome,19],[w,.455,.041,glass,-21]]){
         let contour=points(x,.286,W,H).map(([v,h])=>[v*sc,Y(h),d*sc+Math.sqrt(R*R-(h*sc)**2)-R])
         S.poly(contour,c,k)
       }
      }else S.box(x*sc,Y(.103),0,.237*sc,.382*sc,.064,glass)
    }
    for(let u of [-9.004,11.132]){
       let door=points(-s*u,-.029,.927,1.986).map(([v,h])=>[v*sc,Y(h),Math.sqrt(R*R-(h*sc)**2)-R+.024])
       for(let i=0;i<door.length;i++)S.tube(door[i],door[(i+1)%door.length],.023*sc,steel,4)
       S.box(-s*u*sc,Y(.194),.023,.139*sc,.244*sc,.026,glass)
       S.box(-s*u*sc,Y(-.117),.021,.363*sc,.048*sc,.033,steel)
    }
    if(detail){
       lettering(g,S,lean?"BRDA":"KUJAWY",-s*6.51*sc,Y(.679),-.095*sc,.469*sc,m,.026,m,19,4.047*sc)
       S.box(-s*10.224*sc,Y(.362),.031,.422*sc,.143*sc,.022,0xd6313a)
       S.box(-s*10.224*sc,Y(.509),.023,.422*sc,.132*sc,.022,cream)
    }
    // Main planes in high- and low-wing configurations, then horizontal tail.
    if(lean){
       wing(g,F,s,[[.28,2.067,3.319,3.574,.462],[6.727,2.016,3.018,3.734,.329],[13.796,1.24,1.698,4.025,.201]],detail)
       screw(g,F,4.842*s,2.758,2.016,detail)
       box(4.842*s,2.772,-.373,.866,1.072,2.975,cream)
    }else{
       wing(g,F,s,[[.992,4.759,9.156,2.105,.897],[6.227,2.402,5.91,2.364,.674],[12.813,-.84,3.596,3.091,.373],[17.068,-2.962,1.578,3.892,.206],[17.492,-3.228,1.526,4.241,.111]],detail)
       let W=F.compose(s*17.331,0,s*Math.PI*.5)
       W.relief([[s*-3.059,4.048],[s*-4.159,6.45],[s*-4.762,6.631],[s*-4.591,4.007]],-.11,.201,m)
       W.poly([[s*-3.562,4.497,.211],[s*-4.158,6.183,.211],[s*-4.653,6.421,.211],[s*-4.053,4.386,.211]],w)
       turbine(g,F,s*5.741,1.705,4.072,detail)
       box(s*5.741,2.269,2.483,.546,.671,3.631,0xc0c3c4)
    }
    const ht=lean?Y(7.86):Y(.812)
    wing(g,F,s,[[.191,-11.955*sc,5.199*sc,ht,.527*sc],[6.913*sc,-16.089*sc,1.846*sc,ht+.971*sc,.194*sc]],detail)
 }
 const fin=F.compose(0,0,Math.PI*.5)
 let tip=lean?8.266:8.671
 fin.relief([[-8.84,Y(1.179)],[-11.723,Y(2.782)],[-15.073,Y(tip-.244)],[-15.643,Y(tip)],[-17.867,Y(tip)],[-17.728,Y(1.063)],[-14.024,Y(.716)]].map(([x,y])=>[x*sc,y]),-.134*sc,.134*sc,m)
 for(let s of [-1,1]){
    fin.poly([[-10.262,Y(1.395)],[-12.331,Y(2.715)],[-16.738,Y(7.994)],[-17.748,Y(8.165)],[-16.234,Y(5.683)],[-13.359,Y(2.155)]].map(([x,y])=>[x*sc,y,s*.139*sc]),w)
    fin.poly([[-17.712,Y(4.79)],[-15.848,Y(2.42)],[-17.685,Y(3.616)]].map(([x,y])=>[x*sc,y,s*.141*sc]),cream)
 }
 for(let [x,z,r] of [[0,14.19,.336],[-(lean?2.469:3.074),-1.963,.492],[(lean?2.469:3.074),-1.963,.492]]){
    x*=sc;z*=sc;r*=lean?.788:1
    let [u,,v]=F.P(x,0,z),y=d.drawY(u,v)-g.base
    pole(x,y+r,z,1.989-r,.111,.149,steel,8)
    tube([x,y+r,z],[x*.471,1.731,z-1.282],.075,chrome)
    tyres(F,x,y+r*.966,z,r,.354*sc,detail)
    if(detail)for(let s of [-1,1])box(x,y,z+s*r,.954*sc,.165,.211,yellow)
 }
 pole(0,Y(1.903),1.439,.135,.119,.078,red,8,-20)
}
function groundService(g,F,d,detail){
 const {box,tube,pole}=F
 let height=(x,z)=>{let [u,,v]=F.P(x,0,z);return d.drawY(u,v)-g.base}
 let sy=height(-6.191,11.132)
 // Telescoping passenger stairs. Each tread has a return and a handrail.
 box(-6.209,sy+.308,11.132,7.511,.32,1.917,steel)
 for(let i=0;i<13;i++){
    let x=-8.79+i*.455,y=lerp(sy,2.117,(i+1)/13)
    box(x,y-.18,11.132,.49,.185,1.721,cream)
    if(detail)box(x-.22,y-.059,11.132,.065,.067,1.714,yellow)
 }
 for(let s of [-1,1]){
    let z=11.132+.853*s
    tube([-8.967,sy+.051,z],[-3.036,2.018,z],.086,steel,4)
    tube([-8.969,sy+1.086,z],[-3.056,3.051,z],.041,chrome,6)
    tube([-3.056,3.051,z],[-1.954,3.051,z],.044,chrome,6)
    if(detail)for(let k=0;k<=8;k++){
       pole(lerp(-8.957,-3.051,k/8),lerp(sy,2.011,k/8),z,1.066,.034,.034,steel,5)
    }
    pole(-3.178,sy+.13,z,1.977,.106,.112,chrome,7)
    for(let x of [-7.453,-4.034]){
       let y=height(x,z)+.33
       tube([x,y,z-.18],[x,y,z+.18],.334,tire,10)
       tube([x,y,z-.197],[x,y,z+.199],.196,steel,10)
    }
 }
 box(-2.452,2.033,11.132,1.066,.112,1.752,steel)
 for(let i=0;i<4;i++){
    let x=11.042,z=4.799+i*3.189,y=height(x,z)
    box(x,y+.293,z,1.899,.291,2.699,steel)
    box(x,y+.586,z,1.787,1.312,2.471,i===0?yellow:cream)
    box(x,y+1.885,z,1.916,.129,2.721,chrome)
    if(i===0){
       box(x,y+1.213,z+.569,1.807,.683,1.364,glass,-21)
       box(x,y+.661,z+1.189,1.69,.418,.426,yellow)
    }
    for(let s of [-1,1]){
       for(let dz of [-.898,.896])tyres(F,x+.897*s,y+.286,z+dz,.286,.213,detail,1)
       if(!detail)continue
       if(i!==0){
         box(x+.905*s,y+.799,z,.041,.849,2.117,blu)
         for(let j=0;j<7;j++)box(x+.932*s,y+.819,z-1+j*.33,.039,.824,.017,night)
       }
       tube([x+s*.21,y+.429,z+1.36],[x,y+.354,z+1.971],.038,steel,5)
    }
 }
}
export function aircraftParking(g,P,d,detail){
 const prev=g.base
 const line=(u,v,U,V,w,t,m,k=19,r=3.951,q=1.821)=>{
   let [x,,z]=P.P(u,0,v),[X,,Z]=P.P(U,0,V)
   lay(g,d,x,z,X,Z,w,t,k,m,r,q)
 }
 // Large concrete slabs on the apron terminate at the surveyed limit of the taxilane.
 line(-98.791,-73.47,42.807,-74.465,61.442,.047,0xcecec6,53,6.664,detail?1.983:4.554)
 if(detail){
    for(let x=-97.85;x<43;x+=6.571)line(x,-43.532,x,-104.942,.031,.069,0x67696b)
    for(let z=-49.377;z>-103.315;z-=6.848)line(-98.789,z,42.743,z-.992,.031,.068,0x67696b)
 }
 for(let [x,z,x1,x2] of [[21.47,-76.81,1.187,40.272],[-20.74,-78.073,-42.802,.814],[-68.259,-77.424,-93.744,-43.588]]){
    line(x,z+14.52,x,-111.93,.222,.082,yellow)
    line(x-2.565,z+14.52,x+2.565,z+14.52,.184,.086,yellow)
    line(x-1.819,z+12.095,x+1.819,z+12.095,.177,.088,yellow)
    line(x1,-103.919,x1,-50.27,.125,.082,red)
    line(x1,-50.27,x2,-50.27,.128,.081,red)
    line(x2,-50.27,x2,-103.919,.134,.082,red)
    if(detail)for(let i=0;i<13;i++)line(x1,-101.613+i*3.992,x1,-99.612+i*3.992,.158,.092,cream)
 }
 line(-98,-45.193,42.9,-46.17,.214,.091,cream)
 for(let [x,z,regional] of stands){
    const F=P.compose(x,z)
    let [u,,v]=F.P(0,0,0)
    g.base=d.drawY(u,v)+.056
    aircraft(g,F,d,regional,detail)
    if(!regional)groundService(g,F,d,detail)
 }
 g.base=prev
}
export function attachAircraft(d,P){
 for(let [x,z,regional] of stands){
   let F=P.compose(x,z)
   const guard=(l,t,L,T,r,kind="samolot")=>{
      let [x,,z]=F.P(l,0,t),[X,,Z]=F.P(L,0,T)
      d.obstacle({x,z,X,Z,r,kind})
   }
   if(regional){
      guard(0,11.644,0,-8.029,1.208)
      for(let s of [-1,1]){
         guard(4.84*s,-1.587,4.84*s,3.906,.586)
         guard(1.686*s,-1.622,1.697*s,-1.351,.422)
      }
   }else{
      guard(0,16.79,0,-12.131,1.639)
      for(let s of [-1,1]){
         guard(s*5.737,2.271,s*5.737,5.64,1.133)
         guard(s*1.217,.643,s*6.615,.127,2.088)
         guard(s*3.098,-2.262,s*3.099,-1.796,.522)
      }
      guard(-8.749,11.135,-2.25,11.135,.91,"schody")
      guard(11.04,4.396,11.04,14.894,.983,"wózek")
   }
 }
}
