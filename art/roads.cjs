// Optional offline texture bake. The checked-in atlases are enough to build
// and play the game. All input maps are from Poly Haven, licensed under CC0.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp'),crypto=require('node:crypto')
const definitions=[
 ['asphalt_02',3,'Rob Tuytel'],
 ['clean_asphalt',2.1,'Dimitrios Savva'],
 ['concrete_pavement',1.8,'Charlotte Baglioni'],
 ['cobblestone_pavement',2.5,'Charlotte Baglioni'],
 ['pavement_05',3.4,'Jan Burghardt'],
 ['pavement_04',3.1,'Jan Burghardt']
]
const root=process.argv[2]
const clip=x=>Math.round(Math.max(0,Math.min(255,x)))
async function bake(){
 if(!root)throw Error('Provide a directory of source JPG maps as the first argument. Add --download to fetch missing maps.')
 const summary=[],atlas=[],normal=[]
 const meta=path.join(__dirname,'road-scans.json')
 const hashes=fs.existsSync(meta)?JSON.parse(fs.readFileSync(meta,'utf8')):[]
 async function image(input,i,side){
  const inset=side/32,edge=side-inset*2
  // Wrap the texture through its gutter to preserve derivatives and filtering
  // at a tile boundary. Same UV scale on the normal and colour atlases.
  const data=await sharp(input,{raw:{width:1024,height:1024,channels:3}})
   .resize(edge,edge).extend({top:inset,bottom:inset,left:inset,right:inset,extendWith:'repeat'}).raw().toBuffer()
  // libvips 'repeat' extends the edge pixel, so overwrite the border with
  // the wrapped pixels from the opposite side.
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
   if(x>=inset&&y>=inset&&x<side-inset&&y<side-inset)continue
   const j=3*((x+edge-inset)%edge+inset+side*((y+edge-inset)%edge+inset))
   data.copy(data,3*(x+side*y),j,j+3)
  }
  return {input:data,raw:{width:side,height:side,channels:3},left:(i%3)*side,top:(i<3?0:side)}
 }
 for(const [i,[asset,width,author]] of definitions.entries()){
  const source={asset,url:'https://polyhaven.com/a/'+asset,author,width,license:'CC0-1.0',sha256:{}}
  const files=[]
  for(const field of ['diff','nor_gl','rough','ao','disp']){
   const file=path.join(root,asset+'-'+field+'.jpg')
   if(!fs.existsSync(file)&&process.argv.includes('--download')){
    const url='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/'+asset+'/'+asset+'_'+field+'_1k.jpg'
    const response=await fetch(url)
    if(!response.ok)throw Error('Failed to download '+url)
    fs.mkdirSync(root,{recursive:true})
    fs.writeFileSync(file,Buffer.from(await response.arrayBuffer()),{flag:'wx'})
   }
   const digest=source.sha256[field]=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
   const expected=hashes.find(h=>h.asset===asset)?.sha256[field]
   if(expected&&expected!==digest)throw Error('Unexpected change in source file '+file)
   const {data,info}=await sharp(file).toColourspace('srgb').removeAlpha().raw().toBuffer({resolveWithObject:true})
   if(info.width!==1024||info.height!==1024||info.channels!==3)throw Error('Map format '+file)
   files.push(data)
  }
  const [col,nrm,rough,ao,disp]=files
  for(let j=0;j<col.length;j+=3){
   // AO is baked into the diffuse response at a deliberately low strength.
   const shade=.71+.29*ao[j]/255
   for(let c=0;c<3;c++)col[j+c]=clip(col[j+c]*shade)
   // Convert +Y OpenGL normals to +Z (down the texture). Keep the signs
   // of the xy components even after WebP chroma filtering. Blue encodes
   // micro-roughness, raised in the lower pores and unsealed joints.
   nrm[j]=clip(128+1.79*(nrm[j]-127.5))
   nrm[j+1]=clip(128-1.79*(nrm[j+1]-127.5))
   nrm[j+2]=clip(.76*rough[j]+.24*(255-disp[j]))
  }
  atlas.push(await image(col,i,768));normal.push(await image(nrm,i,512))
  summary.push(source)
 }
 async function write(layers,side,name){
  await sharp({create:{width:side*3,height:side*2,channels:3,background:'#000'}})
   .composite(layers).removeAlpha().png({compressionLevel:9}).toFile(path.join(__dirname,name+'.png'))
 }
 await write(atlas,768,'szosy');await write(normal,512,'kruszywo')
 fs.writeFileSync(meta,JSON.stringify(summary,null,2)+'\n')
}
bake().catch(e=>{console.error(e);process.exitCode=1})

