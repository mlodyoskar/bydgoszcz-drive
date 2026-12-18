import * as T from "three"

const vertexShader=`
 uniform vec3 tip[2],axis[2];
 uniform float time,thrust,boost;
 varying vec3 plume;
 void main(){
   float u=position.x,phi=position.y;
   int i=int(position.z+.01);
   vec3 N=axis[i];
   vec3 T=normalize(cross(N,vec3(0.,0.,1.)));
   vec3 B=cross(N,T);
   vec3 radial=T*sin(phi)+B*cos(phi);
   float phase=time*44.+position.z*2.7;
   float x=u*(.225+.56*thrust+.551*boost)*(.981+.025*sin(phase)+.019*cos(phase*1.63));
   float r=.065*(1.-.69*u+.125*sin(35.*u+phase*.14)+.103*u*cos(u*21.+phi*5.+phase*.77));
   vec4 eye=modelViewMatrix*vec4(tip[i]+N*(x-.009)+radial*r,1.);
   float density=abs(dot(normalize(normalMatrix*radial),normalize(eye.xyz)));
   plume=vec3(u,density,sin(35.*u+phase*.14));
   gl_Position=projectionMatrix*eye;
 }`
const fragmentShader=`
 uniform float thrust,boost;
 varying vec3 plume;
 void main(){
   // A multisample fragment can lie just outside a thin triangle at a
   // grazing angle. Bound extrapolation before the fractional power.
   float u=clamp(plume.x,0.,1.);
   float core=pow(clamp(plume.y,0.,1.),1.9);
   float shock=pow(max(0.,-plume.z),3.);
   float hot=exp(-u*16.)+.2*core*(1.-u);
   vec3 base=mix(vec3(.016,.585,1.37),vec3(.039,.749,2.1),boost);
   vec3 col=mix(base,vec3(2.16,4.2,3.8),hot)+vec3(.127,.3,1.)*shock;
   float opacity=(.54+.4*thrust)*(1.-smoothstep(.012,1.,u))*(.13+.84*core)*(.67+.34*shock);
   gl_FragColor=vec4(col,opacity);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
export function stream(root,remote){
 const pts=[],idx=[],n=remote?7:13,h=remote?11:35
 for(let k=0;k<2;k++)for(let v=0;v<=h;v++)for(let i=0;i<n;i++){
   const j=pts.length/3,m=j+(i===n-1?1-n:1)
   pts.push(v/h,Math.PI*2*i/n,k)
   if(v<h)idx.push(j,m,j+n,j+n,m,m+n)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute("position",new T.Float32BufferAttribute(pts,3))
 geometry.setIndex(idx)
 geometry.boundingSphere=new T.Sphere(new T.Vector3(),2.3)
 const uniforms={time:{value:0},thrust:{value:0},boost:{value:0},tip:{value:[]},axis:{value:[]}}
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,transparent:true,side:T.DoubleSide,
  forceSinglePass:true,depthWrite:false})
 const plume=new T.Mesh(geometry,mat)
 plume.name="Strumień turbin ratowniczych"
 root.add(plume)
 function update(nozzles,time,thrust,boost,age){
  uniforms.time.value=time%1000
  uniforms.thrust.value=thrust
  uniforms.boost.value=boost
  for(let i=0;i<2;i++){
   uniforms.tip.value[i]=nozzles[i].tip
   uniforms.axis.value[i]=nozzles[i].axis
  }
  plume.visible=age>.126
 }
 function reset(){plume.visible=false}
 function dispose(){mat.dispose();geometry.dispose()}
 return {update,reset,dispose}
}
