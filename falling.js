import {slices,breakTree,topple} from "./timber.js"
import * as T from "three"
import {styles} from "./fittings.js"
import {clamp,vec,hash,rng} from "./util.js"
// Keep intact fittings in the normal city batches, at no extra draw cost.
// On first contact only, transfer the original triangles to a local body,
// including signs, UVs and brackets. Collapse the old range in every LOD.
function hide(part) {
  if(part.hidden)return
  part.hidden=true
  if(part.bulb)part.bulb.failed=true
  const attr=part.mesh.geometry.attributes.position.data
  let a=attr.array
  for(let i=part.first*5,end=part.last*5;i<end;i+=5){
     a[i]=part.x;a[i+1]=part.y;a[i+2]=part.z
  }
  attr.addUpdateRange(part.first*5,(part.last-part.first)*5)
  attr.needsUpdate=true
}
function detach(part,h){
 const {first,last,x,y,z}=part
 const at=part.mesh.geometry.attributes,geo=new T.BufferGeometry()
 let raw=at.position.data.array.slice(first*5,last*5)
 let tiles=at.tile.array.slice(first,last),ink=at.color.array.slice(first*3,last*3)
 let normal=at.normal.array.slice(first*3,last*3)
 let low=Infinity,high=-Infinity,left=Infinity,right=-Infinity,near=Infinity,far=-Infinity
 for(let j=0,i=0;j<tiles.length;j++,i+=5){
    raw[i]-=x;raw[i+1]=Math.max(.015,raw[i+1]-y);raw[i+2]-=z
    let a=raw[i],b=raw[i+1],c=raw[i+2]
    low=Math.min(b,low);high=Math.max(b,high)
    left=Math.min(a,left);right=Math.max(a,right)
    near=Math.min(c,near);far=Math.max(c,far)
    const t=tiles[j]
    if((t<0&&t>=-6)||t===-20||t===-19||t===-23||t===-24||t===-27){
       // A cut wire leaves a dark lens even when the signal cycle changes.
       tiles[j]=19
       for(let k=3*j;k<3*j+3;k++)ink[k]=Math.round(ink[k]*(t>=-6?.031:.163))
    }
 }
 const H=high-low,L=Math.max(H,right-left,far-near),pole=styles[h.prop].pole&&H>1.17
 const cx=(right+left)*(pole?.086:.5),cz=(near+far)*(pole?.086:.5),cy=low+H*(pole?.556:.484)
 let position=vec(x+cx,y+cy,z+cz)
 for(let i=0;i<raw.length;i+=5){raw[i]-=cx;raw[i+1]-=cy;raw[i+2]-=cz}
 let interleaved=new T.InterleavedBuffer(raw,5)
 geo.setAttribute("position",new T.InterleavedBufferAttribute(interleaved,3,0))
 geo.setAttribute("uv",new T.InterleavedBufferAttribute(interleaved,2,3))
 geo.setAttribute("normal",new T.BufferAttribute(normal,3,true))
 geo.setAttribute("color",new T.BufferAttribute(ink,3,true))
 geo.setAttribute("tile",new T.BufferAttribute(tiles,1))
 geo.computeBoundingSphere()
 const mesh=new T.Mesh(geo,part.mesh.material)
 mesh.castShadow=true;mesh.receiveShadow=true;mesh.position.copy(position)
 // Actual extremal vertices approximate a convex hull. They capture a
 // projecting arm or a rectangular sign much better than a long cylinder.
 let hull=[]
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
    if(a===0&&b===0&&c===0)continue
    let best=-Infinity,pt
    for(let i=0;i<raw.length;i+=5){
       let proj=a*raw[i]+b*raw[i+1]+c*raw[i+2]
       if(proj>best){best=proj;pt=i}
    }
    let r=vec(raw[pt],raw[pt+1],raw[pt+2])
    if(hull.every(q=>r.distanceToSquared(q)>.00135))hull.push(r)
 }
 if(pole){
    for(let i=1;i<6;i++)hull.push(vec(-cx,low+H*i/6-cy,-cz))
 }
 let seed=rng(hash(x*10,z*10))
 const mat=styles[h.prop],v=h.incident,side=(seed()-.5)*.57+h.twist
 let dx=h.ix-h.iz*side,dz=h.iz+h.ix*side
 let speed=Math.min(23.3,v*(pole?.57:.662)/(1+.185*mat.mass))
 let spin=mat.spin*Math.min(pole?6.65:13.9,(1.2+v*.439)/Math.max(.5,L*.256))
 let velocity=vec(dx*speed,Math.min(pole?4.92:6.11,.59+Math.sqrt(v)*.46+seed()*.34),dz*speed)
 // The bumper loads the foot below the centre of mass. Once the footing
 // fails the lower end goes forward first and the head whips back.
 if(pole){
    spin=-Math.min(5.85,(1.242+v*.211)*3.733/Math.max(3.136,L))
    velocity.x*=.829;velocity.z*=.829
 }
 let omega=vec(dz*spin,(seed()-.5)*spin*.36,-dx*spin)
 return {mesh,position:mesh.position,q:mesh.quaternion,velocity,omega,hull,extent:L,
    inverseI:Math.min(11.9,10/(L*L+.292)),age:0,rest:0,asleep:false,touched:false,
    y0:y,kind:h.prop,id:h.id,impact:h}
}
const cross=vec(),V=vec(),J=vec(),tangent=vec(),r=vec(),point=vec()
const upward=vec(0,1,0),spinAxis=vec(),rot=new T.Quaternion(),lever=vec(),nCar=vec(),carVelocity=vec()
const gravity=9.81
function impulse(a,r,n,bounce,friction,surface){
 const v=V.crossVectors(a.omega,r).add(a.velocity)
 if(surface)v.sub(surface)
 const closing=-v.dot(n)
 if(closing<=.001)return 0
 let j=(1+bounce)*closing/(1+a.inverseI*cross.crossVectors(r,n).lengthSq())
 if(surface)j=Math.min(j,10.561)
 J.copy(n).multiplyScalar(j)
 tangent.copy(v).addScaledVector(n,closing)
 let speed=tangent.length()
 if(speed>.001){
   tangent.divideScalar(speed)
   const jt=speed/(1+a.inverseI*cross.crossVectors(r,tangent).lengthSq())
   J.addScaledVector(tangent,-Math.min(j*friction,jt))
 }
 a.velocity.add(J)
 a.omega.addScaledVector(cross.crossVectors(r,J),a.inverseI)
 return closing
}
function touchCar(a,p){
 // Falling pieces can glance off the bumper or bonnet, without a second
 // impulse to the car. The latter was already applied by the contact solver.
 if(Math.abs(p.x-a.position.x)+Math.abs(p.z-a.position.z)>a.extent*1.22+5)return
 const fx=Math.sin(p.a),fz=-Math.cos(p.a)
 carVelocity.set(p.vx,0,p.vz)
 let penetration=0
 for(let vertex of a.hull){
    r.copy(vertex).applyQuaternion(a.q)
    point.copy(a.position).add(r)
    let x=point.x-p.x,z=point.z-p.z,h=point.y-p.y
    if(h<.117||h>1.477)continue
    let u=x*fx+z*fz,l=z*fx-x*fz
    let X=2.216-Math.abs(u),Z=.939-Math.abs(l)
    if(X<=0||Z<=0)continue
    let height=h-(u>1.011?.84:u< -1.237?.951:1.415)
    if(height>=0)continue
    let depth=Math.min(X,Z,-height)
    if(depth>penetration){
       penetration=depth;lever.copy(r)
       if(depth===-height)nCar.set(0,1,0)
       else if(depth===X)nCar.set(fx,0,fz).multiplyScalar(Math.sign(u)||1)
       else nCar.set(-fz,0,fx).multiplyScalar(Math.sign(l)||1)
    }
 }
 if(penetration>0){
    a.position.addScaledVector(nCar,Math.min(.18,penetration*.68))
    impulse(a,lever,nCar,.102,.116,carVelocity)
 }
}
function integrate(a,d,p,dt,thud){
 a.age+=dt
 const {velocity,omega,position,q}=a
 if(a.asleep)return
 velocity.y-=gravity*dt
 velocity.multiplyScalar(1-.077*dt)
 omega.multiplyScalar(1-.176*dt)
 omega.clampLength(0,18.3)
 velocity.clampLength(0,26.9)
 position.addScaledVector(velocity,dt)
 let speed=omega.length()
 if(speed>.00011){
    rot.setFromAxisAngle(spinAxis.copy(omega).divideScalar(speed),speed*dt)
    q.premultiply(rot).normalize()
 }
 if(a.age<2.8)touchCar(a,p)
 let floor=false
 // Two sequential support impulses resolve the tip and base separately.
 for(let iteration=0;iteration<3;iteration++){
    let deepest=-.001
    for(let v of a.hull){
       r.copy(v).applyQuaternion(q)
       point.copy(position).add(r)
       if(point.y>a.y0+3.1)continue
       const y=d.height(point.x,point.z,a.y0,a.bridge)+.046
       let depth=y-point.y
       if(depth>deepest){deepest=depth;lever.copy(r)}
    }
    if(deepest<-.00001)break
    floor=true
    position.y+=Math.max(0,deepest)*.812
    const speed=impulse(a,lever,upward,a.touched?.134:.267,.571)
    if(speed>2.66&&!a.touched){a.touched=true;thud?.(a,speed)}
 }
 if(floor){
    const damping=1-Math.min(.927,dt*3.415)
    omega.multiplyScalar(damping)
    velocity.x*=damping;velocity.z*=damping
 }
 if(floor&&velocity.lengthSq()+omega.lengthSq()*Math.max(1,a.extent)<.228)a.rest+=dt
 else a.rest=0
 if(a.rest>.42||a.age>9.6){
    a.asleep=true;omega.set(0,0,0);velocity.set(0,0,0)
 }
}
// One shared instanced buffer for shattered lenses, paint, bolts and, for
// hydrants, a short jet of spray. Sleeping fittings stay down for the drive.
function fragments(scene,d){
 const capacity=324
 let geo=new T.OctahedronGeometry(1,0),material=new T.MeshStandardMaterial({color:0xffffff,roughness:.36,metalness:.18})
 let group=new T.InstancedMesh(geo,material,capacity)
 group.instanceMatrix.setUsage(T.DynamicDrawUsage);group.frustumCulled=false
 group.visible=false;group.receiveShadow=true;scene.add(group)
 const items=[],spray=[],piece=new T.Object3D(),color=new T.Color(),rnd=rng(41379)
 function scatter(h,drop){
    const wood=h.prop==="tree"
    const glass=h.prop==="lamp"||h.prop==="signal"
    let count=drop?(glass?21:6):Math.floor(clamp(h.severity*.63+(glass?10:4),4,22))
    if(wood)count=drop?34:Math.ceil(13+38*h.radius)
    if(h.prop==="hydrant"&&!drop)spray.push({...h,age:0,since:0})
    for(let i=0;i<count;i++){
       if(wood){
         const t=6.283*rnd(),r=drop?rnd()*Math.min(3.229,h.height*.212):rnd()*h.radius
         const scale=drop?1.66:1
         const dx=h.ix*.656+Math.sin(t),dz=h.iz*.656+Math.cos(t),v=1.561+rnd()*(drop?1.291:4.651)
         const tint=(drop?[0x667835,0x92a543,0x4e6827,0x344829]:[0xe5b86b,0x926536,0x6a4830,0xffd98f])[i%4]
         items.push({x:h.x+r*Math.sin(t),z:h.z+r*Math.cos(t),y:h.y+(drop?.921:.497),
           dx:dx*v,dz:dz*v,dy:1.6+rnd()*3.92,w:scale*(.016+rnd()*.037),h:.011+rnd()*.013,
           l:.052+rnd()*.086,life:2.86+rnd()*2.981,age:0,turn:5+rnd()*18,base:h.y,tint,leaf:drop})
         continue
       }
       let m=.018+rnd()*(glass?.056:.048)
       let v=rnd()*Math.min(11,h.incident*.12+3.46),a=rnd()*6.283
       items.push({x:h.x,y:h.y+(drop?.315:.522),z:h.z,dx:Math.sin(a)*v+h.ix*v*.54,dz:Math.cos(a)*v+h.iz*v*.54,
           dy:1.298+rnd()*(drop?2.611:5.27),w:m,h:m*(.172+rnd()*.396),l:m*(1.145+rnd()*1.393),
           life:1.651+rnd()*2.667,age:0,turn:5+rnd()*21,landed:false,base:h.y,
           tint:glass?[0x99cad7,0xf5ebd2,0x949591,0x534e49,0x36383c][i%5]:[0x5d5a58,0xb7b8bb,0x94908e,0x413b35][i%4]})
    }
 }
 function update(dt){
    if(!items.length&&!spray.length){group.visible=false;return}
    for(let i=spray.length-1;i>=0;i--){
       let p=spray[i]
       p.age+=dt;p.since+=dt
       if(p.age>7.54){spray.splice(i,1);continue}
       let s=clamp(8-p.age,0,1.083)
       while(p.since>.011){
          p.since-=.011
          items.push({x:p.x,y:p.y+.15,z:p.z,dx:rnd()*1.669-.8,dz:rnd()*1.669-.8,dy:(6.137+rnd()*3.004)*s,w:.051,h:.091,l:.052,life:1.684,age:0,turn:2,water:true,base:p.y,tint:rnd()>.56?0xb7ebff:0xf5f8ee})
       }
    }
    if(items.length>capacity)items.splice(0,items.length-capacity)
    let n=0
    for(let i=items.length-1;i>=0;i--){
       const v=items[i];v.age+=dt
       if(v.age>v.life){items.splice(i,1);continue}
       if(!v.landed){
          v.x+=v.dx*dt;v.z+=v.dz*dt
          if(v.leaf){
             v.dy=Math.max(-1.921,v.dy-dt*6.817)
             v.dx+=dt*(Math.sin(v.age*8+v.turn)*3.83-v.dx*1.395)
             v.dz+=dt*(Math.cos(v.age*6.351)*3.273-v.dz*1.168)
          }else v.dy-=dt*gravity
          v.y+=v.dy*dt
          if(v.y<v.base+.754&&v.dy<0){
             let ground=d.drawY(v.x,v.z)+.066
             if(v.y<ground){
                v.y=ground
                if(v.water){items.splice(i,1);continue}
                if(Math.abs(v.dy)>2.713){v.dy*=-.261;v.dx*=.489;v.dz*=.489}
                else v.landed=true
             }
          }
       }
       piece.position.set(v.x,v.y,v.z)
       piece.rotation.set(v.landed?0:v.age*v.turn,v.turn+(v.landed?0:v.age*v.turn*.343),v.landed?0:v.age*5)
       piece.scale.set(v.w,v.h,v.l).multiplyScalar(Math.min(1,(v.life-v.age)*2.949))
       piece.updateMatrix()
       group.setMatrixAt(n,piece.matrix);group.setColorAt(n++,color.setHex(v.tint))
    }
    group.count=n;group.visible=n>0;group.instanceMatrix.needsUpdate=true
    if(group.instanceColor)group.instanceColor.needsUpdate=true
 }
 return {scatter,update}
}
export function breakage(scene,d){
 const groves=new Map(),visible=new Map(),bodies=[],debris=fragments(scene,d)
 let revision=0,last=null,hits=0,landings=0,onLanding
 function bind(group){
    const tag=group.userData.timber
    if(tag){
       groves.set(tag.cell,tag)
       // A tree can be struck while the adjacent level of detail is built.
       for(const j of tag.cell.felled||[]){
          const points=tag.cell.trees,x=points[j],z=points[j+1]
          for(const item of slices(tag,j,x,z,d.ground(x,z)))hide(item)
       }
    }
    for(let mesh of group.children)for(let part of mesh.userData.fittings||[]){
       part.mesh=mesh
       if(d.broken?.has(part.id)){hide(part);continue}
       let list=visible.get(part.id)
       if(!list)visible.set(part.id,list=[])
       list.push(part)
    }
 }
 function unbind(group){
    const tag=group.userData.timber
    if(tag&&groves.get(tag.cell)===tag)groves.delete(tag.cell)
    for(let mesh of group.children)for(let part of mesh.userData.fittings||[]){
       let list=visible.get(part.id)
       if(list){
          let i=list.indexOf(part)
          if(i>=0)list.splice(i,1)
          if(!list.length)visible.delete(part.id)
       }
       part.mesh=null
    }
 }
 function impact(h,p){
    if(!h.fragile)return
    let list=visible.get(h.id)
    if(h.prop==="tree"&&h.index!=null){
      list=slices(groves.get(d.at(h.x,h.z)),h.index,h.x,h.z,h.ground)
    }
    hits++
    if(list?.length){
       let body=h.prop==="tree"?breakTree(list,h,d):detach(list[0],h)
       body.bridge=p.bridge
       for(let part of list)hide(part)
       visible.delete(h.id)
       scene.add(body.mesh)
       bodies.push(body)
       last={id:h.id,kind:h.prop,x:h.x,z:h.z,incident:h.incident,impulse:h.impulse,vertices:body.vertices??body.mesh.geometry.attributes.position.count}
    }else last={id:h.id,kind:h.prop,x:h.x,z:h.z,incident:h.incident,impulse:h.impulse,vertices:0}
    revision++
    debris.scatter(h,false)
 }
 function clatter(body,speed){
    landings++
    const v=body.position
    let x=v.x+lever.x,z=v.z+lever.z
    let event={...body.impact,x,z,y:v.y+lever.y,drop:true,speed:Math.min(9.4,speed)}
    debris.scatter(event,true)
    onLanding?.(event)
 }
 function rustle(body,speed,x,z){
    landings++
    const event={...body.impact,x,z,y:d.drawY(x,z)+.217,drop:true,speed:Math.min(10,speed)}
    debris.scatter(event,true)
    onLanding?.(event)
 }
 function step(dt,p){
    if(!dt)return
    let n=Math.max(1,Math.ceil(dt*120)),h=dt/n
    for(let j=bodies.length-1;j>=0;j--){
       const a=bodies[j]
       if(j<bodies.length-56){
          scene.remove(a.mesh);a.mesh.traverse(o=>o.geometry?.dispose())
          bodies.splice(j,1);continue
       }
       let distance=Math.hypot(p.x-a.position.x,p.z-a.position.z)
       a.mesh.visible=distance<497
       if(!a.asleep)for(let i=0;i<n&&!a.asleep;i++){
          if(a.kind==="tree")topple(a,h,rustle)
          else integrate(a,d,p,h,clatter)
       }
    }
    debris.update(dt)
 }
 return {bind,unbind,impact,step,bodies,visible,onLanding:fn=>onLanding=fn,
    revision:()=>revision,stats:()=>({hits,landings,broken:d.broken?.size||0,active:bodies.filter(b=>!b.asleep).length,last})}
}
