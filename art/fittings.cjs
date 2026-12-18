// Offline conversion of the CC0 fixtures. See licencje/wyposazenie.md.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const sharp=require('sharp'),{MeshoptSimplifier}=require('meshoptimizer')
const sources=require('./fittings-sources.json')
async function originals(directory){
 const files={}
 for(const {name,source,sha256} of sources){
   let data
   if(directory)data=fs.readFileSync(path.join(directory,name))
   else{
     const response=await fetch(source)
     if(!response.ok)throw Error(source+' returned '+response.status)
     data=Buffer.from(await response.arrayBuffer())
   }
   if(crypto.createHash('sha256').update(data).digest('hex')!==sha256)throw Error('Different source '+name)
   files[name]=data
 }
 return files
}
function model(files,name,parts){
 const src=JSON.parse(files[name+'.gltf']),bin=files[name+'.bin']
 const vertices=[],indices=[]
 function read(i){
   const a=src.accessors[i],b=src.bufferViews[a.bufferView]
   const Type={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType]
   const width={SCALAR:1,VEC2:2,VEC3:3}[a.type]
   if(!width||!Type||b.byteStride)throw Error('Unexpected glTF accessor')
   return new Type(bin.buffer,bin.byteOffset+(b.byteOffset||0)+(a.byteOffset||0),a.count*width)
 }
 for(const [part,target,y0=-1,y1=1] of parts){
   const mesh=src.meshes[part].primitives[0],node=src.nodes.find(v=>v.mesh===part)
   const pos=read(mesh.attributes.POSITION),uv=read(mesh.attributes.TEXCOORD_0)
   const idx=Uint32Array.from(read(mesh.indices)).filter((v,k,all)=>{
     const j=k-k%3
     for(let q=j;q<j+3;q++){
       const y=pos[3*all[q]+1]
       if(y<y0||y>y1)return false
     }
     return true
   })
   const [ids,error]=MeshoptSimplifier.simplifyWithAttributes(idx,pos,3,uv,2,[.65,.65],null,target*3,1,['Prune'])
   console.log(node.name,idx.length/3,'->',ids.length/3,'triangles  error',error.toFixed(5))
   const map=new Map()
   for(const i of ids){
     if(!map.has(i)){
       let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2]
       if(name==='fire_hydrant'){
         // Fit two smaller side couplings to the local twin-outlet shape.
         if(part===1)[x,y,z]=[.092+z*.645,.705+(y-.43)*.645,-x*.645]
         else{x=-x;z=-z;y+=Math.min(1,y/.27)*.173}
       }else{
         const [dx,dy,dz]=node.translation,rot=node.rotation||[0,0,0,1]
         const c=1-2*rot[2]*rot[2],s=2*rot[2]*rot[3]
         ;[x,y,z]=[(c*x-s*y+dx-.5)*.88,(s*x+c*y+dy)*.77+.035,(z+dz)*.88]
       }
       map.set(i,vertices.length/5)
       vertices.push(Math.round(30000*x),Math.round(30000*y),Math.round(30000*z),Math.round(30000*uv[2*i]),Math.round(30000*(1-uv[2*i+1])))
     }
     indices.push(map.get(i))
   }
 }
 const data=[vertices.length/5,...vertices,...indices]
 const bytes=Buffer.alloc(data.length*2)
 data.forEach((v,i)=>bytes.writeInt16LE(v,i*2))
 return bytes.toString('base64')
}
const size=512
// Rasterise only the cap islands. Rectangular masks would also recolour
// unrelated islands (including the crown) on the shared source texture.
async function capMask(packed){
 const bytes=Buffer.from(packed,'base64')
 const at=i=>bytes.readInt16LE(2*i)
 const point=i=>{
    const j=1+5*at(i)
    return [1024*at(j+3)/30000,1024*(1-at(j+4)/30000)]
 }
 let triangles=''
 for(let i=1+5*at(0);i<bytes.length/2;i+=3)triangles+='M'+point(i)+'L'+point(i+1)+'L'+point(i+2)+'Z'
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><path fill="white" stroke="white" stroke-width="8" d="'+triangles+'"/></svg>'
 return sharp(Buffer.from(svg)).extractChannel('alpha').raw().toBuffer()
}
// Hand-drawn waste pictogram in the unused UV island of the removed lid.
const label=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="168" height="168" viewBox="0 0 168 168">
<rect width="168" height="168" rx="14" fill="#20443d"/>
<rect x="7" y="7" width="154" height="154" rx="11" fill="#f3f0de"/>
<g fill="#183731">
 <circle cx="71" cy="33" r="13"/>
 <path d="M56 50Q64 45 76 52L94 64H120V72H91L74 66 66 89 83 105 85 146H73L70 113 53 101 37 146H24L39 92Z"/>
 <path d="M106 78L115 75 123 82 114 87Z"/>
