// Local build credentials grant only room creation, never account access.
// The guest version never receives that capability, even inside game code.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),zlib=require("node:zlib")
const secrets=".env.multiplayer.json"
const abc="ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
if(require.main===module){
 let url,key
 if(process.argv[2]==="--from"){
  // Restore this game's private room-creation capability from the owner's
  // offline copy. Never run, evaluate, or print embedded script contents.
  const owner=fs.readFileSync(process.argv[3],"utf8")
  const keys=[...owner.matchAll(/"([A-HJ-NP-Z2-9]{40})"/g)]
  const hosts=[...owner.matchAll(/"(https:\/\/[a-z\d.-]+\.workers\.dev)"/g)]
  if(!owner.includes("Bydgoszcz Drive")||keys.length!==1||hosts.length!==1)throw Error("Expected an owner build configured for workers.dev.")
  url=new URL(hosts[0][1]);key=keys[0][1]
 }else{
  url=new URL(process.argv[2]||"http://127.0.0.1:8787")
  if(url.protocol!=="https:"&&!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(url.origin))
    throw Error("Use an HTTPS Worker address or a local test server.")
  key=Array.from(crypto.randomBytes(40),v=>abc[v&31]).join("")
 }
 fs.writeFileSync(secrets,JSON.stringify({origin:url.origin,key}),{mode:0o600,flag:"wx"})
 console.log("Created private multiplayer configuration for",url.origin)
}
const config=fs.existsSync(secrets)?JSON.parse(fs.readFileSync(secrets,"utf8")):{}
function network(web=false){
 if(process.env.BRDA_ORIGIN&&process.env.BRDA_ORIGIN!==config.origin&&!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(process.env.BRDA_ORIGIN))
  throw Error("Only the configured origin or a loopback test server may receive the creation capability.")
 return {__BRDA_ORIGIN__:JSON.stringify(web?"":process.env.BRDA_ORIGIN||config.origin||""),
  __BRDA_CREATE__:JSON.stringify(web?"":config.key||"")}
}
function addQR(markup){
 return markup
  .replace("<!--JOIN_QR-->",()=>fs.readFileSync("net/qr.html","utf8"))
  .replace("/*QR_STYLE*/",()=>fs.readFileSync("net/qr.css","utf8"))
}
function invitationPage(size,phoneSize=size){
 const boot=require("esbuild").buildSync({entryPoints:["server/invite.js"],bundle:true,format:"iife",target:"es2021",minify:true,write:false}).outputFiles[0].text
 return addQR(fs.readFileSync("server/invite.html","utf8"))
  .replace("{{GAME_MB}}",Math.round(size/1e6))
  .replace("{{PHONE_MB}}",Math.round(phoneSize/1e6))
  .replace("/*INVITATION*/",()=>boot.replace(/<\/script/gi,"<\\/script"))
  .replace("/*QR_LICENSE*/",()=>fs.readFileSync("node_modules/uqr/LICENSE","utf8"))
}
const sha=b=>crypto.createHash("sha256").update(b).digest("hex")
// The loader consumes mobile entries in document order. No asset spans
// files, so only one verified part needs to remain in memory at a time.
function packMobile(dir,bootstrap,phone){
 const files=[],entries=[]
 let total=0,offset=0,chunk=[]
 function flush(){
   if(!chunk.length)return
   const bytes=Buffer.concat(chunk)
   fs.writeFileSync(dir+'/mobile-'+files.length+'.bin',bytes)
   files.push({size:bytes.length,sha:sha(bytes)})
   total+=bytes.length;offset=0;chunk=[]
 }
 function add(id,bytes,raw=0){
   if(offset+bytes.length>4*1024*1024)flush()
   entries.push([id,files.length,offset,bytes.length,raw])
   chunk.push(bytes)
   offset+=bytes.length
 }
 add('html',bootstrap[0]);add('script',bootstrap[1]);flush()
 for(const {id,data,format} of phone){
   const b=Buffer.from(data,'base64')
   add(id,b,format==='bin'?b.readUInt32LE(b.length-4):0)
 }
 flush()
 fs.writeFileSync(dir+'/mobile.json',JSON.stringify({profile:"phone1",files,entries,size:total}))
 console.log("Mobile portal",total,"bytes in",files.length,"chunks")
 return total
}
function packGuest(markup,script,packs,phone=packs){
 if(!config.key)throw Error("Initialize multiplayer first with node server/pack.cjs URL")
 if(script.includes(config.key)||markup.includes(config.key))throw Error("Private key in guest code")
 const dir="reports/portal"
 fs.mkdirSync(dir,{recursive:true})
 const parts=[],entries=[]
 let cursor=0
 function put(id,bytes){
  entries.push([id,cursor,bytes.length])
  parts.push(bytes)
  cursor+=bytes.length
 }
 put("html",zlib.gzipSync(markup,{level:7}))
 put("script",zlib.gzipSync(script,{level:7}))
 for(const {id,data} of packs)put(id,Buffer.from(data,"base64"))
 const buf=Buffer.concat(parts),step=12*1024*1024,files=[]
 for(let i=0;i<buf.length;i+=step){
  const block=buf.subarray(i,i+step)
  fs.writeFileSync(dir+"/piece-"+files.length+".bin",block)
  files.push({size:block.length,sha:sha(block)})
 }
 fs.writeFileSync(dir+"/bundle.json",JSON.stringify({files,entries,size:cursor}))
 const mobileSize=packMobile(dir,parts,phone)
 const invite=invitationPage(cursor,mobileSize)
 if(invite.includes(config.key))throw Error("Private key in invitation page")
 fs.writeFileSync(dir+"/invite.html",invite)
 const hostname=new URL(config.origin).hostname,name=hostname.endsWith(".workers.dev")?hostname.split(".")[0]:"brda-drive"
 const profile=JSON.parse(fs.readFileSync("server/wrangler.template.json"))
 profile.name=name
 profile.vars={OPEN_HASH:sha(config.key)}
 fs.writeFileSync("reports/wrangler.json",JSON.stringify(profile,null,2))
 console.log("Portal packaged",cursor,"bytes in",files.length,"chunks")
}
module.exports={network,packGuest,addQR,invitationPage}
