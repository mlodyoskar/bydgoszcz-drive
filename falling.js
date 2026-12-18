import {bodywork,bounceOffCar,bounceOffWalls,bumpFurniture} from "./debrisContacts.js"
import {hydrantWater} from "./hydrantWater.js"
import {safetyGlass} from "./sheetGlass.js"
import {foldingCanopy} from "./parasol.js"
import {buckle} from "./panelBreak.js"
import {bentBrush} from "./bentBrush.js"
import {slices,breakTree,topple} from "./timber.js"
import * as T from "three"
import {styles,exchangeDamage} from "./fittings.js"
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
 if(styles[h.prop].loose){
    const chair=h.prop==="chair"
    velocity.multiplyScalar(chair?.94:.797)
    spin=Math.min(chair?10.4:7.7,.87+v*(chair?.49:.364))
    // At walking speed a chair tips gently rather than becoming airborne.
    velocity.y*=Math.min(.83,v*.09)
    speed=Math.hypot(velocity.x,velocity.z)
    if(speed>13.7)velocity.multiplyScalar(13.7/speed)
 }else if(h.prop==="fence"){
    // The top rail yields forward. A hinged panel skids and folds rather
    // than being thrown like the much lighter street litter.
    velocity.multiplyScalar(.39)
    spin=Math.min(6.7,1.94+v*.144)
 }else if(h.prop==="planter"){
    velocity.multiplyScalar(.57);spin*=.74
 }else if(pole){
    spin=-Math.min(5.85,(1.242+v*.211)*3.733/Math.max(3.136,L))
    velocity.x*=.829;velocity.z*=.829
 }
 if(h.prop==="parasol"){
    // The hem catches air before the ribs fold. A weighted foot skids
    // along the paving while the upper section tends to stay behind.
    velocity.y*=.54
    spin*=.787
 }
 const fold=h.prop==="parasol"?foldingCanopy(geo,hull,cx,cy,cz,high,h):null
 let omega=vec(dz*spin,(seed()-.5)*spin*.36,-dx*spin)
 return {mesh,position:mesh.position,q:mesh.quaternion,velocity,omega,hull,extent:L,fold,
    inverseI:Math.min(11.9,10/(L*L+.292)),age:0,rest:0,asleep:false,touched:false,
    y0:y,kind:h.prop,id:h.id,impact:h}
}
// A torn bay can span a perforated screen, metal posts and a latch.
// A planter carries its leaves. Keep the material-specific vertex slices
// together in one body, with one support hull and one landing sound.
function detachTogether(list,h){
 const body=detach(list[0],h)
 body.vertices=list[0].last-list[0].first
 if(list.length===1)return body
 const group=new T.Group()
 group.position.copy(body.position)
 body.mesh.position.set(0,0,0);group.add(body.mesh)
 for(let i=1;i<list.length;i++){
    const part=list[i],piece=detach(part,h)
    body.vertices+=part.last-part.first
    piece.mesh.position.sub(group.position)
    group.add(piece.mesh)
    for(const v of piece.hull)body.hull.push(v.add(piece.mesh.position))
    body.extent=Math.max(body.extent,piece.extent)
    body.inverseI=Math.min(body.inverseI,piece.inverseI)
 }
 body.mesh=group;body.position=group.position;body.q=group.quaternion
 return body
}
const cross=vec(),V=vec(),J=vec(),tangent=vec(),r=vec(),point=vec()
const upward=vec(0,1,0),spinAxis=vec(),rot=new T.Quaternion(),lever=vec()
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
function integrate(a,d,car,dt,thud,refresh){
 a.age+=dt
 if(a.fold&&!a.fold(a.age,refresh))a.fold=null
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
 if(a.age<2.8||a.loose)bounceOffCar(a,car,impulse)
 if(a.loose||a.kind==="fence")bounceOffWalls(a,d,impulse)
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
// One shared instanced buffer for shattered lenses, paint and bolts.
function fragments(scene,d){
 const capacity=324
 let geo=new T.OctahedronGeometry(1,0),material=new T.MeshStandardMaterial({color:0xffffff,roughness:.36,metalness:.18})
 let group=new T.InstancedMesh(geo,material,capacity)
 group.instanceMatrix.setUsage(T.DynamicDrawUsage);group.frustumCulled=false
 group.visible=false;group.receiveShadow=true;scene.add(group)
 const items=[],piece=new T.Object3D(),color=new T.Color(),rnd=rng(41379)
 function scatter(h,drop){
    if(styles[h.prop]?.loose)return
    const wood=h.prop==="tree"
    const glass=h.prop==="lamp"||h.prop==="signal"
    const brush=h.prop==="bush"||h.prop==="hedge"||h.prop==="planter"
    const pickets=h.prop==="fence",timber=h.panel==="timber"
    let count=drop?(glass?21:6):Math.floor(clamp(h.severity*.63+(glass?10:4),4,22))
    if(pickets)count=drop?2:timber?14:7
    if(wood)count=drop?34:Math.ceil(13+38*h.radius)
    if(brush)count=drop?5:Math.ceil((h.prop==="hedge"?13:7)+Math.min(14,h.severity*.56))
    for(let i=0;i<count;i++){
       if(brush){
         const t=rnd()*Math.PI*2,a=Math.sin(t),b=Math.cos(t)
         const twig=i%6===5,span=rnd()*Math.min(.92,h.radius||.55)
         const v=(.62+.77*rnd())*Math.min(8,.74+.155*h.incident)
         const tint=twig?0x8e6439:[0x657635,0x869d45,0x66833c,0x43582b,0x8a9e49][i%5]
         items.push({x:h.x+a*span,z:h.z+b*span,y:h.y+(drop?.14:Math.min(1.09,(h.height||1)*(.35+.42*rnd()))),
          dx:v*(h.ix+a*.72),dz:v*(h.iz+b*.72),dy:.62+rnd()*Math.min(4.29,1.28+v*.67),
          w:twig?.012:.028+rnd()*.037,h:twig?.013:.006,l:(twig?.105:.043)+rnd()*.088,
          life:2.63+rnd()*3.32,age:0,turn:5+rnd()*22,base:h.y,tint,leaf:!twig})
         continue
       }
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
           dy:1.298+rnd()*(drop?2.611:5.27),w:m,h:m*(.172+rnd()*.396),l:m*(pickets?2+rnd()*3:1.145+rnd()*1.393),
           life:1.651+rnd()*2.667,age:0,turn:5+rnd()*21,landed:false,base:h.y,
           tint:pickets?(timber?[0xad7c4c,0xcc9462,0xce995a,0x614532,0x896344]:[0x485153,0x33373a,0x4c4946,0x86867d,0x585854])[i%5]:glass?[0x99cad7,0xf5ebd2,0x949591,0x534e49,0x36383c][i%5]:[0x5d5a58,0xb7b8bb,0x94908e,0x413b35][i%4]})
    }
 }
 function update(dt){
    if(!items.length){group.visible=false;return}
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
 return {scatter,update,clear(){items.length=group.count=0;group.visible=false}}
}
export function breakage(scene,d){
 const groves=new Map(),visible=new Map(),bodies=[],debris=fragments(scene,d),brush=bentBrush(d),glass=safetyGlass(scene,d),water=hydrantWater(scene,d)
 let revision=0,treeRevision=0,last=null,hits=0,landings=0,onLanding,onSecondary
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
       if(d.broken?.has(part.id)){
          if(!part.shadow&&styles[part.kind]?.leaves)brush.flatten(part)
          else hide(part)
          continue
       }
       if(part.stem){
          const c=d.at(part.x,part.z)
          ;(c.shrubs??=new Set()).add(part.stem)
          d.gardenRevision=(d.gardenRevision||0)+1
       }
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
       if(part.stem&&d.at(part.x,part.z).shrubs?.delete(part.stem))d.gardenRevision++
       part.mesh=null
    }
 }
 function impact(h,p,silent=false){
    if(!h.fragile)return
    let list=visible.get(h.id)
    if(h.prop==="tree"&&h.index!=null){
      treeRevision++
      list=slices(groves.get(d.at(h.x,h.z)),h.index,h.x,h.z,h.ground)
    }
    const foliage=styles[h.prop]?.leaves
    if(foliage)brush.remember(h)
    let vertices=0
    if(list?.length){
       const pieces=list.filter(part=>!part.shadow&&!part.glass)
       if(!silent)for(const part of list)if(part.glass){
         h.glass=true
         glass.breakPane(part,h)
       }
       if(!silent&&!foliage&&pieces.length){
         const rails=h.prop==="fence"?pieces.find(part=>part.rails):null
         const parts=rails&&buckle(rails,h,detach)
         const frame=parts?pieces.filter(part=>part!==rails):pieces
         const debris=parts||[]
         if(frame.length)debris.push(h.prop==="tree"?breakTree(frame,h,d):detachTogether(frame,h))
         if(rails)h.panel=rails.rails
         for(const body of debris){
           body.bridge=p.bridge
           body.loose=!!styles[h.prop]?.loose||h.prop==="parasol"||h.prop==="planter"||h.prop==="bench"
           body.canBump=body.loose&&!h.remote&&!h.indirect
           scene.add(body.mesh)
           bodies.push(body)
           vertices+=body.vertices
         }
       }
       for(const part of list){
         if(!part.shadow&&foliage){
           brush.flatten(part,!silent,h.incident)
           vertices+=part.last-part.first
         }else hide(part)
       }
       visible.delete(h.id)
       if(silent)revision++
    }
    if(silent)return
    hits++
    last={id:h.id,kind:h.prop,x:h.x,z:h.z,incident:h.incident,impulse:h.impulse,vertices}
    revision++
    if(h.prop==="hydrant")water.release(h)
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
    const car=bodies.length?bodywork(p):null,limit=bodies.length-64
    for(let j=bodies.length-1;j>=0;j--){
       const a=bodies[j]
       if(j<limit){
          scene.remove(a.mesh);a.mesh.traverse(o=>o.geometry?.dispose())
          bodies.splice(j,1);continue
       }
       let distance=Math.hypot(p.x-a.position.x,p.z-a.position.z)
       a.mesh.visible=distance<497
       if(a.asleep&&a.loose&&distance<8&&Math.abs(p.v)>.39)bounceOffCar(a,car,impulse)
       if(!a.asleep)for(let i=0;i<n&&!a.asleep;i++){
          if(a.kind==="tree")topple(a,h,rustle)
          else integrate(a,d,car,h,clatter,i===n-1)
          if(a.canBump){
            const secondary=bumpFurniture(a,d,p)
            if(secondary){impact(secondary,p);onSecondary?.(secondary)}
          }
       }
    }
    brush.update(dt)
    debris.update(dt)
    glass.update(dt)
    water.update(dt,p)
 }
 function exchange(saved){
    const previous=exchangeDamage(d,saved)
    previous.directions=brush.exchange(saved?.directions)
    if(d.cleared.size||previous.trees.size)treeRevision++
    debris.clear()
    glass.clear()
    water.clear()
    for(const body of bodies){
     scene.remove(body.mesh)
     body.mesh.traverse(o=>o.geometry?.dispose())
    }
    bodies.length=0;hits=landings=0;last=null
    revision++
    return previous
 }
 return {prime:water.prime,exchange,bind,unbind,impact,step,bodies,visible,onLanding:fn=>onLanding=fn,onSecondary:fn=>onSecondary=fn,
    revision:()=>revision,treeRevision:()=>treeRevision,stats:()=>({hits,landings,glass:glass.count(),broken:d.broken?.size||0,active:bodies.filter(b=>!b.asleep).length,last})}
}
