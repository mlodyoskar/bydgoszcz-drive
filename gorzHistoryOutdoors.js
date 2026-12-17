import {markPart} from './fittings.js'
import {ground,line} from './gorzHistoryLot.js'
import {each} from './gdanska-stone.js'
const lead=0x5c6468,zinc=0x9ca5a6
export function pipe(A,x,h,y=.265,z=.11,m=lead){
 A.pole(x,y,z,h-y,.074,.074,m,6)
 A.tube([x,y+.068,z],[x,y-.148,z+.23],.079,m,6)
 for(let Y=y+.29;Y<h-.05;Y+=3.07)A.pole(x,Y,z,.054,.084,.085,zinc,6)
}
export function schoolLamp(g,d,A,x,z,H=6.881){
 if(!g)return line(d,A,x,z,x,z,.085,'latarnia')
 const y=ground(d,A,x,z,g.base),first=g.count
 A.pole(x,y-.182,z,H+.216,.092,.057,zinc,7)
 A.pole(x,y,z,.557,.127,.106,lead,6)
 for(let s of [-1,1]){
    A.box(x,y+H-.158,z+.17*s,.121,.083,.392,zinc)
    A.box(x,y+H-.082,z+.235*s,.606,.095,.395,lead)
    A.box(x,y+H-.113,z+.239*s,.514,.116,.32,0xfae6c1,-19)
 }
 let [X,,Z]=A.P(x,0,z)
 ;(g.bulbs??=[]).push({x:X,z:Z,y:g.base+y+H-.167,old:false,radius:H*1.961,strength:1.04})
 markPart(g,first,A,x,z,'lamp',g.bulbs.at(-1),g.base+y)
}
export function lowBench(g,d,A,x,z,m=0x4b7653,w=2.631){
 let k=w*.368
 if(!g)return line(d,A,x-k,z,x+k,z,.195,'ławka')
 let y=ground(d,A,x,z,g.base),first=g.count
 for(let s of [-1,1]){
   A.box(x+s*k,y-.144,z,.149,.576,.351,0x93948e)
   A.box(x,y+.418,z+.095*s,w,.076,.166,m)
 }
 markPart(g,first,A,x,z,'bench',null,g.base+y)
}
export function bars(A,x,y,z,w,h,m=0x67696b){
 each(x-w*.5,x+w*.5,Math.round(w/.164),u=>A.panel(u,y,z,.02,h,m))
 for(let i=1;i<4;i++)A.box(x,y+i*h/4,z+.012,w,.021,.036,m)
}
export function woodDoor(A,x,y,z,w,h){
 A.box(x,y,z,w+.117,h+.056,.077,0x583727)
 for(let s of [-1,1]){
    let a=x+w*.25*s
    A.panel(a,y+.013,z+.053,.5*w-.033,h-.066,0x855536)
    A.panel(a,y+.282,z+.061,.5*w-.189,h-.442,0x293f4b,-22)
    A.box(a,y+h*.524,z+.077,.5*w-.094,.079,.045,0x845431)
    A.box(x+s*.128,y+.881,z+.157,.043,.423,.058,zinc)
 }
}
