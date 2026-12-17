import {clamp,rng,hash} from './util.js'
import {material,face,plane,ridgeFrame} from './shell.js'
import {frame} from './masonry.js'
import {spans} from './villaEnvelope.js'

// Form a graph of roof edges. Shared hip and ridge vertices are offset
// once so that an eave can extend past the footprint without leaving
// triangular slits where two planes or a rake and a gutter meet.
function edges(ctx){
 let points=new Map(),edges=new Map(),panels=[]
 function node(pt){
  let key=pt.map(u=>Math.round(u*1000)).join(',')
  let obj=points.get(key)
  if(!obj){
   obj={id:points.size,p:pt,faces:[],ends:[]};points.set(key,obj)
  }
  return obj
 }
 for(let rings of ctx.mesh.roof){
  let n=plane(rings[0]),neg=n[1]<0
  if(neg)n=n.map(q=>-q)
  let panel={n,flat:n[1]>.993,rings:[]}
  for(let loop of rings){
   let nodes=loop.map(node)
   if(neg)nodes.reverse()
   panel.rings.push(nodes)
   for(let i=0,j=nodes.length-1;i<nodes.length;j=i++){
    let a=nodes[j],b=nodes[i],X=b.p[0]-a.p[0],Z=b.p[2]-a.p[2],len=Math.hypot(X,Z)
    if(len<.007)continue
    a.faces.push(panel)
    let id=Math.min(a.id,b.id)*65536+Math.max(a.id,b.id)
    let old=edges.get(id)
    if(old){old.pair=panel;continue}
    let u=X/len,v=Z/len,dot=-v*n[0]+u*n[2]
    let level=Math.abs(a.p[1]-b.p[1])<.115*len+.046
    let gutter=!panel.flat&&level&&dot>.061
    let ext=panel.flat?.086:gutter?ctx.contemporary?.382:.466:.323
    edges.set(id,{panel,a,b,u,v,dot,len,level,gutter,ext})
   }
  }
  panels.push(panel)
 }
 for(let e of edges.values())if(!e.pair){e.a.ends.push(e);e.b.ends.push(e)}
 for(let p of points.values()){
  let x=0,z=0,h=0
  if(p.ends.length){
   let [a,b]=p.ends
   x=-a.v*a.ext;z=a.u*a.ext
   if(b){
    let delta=a.u*b.v-a.v*b.u
    if(Math.abs(delta)>.155){
     x=(a.ext*b.u-b.ext*a.u)/delta
     z=(a.ext*b.v-b.ext*a.v)/delta
    }
   }
   let scale=Math.min(1,.79/(Math.hypot(x,z)||1))
   x*=scale;z*=scale
   for(let {n} of p.faces)h+=clamp(-(n[0]*x+n[2]*z)/Math.max(.25,n[1]),-.31,.18)
   h/=Math.max(p.faces.length,1)
  }
  p.out=[p.p[0]+x,p.p[1]+h,p.p[2]+z]
 }
 return {panels,edges:edges.values()}
}

