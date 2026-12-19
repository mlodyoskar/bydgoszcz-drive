import * as T from "three"
import {localFlow,riverBanks,bankDepth,bankProfile} from "./riverFlow.js"
import {clamp,rng,TAU} from "./util.js"

function texture(data,size,format){
 const t=new T.DataTexture(data,size,size,format)
 t.magFilter=t.minFilter=T.LinearFilter
 t.needsUpdate=true
 return t
}

// Periodic, directional wave spectrum. Integer wave numbers make every
// octave seamless. Sum the analytic derivatives instead of finite
// differences of a quantized height map. The fourth channel is a field
// of small bubbles used in disturbed water.
export function spectrum(){
 const N=256,m=N*N,rgba=new Uint8Array(4*m),rand=rng(4113)
 const gx=new Float32Array(m),gz=new Float32Array(m),h=new Float32Array(m)
 const wave=Float32Array.from({length:N},(_,i)=>Math.sin(TAU*i/N))
 for(let i=0;i<78;i++){
   const k=3*Math.pow(11,rand()),angle=(rand()+rand()-1)*1.59
   const x=Math.round(k*Math.cos(angle)),z=Math.round(k*Math.sin(angle))
   const a=Math.pow(8/k,.22)*(.37+.69*rand()),w=a*8/k
   const u=a*x/k,v=a*z/k,phase=Math.floor(rand()*N)
   for(let j=0,q=0;j<N;j++){
     let p=j*z+phase
     for(let l=0;l<N;l++,p+=x,q++){
       const slope=wave[p&255]
       gx[q]+=u*slope;gz[q]+=v*slope
       h[q]-=w*wave[(p+64)&255]
     }
   }
 }
 const seed=Float32Array.from({length:2*32*32},()=>rand())
 for(let j=0,q=0;j<N;j++)for(let i=0;i<N;i++,q++){
   let edge=4,second=5
   for(let z=(j>>3)-1;z<=(j>>3)+1;z++)for(let x=(i>>3)-1;x<=(i>>3)+1;x++){
     const l=((x&31)+(z&31)*32)*2
     const dx=i/8-x-seed[l],dz=j/8-z-seed[l+1],f=dx*dx+dz*dz
     if(f<edge){second=edge;edge=f}
     else if(f<second)second=f
   }
   rgba[q*4]=clamp(128+gx[q]*12,0,255)
   rgba[q*4+1]=clamp(128+gz[q]*12,0,255)
   rgba[q*4+2]=clamp(128+h[q]*8,0,255)
   rgba[q*4+3]=clamp(222-208*Math.sqrt(second)+235*Math.sqrt(edge)+42*rand(),0,255)
 }
 const t=texture(rgba,N,T.RGBAFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.anisotropy=4
 return t
}

// Stable world-space patches, snapped in whole texels. Keep the two
// resolutions separate: centimetric distance to bank, much slower change of
// the channel velocity. Updated only when we leave the centre of a patch.
const N=384,Q=64,step=2.5
export function shoreAtlas(){
 const distances=new Uint8Array(2*N*N),vectors=new Uint8Array(Q*Q*4)
 const shore=texture(distances,N,T.RGFormat),flow=texture(vectors,Q,T.RGBAFormat)
 const origin=new T.Vector2(-1e6,-1e6)
 const uniforms={shore:{value:shore},flow:{value:flow},basin:{value:origin}}
 function line(d,e){
   const shelf=bankProfile(d,e)
   let x=(e.x-origin.x)*step-.5,z=(e.z-origin.y)*step-.5
   const dx=e.dx*step,dz=e.dz*step,inv=e.inv/(step*step)
   const left=Math.max(0,Math.floor(Math.min(x,x+dx)-14))
   const right=Math.min(N-1,Math.ceil(Math.max(x,x+dx)+14))
   const top=Math.max(0,Math.floor(Math.min(z,z+dz)-14))
   const bottom=Math.min(N-1,Math.ceil(Math.max(z,z+dz)+14))
   for(let v=top;v<=bottom;v++){
     const rz=v-z
     for(let u=left,q=2*(v*N+left);u<=right;u++,q+=2){
       const rx=u-x,t=clamp((rx*dx+rz*dz)*inv,0,1)
       const ax=rx-t*dx,az=rz-t*dz
       const distance=Math.sqrt(ax*ax+az*az)/step
       if(distance<4)distances[q+1]=Math.min(distances[q+1],bankDepth(shelf,t,distance)*255/3.1)
       if(distance*50<distances[q])distances[q]=distance*50
     }
   }
 }
 // The moored Lemara lies inside the open river polygon. Its curved hull
 // narrows the free surface at the same waterline as brda.js. Add only
 // horizontal clearance, without inventing a shallow river bed below it.
 function hull(){
   const left=Math.max(0,Math.floor((105-origin.x)*step))
   const right=Math.min(N-1,Math.ceil((167-origin.x)*step))
   const top=Math.max(0,Math.floor((198-origin.y)*step))
   const bottom=Math.min(N-1,Math.ceil((232-origin.y)*step))
   if(left>right||top>bottom)return
   const c=Math.cos(.3715),s=Math.sin(.3715)
   for(let j=top;j<=bottom;j++){
     const z=origin.y+(j+.5)/step-205.47
     for(let i=left,k=2*(j*N+left);i<=right;i++,k+=2){
       const x=origin.x+(i+.5)/step-111.24
       const u=x*c+z*s,v=z*c-x*s,du=u-clamp(u,2.8,48.83)
       const gap=Math.max(0,Math.sqrt(du*du+v*v)-2.64)
       if(gap*50<distances[k])distances[k]=gap*50
     }
   }
 }
 // A bridge blocks vertical rain, but not the waves moving beneath it.
 // Rasterize the deck into the spare channel of the velocity field.
 function shelter(s,unit){
   const pad=s.radius+2*unit
   const left=Math.max(0,Math.floor((Math.min(s.x,s.X)-pad-origin.x)/unit))
   const right=Math.min(Q-1,Math.ceil((Math.max(s.x,s.X)+pad-origin.x)/unit))
   const top=Math.max(0,Math.floor((Math.min(s.z,s.Z)-pad-origin.y)/unit))
   const bottom=Math.min(Q-1,Math.ceil((Math.max(s.z,s.Z)+pad-origin.y)/unit))
   for(let j=top;j<=bottom;j++){
     const z=origin.y+(j+.5)*unit-s.z
     for(let i=left,k=4*(j*Q+left)+2;i<=right;i++,k+=4){
       const x=origin.x+(i+.5)*unit-s.x
       const along=x*s.ux+z*s.uz,across=Math.abs(z*s.ux-x*s.uz)
       const gap=Math.max(across-s.radius,-along-1,along-s.len-1)
       vectors[k]=Math.min(vectors[k],Math.max(0,127+gap*147))
     }
   }
 }
 function update(d,x,z){
   const side=N/step
   if(Math.abs(x-origin.x-side*.5)<19.2&&Math.abs(z-origin.y-side*.5)<19.2)return
   origin.set(Math.round(x/19.2)*19.2-side*.5,Math.round(z/19.2)*19.2-side*.5)
   const p=origin.x-6,q=origin.y-6,r=p+side+12,b=q+side+12
   distances.fill(255)
   const seen=new Set(),bridges=new Set()
   d.cover(p,q,r,b,c=>{
     if(c.r)for(const s of c.r)if(s.y!=null&&s.radius>0&&!s.sharedDeck)bridges.add(s)
     for(const a of c.water){
       if(seen.has(a))continue
       seen.add(a)
       for(const e of riverBanks(d,a))if(e.r>p&&e.l<r&&e.b>q&&e.t<b)line(d,e)
     }
   })
   hull()
   const out={}
   for(let j=0,k=0;j<Q;j++)for(let i=0;i<Q;i++){
     localFlow(origin.x+(i+.5)*side/Q,origin.y+(j+.5)*side/Q,out)
     vectors[k++]=Math.round(128+out.vx*170)
     vectors[k++]=Math.round(128+out.vz*170)
     vectors[k++]=255;vectors[k++]=255
   }
   for(const bridge of bridges)shelter(bridge,side/Q)
   shore.needsUpdate=flow.needsUpdate=true
 }
 return {uniforms,update}
}

// Coarse land and building coverage around an airborne camera. The
// underlying 3.2 m land codes are also used by horizon.js. Snapping this
// cache to whole 32-cell blocks keeps mip levels aligned across updates.
export function aerialAtlas(){
 const n=384,side=n*3.2
 const texels=new Uint8Array(n*n*2),land=texture(texels,n,T.RGFormat)
 land.generateMipmaps=true
 land.minFilter=T.LinearMipmapLinearFilter
 const origin=new T.Vector2(-1e6,-1e6)
 function update(d,x,z,y){
   if(!d.airCodes||y<43||y>710)return
   if(Math.abs(x-origin.x-side*.5)<134&&Math.abs(z-origin.y-side*.5)<134)return
   if(y<174&&d.ground&&y-d.ground(x,z)<16)return
   const u=Math.round(x/102.4)*32-n/2,v=Math.round(z/102.4)*32-n/2
   origin.set((u-.5)*3.2,(v-.5)*3.2)
   const source=d.airCodes,start=u+2850,end=start+n
   const l=Math.max(0,-start),r=n-Math.max(0,end-7350)
   if(l||r<n||v+3150<0||v+3150+n>6000)texels.fill(0)
   for(let j=0;j<n;j++){
     const row=v+3150+j
     if(row<0||row>=6000)continue
     const offset=row*7350+start
     for(let i=l,k=2*(j*n+l);i<r;i++){
       const code=source[d.airStride===2?(row>>1)*3675+((start+i)>>1):offset+i]
       texels[k++]=code===1?0:255
       texels[k++]=code>=17&&code<=19?255:code>=21?169:0
     }
   }
   land.needsUpdate=true
 }
 return {update,uniforms:{riverLand:{value:land},landOrigin:{value:origin}}}
}

// A small, fixed-cost mesh for the waterline in close views. Rasterize the
// existing water triangles onto its grid when the camera crosses a patch.
// Only complete wet quads survive, so no sheet of water covers an island.
export function wavePatch(mat){
 const cells=120,n=cells+1,spacing=.16,count=n*n,radius=cells*spacing*.5
 let mesh,geometry,xyz,index,shore,x0,z0,keyX,keyZ
 function create(scene){
   geometry=new T.BufferGeometry()
   xyz=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
   index=new T.BufferAttribute(new Uint16Array(cells*cells*6),1).setUsage(T.DynamicDrawUsage)
   geometry.setAttribute("position",xyz)
   geometry.setIndex(index)
   // Static water uses the regular batch tile, 19. Positive weights fade
   // along the perimeter of this patch.
   shore=new T.BufferAttribute(new Float32Array(count),1)
   for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){
     shore.array[k]=-Math.min(1,Math.min(i,j,cells-i,cells-j)/12)
   }
   geometry.setAttribute("tile",shore)
   mesh=new T.Mesh(geometry,mat)
   mesh.name="Powierzchnia przy pływaku"
   mesh.renderOrder=-.2
   scene.add(mesh)
 }
 function fill(d,a){
   const p=a[1],tri=a[2],data=xyz.array
   for(let k=0;k<tri.length;k+=3){
     const u=tri[k],v=tri[k+1],w=tri[k+2]
     const ax=(p[u*2]-x0)/spacing,az=(p[u*2+1]-z0)/spacing
     const bx=(p[v*2]-x0)/spacing,bz=(p[v*2+1]-z0)/spacing
     const cx=(p[w*2]-x0)/spacing,cz=(p[w*2+1]-z0)/spacing
     const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(cells,Math.floor(Math.max(ax,bx,cx)))
     const t=Math.max(0,Math.ceil(Math.min(az,bz,cz))),b=Math.min(cells,Math.floor(Math.max(az,bz,cz)))
     if(l>r||t>b)continue
     const x=bx-ax,z=bz-az,X=cx-ax,Z=cz-az,det=x*Z-z*X
     if(Math.abs(det)<1e-8)continue
     const y=d.pool(a,u),dy=d.pool(a,v)-y,DY=d.pool(a,w)-y
     for(let j=t;j<=b;j++){
       const q=j-az
       for(let i=l,k=(n*j+l)*3+1;i<=r;i++,k+=3){
         const f=((i-ax)*Z-q*X)/det,g=(q*x-(i-ax)*z)/det
         if(f>=-1e-6&&g>=-1e-6&&f+g<=1.000001)data[k]=Math.max(data[k],y+f*dy+g*DY)
       }
     }
   }
 }
 function update(scene,d,x,z,level){
   const i=Math.round(x/3.2),j=Math.round(z/3.2)
   if(keyX===i&&keyZ===j){
     if(mesh)mesh.visible=!!geometry.drawRange.count
     return
   }
   keyX=i;keyZ=j
   const cx=i*3.2,cz=j*3.2
   x0=cx-radius;z0=cz-radius
   const candidates=new Set()
   d.cover(x0,z0,cx+radius,cz+radius,c=>{
     for(const a of c.water){
       const [l,t,r,b]=a.bounds
       if(l>cx+radius||r<x0||t>cz+radius||b<z0)continue
       candidates.add(a)
     }
   })
   if(!mesh){
     if(!candidates.size)return
     create(scene)
   }
   const data=xyz.array
   for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=3){
     data[k]=x0+i*spacing;data[k+1]=-900;data[k+2]=z0+j*spacing
   }
   for(const a of candidates)fill(d,a)
   let len=0
   const indices=index.array
   for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
     const a=j*n+i,b=a+n
     const y=data[3*a+1]
     if(y<0||Math.abs(y-data[3*b+1])>.28||Math.abs(y-data[3*a+4])>.28||Math.abs(y-data[3*b+4])>.28)continue
     indices[len++]=a;indices[len++]=b;indices[len++]=b+1
     indices[len++]=a;indices[len++]=b+1;indices[len++]=a+1
   }
   geometry.setDrawRange(0,len)
   geometry.boundingSphere=new T.Sphere(new T.Vector3(cx,level,cz),radius*1.6)
   xyz.needsUpdate=index.needsUpdate=true
   mesh.visible=len>0
 }
 function hide(){if(mesh)mesh.visible=false}
 return {update,hide}
}

