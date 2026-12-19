// Offline reader for the two pinned tevy LOD2 meshes. No decoder ships with the game.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),sharp=require('sharp')
const {MeshoptDecoder}=require('meshoptimizer')
const {Matrix4,Quaternion,Vector3}=require('three')
function parse(data){
 const n=data.readUInt32LE(12),g=JSON.parse(data.slice(20,20+n)),raw=data.subarray(28+n)
 const unpacked=g.bufferViews.map(b=>{
   const enc=b.extensions?.EXT_meshopt_compression
   if(!enc)return raw.subarray(b.byteOffset,b.byteOffset+b.byteLength)
   const result=Buffer.alloc(b.byteLength)
   MeshoptDecoder.decodeGltfBuffer(result,enc.count,enc.byteStride,raw.subarray(enc.byteOffset,enc.byteOffset+enc.byteLength),enc.mode,enc.filter)
   return result
 })
 function read(i){
   const a=g.accessors[i],b=g.bufferViews[a.bufferView],v=unpacked[a.bufferView]
   const width={SCALAR:1,VEC2:2,VEC3:3}[a.type],stride=b.byteStride||2
   if(!width||![5122,5123].includes(a.componentType))throw Error('Unexpected mesh format')
   const signed=a.componentType===5122
   return Array.from({length:a.count},(_,i)=>Array.from({length:width},(_,k)=>{
     let j=(a.byteOffset||0)+stride*i+k*2
     let val=signed?v.readInt16LE(j):v.readUInt16LE(j)
     return a.normalized?val/(signed?32767:65535):val
   }))
 }
 const meshes=[]
 function visit(i,root){
   const node=g.nodes[i],matrix=new Matrix4().compose(new Vector3(...(node.translation||[0,0,0])),new Quaternion(...(node.rotation||[0,0,0,1])),new Vector3(...(node.scale||[1,1,1]))).premultiply(root)
   for(const child of node.children||[])visit(child,matrix)
   for(const m of g.meshes[node.mesh]?.primitives||[]){
     const uv=read(m.attributes.TEXCOORD_0)
     const pos=read(m.attributes.POSITION).map(p=>new Vector3(...p).applyMatrix4(matrix).toArray())
     const ix=read(m.indices).flat()
     meshes.push({name:node.name,pos,uv,ix})
   }
 }
 for(const i of g.scenes[0].nodes)visit(i,new Matrix4())
 return {meshes,texture:unpacked[g.images[1].bufferView]}
}
async function transcoder(){
 // The bundled Emscripten wrapper is CommonJS inside an ES module package.
 const js=require.resolve('three/addons/libs/basis/basis_transcoder.js')
 const wasmBinary=fs.readFileSync(require.resolve('three/addons/libs/basis/basis_transcoder.wasm'))
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'drive-basis-')),file=path.join(dir,'basis.cjs')
 try{
   fs.copyFileSync(js,file)
   const basis=await require(file)({wasmBinary})
   basis.initializeBasis()
   return basis
 }finally{
   fs.rmSync(file,{force:true})
   fs.rmdirSync(dir)
 }
}
function rgba(basis,texture){
 const file=new basis.KTX2File(new Uint8Array(texture))
 try{
   const width=file.getWidth(),height=file.getHeight(),pixels=Buffer.alloc(4*width*height)
   if(!file.startTranscoding()||!file.transcodeImage(pixels,0,0,0,13,0,-1,-1))throw Error('KTX2 decode failed')
   return {pixels,raw:{width,height,channels:4}}
 }finally{file.close();file.delete()}
}
// Fill unused UV islands in the hydrant and bin tiles. The three-pixel
// border extends the edge colours and protects the nearest mip levels.
async function patch(atlas,source,tile,src,dst){
 const [left,top,width,height]=src,[x,y,w,h]=dst
 const data=await sharp(source.pixels,{raw:source.raw}).extract({left,top,width,height})
  .resize(w,h,{fit:'fill'}).extend({top:3,left:3,right:3,bottom:3,extendWith:'copy'})
  .removeAlpha().raw().toBuffer()
 for(let row=0;row<h+6;row++){
   const offset=(2048*(row+y-3)+512*tile+x-3)*3
   data.copy(atlas,offset,row*(w+6)*3,(row+1)*(w+6)*3)
 }
 return (u,v)=>[(x+(u-left)/width*w)/512,1-(y+(v-top)/height*h)/512]
}
function pack(meshes,convert){
 const points=[],indices=[]
 for(const {name,pos,uv,ix} of meshes){
   const start=points.length/5
   for(let i=0;i<pos.length;i++){
     const p=convert(name,pos[i],uv[i])
     points.push(...p.map((a,j)=>Math.round(a*(j<3?3000:30000))))
   }
   for(const i of ix)indices.push(i+start)
 }
 const nums=[points.length/5,...points,...indices]
 const buf=Buffer.alloc(2*nums.length)
 nums.forEach((v,i)=>buf.writeInt16LE(v,i*2))
 return buf.toString('base64')
}
module.exports=async function lights(files,atlas){
 await MeshoptDecoder.ready
 const basis=await transcoder()
 const mast=parse(files['street-lamp.glb']),post=parse(files['white-street-bollard.glb'])
 const metal=rgba(basis,mast.texture),paint=rgba(basis,post.texture)
 const enamel=rgba(basis,parse(files['white-street-bollard-0.glb']).texture)
 const plate=rgba(basis,parse(files['street-lamp-0.glb']).texture)
 // Sharper service hatch and four fasteners on the corroded flange.
 for(const x of [154,241])for(const y of [507,592]){
   for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){
     const r=Math.hypot(i,j),at=((y+j)*2048+x+i)*4
     if(r>10)continue
     const edge=Math.max(Math.abs(j),Math.abs(.866*i+.5*j),Math.abs(.866*i-.5*j))
     const value=edge>7?42:edge>6?121-6*(i+j):r>3?112-4*(i+j):61
     for(let c=0;c<3;c++)plate.pixels[at+c]=value
   }
 }
 // Separate geometry drives the lamps and turns off after an impact.
 for(let y=161;y<202;y++)for(let x=356;x<377;x++){
   let i=4*(y*512+x)
   metal.pixels[i]=39;metal.pixels[i+1]=39;metal.pixels[i+2]=41
 }
 // Repeat the original red reflector for local twin-band bollards.
 for(let y=59;y<106;y++)for(let x=169;x<355;x++){
   const i=(y*480+x)*4,j=i+96*480*4
   for(let c=0;c<3;c++)enamel.pixels[j+c]=enamel.pixels[i+c]
 }
 const [pole,arm,rim,head,base,flange,bands,rust,ends]=await Promise.all([
   patch(atlas,metal,0,[0,223,472,33],[92,44,302,33]),
   patch(atlas,metal,0,[0,207,138,16],[15,417,138,16]),
   patch(atlas,metal,0,[137,213,180,10],[15,449,138,12]),
   patch(atlas,metal,0,[317,153,68,70],[172,273,81,85]),
   patch(atlas,metal,0,[1,121,32,32],[265,277,24,24]),
   patch(atlas,plate,0,[136,485,124,124],[352,454,46,46]),
   patch(atlas,enamel,2,[168,5,188,219],[243,12,120,101]),
   patch(atlas,enamel,3,[168,217,188,219],[243,12,120,101]),
   patch(atlas,paint,2,[8,100,85,21],[138,112,84,15]),
   patch(atlas,plate,1,[145,934,181,42],[102,44,174,34])
 ])
 const lamp=pack(mast.meshes,(name,[x,y,z],[s,t])=>{
   const u=s*512,v=t*256
   const uv=name==='luminaire_lod2'?(u>317?head:rim)(u,v)
      :v>223?pole(u,v):y>6?arm(u,v)
      :y<.036&&(u<34||u>184)?base(17+x*58,137+z*58):flange(198+x*390,547+z*390)
   return [x*1.07,y*8.06/7.91252,z*1.94/1.81197,...uv]
 })
 // Split the barrel once, leaving the end caps in their original islands.
 const shaft=(x,y,z,s,t,bottom)=>[
   x*1.28,y*.5+(bottom?-.025:.4),z*1.28,
   ...(bottom?rust:bands)(171.85+(s*160-92.76)*4,(bottom?220.5:8)+(t*128-12)*2)
 ]
 const bollard=pack(post.meshes,(_,[x,y,z],[s,t])=>{
   if(s>.57)return shaft(x,y,z,s,t,false)
   const k=y<.017&&Math.hypot(x,z)>.07?1:1.28
   return [x*k,y>.8?.8+(y-.8)*.36:y,z*k,...ends(s*160,t*128)]
 })
 const {pos,uv,ix}=post.meshes[0]
 const n=uv.findIndex(([s])=>s<=.57)
 const barrel={pos:pos.slice(0,n),uv:uv.slice(0,n),ix:ix.filter(i=>i<n)}
 const skirt=pack([barrel],(_,[x,y,z],[s,t])=>shaft(x,y,z,s,t,true))
 return {lamp,bollard,skirt}
}
