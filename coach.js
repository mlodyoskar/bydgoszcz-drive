import * as T from "three"
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js"
import {clamp,lerp,vec,TAU,rng,canvas} from "./util.js"
export const ease=(a,b,x)=>{
 const t=clamp((x-a)/(b-a),0,1)
 return t*t*(3-2*t)
}
// Each section can have non-uniform knot spacing. Harmonic tangents avoid
// overshooting a peak on opposite sides of a body crease.
export function profile(nodes){
 const deriv=nodes.map((row,i)=>row.map((v,j)=>{
   const a=nodes[i-1],b=nodes[i+1]
   if(!a)return (b[j]-v)/(b[0]-row[0])
   if(!b)return (v-a[j])/(row[0]-a[0])
   let u=(v-a[j])/(row[0]-a[0]),w=(b[j]-v)/(b[0]-row[0])
   return u*w<=0?0:2*u*w/(u+w)
 }))
 return z=>{
   let i=0
   while(i<nodes.length-2&&nodes[i+1][0]<z)i++
   let a=nodes[i],b=nodes[i+1],h=b[0]-a[0]
   let t=clamp((z-a[0])/h,0,1),y=t*t*(3-2*t)
   let r=[]
   for(let j=1;j<a.length;j++)r.push(lerp(a[j],b[j],y)+h*t*(1-t)*((1-t)*deriv[i][j]-t*deriv[i+1][j]))
   return r
 }
}
export const blend=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t))
export const span=(steps,fn)=>Array.from({length:steps+1},(_,i)=>fn(i/steps))
export const group=(parent,x=0,y=0,z=0)=>{
 let a=new T.Group();a.position.set(x,y,z);parent.add(a);return a
}
export function batch(parent,shadows=true){
 let list=new Map()
 for(let obj of [...parent.children]){
   if(!obj.isMesh||obj.userData.unique)continue
   obj.updateMatrix()
   let g=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone()
   if(!g.attributes.uv)g.setAttribute("uv",new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2))
   g.applyMatrix4(obj.matrix)
   let pile=list.get(obj.material)||[]
   pile.push(g);list.set(obj.material,pile)
   parent.remove(obj)
 }
 for(let [m,a] of list){
   let o=new T.Mesh(a.length===1?a[0]:mergeGeometries(a),m)
   o.castShadow=shadows&&!m.transparent;o.receiveShadow=true
   parent.add(o)
 }
}
export function tools(parent){
 function mesh(m,g,x=0,y=0,z=0,p=parent){
   let o=new T.Mesh(g,m)
   o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;p.add(o);return o
 }
 function box(m,x,y,z,w,h,d,r=0,p=parent,segments=1){
   return mesh(m,r?new RoundedBoxGeometry(w,h,d,segments,r):new T.BoxGeometry(w,h,d),x,y,z,p)
 }
 function tube(m,points,r,p=parent,n=7,samples=0,closed=false){
   let pts=points.map(a=>vec(...a))
   let path=pts.length===2?new T.LineCurve3(pts[0],pts[1]):new T.CatmullRomCurve3(pts,closed,"centripetal")
   return mesh(m,new T.TubeGeometry(path,samples||(pts.length===2?1:Math.max(4,Math.ceil(pts.length*1.41))),r,n,closed),0,0,0,p)
 }
 function shell(m,nu,nv,fn,p=parent,flip=false){
   const g=new T.BufferGeometry(),pts=[],idx=[],uv=[]
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const u=i/nu,v=j/nv,a=fn(u,v)
    pts.push(a[0],a[1],a[2]);uv.push(a[3]??u,a[4]??v)
    let k=j*(nu+1)+i
    if(i&&j){
      if(flip)idx.push(k-nu-2,k-1,k,k-nu-2,k,k-nu-1)
      else idx.push(k-nu-2,k-nu-1,k,k-nu-2,k,k-1)
    }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);g.computeVertexNormals()
   return mesh(m,g,0,0,0,p)
 }
 function ellipsoid(m,x,y,z,w,h,d,p=parent,n=14){
   let o=mesh(m,new T.SphereGeometry(1,n,Math.max(7,n>>1)),x,y,z,p);o.scale.set(w,h,d);return o
 }
 function ring(m,x,y,z,r,w,p=parent,axis="x",n=42,t=6){
   let o=mesh(m,new T.TorusGeometry(r,w,t,n),x,y,z,p)
   if(axis==="x")o.rotation.y=Math.PI/2
   else if(axis==="y")o.rotation.x=Math.PI/2
   return o
 }
 function disc(m,x,y,z,r,w,p=parent,axis="x",n=40,open=false){
   let o=mesh(m,new T.CylinderGeometry(r,r,w,n,1,open),x,y,z,p)
   if(axis==='x')o.rotation.z=Math.PI/2
   else if(axis==='z')o.rotation.x=Math.PI/2
   return o
 }
 return {mesh,box,tube,shell,ellipsoid,ring,disc,parent}
}
export const colorways=[
 ['Karmin',0xb8181f],['Bałtyk',0x1c5878],['Bursztyn',0xf39423],['Grafit',0x363b43],['Perła',0xf3efe7],['Bór',0x155848],['Śliwka',0x623960],['Maszynowy',0xffb513]
]
export function finishes(env){
 const mat=(color,metalness=0,roughness=.53,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,...extra})
 const lit=(color,intensity=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity),side:T.DoubleSide})
 const sky=(color,metalness,roughness,envMapIntensity=.94,extra={})=>mat(color,metalness,roughness,{envMap:env,envMapIntensity,...extra})
 const paint=new T.MeshPhysicalMaterial({
   color:colorways[0][1],metalness:.474,roughness:.245,clearcoat:1,clearcoatRoughness:.087,
   envMap:env,envMapIntensity:1.04,side:T.DoubleSide
 })
 const wet={value:0}
 paint.onBeforeCompile=shader=>{
   shader.uniforms.coatWet=wet
   shader.vertexShader='varying vec3 panelPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n panelPoint=position;')
   shader.fragmentShader=`
    varying vec3 panelPoint;
    uniform float coatWet;
    float pigment(vec3 p){
       p=fract(p*vec3(.113,.148,.117));
       p+=dot(p,p.yzx+31.85);
       return fract((p.x+p.z)*p.y);
    }
   `+shader.fragmentShader.replace('#include <clearcoat_normal_fragment_maps>',`
    #include <clearcoat_normal_fragment_maps>
    vec3 surface=panelPoint*427.;
    float fleck=pigment(floor(surface));
    float intensity=clamp(.0044/(length(fwidth(panelPoint))+.00001),.0,1.);
    float face=max(.0,dot(normal,normalize(vViewPosition)));
    diffuseColor.rgb*=.72+.57*sqrt(face)+.28*intensity*(fleck-.5);
    roughnessFactor*=1.+intensity*(fleck-.5)*.167;
    if(coatWet>.0){
      vec3 cell=floor(surface*.203);
      vec3 d=fract(surface*.203)-.5;
      vec3 offset=vec3(pigment(cell),pigment(cell+3.),pigment(cell-1.))-.5;
      d+=offset*.57;
      float dotW=1.-smoothstep(.068,.194,length(d));
      clearcoatNormal=normalize(clearcoatNormal+mat3(viewMatrix)*d*dotW*coatWet*intensity*5.1);
    }
   `)
 }
 const glass=sky(0x263e48,.83,.082,1.119,{transparent:true,opacity:.648,depthWrite:false,forceSinglePass:true})
 const sideGlass=sky(0x18323f,.74,.089,1.039,{transparent:true,opacity:.771,depthWrite:false,forceSinglePass:true})
 const seal=mat(0x111419,.04,.57)
 const trim=sky(0x161b23,.46,.267,.639)
 const black=mat(0x08090a,0,.79)
 const rubber=mat(0x1a1b1f,.036,.773)
 const silver=sky(0xd0d5da,.73,.182,1.35)
 const alloy=sky(0x898c92,.761,.224,1.162)
 const brushed=sky(0xb7bdc2,.64,.317,1.075)
 const red=sky(0x760715,.343,.215,.825)
 const lamp=sky(0x440813,.361,.229,.93,{emissive:0x230008})
 const led=lit(0xff1025,1.44), stop=lit(0xb10814),white=lit(0xf6faff,2.1),reverse=lit(0x9baeb7,.49)
 const mirror=sky(0xcfd4d8,1,.053,1.24)
 const carbon=sky(0x22262b,.22,.314,.53)
 const weave=canvas(128,128,c=>{
   for(let y=0;y<16;y++)for(let x=0;x<16;x++){
     let b=(y+x)%4<2
     let grad=c.createLinearGradient(x*8,y*8,x*8+(b?0:8),y*8+(b?8:0))
     grad.addColorStop(0,b?'#7b8490':'#bcc1c8');grad.addColorStop(.51,b?'#bac3cc':'#fbfbfb');grad.addColorStop(1,b?'#6a7981':'#474c51')
     c.fillStyle=grad;c.fillRect(x*8,y*8,8,8)
   }
 },true)
 weave.repeat.set(5,2);carbon.map=weave
 return {mat,lit,sky,wet,paint,glass,sideGlass,seal,trim,black,rubber,silver,alloy,brushed,red,lamp,led,stop,white,reverse,mirror,carbon}
}