function rim(ctx,e){
 let {g,metal,edge,plaster,contemporary}=ctx
 let {a,b,panel,pair,len,u,v,gutter,level}=e
 if(len<.029)return
 let A=a.out,B=b.out,n=panel.n
 if(pair){
  if(e.dot<-.044&&n[0]*pair.n[0]+n[1]*pair.n[1]+n[2]*pair.n[2]<.976)g.bar(A,B,.083,edge,5)
  return
 }
 const shift=(p,h,r=0)=>[p[0]-r*v,p[1]+h,p[2]+r*u]
 if(panel.flat){
  // Raised flashing and the exposed return of the parapet below it.
  let C=shift(A,.129),D=shift(B,.129),R=shift(A,-.167),S=shift(B,-.167)
  g.quad(R,S,D,C,19,plaster)
  g.quad(R,S,shift(b.p,-.166),shift(a.p,-.166),19,0x95918b)
  g.quad(C,D,shift(D,0,-.294),shift(C,0,-.294),19,metal)
  g.quad(shift(C,-.077,.009),shift(D,-.077,.009),shift(D,.013,.009),shift(C,.013,.009),19,metal)
  if(level&&len>5.1&&a.p[1]>2.4)pipe(ctx,e,.12)
  return
 }
 let A1=shift(A,-.144),B1=shift(B,-.144)
 g.quad(A,B,B1,A1,19,metal)
 g.quad(A1,B1,shift(b.p,-.144),shift(a.p,-.144),-33,contemporary?0xc1bbb6:0xb99171,len/2.5,.185)
 if(gutter){
  g.bar(shift(A,-.078,.044),shift(B,-.078,.044),.073,metal,5)
  if(len>3.64&&a.p[1]>1.91)pipe(ctx,e,.454)
  if(len>17.61&&b.p[1]>1.91)pipe(ctx,e,.454,true)
 }else if(!level){
  g.quad(shift(A,-.071,.029),shift(B,-.071,.029),shift(B,.008,.029),shift(A,.008,.029),19,edge)
 }
}
function pipe(ctx,e,r,rev=false){
 let {g,metal}=ctx,{u,v,a,b,len}=e
 if(rev)[a,b]=[b,a]
 let t=.29/len,x=a.p[0]*(1-t)+b.p[0]*t,z=a.p[2]*(1-t)+b.p[2]*t
 let h=a.out[1]*(1-t)+b.out[1]*t-.12
 // At a dormer or an internal roof step a potential pipe can land
 // in the middle of another wall. Keep its window and canopy clear.
 for(let wall of ctx.walls)if(wall.openings?.length){
  let dx=x-wall.x,dz=z-wall.z
  if(Math.abs(dz*wall.u-dx*wall.v)>.196)continue
  let c=dx*wall.u+dz*wall.v
  if(wall.openings.some(q=>q.y<h&&Math.abs(q.x-c)<q.w*.5+(q.what==='door'?.627:.137)))return
 }
 let P=(y,k=.109)=>[x-k*v,y,z+k*u]
 let top=h-Math.max(.09,r*.57)
 g.bar(P(h,r),P(top),.052,metal,4)
 g.bar(P(top),P(.236),.052,metal,5)
 g.bar(P(.236),P(.116,.219),.054,metal,4)
}

