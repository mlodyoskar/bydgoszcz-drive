import * as T from "three"
import {hash,rng} from "./util.js"
import {climate} from "./weather.js"

// Small lawns that are clear of separately modelled driveways,
// platforms and stairs. The canvas mask and the land survey trim each bed
// down to its actual outline. Bounds in metres, relative stem length and
// an optional extra check for diagonal fences and parking bays.
const beds=[
 [2230,-6395.79,2254,-6378.1,1.08,(x,z)=>x>=2241||z<=-6387.03], // Café Niemczyk
 [-1424,1567,-1389,1590,1.11,(x,z)=>Math.abs(z-1578.21+.568*(x+1406))<2.91], // Gersona
 [-1409,1590,-1381,1607,.84,(x,z)=>Math.abs(z-1596.41+.556*(x+1396))<1.41], // parking bays
 [-1605,1548,-1583,1563,.96],         // house and garden by the turning head
 [51,193,70,199,.98]                  // grass between the towpath and the river
]

// Four fine cutouts of mown turf. Each card covers only a handspan.
// Offset stems within each root and leave a margin around the thin
// tips so they cannot bleed into a neighbouring patch in the atlas.
function sward(){
 const el=document.createElement("canvas")
 el.width=1024;el.height=128
 const ctx=el.getContext("2d"),roll=rng(2579513)
 for(let row=0;row<4;row++){
  ctx.save()
  ctx.translate(row*256,0)
  const lean=(row-1.6)*6
  for(let i=0;i<41;i++){
    const x=56+144*(.52*roll()+.48*roll()),y=127-8*roll()
    const h=(41+69*roll())*(1.-Math.abs(128-x)*.0032)
    const w=.93+3.46*roll()
    const dx=Math.max(5-x,Math.min(251-x,lean+(roll()-.5)*104+.223*(x-128)))
    const f=roll(),dry=roll()>.88
    const channel=(a,b)=>Math.round(a+f*b)
    ctx.fillStyle=dry?"rgb(190,166,96)":"rgb("+channel(89,66)+","+channel(111,58)+","+channel(49,39)+")"
    ctx.beginPath();ctx.moveTo(x-w,y)
    ctx.quadraticCurveTo(x-w+dx*.32,y-h*.551,x+dx,y-h)
    ctx.quadraticCurveTo(x+w+dx*.37,y-h*.535,x+w,y)
    ctx.fill()
  }
  // A few rosettes with broad leaflets and two small daisy heads.
  if(row===3){
   for(let j=0;j<13;j++){
    const u=58+roll()*141,v=62+roll()*41
    ctx.fillStyle=roll()>.5?"#6a8d34":"#719648"
    for(let i=0;i<3;i++){
     const a=i*2.094+j
     ctx.beginPath();ctx.ellipse(u+7*Math.cos(a),v+5*Math.sin(a),9,7,a,0,Math.PI*2);ctx.fill()
    }
   }
   for(const [x,y] of [[85,51],[161,35]]){
    ctx.strokeStyle="#71953a";ctx.lineWidth=2.8
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(120,120);ctx.stroke()
    ctx.fillStyle="#fff6da"
    for(let j=0;j<11;j++){
     const a=j*.571
     ctx.beginPath();ctx.ellipse(x+Math.cos(a)*7,y+Math.sin(a)*5,6.2,2.4,a,0,Math.PI*2);ctx.fill()
    }
    ctx.fillStyle="#ebaa24";ctx.beginPath();ctx.ellipse(x,y,5,4,0,0,Math.PI*2);ctx.fill()
   }
  }
  ctx.restore()
 }
 return el
}

