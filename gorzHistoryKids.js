// Paths in the three small gardens share the municipal concrete block
// module. Both borders and their bend follow the actual lawn surface.
import {cafePart} from './cafeFurniture.js'
import {markPart} from './fittings.js'
import {paving,ground,line} from './gorzHistoryLot.js'
import {bush} from './wood.js'
const berry=0xc05749,green=0x488652,zinc=0xb3b4b1,coal=0x41494b,sky=0x3474a1,bird=0xffc64a
export function borderPath(g,d,F,x,z,X,Z,w=1.928){
 let L=Math.hypot(X-x,Z-z),a=(Z-z)/L,b=(X-x)/L
 paving(g,d,F,x,z,X,Z,w,50,0xaaa79a,.079)
 for(let s of [-1,1])for(let [u,h,m,t] of [[.088,.151,0x736e69,.096],[.263,.187,0xd66b54,.103]]){
    let q=(w*.5-u)*s
    paving(g,d,F,x+q*a,z-q*b,X+q*a,Z-q*b,h,50,m,t)
 }
}
// Original blue-painted hanging planters, a short iron stem and a
// separate ceramic pot. The flowers and leaves use the city's plant atlas.
export function planter(g,d,F,f,x,z,h=.723,c=0xa7613e){
 if(!g)return cafePart(d,F.compose(x,z),"planter",.228,h+.591,0,"donica",.39)
 const y=ground(d,F,x,z,g.base),first=g.count
 F.pole(x,y-.176,z,h+.183,.043,.045,sky,7)
 F.pole(x,y+h-.032,z,.043,.33,.323,sky,10)
 F.pole(x,y+h,z,.284,.21,.272,c,9)
 F.pole(x,y+h+.249,z,.066,.288,.286,c,9)
 F.pole(x,y+h+.299,z,.021,.273,.009,0x463d36,9)
 markPart(g,first,F,x,z,"planter",null,g.base+y)
 if(!f)return
 const flowers=f.count
 let [X,,Z]=F.P(x,0,z)
 bush(f,X,g.base+y+h+.234,Z,.906,.365,4,0x72995a,z)
 bush(f,X,g.base+y+h+.364,Z,.601,.36,7,z>7?0xf9bd54:0xe37569,x)
 markPart(f,flowers,F,x,z,"planter",null,g.base+y)
}
export function net(g,d,F,x,z,w=3.419){
 if(!g)return line(d,F,x-w*.5,z,x+w*.5,z,.075,'bramka')
 let y=ground(d,F,x,z,g.base),P=F.compose(x,z)
 for(let s of [-1,1]){
    let u=s*w*.5
    P.pole(u,y-.241,0,2.447,.066,.066,coal,7)
    for(let i=0;i<5;i++)P.pole(u,y+.423*i,0,.224,.069,.069,0xe5e5e2,7)
    P.tube([u,y+2.142,0],[u,y+.04,-.885],.032,zinc)
    P.tube([u,y+.047,0],[u,y+.049,-.883],.039,zinc)
 }
 P.tube([-w*.5,y+2.173,0],[w*.5,y+2.173,0],.067,coal,7)
 for(let k=0;k<8;k++)P.box(w*((k+.251)/8-.5),y+2.095,0,w/16,.159,.124,0xe4e4dd)
 for(let j=0;j<21;j++){
    let u=w*(j/20-.5)
    P.tube([u,y+.04,-.853],[u,y+2.126,-.035],.008,zinc,3)
 }
 for(let j=1;j<12;j++){
    let v=-.853+.818*j/12,h=y+.04+2.086*j/12
    P.tube([-w*.5,h,v],[w*.5,h,v],.009,zinc,3)
 }
}
// The play tunnel has a clear opening all the way through the middle.
export function slide(g,d,F,x,z,detail){
 let P=F.compose(x,z)
 if(!g){
    line(d,P,-2.14,-.522,.829,-.522,.754,'plac zabaw')
    line(d,P,1,.144,1,2.377,.443,'plac zabaw')
    return
 }
 let h=ground(d,F,x,z,g.base)
 if(!detail){P.box(-.511,h-.117,-.573,2.481,1.592,1.217,bird);P.box(.979,h,-.579,1.228,2.181,1.219,green);return}
 for(let u of [-2.64,-1.621,.442,1.617])for(let v of [-1.12,-.04]){
    let H=u<0?1.69:2.537
    P.pole(u,h-.258,v,H+.254,.064,.067,zinc,7)
    P.pole(u,h+H,v,.09,.078,.028,coal,7)
 }
 for(let u of [-2.13,1.04]){
    P.box(u,h+.754,-.582,1.224,.111,1.207,coal)
    for(let v of [-1.11,-.052])P.box(u,h+.88,v,1.072,.624,.09,u<0?sky:berry)
    if(u<0)continue
    for(let s of [-1,1]){
       let path=(u,v)=>[1.037+s*.766*u,h+2.723-.233*u,v]
       P.poly([path(0,-1.346),path(1,-1.346),path(1,.189),path(0,.189)],green)
    }
    let U=P.compose(1.043,-.581,-Math.PI/2)
    U.box(0,h+1.203,.602,.954,.564,.097,berry)
    U.disk(0,h+1.532,.662,.337,green,12)
    U.disk(0,h+1.532,.676,.272,0x5d6e5d,12)
    U.panel(0,h+1.214,.694,.042,.602,green)
    U.panel(0,h+1.462,.697,.572,.043,green)
 }
 for(let j=0;j<12;j++){
    let p=(u,t,r)=>[u,h+1.267+r*Math.sin(t*Math.PI/6),-.558+r*Math.cos(t*Math.PI/6)]
    for(let r of [.442,.472])P.poly([p(-1.626,j,r),p(.457,j,r),p(.457,j+1,r),p(-1.626,j+1,r)],r<.45?0x9d7033:bird)
    for(let u of [-1.626,.457])P.poly([p(u,j,.437),p(u,j,.523),p(u,j+1,.523),p(u,j+1,.437)],bird)
 }
 for(let j=0;j<7;j++){
    let p=(u,t,y)=>[1.039+u,h+.841-.731*(.5-.5*Math.cos(t*Math.PI/7))+y,.021+t*2.554/7]
    P.poly([p(-.321,j,0),p(.321,j,0),p(.321,j+1,0),p(-.321,j+1,0)],zinc)
    for(let u of [-.311,.311])P.tube(p(u,j,.061),p(u,j+1,.061),.071,green)
 }
 for(let j=0;j<14;j++){
    let v=-1.071+j*.073
    P.tube([-2.679,h+.821,v],[-2.679,h+1.579,v],.014,bird,4)
 }
 for(let j=0;j<6;j++){
    let y=h+.839+.149*j
    P.tube([-2.687,y,-1.126],[-2.687,y,-.021],.019,bird,4)
 }
}
export function chalk(A,x,y,z,w,v){
 let colors=[0xd6ac38,0xc84844,0x417cb3,0x9e5451,0x4c894b,0xd982b7]
 for(let j=0;j<8;j++){
    let u=x+w*(.319*Math.sin(2.097*j+v)),h=y+.172+.258*j%1.113
    let m=colors[(j+v)%6]
    if(j%2)A.disk(u,h,z+.002*j,.093,m,7)
    else A.poly([[u,h+.111,z],[u+.098,h-.096,z],[u-.098,h-.096,z]],m)
 }
}
