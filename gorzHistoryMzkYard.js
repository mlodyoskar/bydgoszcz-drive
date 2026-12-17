// The surveying axes on the bus apron differ from game north by .81°.
// Paving lives in the terrain mask, keeping puddles, tyre grip and the
// drivable surface on the same triangles as Inowrocławska.
import {frame} from './masonry.js'
import {vehicleBounds} from './motors.js'
import {hash} from './util.js'
import {line,ground,paving,park} from './gorzHistoryLot.js'
import {schoolLamp} from './gorzHistoryOutdoors.js'
import {buses} from './gorzHistoryMzkBus.js'
const PI=Math.PI,R=PI/2
const zinc=0x9ea5a8,iron=0x60696c,white=0xe6e5df,dark=0x2a2a27,yellow=0xf5c62a,mark=0xc6c5b7
const asphalt='#ff0000',concrete='#00ff00'
export const depot=g=>frame(g,-1200,2100)
const lot=g=>frame(g,-1200,2100,-.01412)
// Shallow overhead volumes exist in the column lookup only. They are
// tested against aircraft and camera height, with no solid at road level.
// Each tilted PV plane uses four collision bands, within 13 cm of the skin.
export function overhead(d,F,u,v,U,V,origin,pass,h,opposite=v){
 let ring=[],l=Infinity,t=l,r=-l,b=-l
 for(let [a,c] of [[u,v],[U,opposite],[U,V],[u,V]]){
   let [x,,z]=F.P(a,0,c)
   ring.push(x,z)
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z)
 }
 let q=[4,h*10,1,ring]
 q.origin=origin;q.pass=pass;q.bounds=[l,t,r,b]
 d.cover(l-4,t-4,r+4,b+4,c=>c.houses.push(q))
}
export function surfacePatch(d,F,ring,paving=asphalt){
 let p=[],l=1e6,t=1e6,r=-1e6,b=-1e6
 for(let i=0;i<ring.length;i+=2){
    let [x,,z]=F.P(ring[i],0,ring[i+1])
    p.push(x,z)
    l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z)
 }
 let a=[6,p,[],[p.length/2]]
 a.bounds=[l,t,r,b]
 a.paving=paving
 d.cover(l-4,t-4,r+4,b+4,c=>c.land.push(a))
}
function apron(d){
 const F=depot(null),A=lot(null)
 // The loop behind the repair hall, west yard, pump apron and two
 // bus gates. Leave the public shopping centre plot to the north intact.
 surfacePatch(d,F,[-248,73,-231,16,-216,-32,-207,-59,-104,-59,-90,-50,-77,-39,-60,-34,-22,-34,-22,-89,-14,-103,-8,-113,16,-113,16,-73,90,-73,92,-111,150,-111,150,-76,140,-68,148,-61,195,-61,200,-67,202,-112,205,-127,210,-127,211,-110,221,-110,222,-135,229,-135,231,-95,226,-73,210,-45,161,52,124,123,108,151,98,152,-103,127,-103,114,-109,108,-223,106,-238,99,-246,88])
 surfacePatch(d,F,[200,-113,205,-128,205,-153,211,-153,211,-110])
 surfacePatch(d,F,[220,-106,221,-152,228,-152,231,-108])
 surfacePatch(d,F,[-207,-57,-150,-57,-117,-43,-96,-61,-93,-82,-36,-82,-9,-110,-7,-43,-77,-22,-124,-16,-199,-24])
 surfacePatch(d,F,[-96,-80,-44,-80,-46,-49,-90,-49],concrete)
 surfacePatch(d,F,[92,-111,131,-113,151,-117,170,-115,169,-77,142,-70,93,-75],concrete)
 surfacePatch(d,F,[126,-109,129,-150,137,-150,138,-111])
 surfacePatch(d,F,[136,-103,140,-117,170,-117,168,-96],concrete)
 surfacePatch(d,F,[140,-87,172,-85,173,-60,138,-60],concrete)
 surfacePatch(d,F,[-161.9,42,-112.6,42,-112.6,79,-161.9,79],concrete)
 surfacePatch(d,A,[-46,-22,188,-22,182,-16,171,-14,-44,-14],concrete)
 for(let [x,z,z1] of [[-16.76,.7,91.05],[27.83,1.05,97.68]]){
    surfacePatch(d,A,[x-12.5,z,x+12.5,z,x+12.5,z1,x-12.5,z1],concrete)
 }
}
// A restored yellow and blue articulated bus closes the diagonal row to
// the west. Eleven short electrics share twelve fixed chargers.
const electricZ=i=>2.072+(i+.5)*3.523
const west=[[-204.1,-48.3,.331+PI,1],[-199.7,-48.3,.331+PI,2],[-194.9,-48.3,.331+PI,1],[-186.2,-48.3,.477+PI,1],[-180.1,-48.3,.709+PI,2],[-174.4,-48.3,.709+PI,2],[-165.2,-48.3,.805+PI,3],[-159.1,-48.3,.805+PI,2],[-87.214,28.226,PI,2]]
const fleet=Array.from({length:11},(_,i)=>[-19.696,electricZ(i===9?21:i===10?23:2*i),-R,0])
for(let i of [0,1,3,4,8,10,11,12,17,18,19,21,24])fleet.push([28.7,2.117+(i+.5)*3.749,i%3?-R:R,i%4?1:2])
for(let i of [0,1,2,4,8,9,10,11,16,19,23,26]){
   let z=2.781+(i+.5)*3.781
   if(i%3)fleet.push([79.311,z,-R,2],[65.919,z,-R,2])
   else fleet.push([72.708,z,R,1])
}
const east=[[120.112,106.811,-R,1],[117.419,110.457,-R,2],[167.863,-44.047,-R,2],[181.339,-44.047,-R,2]]
const cars=[[95.85,-109.34,PI,0],[104.42,-109.39,PI,1],[107.17,-109.49,PI,2],[112.36,-109.3,PI,1],[126.1,-109.61,PI,2],[94.5,-95.63,0,1],[100.37,-95.71,0,1],[106.15,-95.83,0,0],[114.79,-95.81,0,2],[122.89,-95.97,0,0],[125.77,-96.18,0,1],[110.94,-87.29,R,0],[110.94,-84.33,R,1],[110.94,-81.37,R,0],[110.94,-75.77,R,2],[117.12,-76.05,0,0],[124.81,-76.05,0,2],[127.39,-76.05,0,0],[132.91,-76.05,0,1],[138.51,-76.05,0,0],[146.2,-97.42,PI,0],[155.63,-97.42,PI,1],[164.75,-66.111,PI,1]]
const staff=[[-84.611,-77.17,PI,1],[-82.115,-77.17,PI,0],[-65.021,-77.17,PI,0],[-61.538,-77.17,PI,2],[-59.08,-77.17,PI,1],[-55.412,-77.17,PI,2]]
// Cast-in-place edging follows the rounded green islands between stands.
function island(g,d,F,x,z,w,t,detail){
 let p=[],r=Math.min(w*.5,t*.5,6.17)
 for(let i=0;i<4;i++){
   let c=x+(i===0||i===3?1:-1)*(w*.5-r),b=z+(i<2?1:-1)*(t*.5-r)
   for(let j=0;j<=4;j++){
      let a=(i+j*.25)*R
      p.push([c+r*Math.cos(a),b+r*Math.sin(a)])
   }
 }
 let [X,,Z]=F.P(x,0,z),y=d.drawY(X,Z)-g.base+.087
 let prev
 for(let n=0;n<=p.length;n++){
    let [u,v]=p[n%p.length],[U,,V]=F.P(u,0,v),h=d.drawY(U,V)-g.base+.09
    if(n){
       let [a,b,c]=prev
       if(Math.hypot(u-a,v-c)>.05){
          for(let [X,Y,Z] of [[x,y,z],[a,b,c],[u,h,v]])g.v(F.P(X,Y,Z),X/4.781,Z/4.781,0xb7bd84,15)
          g.quad(F.P(a,b-.26,c),F.P(u,h-.26,v),F.P(u,h,v),F.P(a,b,c),19,0xa9a59b)
          if(detail)F.tube([a,b+.007,c],[u,h+.007,v],.081,0xc0baac,4)
       }
    }
    prev=[u,h,v]
 }
}
function marker(g,F,i,u,y,v){
 // Seven-segment bay numbers on the front and back edges of the truss.
 F.box(u,y,v,1.047,.548,.051,iron)
 let codes=[63,6,91,79,102,109,125,7,127,111]
 let digits=String(i)
 for(let j=0;j<digits.length;j++){
    let x=u+(j-(digits.length-1)*.5)*.291
    for(let k=0;k<7;k++)if(codes[+digits[j]]&(1<<k)){
       let Y=[.473,.37,.177,.074,.177,.37,.274][k],dx=[0,.094,.094,0,-.094,-.094,0][k]
       F.panel(x+dx,y+Y-(dx?.086:.015),v+.032,dx?.028:.173,dx?.17:.03,white)
    }
 }
}
function stripePost(F,x,y,z,detail){
 F.pole(x,y-.173,z,5.095-y,.255,.241,0xc1bdb0,9)
 F.pole(x,4.914,z,1.294,.129,.114,iron,7)
 if(!detail)return
 for(let j=0;j<6;j++)F.pole(x,y+.246+j*.197,z,.204,.264,.264,j%2?yellow:dark,9)
 for(let s of [-1,1]){
    let u=x+s*.465
    for(let v of [z-.418,z+.418]){
       F.pole(u,y-.102,v,.946,.066,.066,yellow,7)
       F.pole(u,y+.357,v,.172,.07,.07,dark,7)
    }
    F.tube([u,y+.831,z-.418],[u,y+.831,z+.418],.067,yellow,7)
    F.tube([u,y+.831,z-.141],[u,y+.831,z+.141],.07,dark,7)
 }
}
function pvCanopy(g,d,A,cx,dz,detail){
 const pitch=dz?3.749:3.523,start=dz?2.117:2.072,length=pitch*25
 const F=A.compose(cx,start)
 for(let i=0;i<=25;i+=5){
   for(let x of [-11.093,11.093]){
      if(!g)line(d,F,x,pitch*i-.361,x,pitch*i+.361,.498,'filar')
      else stripePost(F,x,ground(d,F,x,pitch*i,g.base),pitch*i,detail)
   }
 }
 let top=u=>6.934-.0789*Math.abs(u)
 if(!g){
    for(let i=-4;i<4;i++){
       let x=12.671*i/4,X=12.671*(i+1)/4
       overhead(d,F,x,-.643,X,length+.643,69.695,4.729,top(.5*(x+X)))
    }
    return
 }
 // A steel lattice carries the double-sided zinc and PV roofs.
 for(let s of [-1,1]){
    let u=12.671*s
    for(let [k,y,m] of [[-32,-.1,0x939b9e],[19,0,0x57606b]]){
       g.quad(F.P(0,top(0)+y,-.643),F.P(u,top(u)+y,-.643),F.P(u,top(u)+y,length+.643),F.P(0,top(0)+y,length+.643),k,m,4.223,length/3.15)
    }
    F.box(u,top(u)-.291,length*.5,.126,.305,length+1.285,0xb4bab9)
    for(let z of [-.643,length+.643]){
       F.tube([0,top(0)-.107,z],[u,top(u)-.107,z],.149,zinc,4)
    }
    if(!detail){
       F.box(11.09*s,4.87,length*.5,.172,.183,length,zinc)
       continue
    }
    // Rail shadows, silver pressure bars and distinct photovoltaic panes.
    for(let j=0;j<6;j++){
       let a=s*(.157+j*2.016),b=a+1.953*s
       for(let i=0;i<41;i++){
          let z=.213+length*i/41,Z=z+length/41-.053
          g.quad(F.P(a,top(a)+.045,z),F.P(b,top(b)+.045,z),F.P(b,top(b)+.045,Z),F.P(a,top(a)+.045,Z),-22,(i+j)%4?0x183054:0x273b54)
       }
       F.box(b,top(b)-.257,length/2,.095,.189,length+1.09,iron)
    }
    for(let i=0;i<=25;i++){
       let z=pitch*i
       F.tube([0,6.641,z],[u,5.705,z],.093,iron,4)
       if(i%5===0){
          F.tube([0,4.813,z],[11.088*s,4.813,z],.092,zinc,4)
          for(let k=0;k<6;k++){
             let a=s*k*1.846,b=a+s*1.846
             F.tube([a,k%2?4.813:top(a)-.269,z],[b,k%2?top(b)-.269:4.813,z],.047,zinc,4)
          }
       }
       if(i===25)continue
       let w=z+.5*pitch
       F.tube([11.085*s,5.691,z],[11.085*s,4.879,w],.048,zinc,4)
       F.tube([11.085*s,4.879,w],[11.085*s,5.691,z+pitch],.048,zinc,4)
       marker(g,F.compose(s*11.156,w,-s*R),i+1,0,4.446,0)
       if(i%3===0)F.box(s*5.711,5.853,z,.397,.088,1.641,white,-19)
    }
    F.box(11.088*s,4.808,length*.5,.176,.153,length+.137,zinc)
 }
 F.box(0,6.786,length*.5,.227,.211,length+1.3,0xbac0c3)
 if(!detail)return
 for(let i=0;i<=25;i++){
    let z=pitch*i
    paving(g,d,F,-10.868,z,10.854,z,.118,19,!dz&&i%2===0?0x73bc6b:0xc2bdb2,.039,2.313)
 }
 // Galvanised fixed ladder with stand-off hoops.
 for(let x of [11.912,12.493])F.pole(x,.023,length+.979,6.843,.038,.038,zinc,6)
 for(let i=0;i<21;i++)F.tube([11.919,.244+i*.293,length+.979],[12.486,.244+i*.293,length+.979],.026,zinc,5)
 for(let i=0;i<5;i++){
    let y=2.813+i*.921
    for(let j=0;j<6;j++){
       let p=t=>[12.199+.411*Math.cos(t),y,length+.979+.471*Math.sin(t)]
       F.tube(p(j*PI/6),p((j+1)*PI/6),.024,zinc,4)
    }
 }
}
function charger(g,d,A,x,z,detail,mobile=false){
 if(!g)return line(d,A,x,z-.348,x,z+.348,.48,'ładowarka')
 let y=ground(d,A,x,z,g.base),F=A.compose(x,z,-R)
 F.box(0,y-.089,0,1.064,.165,.894,0x9a9da0)
 F.box(0,y+.073,0,.891,1.898,.674,0xa8afb4,-25)
 F.box(0,y+1.962,0,.946,.099,.722,iron)
 if(!detail)return
 let back=F.compose(0,0,PI)
 back.panel(0,y+.211,.341,.756,1.527,0x5d686c)
 for(let i=0;i<17;i++)back.panel(0,y+.241+i*.087,.354,.719,.042,zinc)
 back.panel(0,y+1.801,.348,.477,.114,white)
 back.panel(.312,y+1.508,.378,.087,.16,0xd95126)
 back.panel(-.412,y+.21,.35,.035,1.648,0x4ca95f,-26)
 F.panel(0,y+.262,.347,.593,1.314,0x555d5e)
 for(let i=0;i<13;i++)F.panel(0,y+.284+i*.1,.358,.588,.048,zinc)
 F.panel(.061,y+1.714,.349,.442,.165,white)
 F.panel(-.392,y+.28,.349,.034,1.292,0x4ca95f,-26)
 F.panel(0,y+.887,.365,.382,.338,0x303f48,-22)
 F.panel(0,y+.915,.374,.298,.205,0x4f9586,-26)
 F.disk(.381,y+.884,.359,.036,0xc13125,8)
 let wire=[[-.435,1.717,.263],[-.658,1.185,.334],[-.711,.548,.571],[-.612,.201,.698],[-.383,.195,.627],[-.321,.523,.507],[-.335,1.091,.414]]
 for(let j=1;j<wire.length;j++){
    let p=([u,h,v])=>[u,h+y,v]
    F.tube(p(wire[j-1]),p(wire[j]),.028,0x25282b,6)
 }
 if(mobile){
   for(let u of [-.327,.327])F.disk(u,y+.058,.351,.087,dark,9)
 }else{
   for(let u of [-.632,.632]){
      F.pole(u,y-.033,.731,.821,.056,.056,yellow,6)
      F.pole(u,y+.329,.731,.188,.061,.061,dark,6)
   }
   F.tube([-.632,y+.762,.731],[.632,y+.762,.731],.059,yellow,6)
   F.tube([-.221,y+.762,.731],[.221,y+.762,.731],.063,dark,6)
 }
}
function paint(g,d,F){
 for(let i=0;i<26;i++){
    let z=2.781+i*3.781
    paving(g,d,F,59.247,z,86.027,z,.106,19,mark,.034,2.42)
 }
 for(let x of [59.24,86.037])paving(g,d,F,x,2.731,x,104.148,.109,19,mark,.037,2.39)
 for(let [x,z,X,Z] of [[112.37,111.22,151.36,35.092],[143.33,77.159,177.58,10.278],[117.921,65.317,147.44,7.828],[106.855,84.43,107.17,98.236],[-66.436,111.169,-5.27,120.93],[-5.27,120.93,94.078,137.18]]){
    paving(g,d,F,x,z,X,Z,.129,19,mark,.044,2.116)
 }
 for(let i=0;i<=12;i++){
    let u=-206.822+i*5.454
    paving(g,d,F,u,-39.836,u+9.304,-54.727,.124,19,mark,.041,2.143)
 }
 for(let [x,z,X,Z] of [[-63.7,-27,-61.1,-32],[-127.521,99.327,-135.283,87.177],[149.635,-34.541,165.79,-62.887],[84.3,-4.2,127.6,-4.316]]){
    let u=X-x,v=Z-z,n=Math.ceil(Math.hypot(u,v)/.94),w=Math.hypot(u,v)
    for(let i=0;i<n;i++){
       let a=x+u*(i+.5)/n,b=z+v*(i+.5)/n
       paving(g,d,F,a-v/w*1.261,b+u/w*1.261,a+v/w*1.261,b-u/w*1.261,.425,19,0xcbc8b7,.039,1.2)
    }
 }
}
export function parking(g,d,F,list,detail){
 if(!g||detail)return park(g,d,F,list)
 const paints=[0x747c80,0x972d26,0x304462,0xedece6,0xc0c0ba,0x233141,0x646363]
 for(let [x,z,t,k] of list){
    let B=F.compose(x,z,t),y=ground(d,F,x,z,g.base)
    let {halfWidth:w,halfLength:l}=vehicleBounds(k)
    let c=paints[(hash(x,z)>>>2)%paints.length]
    B.box(0,y+.151,0,w*2,.743,l*2,c,-25)
    B.box(0,y+.89,.203,w*1.692,.493,l*1.143,0x334049,-22)
    B.box(0,y+1.376,.203,w*1.693,.068,l*1.12,c,-25)
 }
}
function yards(g,d,site,detail){
 let F=depot(g),A=lot(g)
 if(site===5750){
    parking(g,d,F,staff,detail)
    buses(g,d,A,west,detail)
    for(let [x,z] of [[-204,-24.053],[-81.906,-24.654]])schoolLamp(g,d,F,x,z,10.336)
 }else if(site===4764){
    parking(g,d,F,cars,detail)
    buses(g,d,A,east,detail)
    for(let [x,z] of [[143.421,-72.6],[194.28,-121.37],[127.383,-119.644],[230.446,-92.253]])schoolLamp(g,d,F,x,z,9.331)
 }else if(site===5752){
    buses(g,d,A,fleet,detail)
    pvCanopy(g,d,A,-16.76,false,detail)
    pvCanopy(g,d,A,27.83,true,detail)
    for(let i=0;i<12;i++)charger(g,d,A,-26.041,electricZ(2*i+1),detail)
    for(let i=0;i<2;i++)charger(g,d,A,-35.746+2.538*i,-8.173,detail,true)
    for(let x of [-16.713,27.704,72.813,124.715]){
       for(let z of [-7.691,105.294+x*.161])schoolLamp(g,d,A,x,z,12.815)
    }
    if(!g)return
    for(let [x,z,w,t] of [[-16.76,-6.37,28.71,14.12],[27.83,-6.37,28.71,14.12],[72.714,-6.37,28.71,14.12],[125.412,-6.37,42.23,14.12],[172.9,-9.6,25.79,8.35],[-16.76,99.137,28.7,14.58],[27.83,106.348,28.7,14.61],[72.714,113.129,28.71,14.37],[112.6,119.643,19.86,12.073],[123.58,-32.317,138.401,17.856],[-201.04,-21.207,20.248,8.488]])island(g,d,A,x,z,w,t,detail)
    if(detail)paint(g,d,A)
 }
}
export function attachYard(d){
 apron(d)
 for(let site of [5750,4764,5752])yards(null,d,site,false)
}
export function yard(g,d,b,detail){
 yards(g,d,b.index,detail)
}
