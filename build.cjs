const fs=require("fs"),path=require('path'),esbuild=require("esbuild"),zlib=require("zlib"),sharp=require("sharp")
const portal=process.argv.includes('--portal')
const server=portal?require('./server/pack.cjs'):null
const crypto=require('node:crypto')
const cache='node_modules/.cache/drive'
fs.mkdirSync(cache,{recursive:true})
async function encode(source,format,phone=false){
 let data=fs.readFileSync(source)
 const digest=crypto.createHash('sha256').update(data).digest('hex').slice(0,20)
 const name=cache+'/'+source.replaceAll('/','-')+'.'+digest+'.'+(source==='world.json'?'ground2.':'')+(phone?'phone1.':'')+format
 if(!fs.existsSync(name)){
   if(source==='world.json'){
    // Hydrology and the ground surface now have their own calibrated grids.
    const world=JSON.parse(data)
    world.areas=world.areas.filter(a=>a[0]>1)
    data=Buffer.from(JSON.stringify(world))
   }
   // Only the two visual classifiers have a reduced sampling grid.
   // Preserve the exact elevation, water, street graph and all object IDs.
   if(phone&&(source==="panorama.bin"||source==="district.bin")){
     const [w,h,ch]=source==="panorama.bin"?[7350,6000,1]:[2400,2170,2]
     if(w*h*ch!==data.length)throw Error("Invalid raster "+source)
     const smaller=Buffer.alloc(data.length/4)
     let k=0
     for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2)
       for(let c=0;c<ch;c++)smaller[k++]=data[(j*w+i)*ch+c]
     data=smaller
   }
   let packed
   if(format==='webp'){
     const img=sharp(data)
     if(phone){
       const {width,height}=await img.metadata()
       img.resize(Math.round(width/2),Math.round(height/2),{fit:'fill'})
     }
     packed=await img.webp({quality:phone?86:93,alphaQuality:97,effort:5}).toBuffer()
   }else packed=zlib.gzipSync(data,{level:7})
   const temp=name+"."+process.pid+".part"
   fs.writeFileSync(temp,packed)
   fs.renameSync(temp,name)
 }
 return fs.readFileSync(name).toString('base64')
}
async function build(){
 const compile=guest=>esbuild.buildSync({define:{__BRDA_LOCAL__:String(!portal),...(portal?server.network(guest):{__BRDA_ORIGIN__:'""',__BRDA_CREATE__:'""'})},entryPoints:['main.js'],bundle:true,format:'iife',target:'es2021',minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
 const files=['world.json','addresses.json','relief.bin','cover.bin','district.bin','undergrowth.bin','panorama.bin','roofs.bin','wood.bin','furniture.bin','curbs.bin','props.bin'].filter(f=>fs.existsSync(f))
 const isTexture=f=>/\.(?:png|jpg)$/.test(f)
 const images=fs.readdirSync('art').filter(isTexture).map(f=>'art/'+f)
 const packed=await Promise.all([...files,...images].map(async f=>{
   let image=isTexture(f),id=path.parse(f).name
   return {id,format:image?'webp':path.extname(f).slice(1),data:await encode(f,image?'webp':'gz')}
 }))
 const payload=guest=>packed.map(({id,format,data})=>'<script type="application/octet-stream" class="pack" id="file-'+id+'" data-type="'+format+'">'+(guest?'':data)+'</script>').join('\n')
 const lang={
   MP_TITLE:['Gra lokalna','Gra online'],MP_LABEL:['Lokalnie','Online'],MP_OPEN:['Pokój lokalny','Graj online'],
   MP_SUB:['Do 16 graczy w tej samej przeglądarce','Prywatny pokój dla maksymalnie 16 osób'],
   MP_SEP:['lub dołącz z drugiego okna','lub dołącz do znajomych'],
   MP_CODE:['Kod lokalnego pokoju','Kod pokoju lub link'],
   MP_NOTE:['Gra działa lokalnie. Otwórz drugie okno z menu pokoju i zostaw otwarte okno gospodarza.','W pokoju inni widzą Twój pseudonim i pozycję. Solo grasz bez połączenia z serwerem.'],
   MP_ACTION:['Drugie okno','Kopiuj link'],MP_HINT:['Drugie okno na tym komputerze','Kopiuj link z zaproszeniem'],
   MP_COPY:['Wybierz „Drugie okno”, aby zagrać na tym komputerze. Pokój działa do zamknięcia okna gospodarza.','Udostępniaj link i kod QR tylko znajomym.']
 }
 let template=fs.readFileSync('index.html','utf8')
  .replace('/*PAD*/',()=>fs.readFileSync('pad/panel.html','utf8'))
  .replace('/*ONLINE*/',()=>fs.readFileSync('net/panel.html','utf8'))
  .replace(/{{(MP_\w+)}}/g,(_,key)=>lang[key][Number(portal)])
  .replace('/*CSS*/',()=>fs.readFileSync('style.css','utf8')+'\n'+fs.readFileSync('net/panel.css','utf8')+'\n'+fs.readFileSync('pad/guide.css','utf8')+'\n/*QR_STYLE*/')
  .replace('/*LICENSE*/',()=>['three','earcut',...(portal?['uqr']:[])].map(m=>fs.readFileSync('node_modules/'+m+'/LICENSE','utf8')).join('\n'))
 template=portal?server.addQR(template):template.replace('<!--JOIN_QR-->','').replace('/*QR_STYLE*/','')
 if(portal){
   const markup=template.replace('<script>/*SCRIPT*/</script>','').replace('/*PAYLOAD*/',()=>payload(true))
   const phone=await Promise.all(packed.map(async (p,i)=>{
     const f=files[i]||images[i-files.length]
     const change=f==='panorama.bin'||f==='district.bin'||(p.format==='webp'&&p.id!=='deski')
     return change?{...p,data:await encode(f,p.format==='bin'?'gz':p.format,true)}:p
   }))
   server.packGuest(markup,compile(true),packed,phone)
 }
 const js=compile(false)
 const html=template.replace('/*SCRIPT*/',()=>js.replace(/<\/script/gi,'<\\/script')).replace('/*PAYLOAD*/',()=>payload())
 fs.writeFileSync('Bydgoszcz-Drive.html',html)
 console.log('HTML',Buffer.byteLength(html),'JS',Buffer.byteLength(js))
}
build().catch(e=>{console.error(e);process.exit(1)})
