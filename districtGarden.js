import {sprays,tuft,brushStrength,brushRadius} from "./wood.js"
import {recordPart} from "./fittings.js"
import {hash,rng} from "./util.js"
// Low returns grouped into clumps, independent of the tree and hedge
// collision sets. Coordinates and both dimensions are in decimetres.
export function readGroundCover(d,bytes){
 if(!bytes)return
 if(bytes.length%7)throw Error("Niepełny pomiar krzewów")
 const buf=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 d.lowCover=bytes.length/7
 for(let j=0;j<bytes.length;j+=7){
   const x=buf.getInt16(j,true)*.1,z=buf.getInt16(j+2,true)*.1
   const c=d.at(x,z)
   ;(c.planting??=[]).push(x,z,bytes[j+4]*.1,bytes[j+5]*.1,bytes[j+6])
 }
}
const green=[0xa0a080,0xb7af8d,0xcac59e,0xb6b88a,0xc4c39f,0xcbc8aa,0xd7d8bd,0xccc6a6,0xc5c899,0xccceac,0xb9c591,0xc3cf96,0xc6d4a7,0xbacda3,0xa9bd82,0xafbd8c]
// The original packed planting list is also the broad phase. Build only
// the handful of proxies within reach of this car, including at tile seams.
export function nearbyShrubs(list,x,z,posts){
 for(let i=0;i<list.length;i+=5){
   const u=list[i],v=list[i+1]
   if(Math.abs(x-u)>5.4||Math.abs(z-v)>5.4)continue
   const w=list[i+2]*((list[i+4]&15)===6?1.402:1.272),h=list[i+3]*1.126+.075
   posts.push({x:u,z:v,r:brushRadius(w),height:h,resistance:brushStrength(w,h),kind:"krzew",fragile:"bush"})
 }
}
export function gardenPlants(g,d,c,plants,shade,detail){
 const list=c.planting
 let old=shade.drape,base=shade.base,f=plants.base,prior=plants.drape
 shade.base=plants.base=0;shade.drape=d.drawY;plants.drape=null
 for(let i=0;i<list.length;i+=5){
   const x=list[i],z=list[i+1],w=list[i+2],h=list[i+3],kind=list[i+4]&15
   const seed=hash(x*97,z*103)>>>0
   if(!detail&&(h<1.09||seed%4===0))continue
   const y=d.drawY(x,z)
   const top=h*1.126+.075,width=w*(kind===6?1.402:1.272)
   const m=green[list[i+4]>>4],start=plants.count,shadow=shade.count
   if(!detail){
     tuft(plants,x,y-.109,z,width,top,kind,seed*.076,m)
     tuft(plants,x,y-.109,z,width,top,kind,seed*.076+1.57,m)
     recordPart(plants,start,x,z,"bush",null,y)
     continue
   }
   sprays(plants,x,y-.117,z,width,top,kind,m,seed)
   const r=rng(seed)
   if(kind===4&&w>1.3){
     const n=w>1.92?3:2
     for(let k=0;k<n;k++){
       const angle=r()*6.28,xx=x+Math.sin(angle)*w*.277,zz=z+Math.cos(angle)*w*.277
       tuft(plants,xx,d.drawY(xx,zz)-.076,zz,w*(.676+r()*.117),top*(.43+.288*r()),k===0?4:7,angle,0xd7d6ae,.043,.11)
     }
   }
   if(h>.77){
     let a=width*.696
     shade.quad([x-a,.032,z-a],[x+a,.032,z-a],[x+a,.032,z+a],[x-a,.032,z+a])
   }
   if(h>1.32&&r()<.338)tuft(plants,x+w*.31,y-.119,z-w*.17,w*.699,.427+r()*.279,7,seed*.185,0xb8bca9)
   recordPart(plants,start,x,z,"bush",null,y)
   const part=recordPart(shade,shadow,x,z,"bush",null,y)
   if(part)part.shadow=true
 }
 shade.drape=old;shade.base=base;plants.base=f;plants.drape=prior
}
