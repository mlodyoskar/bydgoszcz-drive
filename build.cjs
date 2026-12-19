const fs=require("fs"),path=require('path'),esbuild=require("esbuild"),zlib=require("zlib"),sharp=require("sharp")
const crypto=require('node:crypto')
const {network,packGuest}=require('./server/pack.cjs')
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
 const compile=web=>esbuild.buildSync({define:network(web),entryPoints:['main.js'],bundle:true,format:'iife',target:'es2021',minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
 const files=['world.json','addresses.json','relief.bin','cover.bin','district.bin','undergrowth.bin','panorama.bin','roofs.bin','wood.bin','furniture.bin','curbs.bin','props.bin'].filter(f=>fs.existsSync(f))
 const isTexture=f=>/\.(?:png|jpg)$/.test(f)
 const images=fs.readdirSync('art').filter(isTexture).map(f=>'art/'+f)
 const packed=await Promise.all([...files,...images].map(async f=>{
   let image=isTexture(f),id=path.parse(f).name
   return {id,format:image?'webp':path.extname(f).slice(1),data:await encode(f,image?'webp':'gz')}
 }))
 const payload=web=>packed.map(({id,format,data})=>'<script type="application/octet-stream" class="pack" id="file-'+id+'" data-type="'+format+'">'+(web?'':data)+'</script>').join('\n')
 const template=fs.readFileSync('index.html','utf8')
  .replace('/*ONLINE*/',()=>fs.readFileSync('net/panel.html','utf8'))
  .replace('/*CSS*/',()=>fs.readFileSync('style.css','utf8')+'\n'+fs.readFileSync('net/panel.css','utf8'))
  .replace('/*LICENSE*/',()=>['three','earcut'].map(m=>fs.readFileSync('node_modules/'+m+'/LICENSE','utf8')).join('\n'))
 if(process.argv.includes("--portal")){
   const markup=template.replace('<script>/*SCRIPT*/</script>','').replace('/*PAYLOAD*/',()=>payload(true))
   packGuest(markup,compile(true),packed)
 }
 const js=compile(false)
 const html=template.replace('/*SCRIPT*/',()=>js.replace(/<\/script/gi,'<\\/script')).replace('/*PAYLOAD*/',()=>payload(false))
 fs.writeFileSync('Bydgoszcz-Drive.html',html)
 console.log('HTML',html.length,'JS',js.length)
}
build().catch(e=>{console.error(e);process.exit(1)})