</g>
<path d="M94 94H145 M99 95L105 143H134L140 95 M112 96L115 142 M127 96L124 142" stroke="#183731" stroke-width="6" fill="none"/>
</svg>`)
async function surface(files,name,mask){
 const [rgb,arm,norm]=await Promise.all(['diff','arm','nor_gl'].map(channel=>
  sharp(files[name+'_'+channel+'_1k.jpg']).removeAlpha().raw().toBuffer()))
 for(let i=0;i<rgb.length;i+=3){
   // AO, surface relief and material response engraved in the diffuse tile.
   let relief=(norm[i+1]-norm[i])*.0017
   let f=(.69+.31*arm[i]/255)*(1+relief+.11*arm[i+2]/255)
   if(name.startsWith('fire_hydrant')){
      f*=1.08
      if(mask[i/3]>127){
        let lum=rgb[i]*.54+rgb[i+1]*.32+rgb[i+2]*.14
        rgb[i]=Math.min(228,lum*1.19)
        rgb[i+1]=Math.min(228,lum*1.22)
        rgb[i+2]=Math.min(228,lum*1.25)
      }
   }else f*=1.38
   for(let j=0;j<3;j++)rgb[i+j]=Math.round(Math.max(0,Math.min(255,rgb[i+j]*f)))
 }
 const img=sharp(rgb,{raw:{width:1024,height:1024,channels:3}})
 if(name.startsWith('metal_trash_can')){
   const layer=await img.composite([{input:label,left:300,top:35}]).removeAlpha().raw().toBuffer()
   return sharp(layer,{raw:{width:1024,height:1024,channels:3}}).resize(size,size).toBuffer({resolveWithObject:true})
 }
 return img.resize(size,size).toBuffer({resolveWithObject:true})
}
async function convert(directory){
 const files=await originals(directory)
 await MeshoptSimplifier.ready
 const hydrant=model(files,'fire_hydrant',[[0,144,-1,.304],[0,113,.628,.733],[0,44,.732,1]])
 const cap=model(files,'fire_hydrant',[[1,108]])
 const bin=model(files,'metal_trash_can',[[2,310]])
 const mask=await capMask(cap)
 const tiles=await Promise.all(['fire_hydrant','fire_hydrant_aged','metal_trash_can','metal_trash_can_rust'].map(id=>surface(files,id,mask)))
 const width=4*size,height=size
 const out=Buffer.alloc(width*height*3)
 for(let t=0;t<tiles.length;t++)for(let y=0;y<size;y++){
   let start=y*size*3
   const target=(y*width+t*size)*3
   tiles[t].data.copy(out,target,start,start+size*3)
   // Moderate the heavy corrosion of the aged variants.
   const wear=t===1?.59:t===3?.46:1
   if(wear<1)for(let i=0;i<size*3;i++)out[target+i]=Math.round(out[target+i]*wear+tiles[t-1].data[start+i]*(1-wear))
 }
 const lights=await require('./streetLights.cjs')(files,out)
 await sharp(out,{raw:{width,height,channels:3}}).png().toFile(path.join(__dirname,'osprzet.png'))
 fs.writeFileSync(path.join(__dirname,'fittings.json'),JSON.stringify({hydrant,cap,bin,...lights})+'\n')
}
convert(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1})

