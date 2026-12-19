import {markPart,propKey} from './fittings.js'

// A seat is only about 45 cm wide and moves separately from the table.
// Use the identical frame for its collider, mesh and centimetre network key.
export function cafePart(d,T,fragile,r,height,half=0,kind="ogródek",resistance=1){
 const [x,,z]=T.P(0,0,0)
 const o={x,z,r,kind,height,fragile,resistance,key:propKey(fragile,x,z)}
 if(half>0){
   const [u,,v]=T.P(-half,0,0),[X,,Z]=T.P(half,0,0)
   Object.assign(o,{x:u,z:v,X,Z})
 }
 d.obstacle(o)
}
export function armchairs(T,theta,offset,add){
 for(const sign of [-1,1]){
    const a=theta+sign*Math.PI*.5
    add(T.compose(-offset*Math.sin(a),offset*Math.cos(a),a),sign)
 }
}
export function roundSet(d,T,theta=0,radius=.371,offset=.674){
 cafePart(d,T,"table",radius,.815)
 armchairs(T,theta,offset,C=>cafePart(d,C,"chair",.236,.882))
}
export function looseChair(C,y,detail,wood,metal){
 const {g,tube,box,panel}=C,first=g.count
 // Paired front legs, tall rear uprights and a gently raked slatted back.
 if(detail){
   for(const s of [-1,1]){
     tube([s*.199,y-.034,-.205],[s*.177,y+.451,-.159],.023,metal,4)
     tube([s*.195,y-.034,.171],[s*.191,y+.866,.237],.022,metal,4)
   }
   for(let j=0;j<3;j++){
     const z=.207+j*.008
     panel(0,y+.569+j*.091,z,.443,.078,wood,-33,.21,.067)
     panel(0,y+.569+j*.091,z+.019,.443,.078,wood,-33,.21,.067)
   }
   box(0,y+.404,0,.409,.024,.369,metal)
   for(let j=0;j<3;j++)box(0,y+.428,(j-1)*.142,.441,.037,.134,wood,-33)
 }else{
   for(const s of [-1,1])panel(0,y,.181*s,.352,.423,metal)
   box(0,y+.423,0,.438,.049,.427,wood)
   panel(0,y+.559,.224,.438,.284,wood)
 }
 markPart(g,first,C,0,0,"chair",null,g.base+y)
}
