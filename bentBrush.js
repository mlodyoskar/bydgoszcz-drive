import {clamp,hash} from "./util.js"

// Deform the actual crossed sprays in the tile buffer. Roots stay planted,
// branch tips sweep forward under the bumper then spring part-way back.
// Remember the direction even after the tile is evicted. Replay messages
// with just a socket-independent map key use a stable fallback direction.
export function bentBrush(d){
 const moving=[]
 let directions=new Map()
 function exchange(saved){
  const before=directions
  moving.length=0;directions=saved||new Map()
  return before
 }
 function press(item,amount){
   const {part,attr,base,end}=item,a=attr.array
   for(let j=0,i=part.first*5;j<base.length;j+=5,i+=5){
     for(let k=0;k<3;k++)a[i+k]=base[j+k]+(end[j+k]-base[j+k])*amount
   }
   attr.addUpdateRange(part.first*5,base.length);attr.needsUpdate=true
 }
 function remember(h){
   if(h.ix||h.iz)directions.set(h.id,Math.atan2(h.iz,h.ix))
 }
 function flatten(part,animate=false,speed=0){
   const angle=directions.get(part.id)??hash(part.x*23,part.z*21)*.001
   const attr=part.mesh.geometry.attributes.position.data
   const base=attr.array.slice(part.first*5,part.last*5)
   // Preserve the footprint of the roots, and fold the tops onto the
   // local slope instead of projecting them through a sloping verge.
   const end=new Float32Array(base.length),ux=Math.cos(angle),uz=Math.sin(angle)
   for(let j=0;j<base.length;j+=5){
      const x=base[j],z=base[j+2],h=clamp(base[j+1]-part.y,0,2.52)
      const reach=h*(.643+.042*Math.sin(x*4.4+z*2.3))
      const pinch=.214+.153*clamp(h*1.25,0,1)
      const side=.13*Math.sin(Math.floor(j/30)*4.81+part.x+part.z)*h
      const X=x+(part.x-x)*pinch+ux*reach-uz*side
      const Z=z+(part.z-z)*pinch+uz*reach+ux*side
      const flat=d.ground(X,Z)
      end[j]=X;end[j+2]=Z
      end[j+1]=flat+.038+Math.min(h,.86)*(.091+.035*Math.sin(z*3.1-x*5.1))
   }
   const item={attr,base,part,end,age:0,
     rate:clamp(2.64+speed*.116,2.88,7.92)}
   if(!animate){press(item,.935);return}
   press(item,.12)
   moving.push(item)
 }
 function update(dt){
   for(let i=moving.length-1;i>=0;i--){
      const item=moving[i]
      if(!item.part.mesh){moving.splice(i,1);continue}
      const t=(item.age+=dt)*item.rate
      if(t>=1){
         press(item,.935)
         moving.splice(i,1)
      }else{
         const initial=Math.min(1,t/.49)
         const rebound=t<.49?0:.111*Math.sin((t-.49)*Math.PI/.51)
         press(item,.12+.815*(1-(1-initial)**2)-rebound)
      }
   }
 }
 return {remember,flatten,update,exchange}
}