// Local roof coordinates in true upslope metres. The same span test that
// admits a wall window keeps roof lights and arrays away from a hip.
function chart(ring,n){
 let f=Math.hypot(n[0],n[2])
 if(f<.149||n[1]<.28)return
 let u=n[2]/f,v=-n[0]/f,[x,y,z]=ring[0]
 let verts=ring.map(([a,b,c])=>[(a-x)*u+(c-z)*v,(b-y)/f])
 let L=1e5,H=-1e5,area=0
 for(let i=0,j=verts.length-1;i<verts.length;j=i++){
  let a=verts[j],b=verts[i]
  L=Math.min(L,b[1]);H=Math.max(H,b[1])
  area+=a[0]*b[1]-a[1]*b[0]
 }
 function P(s,t,d=0){
  let k=d*f-t*n[1]
  return [x+u*s-v*k,y+f*t+n[1]*d,z+v*s+u*k]
 }
 return {H,L,P,area:Math.abs(area)*.5,n,verts,u,v,f}
}
function furniture(ctx,c,R,kind){
 let {g,metal}=ctx,{H,L,P,n,verts,f,u,v}=c
 let chimney=kind===0,solar=kind===1
 let t=chimney?Math.max(L+.825,H-1.42):L+(H-L)*.48
 let h=chimney?.951:solar?1.69:1.252
 if(t-h*.5<L+.241||t+h*.5>H-.235)return false
 let bounds=spans(verts,t-h*.5-.165,t+h*.5+.165).sort((a,b)=>b[1]-b[0]-a[1]+a[0])[0]
 if(!bounds)return false
 let [l,r]=bounds,s=(l+r)*.5,span=r-l-.94
 if(chimney){
  if(span<.935)return false
  let [x,y,z]=P(s+(span-.94)*(.12+R()*.18)*(R()<.5?1:-1),t)
  stack(ctx,x,y,z,Math.atan2(v,u),Math.min(1.85,f*(H-t)+.747),f/n[1])
  return true
 }
 if(solar&&span<2.1||!solar&&span<1.17)return false
 const rect=(q,j,w,h,d,m,k=19)=>g.quad(P(q-w/2,j-h/2,d),P(q+w/2,j-h/2,d),P(q+w/2,j+h/2,d),P(q-w/2,j+h/2,d),k,m)
 let count=solar?Math.min(7,Math.floor(span/1.065)):span>3.15&&R()<.59?2:1
 let w=solar?1.045:.889,gap=solar?.018:.525
 for(let i=0;i<count;i++){
  let q=s+(i-(count-1)*.5)*(w+gap)
  let dz=solar?.168:.096
  let a=P(q-w/2,t-h/2,dz),b=P(q+w/2,t-h/2,dz),c=P(q+w/2,t+h/2,dz),d=P(q-w/2,t+h/2,dz)
  g.quad(a,b,c,d,19,solar?0x90959b:metal)
  g.quad(a,b,P(q+w/2,t-h/2,.016),P(q-w/2,t-h/2,.016),19,metal)
  g.quad(a,d,P(q-w/2,t+h/2,.016),P(q-w/2,t-h/2,.016),19,metal)
  g.quad(c,b,P(q+w/2,t-h/2,.016),P(q+w/2,t+h/2,.016),19,metal)
  rect(q,t,w-(solar?.046:.135),h-(solar?.049:.14),dz+.011,solar?0x162132:0x435262,-22)
  if(solar){
   rect(q,t,.012,h-.031,dz+.018,0x667380)
   for(let j=1;j<6;j++)rect(q,t-h*.5+j*h/6,w-.031,.009,dz+.018,0x566272)
  }else{
   rect(q,t+h*.5-.06,w+.026,.117,dz+.018,0x9b9790)
   rect(q,t-h*.5-.056,w+.136,.168,.034,0x646466)
  }
 }
 return true
}
function stack(ctx,x,y,z,a,h,slope=0){
 let {g,metal,contemporary}=ctx,{P,panel,box,pole}=frame(g,x,z,a)
 let k=contemporary?-37:-30,m=contemporary?0xeae7df:0xf2e5d9
 let low=y-.239-.29*slope,top=y+h
 for(let side of [-1,1]){
  g.quad(P(-.34,low,side*.244),P(.34,low,side*.244),P(.34,top,side*.244),P(-.34,top,side*.244),k,m,.339,(top-low)/2.31)
  g.quad(P(side*.34,low,-.244),P(side*.34,low,.244),P(side*.34,top,.244),P(side*.34,top,-.244),k,m,.243,(top-low)/2.31)
  panel(side*.154,top-.229,.25,.159,.119,0x2b2a2a)
  if(!contemporary)panel(side*.154,top-.229,-.25,.159,.119,0x2b2a2a)
 }
 box(0,top-.022,0,.775,.102,.592,metal)
 for(let side of [-1,1]){
  pole(side*.153,top+.078,0,.209,.093,.092,0x555454,6)
  pole(side*.153,top+.239,0,.061,.126,.118,metal,6)
 }
}
export function tiled(ctx){
 let {g,b,mesh,detail,flat,service}=ctx,{tile,color}=material(b)
 let R=rng(hash(b.index,157))
 if(!detail){
  for(let rings of mesh.roof)face(g,rings,tile,color,3.8,3.61)
  return
 }
 let graph=edges(ctx),panes=[]
 for(let panel of graph.panels){
  let rings=panel.rings.map(loop=>loop.map(q=>q.out))
  face(g,rings,panel.flat?53:tile,panel.flat?0xb5b3ad:color,3.8,3.61)
  if(service||panel.flat||panel.rings.length>1)continue
  let c=chart(panel.rings[0].map(q=>q.p),panel.n)
  if(c&&c.area>8.3)panes.push(c)
 }
 for(let e of graph.edges)rim(ctx,e)
 if(service)return
 if(flat){
  let {len,w,P,u,v}=ridgeFrame(b[3])
  let [x,,z]=P(len*.23,0,w*.228)
  let top=-1
  for(let [ring] of mesh.roof){
   let h=0
   for(let q of ring)h+=q[1]/ring.length
   top=Math.max(top,h)
  }
  if(top>2.91&&w>2.42&&ctx.d.blocking(x,z))stack(ctx,x,top,z,Math.atan2(v,u),.891)
  return
 }
 panes.sort((a,b)=>b.area-a.area)
 let solar=R()<.264
 let panel=solar&&panes.find(c=>c.n[2]>-.018&&c.area>16&&furniture(ctx,c,R,1))
 let chimney=panes.find(c=>c!==panel&&furniture(ctx,c,R,0))
 if(R()<.78)panes.find(c=>c!==panel&&c!==chimney&&furniture(ctx,c,R,2))
}
