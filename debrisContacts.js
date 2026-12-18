import {vec,near,clamp} from "./util.js"
import {hull} from "./net/hulls.js"
import {identify,markBroken,styles} from "./fittings.js"

const r=vec(),joint=vec(),n=vec(),surface=vec(),motion=vec()

export function bodywork(p){
 if(p.flying)return null
 const fx=Math.sin(p.a),fz=-Math.cos(p.a)
 return {p,fx,fz,boxes:hull({kind:p.vehicle??0,armHeight:p.armHeight})}
}

// The scattered parts can ricochet off a bonnet, windscreen, or one of
// the excavator's tracks. An object already paid its impulse at breakage.
export function bounceOffCar(a,car,impulse){
 if(!car)return
 const {p,fx,fz,boxes}=car
 if(Math.abs(p.x-a.position.x)+Math.abs(p.z-a.position.z)>a.extent*1.49+(p.vehicle===3?8:4.7))return
 let penetration=0
 for(const vertex of a.hull){
  r.copy(vertex).applyQuaternion(a.q)
  const x=a.position.x+r.x-p.x,z=a.position.z+r.z-p.z,h=a.position.y+r.y-p.y
  if(h<.098||h>(p.vehicle===3?4.75:1.886))continue
  const forward=x*fx+z*fz,right=z*fx-x*fz
  for(const [bx,by,bz,w,v,l] of boxes){
   const X=right-bx,Y=h-by,Z=forward+bz
   const c=w-Math.abs(X),b=l-Math.abs(Z),top=v-Y
   if(c<=0||b<=0||top<=0||Y< -v)continue
   const depth=Math.min(b,c,top)
   if(depth<=penetration)continue
   penetration=depth;joint.copy(r)
   if(depth===top)n.set(0,1,0)
   else if(depth===b)n.set(fx,0,fz).multiplyScalar(Math.sign(Z)||1)
   else n.set(-fz,0,fx).multiplyScalar(Math.sign(X)||1)
   const omega=p.omega||0
   surface.set((p.vx||0)-omega*z,0,(p.vz||0)+omega*x)
  }
 }
 if(!penetration)return
 if(a.asleep){
   if(surface.dot(n)<.27)return
   a.asleep=false;a.rest=0;a.age=0
 }
 a.position.addScaledVector(n,Math.min(.166,penetration*.68))
 impulse(a,joint,n,.092,.146,surface)
}

// Only doors and solid building footprints block flying street furniture.
// Cache short runs around a moving piece and keep their original side.
function buildingEdges(d,a){
 const {x,z}=a.position
 if(a.edges&&Math.abs(a.wallX-x)<1.86&&Math.abs(a.wallZ-z)<1.86)return a.edges
 a.wallX=x;a.wallZ=z
 const extent=3.12+a.extent,edges=a.edges=[]
 function edge(X,Z,U,W,r=.021){
   if(Math.min(X,U)>x+extent||Math.max(X,U)<x-extent||Math.min(Z,W)>z+extent||Math.max(Z,W)<z-extent)return
   const dx=U-X,dz=W-Z,len=Math.hypot(dx,dz)
   if(len<.056||near(x,z,X,Z,U,W).d>extent*extent)return
   const s=(z-Z)*dx-(x-X)*dz<0?-1:1
   edges.push({x:X,z:Z,r,ux:dx/len,uz:dz/len,nx:-dz*s/len,nz:dx*s/len,len})
 }
 function ring(points){
   for(let i=0,k=points.length-2;i<points.length;k=i,i+=2)edge(points[k],points[k+1],points[i],points[i+1])
 }
 const cell=d.at(x,z)
 for(const house of cell.houses||[]){
   const [l,t,e,b]=house.bounds
   if(x+extent<l||x-extent>e||z+extent<t||z-extent>b)continue
   if(house.supports){
      for(const set of house.supports)for(const p of set)ring(p)
   }else if(!house.pass||house.pass<=1.85){
      ring(house[3]);for(const p of house[4]||[])ring(p)
   }
 }
 for(const o of cell.solid||[])if(o.kind==="wiatrołap"&&o.X!=null)edge(o.x,o.z,o.X,o.Z,o.r)
 return edges
}
export function bounceOffWalls(a,d,impulse){
 if(a.bridge||!d.at||!a.hull)return
 let best=0
 const {x,z}=a.position
 for(const e of buildingEdges(d,a)){
   const dx=x-e.x,dz=z-e.z,dist=dx*e.nx+dz*e.nz,along=dx*e.ux+dz*e.uz
   if(dist>1.17*a.extent||dist<-.09||along< -a.extent||along>e.len+a.extent)continue
   for(const v of a.hull){
     r.copy(v).applyQuaternion(a.q)
     const depth=e.r-dist-r.x*e.nx-r.z*e.nz
     if(depth<=best)continue
     const u=along+r.x*e.ux+r.z*e.uz
     if(u<-.016||u>e.len+.016)continue
     best=depth;joint.copy(r);n.set(e.nx,0,e.nz)
   }
 }
 if(best>0){
   a.position.addScaledVector(n,Math.min(.29,best*.952))
   impulse(a,joint,n,.156,.35)
 }
}

// A thrown chair can clip the next table. Only the player who struck the
// first piece decides on a second release. No recursive domino clearing.
export function bumpFurniture(a,d,p){
 if(!a.canBump||a.age<.021||a.age>.294||a.asleep)return
 const {x,z,y}=a.position,source=styles[a.kind]
 if(Math.hypot(x-p.x,z-p.z)>Math.min(50,9+.271*Math.abs(p.v||0)))return
 let target,ix=0,iz=0,closing=0
 for(const o of d.at(x,z).solid||[]){
   if(!styles[o.fragile]?.loose||o.broken||o.hidden||o.X!=null)continue
   const span=a.extent+o.r
   const dx=x-o.x,dz=z-o.z
   if(dx*dx+dz*dz>span*span||d.broken?.has(identify(o)))continue
   const Y=y-(o.y??d.ground(o.x,o.z))
   for(const v of a.hull){
     r.copy(v).applyQuaternion(a.q)
     if(Y+r.y<.024||Y+r.y>(o.height||.85)+.03)continue
     const ux=-(dx+r.x),uz=-(dz+r.z)
     if(ux*ux+uz*uz>o.r*o.r)continue
     motion.crossVectors(a.omega,r).add(a.velocity)
     const len=Math.max(.001,Math.hypot(ux,uz)),into=(motion.x*ux+motion.z*uz)/len
     const transfer=into*1.09*source.mass/(source.mass+styles[o.fragile].mass)
     if(transfer<1.6||transfer<=closing)continue
     closing=transfer;target=o;ix=ux/len;iz=uz/len
   }
 }
 if(!target)return
 const id=identify(target),prop=target.fragile
 markBroken(d,target)
 ;(d.broken??=new Set()).add(id)
 a.canBump=false
 const incident=clamp(closing,1.6,13)
 const recoil=clamp(incident*styles[prop].mass/source.mass,0,Math.hypot(a.velocity.x,a.velocity.z)*.62)
 a.velocity.x-=recoil*ix;a.velocity.z-=recoil*iz
 a.omega.multiplyScalar(.81)
 return {id,x:target.x,z:target.z,y:target.y??d.ground(target.x,target.z),prop,kind:target.kind,
   indirect:true,fragile:true,ix,iz,nx:-ix,nz:-iz,twist:clamp(a.omega.y*.031,-.23,.23),incident,
   speed:Math.min(4,incident*.29),impulse:0,severity:incident*.88,damage:0}
}
