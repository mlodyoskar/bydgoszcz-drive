// Zakład Autobusowy, 8,283 m². Preserve the measured butterfly roofs,
// raised west lantern and six northlights, opening the through bays along
// the actual approach lanes on each side of the main service hall.
import {frame,along} from './masonry.js'
import {face,plane} from './shell.js'
import {paving} from './gorzHistoryLot.js'
import {vent} from './hospitals-fabric.js'
import {depot} from './gorzHistoryMzkYard.js'
const azure=0x57b8ff,deep=0x235083,white=0xe6e5de,gray=0xa9adae,
    tin=0x72818a,iron=0x38414a,amber=0xe7be27
const north=[-154.816,-143.84,-118.34],south=[-175.73,-159.11,-132.32]
const wallN=x=>42.2-(x+163.8)*.00742,wallS=x=>79.3-(x+212.2)*.00961
const half=2.61
const flat=(...a)=>a.map((p,i)=>i%2?p+2100:p-1200)
export function attachHall(d){
 let b=d.buildings[4733],p=b[3]
 b.pass=4.726
 b.origin=70
 b.supports=[
    [[...p.slice(0,36),...flat(-179.24,78.98,-179.24,57.16,-163.74,57.16),...p.slice(54)]],
    [[...flat(-109.97,78.318),...p.slice(38,54),...flat(-109.97,41.798)]]
 ]
 for(let [gates,fn,a,bx,sign] of [[north,wallN,-163.79,-109.97,1],[south,wallS,-179.24,-109.97,-1]]){
    let u=a
    for(let gate of [...gates,bx+half]){
       let U=gate-half
       if(U>u)b.supports.push([flat(u,fn(u),U,fn(U),U,fn(U)+sign*.314,u,fn(u)+sign*.314)])
       u=gate+half
    }
 }
}
function rectangular(g,A,x,y,w,h,detail,n=4,clear=false){
 let z=detail?-.193:.032,a=x-w*.5,b=x+w*.5
 if(detail){
    for(let u of [a,b])g.quad(A.P(u,y,z),A.P(u,y,0),A.P(u,y+h,0),A.P(u,y+h,z),19,deep)
    for(let v of [y,y+h])g.quad(A.P(a,v,z),A.P(b,v,z),A.P(b,v,0),A.P(a,v,0),19,gray)
 }
 let q=clear&&g.panes?g.panes:g
 q.quad(A.P(a,y,z),A.P(b,y,z),A.P(b,y+h,z),A.P(a,y+h,z),-22,clear?0x75889a:0x536677,n,1)
 if(detail){
    for(let i=0;i<=n;i++)A.box(a+w*i/n,y,z+.016,.055,h,.053,white)
    for(let v of [y,y+h])A.box(x,v-.035,z+.032,w+.054,.065,.09,white)
    A.box(x,y-.092,.016,w+.114,.084,.093,gray)
 }
}
function liftingGate(A,x,detail,open=true,w=half*2){
 for(let sign of [-1,1]){
    let u=x+sign*(w*.5+.106)
    A.box(u,-.812,-.121,.22,5.742,.463,deep)
    if(detail){
       A.box(u,-.658,.116,.169,2.025,.035,amber)
       for(let j=0;j<4;j++)A.poly([[u-.085,j*.362-.066,.14],[u+.085,j*.362+.07,.14],[u+.085,j*.362+.242,.14],[u-.085,j*.362+.105,.14]],iron)
       A.box(u,1.553,.136,.174,.322,.127,iron)
       A.disk(u,1.799,.204,.059,open?0x5c9258:0xc71b24,8,open?-26:-28)
    }
 }
 A.box(x,4.745,-.102,w+.482,.295,.441,deep)
 if(open){
    if(detail){
       A.box(x,4.846,-.422,w+.413,.294,.479,gray)
       A.box(x,4.824,-2.262,w+.172,.152,4.346,0x959698)
       A.poly([[x-w*.5,4.82,-.243],[x+w*.5,4.82,-.243],[x+w*.5,4.82,-4.413],[x-w*.5,4.82,-4.413]],gray)
       for(let i=0;i<6;i++)A.box(x,4.75,-.483-i*.702,w,.084,.052,tin)
    }
 }else{
    A.panel(x,-.623,.027,w,5.396,0xb5b8b9)
    A.panel(x,1.534,.043,w-.347,1.012,0x45596b,-22,4)
    if(detail){
       for(let i=0;i<10;i++)A.panel(x,.057+i*.516,.059,w,.045,tin)
       for(let i=1;i<4;i++)A.panel(x+w*(i*.25-.5),1.456,.061,.075,1.143,gray)
    }
 }
}
function throughWall(g,d,F,path,front,detail){
 let fn=front?wallN:wallS,dir=front?-1:1,doors=front?north:south
 let x=path.map(p=>p[0]+1200),l=Math.min(...x),r=Math.max(...x)
 const p=(u,v)=>F.P(u,v,fn(u))
 let edge=[p(l,-.811)]
 for(let x of doors)edge.push(p(x-half,-.811),p(x-half,4.756),p(x+half,4.756),p(x+half,-.811))
 edge.push(p(r,-.811),...path.filter(p=>p[1]>2).sort((a,b)=>b[0]-a[0]).map(([x,y])=>p(x+1200,y)))
 let windows=[],n=Math.round((r-l)/6.089)
 for(let i=0;i<n;i++){
    let u=l+(r-l)*(i+.5)/n,w=(r-l)/n-.781
    let A=F.compose(u,fn(u),Math.atan(front?-.00742:-.00961)+(front?Math.PI:0))
    rectangular(g,A,0,5.636,w,1.147,detail,4,u>-163.3&&u< -110.1)
    if(detail)windows.push([p(u-w*.5,5.636),p(u+w*.5,5.636),p(u+w*.5,6.783),p(u-w*.5,6.783)])
 }
 face(g,[edge,...windows],-32,azure,2.528,4.325)
 let start=front?-163.714:-179.23,stop=-110.12
 for(let x of [...doors,stop+half]){
    let end=x-half,w=end-start,u=(end+start)*.5
    let B=F.compose(u,fn(u),Math.atan(front?-.00742:-.00961)+(front?Math.PI:0))
    // Separate lining inside, with a washable two-colour skirting and
    // exposed ribs between doors. Even the underside is solid geometry.
    B.panel(0,-.791,-.309,w,5.495,0xc0c6c3,-37,w/3.961,1.42)
    B.panel(0,-.243,-.329,w,1.414,0x557483)
    B.panel(0,1.17,-.342,w,.101,0x394d5d)
    B.panel(0,-.61,.043,w,.868,0x8c9191)
    if(detail&&w>2.361){
       let n=Math.max(1,Math.floor(w/4.031))
       for(let j=0;j<n;j++){
          let v=(j-(n-1)*.5)*w/n
          B.box(v,-.582,-.344,.191,5.782,.206,tin)
          B.box(v,1.734,-.489,.402,.418,.105,0xc24c3f)
          B.panel(v,1.817,-.553,.146,.281,white)
       }
    }
    start=x+half
 }
 for(let x of doors){
    let A=F.compose(x,fn(x),Math.atan(front?-.00742:-.00961)+(front?Math.PI:0))
    liftingGate(A,0,detail)
    if(detail)A.panel(0,5.133,.054,2.107,.369,0xeeeeee,d.gorzLabels.service)
 }
 if(!front){
    for(let x of [-189.58,-89.411,-80.27,-72.312]){
       let A=F.compose(x,fn(x),-.00961)
       liftingGate(A,0,detail,false,4.958)
    }
 }
 if(detail){
    for(let x=l+.226;x<r;x+=12.021){
       let u=x+1.923
       if(u>=r||doors.some(gate=>Math.abs(u-gate)<2.94))continue
       F.pole(u,-.322,fn(u)+dir*.118,7.218,.078,.078,tin,7)
    }
 }
}
// The driven interior retains support depth, opaque end walls, crane
// beams and strips of daylight where the six roof monitors rise.
function interior(g,d,F,detail){
 let barriers=[[-179.24,79,-179.24,57.16],[-179.24,57.16,-163.74,57.16],[-163.74,57.16,-163.8,42.2],[-109.97,41.798,-109.97,78.318]]
 for(let [x,z,X,Z] of barriers){
    let A=F.compose((x+X)*.5,(z+Z)*.5,Math.atan2(Z-z,X-x)),w=Math.hypot(X-x,Z-z)
    A.panel(0,-.821,0,w,5.006,0xb5b4ab,-37,w/3.6,1.448)
    A.panel(0,4.173,0,w,4.377,0x747c82,-32,w/4.721,1.116)
    A.panel(0,.026,-.036,w,1.177,0x677985)
    A.panel(0,1.19,-.042,w,.147,deep)
 }
 for(let z of [43.717,53.647,66.838,77.136]){
    let l=z>58?-179.24:-163.74,w=-109.97-l,c=l+w*.5
    F.box(c,4.863,z,w,.229,.231,iron)
    if(!detail)continue
    F.box(c,6.693,z,w,.186,.212,iron)
    let n=2*Math.ceil(w/4.65)
    for(let i=0;i<n;i++){
       let u=l+w*i/n,U=l+w*(i+1)/n
       F.tube([u,i%2?6.787:5.019,z],[U,i%2?5.019:6.787,z],.086,tin,4)
    }
    for(let i=0;i<4;i++){
       let x=l+w*(i+.5)/4
       F.box(x,4.799,z+.217,2.237,.139,.374,gray)
       F.box(x,4.757,z+.23,2.086,.092,.274,white,-19)
    }
 }
 if(!detail)return
 // Travelling bridge cranes span the two workshop aisles. Their lower
 // chords and unloaded trolleys stay above the surveyed gate clearances.
 for(let [z,x] of [[48.176,-152.092],[71.268,-133.754]]){
    let A=F.compose(-136.872,z),w=53.731
    for(let s of [-1,1]){
       A.box(0,5.543,s*.565,w,.495,.133,0xd78f32)
       for(let y of [5.521,6.011])A.box(0,y,s*.565,w,.103,.313,amber)
       A.box(s*(w*.5-.712),5.113,0,1.56,.52,1.807,0x504f4a)
    }
    let B=F.compose(x,z)
    B.box(0,5.316,0,2.317,.486,1.69,0xb97721)
    B.box(0,5.173,0,1.135,.24,1.051,iron)
    for(let i=0;i<5;i++){
       let u=-1+i*.429
       B.poly([[u,5.341,-.852],[u+.21,5.341,-.852],[u+.402,5.743,-.852],[u+.193,5.743,-.852]],iron)
    }
    let [u,,v]=F.P(x,0,z)
    ;(g.bulbs??=[]).push({x:u,z:v,y:g.base+4.659,old:false,radius:14.798,strength:.752})
 }
 for(let x of [-154.816,-143.84,-118.34]){
    let goal=x< -150?-159.11:x< -130?-132.32:-132.32
    for(let s of [-1,1]){
       let u=x+s*1.791,U=goal+s*1.791
       paving(g,d,F,u,32.6,u,46.6,.096,19,amber,.042,1.669)
       paving(g,d,F,u,46.6,U,73.43,.096,19,amber,.042,1.684)
       paving(g,d,F,U,73.43,U,85.36,.096,19,amber,.042,1.694)
    }
 }
 for(let z of [50.431,62.772,71.5]){
    F.box(-110.187,-.543,z,.456,2.326,3.473,tin)
    for(let i=0;i<5;i++){
       F.box(-110.416,.216+i*.294,z,.086,.238,3.328,i<2?deep:0xbe5c3a)
       F.box(-110.494,.321+i*.294,z,.054,.037,2.631,gray)
    }
 }
}
function gable(g,F,wall,detail,annex){
 let outer=wall[0].map(([x,y,z])=>[x,y===0?-.834:y,z]),n=plane(outer),k=Math.hypot(n[0],n[2])
 if(k<.1)return face(g,[outer],-32,azure,3.267)
 let xs=outer.map(p=>p[0]),zs=outer.map(p=>p[2]),Y=outer.map(p=>p[1])
 let x=(Math.min(...xs)+Math.max(...xs))*.5,z=(Math.min(...zs)+Math.max(...zs))*.5
 let A=frame(g,x,z,Math.atan2(-n[0],n[2]))
 let width=Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...zs)-Math.min(...zs))
 let lantern=Math.min(...Y)>7.1&&Math.max(...Y)>10.4
 let high=Math.min(...Y)<1&&Math.max(...Y)>6.7&&!annex
 let holes=[]
 if(width>5.772&&(lantern||high||annex)){
    let y=lantern?8.3:annex?3.869:5.576,h=lantern?1.896:annex?1.034:1.168
    if(annex&&Math.max(...Y)<5.715)y=1.617
    if(annex&&Math.min(...Y)>1)return face(g,[outer],-32,azure,3.498)
    let count=Math.max(1,Math.round(width/(lantern?3.16:6.043)))
    for(let i=0;i<count;i++){
       let u=width*((i+.5)/count-.5),w=width/count-(lantern?.181:.829)
       if(!annex&&!lantern&&x+1200< -215&&z>2131)continue
       if(annex&&z>2060&&Math.abs(u)<3.15)continue
       rectangular(g,A,u,y,w,h,detail,lantern?2:4)
       if(detail)holes.push([A.P(u-w*.5,y),A.P(u+w*.5,y),A.P(u+w*.5,y+h),A.P(u-w*.5,y+h)])
    }
 }
 face(g,[outer,...holes],-32,annex?0xcad4da:azure,2.528,4.789)
 if(Math.min(...Y)<1&&width>3.575){
    A.panel(0,-.723,.054,width,.975,0x716f69,53,width/2.771,.351)
    if(detail&&width>=8){
       A.pole(width*.5-.216,-.553,.161,Math.max(...Y)-.071,.086,.086,gray,6)
    }
 }
 if(detail)for(let i=0,j=outer.length-1;i<outer.length;j=i++){
    let a=outer[j],b=outer[i]
    if(a[1]>2&&b[1]>2&&Math.abs(a[1]-b[1])<2)g.bar(a,b,.086,gray,4)
 }
}
export function hall(g,d,b,detail){
 let F=depot(g),mesh=d.shape(b),annex=b.index===5750
 for(let roof of mesh.roof){
    let n=plane(roof[0]),sky=!annex&&Math.abs(n[1])<.88
    let m=annex?0xcbd1d7:sky?0x9cadbd:0x898c8b
    face(g.panes&&sky?g.panes:g,roof,sky?-22:annex?-32:53,m,sky?8.41:4.842)
    if(detail&&sky){
       let pts=roof[0]
       for(let i=0,j=pts.length-1;i<pts.length;j=i++)g.bar(pts[j],pts[i],.076,iron,4)
       if(pts.length===4){
          let l=Math.hypot(...pts[0].map((p,i)=>p-pts[1][i]))>5?0:1
          let p=(a,b,t)=>pts[a].map((v,i)=>v+(pts[b][i]-v)*t)
          for(let j=1;j<5;j++)g.bar(p(l,l+1,j/5),p((l+3)%4,l+2,j/5),.041,tin,4)
       }
    }
 }
 for(let wall of mesh.walls){
    let z=wall[0].map(p=>p[2]-2100),x=wall[0].map(p=>p[0]),span=Math.max(...x)-Math.min(...x)
    let gate=!annex&&span>74&&Math.min(...z)>41
    if(gate)throughWall(g,d,F,wall[0],Math.max(...z)<50,detail)
    else gable(g,F,wall,detail,annex)
 }
 if(annex){
    let A=F.compose(-124.434,-34.326,-.003)
    liftingGate(A,0,detail,false)
    for(let u of [-8.406,8.406])liftingGate(A,u,detail,false,4.954)
    return
 }
 interior(g,d,F,detail)
 for(let i=0;i<6;i++){
    let A=F.compose(-215.994,35.371+6.01*i,1.152)
    A.panel(0,1.414,.138,3.571,1.421,0x526576,-22,3)
    if(detail){
      for(let u of [-1.794,-.612,.612,1.794])A.panel(u,1.398,.159,.059,1.444,white)
      for(let y of [1.414,2.84])A.panel(0,y-.026,.165,3.666,.078,white)
    }
 }
 if(!detail)return
 for(let x of [-208.273,-168.391,-73.048])for(let i=0;i<6;i++){
    let z=(x< -80?5.764:22.258)+(x< -80?12.144:9.481)*i
    vent(F,x,8.147,z,.317)
 }
 for(let z of [45.117,73.689])for(let x of [-152.384,-136.02,-110.119,-101.124])vent(F,x,8.222,z,.387)
}
