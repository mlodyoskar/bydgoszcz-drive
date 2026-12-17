import * as T from 'three'
import {finishes} from './coach.js'
import {canvas} from './util.js'
export function jetPaint(env){
 const m=finishes(env)
 const lacquer=(color,metalness=.387,roughness=.235)=>new T.MeshPhysicalMaterial({
  color,metalness,roughness,clearcoat:1,clearcoatRoughness:.096,
  envMap:env,envMapIntensity:.91,side:T.DoubleSide
 })
 const can=m.sky(0x507684,.727,.085,1.16,{transparent:true,opacity:.578,depthWrite:false,forceSinglePass:true})
 const amber=m.lit(0xff9f40,1.966),green=m.lit(0x68ffaf,1.769),pulse=m.lit(0xfafcff,2.853)
 const matte=m.mat(0x242931,.166,.668)
 const enamel={pearl:lacquer(0xf5f2e7,.276),navy:lacquer(0x12305c),blue:lacquer(0x0062ad),coral:lacquer(0xe92c17,.262),gold:lacquer(0xffaa29,.166)}
 const gun=m.sky(0x5b5753,.69,.326,.872),seam=m.sky(0x49515b,.293,.471,.551)
 const glass=m.sky(0x334753,.472,.163,.427),hot=m.sky(0x514539,.572,.359,.82,{emissive:0xff5818,emissiveIntensity:.05})
 return {...m,...enamel,can,amber,green,pulse,matte,gun,seam,glassOpaque:glass,hot}
}
// Typographic stencils and the three swept vanes are drawn locally. The
// underlying meshes follow the skin instead of floating above a flat sign.
export function stencil(text,color='#f7f5eb',aspect=5,bold=780){
 let img=canvas(768,Math.round(768/aspect),(c,w,h)=>{
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.font='italic '+bold+' '+Math.round(h*.94)+'px Arial, sans-serif'
  c.fillText(text,w*.483,h*.526,w*.944)
 })
 return new T.MeshStandardMaterial({map:img,transparent:false,alphaTest:.414,metalness:.274,roughness:.36,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
}
