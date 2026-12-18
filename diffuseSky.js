import * as T from "three"

// Project the same cloud field the camera sees into nine diffuse irradiance
// coefficients. Texels are equal in solid angle, not in lat-long space.
// The solar disc lives in the directional light, outside this texture.
// Read back 6 KiB per weather preset once, never during normal motion.
export function skylight(scene,renderer,texture){
 const probe=new T.LightProbe(),cache=new Map()
 const w=64,h=24,samples=w*h
 const stage=new T.WebGLRenderTarget(w,h,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const chip=new T.ShaderMaterial({
  uniforms:{field:{value:texture}},toneMapped:false,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,.5,1.);}`,
  fragmentShader:`varying vec2 q;uniform sampler2D field;
    void main(){
     float y=sqrt(asin(clamp(q.y,.0,1.))*.636619772);
     gl_FragColor=vec4(texture2D(field,vec2(q.x,y)).rgb,1.);
    }`
 })
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),chip),cam=new T.OrthographicCamera(-1,1,1,-1,.1,2)
 quad.frustumCulled=false
 const texels=new Uint8Array(samples*4)
 probe.name="Light from the atmospheric panorama"
 scene.add(probe)
 const luma=v=>v.x*.2126+v.y*.7152+v.z*.0722
 const decode=k=>Math.min(5.5,k/Math.max(1,255-k))
 function project(o,sky,dir){
  const save=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(stage)
   renderer.render(quad,cam)
   renderer.readRenderTargetPixels(stage,0,0,w,h,texels)
  }finally{renderer.setRenderTarget(save)}
  const sh=new T.SphericalHarmonics3(),b=new Float32Array(9)
  const up=new T.Vector3(0,1,0),ray=new T.Vector3(),v=new T.Vector3()
  const zenith=new T.Vector3().setFromColor(sky.color)
  const ground=new T.Vector3().setFromColor(sky.groundColor)
  const L=Math.max(.001,luma(zenith))
  const mean=new T.Vector3()
  for(let i=0;i<samples;i++){
   const k=i*4,ny=(.5+Math.floor(i/w))/h
   v.set(decode(texels[k]),decode(texels[k+1]),decode(texels[k+2]))
   mean.addScaledVector(v,2*ny/samples)
  }
  // Match the photometric calibration of the weather preset. Preserve the
  // local colour of dense clouds and the warm horizon near sunset.
  const norm=L/Math.max(.001,luma(mean))
  for(let j=0;j<h;j++){
   const ny=(j+.5)/h,r=Math.sqrt(1-ny*ny)
   for(let i=0;i<w;i++){
    const angle=((i+.5)/w-.5)*Math.PI*2,k=(j*w+i)*4
    ray.set(Math.sin(angle)*r,ny,Math.cos(angle)*r)
    v.set(decode(texels[k]),decode(texels[k+1]),decode(texels[k+2])).multiplyScalar(norm).lerp(zenith,.29)
    T.SphericalHarmonics3.getBasisAt(ray,b)
    for(let n=0;n<9;n++)sh.coefficients[n].addScaledVector(v,2*b[n]/samples)
    // Reflected daylight from the lower hemisphere peaks at the horizon.
    // In sunshine the street wall opposite the sun is the brighter one.
    ray.y=-ny
    const facing=ray.x*dir.x+ray.z*dir.z
    v.copy(ground).multiplyScalar((1.05-.35*ny)*(1.-facing*Math.min(.25,o.power*.07)))
    T.SphericalHarmonics3.getBasisAt(ray,b)
    for(let n=0;n<9;n++)sh.coefficients[n].addScaledVector(v,2*b[n]/samples)
   }
  }
  sh.getIrradianceAt(up,v)
  if(!Number.isFinite(luma(v))||luma(v)<.005)return null
  return sh.scale(L/luma(v))
 }
 function apply(id,o,sky,dir){
  if(!cache.has(id))cache.set(id,project(o,sky,dir))
  const coeff=cache.get(id)
  const blend=coeff?.coefficients?.length===9 ? .68 : 0
  if(blend)probe.sh.copy(coeff)
  probe.intensity=o.light*blend
  sky.intensity=o.light*(1-blend)
 }
 return {probe,apply}
}

