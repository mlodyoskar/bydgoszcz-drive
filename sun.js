import {handheld,compact} from "./device.js"
import {sunContact} from "./sunContact.js"
import * as T from "three"
import {vec,clamp} from "./util.js"
// The two nested orthographic views describe one sun. Both shadow
// samplers come from Three, but direct illumination is evaluated just once.
// Blend by distance from the edge of the inner map rather than by camera Z.
function installCascades(){
 const s=T.ShaderChunk.lights_fragment_begin
 if(s.includes("cityShadowFade"))return
 // The road meshes contain two-sided plates and mirrored vehicle panels.
 // Whichever way their triangles wind, offset the depth test toward the sun.
 T.ShaderChunk.shadowmap_vertex=T.ShaderChunk.shadowmap_vertex.replace(
  'shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias',
  'shadowWorldNormal * (-sign((directionalShadowMatrix[ i ] * vec4(shadowWorldNormal, 0.)).z)) * directionalLightShadows[ i ].shadowNormalBias'
 )
 T.ShaderChunk.shadowmap_pars_fragment+="\n"+sunContact
 const start=s.indexOf("directLight.color *=",s.indexOf("directionalLightShadow = directionalLightShadows"))
 const end=s.indexOf(";",start)+1
 if(start<0)throw Error('Nieobsługiwany wariant cieni')
 T.ShaderChunk.lights_fragment_begin=s.slice(0,start)+`
  #if NUM_DIR_LIGHT_SHADOWS == 2
   #if UNROLLED_LOOP_INDEX == 0
    if(directLight.visible && receiveShadow){
      vec3 cityLocal=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;
      vec3 cityEdge=abs(cityLocal*2.-1.);
      float cityShadowFade=smoothstep(.745,.994,max(max(cityEdge.x,cityEdge.y),cityEdge.z));
      float a=1., b=1.;
      if(cityShadowFade<1.){
        a=closeSun(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,vDirectionalShadowCoord[0]);
      }
      if(cityShadowFade>.0){
        vec3 outer=vDirectionalShadowCoord[1].xyz/vDirectionalShadowCoord[1].w;
        vec2 farDist=abs(outer.xy*2.-1.);
        float farFalloff=1.-smoothstep(.76,.994,max(farDist.x,farDist.y));
        b=getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,farFalloff*.917,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]);
      }
      directLight.color*=mix(a,b,cityShadowFade);
    }
   #endif
  #else
  `+s.slice(start,end)+`
  #endif
 `+s.slice(end)
}
export function daylight(scene,sunDir){
 installCascades()
 const light=new T.DirectionalLight(0xffe0bf,3.98)
 const sky=new T.HemisphereLight(0xc8dfff,0xd5b697,1.51)
 const far=new T.DirectionalLight(0xffffff,0)
 const configure=(light,half,reach,bias,normal)=>{
   light.castShadow=true
   let s=light.shadow
   const side=handheld?(light===far||compact?512:1024):2048
   s.mapSize.set(side,side)
   Object.assign(s.camera,{left:-half,right:half,top:half,bottom:-half,near:1,far:2*reach})
   s.camera.updateProjectionMatrix()
   s.bias=bias;s.normalBias=normal;s.radius=1.84
   scene.add(light,light.target)
 }
 configure(light,45,144,-.000102,.031)
 configure(far,218,429,-.000135,.146)
 far.shadow.autoUpdate=false
 scene.add(sky)
 let old=vec(1e9,1e9,1e9),dir=vec(),u=vec(),v=vec(),point=vec(),up=vec(0,1,0)
 function anchor(o,reach){
   let step=2*o.shadow.camera.right/o.shadow.mapSize.x
   let a=point.dot(u),b=point.dot(v)
   o.target.position.copy(point).addScaledVector(u,Math.round(a/step)*step-a).addScaledVector(v,Math.round(b/step)*step-b)
   o.position.copy(o.target.position).addScaledVector(sunDir,reach)
 }
 function update(x,y,z,refresh=false){
   point.set(x,y+3.45,z)
   u.crossVectors(up,sunDir).normalize();v.crossVectors(sunDir,u).normalize()
   anchor(light,144)
   if(refresh||old.distanceToSquared(point)>410||dir.distanceToSquared(sunDir)>.0000001){
     anchor(far,429)
     dir.copy(sunDir);old.copy(point)
     far.shadow.needsUpdate=true
   }
 }
 return {light,sky,far,sunDir,update}
}
