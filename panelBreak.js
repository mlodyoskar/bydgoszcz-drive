import {Batch} from "./geo.js"
import {clamp,hash,rng} from "./util.js"

// Most fences in town only cost two triangles. Spend geometry on the bay
// actually struck, keeping its survey slope, grain, brackets and UVs.
export function buckle(part,hit,detach){
 const {first,last,mesh,x,z}=part
 if(!part.rails||last-first!==6)return
 const attr=mesh.geometry.attributes,data=attr.position.data.array
 const u=first*5,dx=data[u+5]-data[u],dz=data[u+7]-data[u+2]
 const width=Math.hypot(dx,dz)
 if(width<.075)return
 const uy=data[u+6]-data[u+1],height=data[u+11]-data[u+6]
 const sx=dx/width,sz=dz/width
 const random=rng(hash(Math.round(x*100),Math.round(z*100)))
 const point=(t,h,r)=>[data[u]+t*dx-sz*r,data[u+1]+uy*t+height*h,data[u+2]+t*dz+sx*r]
 const U=t=>data[u+3]+(data[u+8]-data[u+3])*t
 const V=t=>data[u+4]+(data[u+14]-data[u+4])*t
 const start=data[u+3],du=data[u+8]-start
 const code=attr.color.array,at=first*3
 const linear=k=>Math.round(255*(k<=.0031308?k*12.92:1.055*k**(1/2.4)-.055))
 const tint=(linear(code[at]/65535)<<16)|(linear(code[at+1]/65535)<<8)|linear(code[at+2]/65535)
 const normal=-sz*hit.ix+sx*hit.iz
 const speed=hit.incident
 function piece(batch){
   const temp=batch.build(mesh.material,{add(){}})
   const piece={...part,first:0,last:temp.geometry.attributes.position.count,mesh:temp}
   const body=detach(piece,hit)
   temp.geometry.dispose()
   body.vertices=piece.last
   return body
 }
 if(part.rails!=="timber"||width<1.17){
   // Fold bars around the bumper with the ends still attached to the frame.
   const g=new Batch(),n=part.rails==="wire"?12:8
   const middle=clamp(.5+(random()-.5)*.24,.36,.64)
   const depth=normal*Math.min(width*.254,(.15+speed*.029)*(part.rails==="wire"?1.43:.94))
   function kink(t,h){
    const toward=t<middle?t/middle:(1-t)/(1-middle)
    const f=toward*(2-toward)*depth
    const p=point(t,h,f*(1-.6*Math.abs(.42-h)))
    p[1]-=Math.abs(f)*h*h*.22
    return p
   }
   for(let i=0;i<n;i++){
     const a=i/n,b=(i+1)/n
     for(const [low,high] of [[0,.42],[.42,1]]){
       g.quad(kink(a,low),kink(b,low),kink(b,high),kink(a,high),19,tint,
         du/n,V(high)-V(low),V(low),U(a))
     }
   }
   return [piece(g)]
 }
 // Planks stay fastened to short pieces of the cross rails. A stronger
 // impact tears through more joints and throws individual planks loose.
 const cuts=speed<5?[0,5,9,14]:speed<14?[0,4,6,7,10,14]:[0,3,5,6,7,9,11,14]
 const chunks=[]
 const uv=q=>(q-4.3)/503.8
 const paint=0xece9dc,side=0xb19c85
 const railU=U(uv(51)),railV=V(.202)
 for(let j=1;j<cuts.length;j++){
  const from=cuts[j-1],to=cuts[j],g=new Batch()
  const slab=(a,b,h,H,r,R,l,L,v,W,m)=>{
    const p=point(a,h,r),q=point(b,h,r),s=point(a,H,r),t=point(b,H,r)
    const A=point(a,h,R),B=point(b,h,R),C=point(a,H,R),D=point(b,H,R)
    g.quad(A,B,D,C,19,m,L-l,W-v,v,l)
    g.quad(q,p,s,t,19,m,l-L,W-v,v,L)
    g.quad(p,A,C,s,19,side,(L-l)*.21,W-v,v,l)
    g.quad(B,q,t,D,19,side,(L-l)*-.24,W-v,v,L)
    g.quad(s,C,D,t,19,0xf5c999,.0016,.024,railV,railU)
    g.quad(p,q,B,A,19,side,.0016,.024,railV,railU)
  }
  for(let k=from;k<to;k++){
    const a=uv(5.42+k*35.86),b=uv(35.62+k*35.86)
    const H=.949+.017*random(),r=.035+.018*random()
    slab(a,b,0,H,r,r+.036,U(a+.002),U(b-.002),V(.005),V(H),paint)
  }
  // The cut beams leave a small ledge behind each plank.
  if(to-from>1){
   for(const h of [.202,.796]){
     const a=from/14+.003+random()*.014,b=to/14-.003-random()*.014
     slab(a,b,h-.027,h+.026,-.036,.039,railU,railU+.0024,railV,railV+.042,side)
   }
  }
  const a=piece(g),span=(from+to)/14-1,sideSpeed=span*(.47+random()*1.28)
  a.planks=to-from
  a.velocity.multiplyScalar(1.13+random()*.63-.51*Math.abs(span))
  a.velocity.x+=sideSpeed*sx;a.velocity.z+=sideSpeed*sz
  a.velocity.y+=random()*Math.min(3.41,.2+.118*speed)
  a.omega.multiplyScalar(.68+random()*.94)
  a.omega.y+=span*3.13+(random()-.5)*2
  a.omega.x+=sx*(random()-.5)*3.2
  a.omega.z+=sz*(random()-.5)*3.2
  chunks.push(a)
 }
 return chunks
}