let material
function stems(){
 if(material)return material
 const canvas=sward()
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.236,alphaToCoverage:true})
 mat.onBeforeCompile=shader=>{
   shader.uniforms.wetness=climate.wetness
   shader.vertexShader=`
     attribute vec4 shoot;
     attribute vec4 slant;
     uniform float wetness;
   `+shader.vertexShader.replace("#include <begin_vertex>",`
     // All members of a tuft fade together. Its root never slides as the
     // camera crosses a tile, and no new seeds are rolled during movement.
     float fade=1.-smoothstep(4.5,10.5,distance(cameraPosition,shoot.xyz));
     vMapUv.x=.25*(vMapUv.x+slant.w);
     vec2 offset=mat2(slant.x,slant.y,-slant.y,slant.x)*position.xz;
     vec3 transformed=shoot.xyz+vec3(offset.x,position.y*shoot.w,offset.y)*fade;
     vColor*=slant.z*(1.-wetness*.21);
   `)
   shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",`
     vec4 tuft=texture2D(map,vMapUv);
     diffuseColor.rgb=mix(vec3(.211,.234,.109),tuft.rgb*1.27,.534);
     diffuseColor.rgb=mix(diffuseColor.rgb,tuft.rgb,smoothstep(.35,.782,tuft.r));
     diffuseColor.a*=tuft.a;
   `).replace("#include <normal_fragment_begin>",`
     #include <normal_fragment_begin>
     // Both faces gather light from the sky.
     normal=normalize(vNormal);
   `)
 }
 material=mat
 return mat
}

function blades(){
 const pos=[],rgb=[],up=[],index=[],uv=[]
 const random=rng(75291)
 for(let j=0;j<3;j++){
   const angle=j*2.094+.241*random(),u=Math.cos(angle),v=Math.sin(angle)
   const r=.019,H=.051+.033*random(),lean=.015+.027*random()
   const w=.081+random()*.025,n=pos.length/3,colour=.892+random()*.178
   function point(h,t,d,luma){
     const x=r+t*lean
     const half=w*(.586+.464*t)
     pos.push(u*x-v*d*half,h,v*x+u*d*half)
     up.push(u*.114,.992,v*.114)
     const f=luma*colour
     rgb.push(f,f,f)
     uv.push(d*.5+.5,t)
   }
   point(-.007,0,-1,.697);point(-.007,0,1,.702)
   point(H,1,1,1.253);point(H*.921,1,-1,1.253)
   index.push(n,n+1,n+2,n,n+2,n+3)
 }
 const g=new T.InstancedBufferGeometry()
 g.setIndex(index)
 g.setAttribute("position",new T.Float32BufferAttribute(pos,3))
 g.setAttribute("uv",new T.Float32BufferAttribute(uv,2))
 g.setAttribute("color",new T.Float32BufferAttribute(rgb,3))
 g.setAttribute("normal",new T.Float32BufferAttribute(up,3))
 return g
}

function sprout(parent,list){
 const g=blades(),count=list.roots.length/4
 const roots=new T.InstancedBufferAttribute(new Float32Array(list.roots),4)
 g.setAttribute("shoot",roots)
 g.setAttribute("slant",new T.InstancedBufferAttribute(new Float32Array(list.turns),4))
 const b=new T.Box3().setFromBufferAttribute(roots).expandByScalar(.24)
 g.boundingBox=b
 g.boundingSphere=b.getBoundingSphere(new T.Sphere())
 g.instanceCount=count
 const mesh=new T.Mesh(g,stems())
 mesh.name="Kępy traw"
 mesh.receiveShadow=true
 mesh.onBeforeRender=(renderer,scene,camera)=>{
   g.instanceCount=b.distanceToPoint(camera.position)<10.5?count:0
 }
 parent.add(mesh)
}

// A black mask pixel can still be occupied by an independently built
// fence, planter, tree or parked car. Limit the list once per bed, then
// test the stem and the reach of its leaves against nearby capsules.
function clearOfFittings(cell,left,top,right,bottom){
 const parts=[]
 function add(x,z,X,Z,radius){
   const r=radius+.148
   if(Math.min(x,X)>right+r||Math.max(x,X)<left-r||
      Math.min(z,Z)>bottom+r||Math.max(z,Z)<top-r)return
   const u=X-x,v=Z-z
   parts.push(x,z,u,v,1/Math.max(1e-6,u*u+v*v),r*r)
 }
 for(const s of cell.solid)add(s.x,s.z,s.X??s.x,s.Z??s.z,s.r||.03)
 const trees=cell.trees
 for(let k=0;k<trees.length;k+=3){
   const x=trees[k],z=trees[k+1]
   add(x,z,x,z,Math.max(.093,trees[k+2]*.019))
 }
 for(const car of cell.cars){
   const u=car.ux*1.37,v=car.uz*1.37
   add(car.x-u,car.z-v,car.x+u,car.z+v,1.04)
 }
 return (x,z)=>{
   for(let j=0;j<parts.length;j+=6){
     const a=x-parts[j],b=z-parts[j+1],u=parts[j+2],v=parts[j+3]
     const s=Math.min(1,Math.max(0,(a*u+b*v)*parts[j+4]))
     const dx=a-u*s,dz=b-v*s
     if(dx*dx+dz*dz<parts[j+5])return false
   }
   return true
 }
}

// The terrain canvas uses 9.6 pixels per metre. Leave a margin of at
// least two texels around paths, culverts, paving, lane paint and water.
// Only read the intersection of the lawn and the streamed terrain tile.
export function lawn(parent,d,cell,originX,originZ,size,padding,n){
 const groups=new Map(),scale=(parent.material.map.image.width-2*padding)/size
 for(const [x0,z0,x1,z1,height,inside] of beds){
   const l=Math.max(originX,x0),r=Math.min(originX+size,x1)
   const t=Math.max(originZ,z0),b=Math.min(originZ+size,z1)
   if(l>=r||t>=b)continue
   const ctx=parent.material.map.image.getContext("2d")
   const i=Math.floor((l-originX)*scale)-2,j=Math.floor((t-originZ)*scale)-2
   const w=Math.ceil((r-originX)*scale)-i+2,h=Math.ceil((b-originZ)*scale)-j+2
   const pixels=ctx.getImageData(i+padding,j+padding,w,h).data
   function paved(x,z){
     const a=Math.floor((x-originX)*scale)-i,k=Math.floor((z-originZ)*scale)-j
     for(let v=k-2;v<=k+2;v++)for(let u=a-2;u<=a+2;u++){
       const p=(u+v*w)*4
       if(pixels[p]|pixels[p+1]|pixels[p+2])return true
     }
     return false
   }
   const clear=clearOfFittings(cell,l,t,r,b)
   const density=5,{position,color}=parent.geometry.attributes
   for(let v=Math.floor(t*density);v<b*density;v++)for(let u=Math.floor(l*density);u<r*density;u++){
     // Skip the first three correlated LCG values along each row.
     const roll=rng(hash(u,v));roll();roll();roll()
     const x=(u+roll())/density,z=(v+roll())/density
     if(x<l||x>=r||z<t||z>=b||(inside&&!inside(x,z))||paved(x,z))continue
     const type=d.biome(x,z)
     if(type!==7&&type!==8)continue
     if(!clear(x,z)||d.blocking(x,z,cell))continue
     // Interpolate the exact triangle rendered on this tile, including
     // the brightness channel of the survey. Neither walkable landings
     // nor collision heights should lift a tuft above the actual terrain.
     const X=(x-originX)*n/size,Z=(z-originZ)*n/size
     const xx=Math.floor(X),zz=Math.floor(Z),dx=X-xx,dz=Z-zz
     const start=zz*(n+1)+xx,end=start+n+2,edge=start+(dx>dz?1:n+1)
     const s=1-Math.max(dx,dz),e=Math.min(dx,dz),k=Math.abs(dx-dz)
     const ground=position.getY(start)*s+position.getY(end)*e+position.getY(edge)*k
     const light=color.getZ(start)*s+color.getZ(end)*e+color.getZ(edge)*k
     const key=Math.floor(x/9)*65536+Math.floor(z/9)
     let group=groups.get(key)
     if(!group){group={roots:[],turns:[]};groups.set(key,group)}
     const patch=.5+.24*Math.sin(x*1.36-z*2.44)+.26*Math.sin(x*3.13+z*1.55)
     const width=.68+.61*roll(),angle=roll()*Math.PI*2
     const stretch=height*(.136+.478*roll()+.759*patch)
     const glow=.648+.912*light
     const style=roll()<.089*patch?3:Math.floor(roll()*3)
     group.roots.push(x,ground-.002,z,stretch)
     group.turns.push(width*Math.cos(angle),width*Math.sin(angle),glow*(.774+.453*roll()+.049*patch),style)
   }
 }
 for(const group of groups.values())sprout(parent,group)
}
