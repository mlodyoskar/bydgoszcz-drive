// Optional CC0 bake. It produces a single texture shared by ground, deck
// and kerbs. RGB is a joint-free granite scan; alpha is an independent
// height atlas registered to the six fields in szosy and kruszywo.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto")
const sharp=require("sharp")
const source=require("./granit.json"),roads=require("./road-scans.json")
const root=process.argv[2],side=512,pad=side/32,edge=side-2*pad
const width=3*side,height=2*side
const pixels=Buffer.alloc(width*height*4)
const clip=v=>Math.round(Math.max(0,Math.min(255,v)))
async function read(entry,map){
 const id=entry.asset,res=entry.pixels===2048?"2k":"1k"
 const file=path.join(root,id+"-"+map+".jpg")
 if(!fs.existsSync(file)&&process.argv.includes("--download")){
  const url="https://dl.polyhaven.org/file/ph-assets/Textures/jpg/"+res+"/"+id+"/"+id+"_"+map+"_"+res+".jpg"
  const answer=await fetch(url)
  if(!answer.ok)throw Error("Failed to fetch "+url)
  fs.mkdirSync(root,{recursive:true})
  fs.writeFileSync(file,Buffer.from(await answer.arrayBuffer()),{flag:"wx"})
 }
 const data=fs.readFileSync(file)
 if(crypto.createHash("sha256").update(data).digest("hex")!==entry.sha256[map])throw Error("Unexpected input "+file)
 const image=sharp(data),info=await image.metadata()
 if(info.width!==(entry.pixels||1024)||info.width!==info.height)throw Error("Unexpected dimensions "+file)
 return image
}
async function granite(){
 // Preserve the high-frequency variation in the full-rate WebP luminance
 // channel. Chroma stores the tangent-space slopes, at half resolution.
 const maps=await Promise.all(["diff","nor_gl","rough","ao","disp"].map(async field=>
  (await read(source,field)).removeAlpha().toColourspace("srgb").raw().toBuffer()))
 const [diff,nor,rough,ao,disp]=maps
 // The original joints follow a 3 x 2 grid. Heal each with a small offset
 // into solid stone, then cut a wraparound swatch from the interior.
 const axis=(v,n,cells)=>{
  let p=v+Math.floor((2048-n)/2)
  const l=2048/cells,edge=Math.abs(p-l*Math.round(p/l))
  const f=Math.min(1,Math.max(0,(22-edge)/12))
  return [p,p+84,f*f*(3-2*f)]
 }
 const xs=Array.from({length:width},(_,x)=>axis(x,width,3))
 const ys=Array.from({length:height},(_,y)=>axis(y,height,2))
 function heal(X,Y,w){
  const [x,x2,u]=X,[y,y2,v]=Y
  const enter=(x,y,s)=>{
   const i=(x+y*2048)*3
   const l=(diff[i]*.26+diff[i+1]*.6+diff[i+2]*.14)
   const lum=(124+(l-93)*1.21+.217*(disp[i]-220)+.2*(ao[i]-245)+.12*(229-rough[i]))
   const a=(nor[i]-127.5)*3.56,b=(127.5-nor[i+1])*3.56
   pix[0]+=s*w*(lum+a);pix[1]+=s*w*(lum-.509*a-.194*b);pix[2]+=s*w*(lum+b)
  }
  enter(x,y,(1-u)*(1-v))
  if(u>0)enter(x2,y,u*(1-v))
  if(v>0)enter(x,y2,v*(1-u))
  if(u*v>0)enter(x2,y2,u*v)
 }
 const pix=[0,0,0]
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const k=4*(x+y*width)
  pix.fill(0)
  const a=Math.max(0,1-Math.min(x,width-1-x)/27)
  const b=Math.max(0,1-Math.min(y,height-1-y)/27)
  const X=xs[x],Y=ys[y],U=xs[(x+width/2)%width],V=ys[(y+height/2)%height]
  heal(X,Y,(1-a)*(1-b))
  if(a)heal(U,Y,a*(1-b))
  if(b)heal(X,V,b*(1-a))
  if(a*b)heal(U,V,a*b)
  for(let i=0;i<3;i++)pixels[k+i]=clip(pix[i])
 }
}
async function relief(){
 // Normalize the median and lower tail separately for each displacement
 // scan. Restrict opacity to 41–100% for unpremultiplication on WebKit.
 const ranges=[[174,83],[113,101],[146,59],[177,105],[132,50],[197,45]]
 for(const [n,entry] of roads.entries()){
  const data=await (await read(entry,"disp")).greyscale().resize(edge,edge).raw().toBuffer()
  const [top,bottom]=ranges[n],left=n%3*side,start=Math.floor(n/3)*side
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
   const j=(x+edge-pad)%edge+edge*((y+edge-pad)%edge)
   const h=Math.max(0,Math.min(1,(data[j]-bottom)/(top-bottom)))
   pixels[4*(left+x+width*(y+start))+3]=105+5*Math.round(h*30)
  }
 }
}
async function bake(){
 if(!root)throw Error("Provide the original scan directory, and optionally --download")
 await granite()
 await relief()
 await sharp(pixels,{raw:{width,height,channels:4}}).png({compressionLevel:9}).toFile(path.join(__dirname,"granit.png"))
}
bake().catch(error=>{console.error(error);process.exitCode=1})