// A small tiling bed of gravel for the shallows. Pack stone tone, slope
// and mineral colour in a single texture. Round the stones analytically,
// then mix two rotated scales of the material below the refracted view.
export function gravel(){
 const n=256,m=n*n,rand=rng(9532)
 const rgba=new Uint8Array(m*4)
 const pebbles=Array.from({length:256},()=>{
   const a=TAU*rand(),r=.16+.43*rand()
   return {x:.17+.66*rand(),z:.17+.66*rand(),dx:Math.cos(a),dz:Math.sin(a),w:1/r,h:1/(r*(.46+.47*rand())),tone:rand(),hue:rand()}
 })
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
   let u=i/16,v=j/16,tone=.31+rand()*.32,hue=.63+rand()*.25,nx=0,nz=0,top=0
   for(let z=(j>>4)-1;z<=(j>>4)+1;z++)for(let x=(i>>4)-1;x<=(i>>4)+1;x++){
     const a=pebbles[(x&15)+(z&15)*16],px=u-x-a.x,pz=v-z-a.z
     const dx=(px*a.dx+pz*a.dz)*a.w,dz=(pz*a.dx-px*a.dz)*a.h
     const h=1-dx*dx-dz*dz+.145*(rand()-.5)
     if(h<=top)continue
     top=h;hue=a.hue
     tone=(.19+.57*a.tone+rand()*.125)*(.61+.51*Math.sqrt(h))
     nx=dx*a.dx-dz*a.dz;nz=dz*a.dx+dx*a.dz
   }
   rgba[k]=clamp(255*tone,0,255);rgba[k+1]=128+nx*102;rgba[k+2]=128+nz*102;rgba[k+3]=255*hue
 }
 const t=texture(rgba,n,T.RGBAFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.anisotropy=4
 return t
}
