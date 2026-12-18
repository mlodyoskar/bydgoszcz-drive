import * as T from "three"
import {art} from "./assets.js"
import {climate} from "./weather.js"
import {Batch} from "./geo.js"
import {runway} from "./flightField.js"
import network from "./airways.json" with {type:"json"}

// White angular pavement stencils. Pixel storage covers only the painted
// numerals. All other markings remain analytic down to a tyre's width.
function stencil(){
 const c=document.createElement("canvas")
 c.width=1024;c.height=512
 const p=c.getContext("2d")
 p.scale(512/16,512/30)
 p.fillStyle="#000";p.fillRect(0,0,32,30)
 p.fillStyle="#fff";p.strokeStyle="#fff"
 p.lineWidth=1.42;p.lineJoin="bevel"
 function line(x,q,loop=false){
  p.beginPath()
  for(let i=0;i<q.length;i+=2)p.lineTo(x+q[i],q[i+1])
  if(loop)p.closePath()
  p.stroke()
 }
 function oval(x,a,b){
  line(x,[-1.77,a,1.77,a,2.52,a+1.23,2.52,b-1.23,1.77,b,-1.77,b,-2.52,b-1.23,-2.52,a+1.23],true)
 }
 oval(4,1.3,28.7)
 oval(12,1.3,14.4);oval(12,14.4,28.7)
 line(20,[-2.52,6.1,-2.52,2.52,-1.77,1.3,1.77,1.3,2.52,2.52,2.52,11.31,-2.52,20.33,-2.52,28.7,3.3,28.7])
 oval(28,14.4,28.7)
 line(28,[-2.52,15.92,-2.52,2.52,-1.77,1.3,1.77,1.3,2.52,2.52,2.52,5.04])
 let atlas=new T.CanvasTexture(c);atlas.anisotropy=4
 return atlas
}
function tarmac(){
 const surface=new T.Texture(art.nawierzchnie)
 surface.colorSpace=T.SRGBColorSpace;surface.needsUpdate=true;surface.anisotropy=8
 const mat=new T.MeshStandardMaterial({map:surface,roughness:.89,polygonOffset:true,polygonOffsetFactor:-.85,polygonOffsetUnits:-2})
 const marks=stencil()
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,climate,{strips:{value:surface},letters:{value:marks},total:{value:runway.length}})
  s.fragmentShader=`
  uniform sampler2D letters,strips;
  uniform float total,cityNight,wetness;
  vec3 tarmacAt(vec2 xy,vec2 origin){
    vec2 dims=vec2(1./3.,.5);
    vec2 uv0=(origin+.011+fract(xy)*.978)*dims;
    vec2 scale=.978*dims;
    return textureGrad(strips,uv0,clamp(dFdx(xy)*scale,-.012,.012),clamp(dFdy(xy)*scale,-.012,.012)).rgb;
  }
  float block(float x,float l,float w,float aa){
   return clamp(.5+(x-l)/aa,.0,1.)*clamp(.5+(w-x)/aa,.0,1.);
  }
  float toss(vec2 p){
   vec3 r=fract(p.xyx*vec3(.1031,.1030,.0973));
   r+=dot(r,r.yzx+33.33);
   return fract((r.x+r.y)*r.z);
  }
  float value(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(toss(i),toss(i+vec2(1,0)),f.x),mix(toss(i+vec2(0,1)),toss(i+1.),f.x),f.y);
  }
  `+s.fragmentShader.replace("#include <map_fragment>",`
  float a=vMapUv.x,b=vMapUv.y;
  bool inv=a>total*.5;
  float u=min(a,total-a),v=inv?-b:b,w=abs(v);
  vec2 aa=max(fwidth(vMapUv),vec2(.016));
  float dx=aa.x,dy=aa.y;
  vec2 l=vec2(a*.925+b*.38,b*.925-a*.38);
  vec3 bitumen=tarmacAt(.194*l,vec2(.0,1.));
  vec3 cement=tarmacAt(.127*vMapUv,vec2(1.,.0));
  float coal=smoothstep(230.,231.,u);
  float patches=.827+.272*value(vec2(a*.087,b*.29))+.137*value(floor(vMapUv/vec2(6.11,4.994)));
  vec3 pitch=mix(vec3(.29,.284,.278)*(.811+cement*.83),bitumen*vec3(1.02,1.06,1.1),coal);
  vec2 joint=abs(fract(vec2(a/6.11,b/4.994)+.5)-.5)*vec2(6.11,4.994);
  float seam=max(block(joint.y,-1.,.023,dy),block(joint.x,-1.,.022,dx));
  pitch*=patches*(1.-seam*(.51-.43*coal));
  float edge=block(w,28.12,29.03,dy);
  float centre=block(w,-1.,.457,dy)*block(mod(a-total*.5+30.,60.),12.,48.,dx)*block(u,85.,total,dx);
  float stripes=block(u,6.,36.,dx)*block(w,1.782,28.2,dy)*block(mod(w-1.781,3.51),.0,1.79,dy);
  stripes=max(stripes,block(u,.97,2.11,dx));
  float landing=block(u,377.,427.,dx)*block(w,9.44,15.86,dy);
  float pair=block(mod(w-9.38,3.1),.01,1.79,dy);
  landing=max(landing,pair*(block(u,150.,175.,dx)*block(w,9.39,17.4,dy)
   +block(u,300.,325.,dx)*block(w,9.39,14.31,dy)+block(u,600.,625.,dx)*block(w,9.39,14.31,dy)
   +block(u,750.,775.,dx)*block(w,9.39,11.19,dy)+block(u,900.,925.,dx)*block(w,9.39,11.19,dy)));
  vec2 q=vec2(v/32.+(inv?.75:.25),(u-49.)/30.);
  float number=texture2D(letters,q).r*block(w,-2.,8.,dy)*block(u,49.,79.,dx);
  float paint=clamp(max(max(edge,centre),max(stripes,landing))+number,0.,1.);
  pitch=mix(pitch,vec3(.785,.777,.704)*patches,paint*(.861+.099*value(vMapUv*5.)));
  float band=1.-smoothstep(3.,11.,w);
  float scuff=.478*value(vec2(v*1.7,u*.019))+.449*value(vec2(v*5.9,u*.125))+.273*value(vec2(v*.33,u*.007));
  float trace=pow(max(.0,scuff-.24),1.167);
  float fade=smoothstep(116.,383.,u)*(1.-smoothstep(469.,867.,u));
  float wheels=smoothstep(.13,2.91,w)*(1.-smoothstep(4.,8.,w));
  pitch*=1.-min(.717,fade*trace*(wheels*.78+band*.45)+.25*trace*band);
  diffuseColor.rgb*=pitch*(1.-wetness*.287);
  `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(.872,.351,wetness);')
 }
 return mat
}
function pavement(d,m){
 const obj=new T.Group()
 const {length}=runway
 const cells=10,w=30,n=126
 for(let j=0;j<cells;j++){
  const g=new T.PlaneGeometry(length/cells,60,n,w)
  const {position,uv}=g.attributes
  let k=0
  for(let f=0;f<=w;f++)for(let r=0;r<=n;r++){
    let u=(j+r/n)*length/cells,v=(f/w-.5)*60
    const {x,z}=runway.position(u,v)
    position.setXYZ(k,x,d.drawY(x,z)+.074,z);uv.setXY(k++,u,v)
  }
  g.computeVertexNormals()
  const b=new T.Mesh(g,m)
  b.receiveShadow=true;b.name="Droga startowa 08/26";obj.add(b)
 }
 return obj
}
function lights(data){
 let g=new T.BufferGeometry()
 const info=new T.InterleavedBuffer(new Float32Array(data),7)
 g.setAttribute('position',new T.InterleavedBufferAttribute(info,3,0))
 g.setAttribute('badge',new T.InterleavedBufferAttribute(info,4,3))
 const m=new T.ShaderMaterial({
  uniforms:{cityNight:climate.cityNight},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
  vertexShader:`
    attribute vec4 badge;
    uniform float cityNight;
    varying vec3 colour;
    void main(){
     vec4 eye=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*eye;
     float z=max(.01,-eye.z);
     float sun=pow(cityNight,.63);
     gl_PointSize=clamp(174./z+2.35+sun*5.,1.,24.);
     colour=badge.rgb*badge.a*(.37+3.*sun)*(1.-smoothstep(2400.,5100.,z));
    }
  `,
  fragmentShader:`
   varying vec3 colour;
   void main(){
    vec2 v=gl_PointCoord*2.-1.;
    float r=dot(v,v);
    gl_FragColor=vec4((exp(-r*39.)+.16*exp(-r*4.))*colour,1.);
   }
  `
 })
 const glow=new T.Points(g,m);glow.frustumCulled=false;return glow
}
export function runwayScenery(scene,d,mat){
 const root=new T.Group()
 let built=false
 const asphalt=tarmac()
 // A turn south over the Brda brings the runway into view at full speed.
 // Draw a zero-area sample in the loading frame to prepare the textures
 // and the exact shadow and lighting variants before the player takes off.
 function prepare(){
  const mesh=new T.Mesh(new T.PlaneGeometry(0,0),asphalt)
  mesh.frustumCulled=false;mesh.receiveShadow=true
  scene.add(mesh)
  return ()=>{scene.remove(mesh);mesh.geometry.dispose()}
 }
 root.name="Lotnisko · Bydgoszcz";scene.add(root)
 function build(){
  built=true
  root.add(pavement(d,asphalt))
  let g=new Batch(),light=[]
  const local=(u,v)=>runway.position(u,v)
  const point=(x,z,c,y=.103,str=1,show=false)=>{
    let surface=d.drawY(x,z)
    if(show){
     g.pole(x,z,surface-.052,surface+.175,.075,.039,0xf2bc36,5)
     g.pole(x,z,surface+.175,surface+.241,.048,.045,c,6,-20)
    }
    const col=new T.Color(c)
    light.push(x,surface+y,z,col.r,col.g,col.b,str)
  }
  const lamp=(u,v,c,y=.231,str=1,show=true)=>{
    let p=local(u,v)
    point(p.x,p.z,c,y,str,show)
  }
  const {length}=runway
  for(let i=0;i<=42;i++){
   let u=i*length/42
   for(let s of [-1,1])lamp(u,s*30.851,i<=6||i>=36?0xffdd85:0xfff6d5,.227,1.45)
  }
  for(let end of [0,length]){
   const choose=u=>end?end-u:u
   for(let v=-28;v<28.1;v+=2){
    lamp(choose(-.69),v,0xe73320,.165,1.48,false)
    lamp(choose(2),v,0x33ffa2,.155,1.14,false)
   }
   for(let i=1;i<=21;i++){
    const u=choose(-i*30)
    for(let k=-2;k<=2;k++)lamp(u,k*1.694,0xffeed4,.204,1.146,false)
    if(i===10||i===5)for(let k=3;k<=9;k++)for(let l of [-1,1])lamp(u,k*1.694*l,0xffeed4,.219,1.14,false)
   }
   for(let i=0;i<4;i++){
    let {x,z}=local(choose(357), (end?1:-1)*(47+i*7.61))
    let y=d.drawY(x,z)
    g.block(x,y,.0+z,.574,.46,1.46,0xd3cfc6,19,runway.a-Math.PI*.5)
    point(x,z,i<2?0xff4937:0xfff3d9,.51,2.3)
   }
  }
  g.drape=d.drawY
  for(let type of ['taxi','parking']){
   for(let route of network[type]){
    let main=type==='taxi',p=main?route[2]:route,along=0,next=7
    for(let i=2;i<p.length;i+=2){
     const x=p[i-2],z=p[i-1],len=Math.hypot(p[i]-x,p[i+1]-z)
     if(len<.01)continue
     const A=(p[i]-x)/len,B=(p[i+1]-z)/len
     let n=Math.max(1,Math.ceil(len/2.5))
     for(let j=0;j<n;j++){
      let k=j*len/n,e=k+len/n,r=x+k*A,t=z+k*B
      if(!main&&r>-252&&r<-80&&t>3310&&t<3460)continue
      const {u,v}=runway.local(r,t)
      const h=u>0&&u<length&&Math.abs(v)<30?.093:.042
      g.path(r,t,x+e*A,z+e*B,h,main?.279:.152,19,main?0xebb531:0xd19c35)
     }
     if(main)while(next<along+len){
      for(let s of [-1,1]){
       let a=x+(next-along)*A-s*B*(route[1]*.5-.26),b=z+(next-along)*B+s*A*(route[1]*.5-.26)
       if(Math.abs(runway.local(a,b).v)>31)point(a,b,0x437bff,.172,1.23,false)
      }
      next+=39
     }
     along+=len
    }
   }
  }
  g.drape=null
  g.build(mat,root,false,true)
  root.add(lights(light))
 }
 const update=(x,z,flying)=>{
  root.visible=flying?Math.hypot(x+1500,z-3150)<6850:x>-4530&&x<1330&&z>477&&z<5200
  if(root.visible&&!built)build()
 }
 return {root,update,prepare}
}

