// Rebuild the material with node art/tynk.cjs <directory-of-original-maps>.
// Originals and CC0 attribution are listed in licencje/architektura-elewacje.md.
// Preserve the two OpenGL tangent components, then combine the high-frequency
// luminance and ambient occlusion into one channel centred on neutral grey.
const path = require('node:path')
const sharp = require('sharp')
async function bake(base){
 const load = name => sharp(path.join(base,'white_stucco_02_'+name+'_1k.jpg')).resize(768,768)
 const [normal,tint,shade] = await Promise.all([
   load('nor_gl').removeAlpha().raw().toBuffer(),
   load('diff').greyscale().raw().toBuffer(),
   load('ao').greyscale().raw().toBuffer()
 ])
 for(let pixel=0;pixel<tint.length;pixel++){
   const density=(tint[pixel]-173)*2.1+(shade[pixel]-211)*.51
   normal[pixel*3+2]=Math.min(255,Math.max(0,Math.round(128+density)))
 }
 await sharp(normal,{raw:{width:768,height:768,channels:3}})
   .png({compressionLevel:9}).toFile(path.join(__dirname,'tynk.png'))
}
bake(process.argv[2]).catch(e=>{console.error(e.message);process.exitCode=1})
