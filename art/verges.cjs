// Optional, offline-only rebuild of the CC0 ground atlas. The game already
// contains the baked image. The asset hashes and file layout are documented
// in licencje/pobocza.md. No network request is made by this script.
const sharp=require('sharp'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const source=process.argv[2],side=704,small=side/2
const maps=[
 ['Grass002',[1.51,1.52,1.47],203],
 ['Ground003',[.887,.937,.974],-1],
 ['grass_path_3',[1.236,1.277,1.405],238],
 ['park_dirt',[1.126,1.205,1.431],176]
]
const sat=x=>Math.round(Math.max(0,Math.min(255,x)))
function srgb(x){
 const t=Math.max(0,Math.min(1,x))
 return sat(255*(t<=.0031308?12.92*t:1.055*t**(1/2.4)-.055))
}
const info=[]
async function read(id,field,expected){
 const filename=id+'_'+field+'.jpg',file=path.join(source,filename)
 const digest=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
 if(expected&&expected[filename]!==digest)throw Error('Incorrect source for '+filename)
 info.push([filename,digest])
 const {data,info:m}=await sharp(file).toColourspace('srgb').removeAlpha().raw().toBuffer({resolveWithObject:true})
 if(m.width!==1024||m.height!==1024||m.channels!==3)throw Error('Bad input map '+filename)
 return data
}
async function tile(input,edge,x,y){
 const pad=edge/32,w=edge-2*pad
 const data=await sharp(input,{raw:{width:1024,height:1024,channels:3}})
  .resize(w,w).raw().toBuffer()
 const out=Buffer.alloc(edge*edge*3)
 for(let row=0;row<edge;row++){
  const start=(row+w-pad)%w*w*3,to=row*edge*3
  data.copy(out,to,start+(w-pad)*3,start+w*3)
  data.copy(out,to+pad*3,start,start+w*3)
  data.copy(out,to+(w+pad)*3,start,start+pad*3)
 }
 return {input:out,raw:{width:edge,height:edge,channels:3},left:x,top:y}
}
async function bake(){
 if(!source)throw Error('Pass a local directory containing the selected JPG maps.')
 const list=path.join(__dirname,'verges.json')
 const known=fs.existsSync(list)?JSON.parse(fs.readFileSync(list,'utf8')):null
 const textures=[]
 for(const [i,[id,gains,aoMean]] of maps.entries()){
  const ambient=id.startsWith('G')
  const [col,dsp,nrm,rough,ao]=await Promise.all([
    'diff',ambient?'Displacement':'disp',ambient?'NormalGL':'nor_gl',
    ambient?'Roughness':'rough',ambient?'AmbientOcclusion':'ao'
   ].map((key,j)=>j===4&&aoMean===-1?null:read(id,key,known)))
  for(let k=0;k<col.length;k+=3){
   // Modulate colour with a fraction of occlusion, preserving the local
   // contrast of photographed dirt, grass stems and small fallen leaves.
   const occlusion=ao?1+(ao[k]-aoMean)*.00116:1+(dsp[k]-53)*.00074
   for(let c=0;c<3;c++)col[k+c]=sat(col[k+c]*gains[c]*occlusion)
   // The atlas uses sRGB sampling. Encode surface directions in linear
   // light. GL +Y is the opposite of the downward image coordinate.
   nrm[k]=srgb(.5+(nrm[k]-127.5)/160)
   nrm[k+1]=srgb(.5-(nrm[k+1]-127.5)/160)
   nrm[k+2]=srgb((dsp[k]*.74+rough[k]*.26)/255)
  }
  textures.push(await tile(col,side,i%2*side,i<2?0:side))
  textures.push(await tile(nrm,small,i*small,side*2))
 }
 const output=await sharp({create:{width:side*2,height:side*2+small,channels:3,background:'#000'}})
  .composite(textures).removeAlpha().png({compressionLevel:9}).toBuffer()
 fs.writeFileSync(path.join(__dirname,'pobocza.png'),output)
 fs.writeFileSync(list,JSON.stringify(Object.fromEntries(info.sort(([a],[b])=>a<b?-1:1)),null,2)+'\n')
}
bake().catch(e=>{console.error(e);process.exitCode=1})

