import * as T from "three"
import {rng,vec} from "./util.js"
// Short shutter-length streaks. The rain is a moving, wrapping volume
// fixed in world coordinates, so moving the camera does not drag it along.
export function rainfall(scene){
 const random=rng(6138),n=20480,geometry=new T.InstancedBufferGeometry()
 let offsets=new T.InstancedBufferAttribute(new Float32Array(n*4),4)
 for(let i=0;i<n;i++)offsets.setXYZW(i,random(),random(),random(),random())
 geometry.setIndex([0,2,1,1,2,3])
 geometry.setAttribute("position",new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3))
 geometry.setAttribute("seed",offsets)
 geometry.instanceCount=n
 let axis={value:vec()},wind={value:0},elapsed={value:0},depthLimit={value:0}
 let mat=new T.ShaderMaterial({
  uniforms:{axis,wind,elapsed,depthLimit},depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
    attribute vec4 seed;
    uniform vec3 axis;
    uniform float elapsed,wind,depthLimit;
    varying float alpha;
    varying vec2 uv0;
    void main(){
      vec3 drift=vec3(2.42+wind,-13.7-5.3*seed.w,.73);
      vec3 period=vec3(42.,22.,42.);
      vec3 world=seed.xyz*period+drift*elapsed;
      vec3 delta=mod(world-cameraPosition+period*.5,period)-period*.5;
      float r=length(delta);
      vec3 streak=drift-axis;
      vec3 loc=mat3(viewMatrix)*(delta+position.y*streak*(.0062+.0092*seed.w));
      vec3 offset=mat3(viewMatrix)*streak;
      vec2 right=normalize(vec2(offset.y,-offset.x));
      loc.xy+=right*(.0028+.00062*r)*position.x;
      gl_Position=projectionMatrix*vec4(loc,1.);
      uv0=position.xy;
      alpha=.247*(.57+.43*seed.w)*(1.-smoothstep(8.,20.,r))*smoothstep(.72,2.4,r);
      alpha*=smoothstep(depthLimit-.24,depthLimit+.12,cameraPosition.y+delta.y);
    }`,
  fragmentShader:`
    varying float alpha;
    varying vec2 uv0;
    void main(){
      float a=alpha*(1.-abs(uv0.x))*(1.-abs(uv0.y-.5)*1.8);
      gl_FragColor=vec4(.47,.605,.718,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 })
 const drops=new T.Mesh(geometry,mat)
 drops.frustumCulled=false;drops.renderOrder=881;drops.visible=false
 scene.add(drops)
 function update(active,p,t){
   drops.visible=active
   if(!active)return
   wind.value=Math.sin(t*.451)*.472
   axis.value.set(p.vx||0,0,p.vz||0)
   depthLimit.value=p.y-1.08
   elapsed.value=t
 }
 return {drops,update}
}
