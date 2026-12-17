const fs=require("fs"),path=require('path'),esbuild=require("esbuild"),zlib=require("zlib"),sharp=require("sharp")
const crypto=require('node:crypto')
const cache='node_modules/.cache/drive'
fs.mkdirSync(cache,{recursive:true})
async function encode(source,format){
 let data=fs.readFileSync(source)
 const digest=crypto.createHash('sha256').update(data).digest('hex').slice(0,20)
 const name=cache+'/'+source.replaceAll('/','-')+'.'+digest+'.'+(source==='world.json'?'ground2.':'')+format
 if(!fs.existsSync(name)){
   if(source==='world.json'){
    // Hydrology and the ground surface now have their own calibrated grids.
    const world=JSON.parse(data)
    world.areas=world.areas.filter(a=>a[0]>1)
    data=Buffer.from(JSON.stringify(world))
   }
   let packed=format==='webp'?await sharp(data).webp({quality:93,alphaQuality:97,effort:5}).toBuffer():zlib.gzipSync(data,{level:7})
   const temp=name+"."+process.pid+".part"
   fs.writeFileSync(temp,packed)
   fs.renameSync(temp,name)
 }
 return fs.readFileSync(name).toString('base64')
}
async function build(){
 const js=esbuild.buildSync({entryPoints:['main.js'],bundle:true,format:'iife',target:'es2021',minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
 const files=['world.json','addresses.json','relief.bin','cover.bin','district.bin','undergrowth.bin','panorama.bin','roofs.bin','wood.bin','furniture.bin','curbs.bin','props.bin'].filter(f=>fs.existsSync(f))
 const images=fs.readdirSync('art').filter(f=>f.endsWith('.png')).map(f=>'art/'+f)
 const payload=await Promise.all([...files,...images].map(async f=>{
   let image=f.endsWith('.png'),id=path.parse(f).name
   return '<script type="application/octet-stream" class="pack" id="file-'+id+'" data-type="'+(image?'webp':path.extname(f).slice(1))+'">'+await encode(f,image?'webp':'gz')+'</script>'
 }))
 const html=fs.readFileSync('index.html','utf8')
  .replace('/*CSS*/',()=>fs.readFileSync('style.css','utf8'))
  .replace('/*SCRIPT*/',()=>js.replace(/<\/script/gi,'<\\/script'))
  .replace('/*PAYLOAD*/',()=>payload.join('\n'))
  .replace('/*LICENSE*/',()=>['three','earcut'].map(m=>fs.readFileSync('node_modules/'+m+'/LICENSE','utf8')).join('\n'))
 fs.writeFileSync('Bydgoszcz-Drive.html',html)
 console.log('HTML',html.length,'JS',js.length)
}
build().catch(e=>{console.error(e);process.exit(1)})
