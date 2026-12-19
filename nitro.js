import * as T from "three"
// Four moving exhaust plumes. Rings start at the actual chrome lips of
// the selected model’s four outlets. The angle to the air stream changes with side slip.
export function nitrousExhaust(body,root,id=0){
 const clock={value:0},energy={value:0},side={value:0}
 const v=[],ix=[],uv=[],seed=[]
 for(let s of [-1,1])for(let q=0;q<2;q++){
  const n=11,m=18
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    let k=v.length/3,phi=i*Math.PI*2/n
    if(id===3)v.push(s*(.546+.158*q),1.236,2.117)
    else if(id===1)v.push(s*(.606+.124*q),.039,2.197)
    else if(id===2)v.push(s*(.073+.144*q),.658,2.271)
    else v.push(s*(.556+.139*q),.229,2.319-.018*q)
    uv.push(phi,j/m);seed.push(2.81*s+q*1.713)
    if(i===n||j===m)continue
    ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute("position",new T.Float32BufferAttribute(v,3))
 geom.setAttribute("uv",new T.Float32BufferAttribute(uv,2))
 geom.setAttribute("phase",new T.Float32BufferAttribute(seed,1))
 geom.setIndex(ix)
 const flame=new T.ShaderMaterial({
  uniforms:{clock,energy,side},
  side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
  blending:T.AdditiveBlending,
  vertexShader:`
    uniform float energy,clock,side;
    attribute float phase; varying vec3 uvw;
    void main(){
      float t=uv.y;float a=uv.x;
      float w=clock*59.+phase;float s=clock*39.+phase*7.1;
      float jet=.883+.174*sin(w)+.083*sin(s);
      float flicker=sin(t*19.-w)*sin(t*11.-s);
      float r=(.044+.051*sin(t*3.14159))*(1.-t*t);
      r*=.72+.28*energy;
      r+=.023*t*flicker*(1.-t)+.007*t*sin(3.*a+5.*t-w);
      vec3 p=position;
      p.x+=r*cos(a)+.045*t*t*sin(t*9.-w)+side*t*t*.236;
      p.y+=r*sin(a)+t*t*(.095+.044*sin(t*12.-s));
      p.z+=t*jet*(.08+energy*.813)+t*t*.077*sin(4.*a+w);
      uvw=vec3(a,t,phase);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
  fragmentShader:`
   varying vec3 uvw;
   uniform float energy,clock;
   void main(){
     float y=uvw.y;
     float f=sin(21.*y+3.*uvw.x-clock*56.+uvw.z);
     vec3 blue=mix(vec3(.021,.071,2.1),vec3(.132,.009,.628),smoothstep(.36,.9,y));
     vec3 c=mix(vec3(.085,1.19,3.8),blue,smoothstep(.04,.64,y));
     c+=vec3(3.9,3.7,3.7)*exp(-y*14.);
     c+=vec3(1.,.51,.19)*max(0.,f-.64)*.16;
     float alpha=energy*(1.-smoothstep(.136,.99,y+f*.08))*(.44+.18*f);
     gl_FragColor=vec4(c,alpha);
   }`
 })
 const jets=new T.Mesh(geom,flame)
 jets.frustumCulled=false;jets.visible=false;jets.renderOrder=4;body.add(jets)
 const halo=new T.ShaderMaterial({
  uniforms:{energy,clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform float energy,clock;
   void main(){vec2 q=vec2((abs(v.x-.5)-.166)*8.,(v.y-.5)*5.1);float b=exp(-dot(q,q));
   gl_FragColor=vec4(.023,.16,.71,b*(.32+.061*sin(clock*71.))*energy);}`
 })
 const glow=new T.Mesh(new T.PlaneGeometry(3.77,2.79),halo)
 if(id===2)glow.scale.x=.41
 glow.rotation.x=-Math.PI*.5;glow.position.set(0,.067,2.654);glow.visible=false;glow.renderOrder=2;root.add(glow)
 function update(p,t,hidden){
   clock.value=t;energy.value=p.boost||0;side.value=Math.sin(p.slip||0)
   jets.visible=energy.value>.022&&!hidden
   glow.visible=jets.visible&&!p.flying
 }
 return update
}
