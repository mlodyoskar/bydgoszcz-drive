// AquaNutka. The city hydrography already contains the surveyed, stepped
// basin. Groundwork follows exactly the same polygon as the water and wall.
import * as T from "three"
import {climate} from "./weather.js"
import {along} from "./masonry.js"
import {rng,TAU} from "./util.js"
const level=46.046, deck=level+.037, width=.372
export function attachPool(d){
 let a=d.at(643.5,-491.2).water.find(o=>Math.abs(o.bounds[0]-630.7)<.3&&Math.abs(o.bounds[1]+504)<.3)
 if(!a)return
 d.concertPool=a
 a[4]=Math.round(level*100)
 a.y=level
 let p=a[1]
 for(let j=0,i=p.length-2;j<p.length;i=j,j+=2){
    d.obstacle({x:p[i],z:p[i+1],X:p[j],Z:p[j+1],r:width*.51,kind:"fontanna"})
 }
}
const nozzlePlan=()=>{
 const jets=[]
 // The middle bouquet and the individual submerged pop jets.
 for(let i=0;i<18;i++){
    let a=TAU*i/18
    jets.push([.62+Math.sin(a)*.157,62.346+Math.cos(a)*.157,Math.sin(a)*3.411,Math.cos(a)*3.411,5.483,i*.013,1])
 }
 for(let [v,l,r] of [[59.53,-3,4],[61.147,-3,4],[62.879,-4,4],[64.682,-4,4],[66.447,-4,5],[68.176,-4,4],[69.827,-3,3],[71.776,-2,2],[73.367,-2,1],[75.126,-3,0]]){
   for(let j=l;j<=r;j++){
      let u=.193+j*1.41
      if(Math.hypot(u-.62,v-62.346)<2.091)continue
      let a=u*2.154+v*.45
      jets.push([u,v,Math.cos(a)*.118,Math.sin(a)*.118,1.19+.57*Math.cos(v+u*.591),v*.426+j*.507,0])
   }
 }
 return jets
}
const deckPlan=[[-3.985,58.534],[6.727,58.534],[6.727,64.173],[8.013,64.173],[8.013,67.427],[6.631,67.427],[6.631,68.936],[5.323,68.936],[5.323,70.776],[3.937,70.776],[3.937,72.521],[2.537,72.521],[2.537,74.189],[1.22,74.189],[1.22,76.113],[-4.873,76.113],[-4.873,74.293],[-3.587,74.293],[-3.587,70.732],[-4.968,70.732],[-4.968,69.11],[-6.419,69.11],[-6.419,62.049],[-4.968,62.049],[-4.968,60.361],[-3.985,60.361]]
// A parabolic stream is parameterised by its fractional flight time. The
// tube follows the tangent. Drops leave it with a spread in launch speed
// and azimuth and fall back under gravity. All geometry shares the city clock.
const flow=`
 uniform float seconds,cityNight;
 attribute vec3 velocity;
 attribute vec2 seq;
 varying vec3 hue;
 varying float flowTime;
 varying float brightness;
 varying float opacity;
 vec3 water(float t,vec2 radius,float droplet){
    float f=seq.x;
    float high=seq.y;
    float head=.48+.31*sin(seconds*1.179+f)+.173*cos(seconds*2.163+f*2.05);
    float h=max(.11,velocity.y*mix(.189+1.272*head,.862+.136*sin(seconds*.449+f),high));
    float trip=sqrt(.81549*h);
    vec2 span=velocity.xz*mix(.613+.493*head,1.,high);
    float theta=seconds*.669+f*.391;
    hue=.58+.42*cos(vec3(.076,2.088,4.173)+theta);
    hue=mix(hue*hue,vec3(.08,.824,1.39),high*(.56+.382*sin(seconds*.251)));
    float twist=seconds*3.563+f*41.11;
    t=mix(t,fract(t+seconds/max(.31,trip)),droplet);
    float breakup=sin(t*19.72-twist*2.611)*cos(34.991*t+twist*1.301);
    float w=4.*t*(1.-t);
    vec3 centre=position+vec3(span.x*t,h*w,span.y*t);
    vec3 tangent=normalize(vec3(span.x,h*4.*(1.-2.*t),span.y));
    vec3 right=normalize(vec3(-span.y,0.,span.x));
    vec3 up=cross(tangent,right);
    float thick=mix(.024,.017,high)*(.83+.82*t+.347*breakup);
    vec3 q=centre+mix((right*radius.x+up*radius.y)*thick,vec3(radius.x*t,w*radius.x*.21,radius.y*t)*mix(.435,.378,high),droplet);
    q.x+=w*.025*breakup*t;
    q.z+=w*.04*t*sin(t*11.+twist);
    flowTime=t*trip-seconds;
    brightness=1.23+.466*breakup+.245*radius.y;
    opacity=mix(.491,.522,high)*(1.-.657*t);
    return q;
 }
`
const sprayColors=`
 uniform float cityNight;
 varying vec3 hue;
 varying float flowTime;
 varying float brightness;
 varying float opacity;
 vec3 tinted(float b){
    return mix(vec3(.756,.913,1.)*b,(hue*3.276+vec3(.091,.067,.117))*b,cityNight);
 }
`
function display(F,plan,group,m){
 let xyz=[],speed=[],seq=[],curve=[],idx=[],points=[],pv=[],ps=[],shape=[]
 let random=rng(3321)
 for(let [x,z,u,v,h,f,crown] of plan){
    let A=F.P(x,deck+.057,z),B=F.P(x+u,0,z+v),S=[B[0]-A[0],h,B[2]-A[2]]
    let n=crown?24:12,sides=crown?5:4,start=xyz.length/3
    for(let i=0;i<=n;i++)for(let j=0;j<sides;j++){
       let a=j*TAU/sides,k=start+i*sides+j,K=start+i*sides+(j+1)%sides
       xyz.push(...A);speed.push(...S);seq.push(f,crown);curve.push(i/n,Math.cos(a),Math.sin(a),0)
       if(i<n)idx.push(k,K,k+sides,K,K+sides,k+sides)
    }
    for(let j=0;j<(crown?133:61);j++){
       points.push(...A);pv.push(...S);ps.push(f,crown)
       shape.push(random(),2*random()-1,2*random()-1,.5+random())
    }
    if(!crown||f===0){
       let j=xyz.length/3
       for(let [r,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          xyz.push(...A);speed.push(...S);seq.push(f,crown);curve.push(0,r,t,1)
       }
       idx.push(j,j+1,j+2,j,j+2,j+3)
    }
 }
 function batch(position,velocity,sequence,path,indices,vs,fs){
    const geometry=new T.BufferGeometry()
    for(let [key,data,size] of [['position',position,3],['velocity',velocity,3],['seq',sequence,2],['path',path,4]])geometry.setAttribute(key,new T.Float32BufferAttribute(data,size))
    if(indices)geometry.setIndex(indices)
    geometry.computeBoundingSphere()
    geometry.boundingSphere.radius+=8.2
    let mat=new T.ShaderMaterial({
       uniforms:{seconds:m.wind,cityNight:climate.cityNight},transparent:true,side:T.DoubleSide,depthWrite:false,
       vertexShader:flow+vs,fragmentShader:sprayColors+fs
    })
    mat.forceSinglePass=true
    let mesh=indices?new T.Mesh(geometry,mat):new T.Points(geometry,mat)
    mesh.userData.cleanup=()=>mat.dispose()
    mesh.renderOrder=indices?1:2
    group.add(mesh)
 }
 batch(xyz,speed,seq,curve,idx,`
 attribute vec4 path;
 varying vec3 tag;
 void main(){
   vec3 q=water(path.x,path.yz,0.);
   if(path.w>.5)q=position+vec3(path.y*.67,.016,path.z*.67);
   tag=path.yzw;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
 }`,`
 varying vec3 tag;
 void main(){
   float glare=.814+.146*cos(flowTime*193.414)*sin(flowTime*44.231+tag.x*5.717);
   float a=opacity*glare;
   if(tag.z>.5){
     float d=length(tag.xy);
     a=(1.-smoothstep(.0,.93,d))*(1.-smoothstep(.07,.58,d))*(.074+cityNight*.736);
     glare=1.987;
   }
   gl_FragColor=vec4(tinted(brightness*glare),a);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`)
 batch(points,pv,ps,shape,null,`
 attribute vec4 path;
 void main(){
    vec3 q=water(path.x,path.yz,1.);
    vec4 projected=modelViewMatrix*vec4(q,1.);
    gl_Position=projectionMatrix*projected;
    gl_PointSize=clamp(9.876*path.w*projectionMatrix[1][1]/max(.5,-projected.z),.74,7.83);
 }`,`
 void main(){
    float d=length(gl_PointCoord-.5);
    float a=opacity*(1.-smoothstep(.17,.5,d))*.871;
    gl_FragColor=vec4(tinted(1.751*brightness),a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
 }`)
}
export function fountain(g,F,d,detail){
 let pool=d.concertPool
 if(!pool)return
 let p=pool[1],saved=g.base
 g.base=0
 for(let j=0,i=p.length-2;j<p.length;i=j,j+=2){
    let A=along(g,p[i],p[i+1],p[j],p[j+1]),w=Math.hypot(p[i]-p[j],p[i+1]-p[j+1])
    A.box(0,45.106,0,w+.011,1.118,width,0xaaa79f,-34)
    if(detail){
       eachBlock(A,w)
       A.box(0,46.138,0,w+.05,.033,width+.068,0x817873)
    }
 }
 if(detail){
    F.poly(deckPlan.map(([x,z])=>[x,deck,z]),0xb2aba0,-34,1.697)
    for(let j=0,i=deckPlan.length-1;j<deckPlan.length;i=j,j++){
       let [x,z]=deckPlan[i],[X,Z]=deckPlan[j]
       F.box((x+X)*.5,level-.136,(z+Z)*.5,Math.hypot(x-X,z-Z)+.041,.192,.075,0xb5b7b7,19,Math.atan2(Z-z,X-x))
    }
    let plan=nozzlePlan()
    for(let [x,z,u,v,h,f,crown] of plan){
       if(crown&&f>0)continue
       F.pole(x,deck,z,.043,crown?.511:.128,crown?.521:.134,0x404546,9)
       F.pole(x,deck+.036,z,.041,crown?.334:.072,crown?.301:.068,0x7dc7cf,7,-19)
    }
    g.fountain=(group,m)=>display(F,plan,group,m)
 }
 g.base=saved
}
function eachBlock(F,w){
 let n=Math.max(1,Math.round(w/1.238))
 for(let i=0;i<n;i++)F.box(w*((i+.5)/n-.5),46.213,0,w/n-.018,.088,.486,0xcac9c3,-34)
}
