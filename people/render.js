import * as T from "three"
import {rng,clamp} from "../util.js"
import {belongings,equipment,uploadInstances} from "./handheld.js"
import {textiles} from "./textiles.js"
import {patternVaryings,patternVertex,patternColor,patternNormal,patternLight} from "./shading.js"
import {COUNT} from "./crowd.js"
import {stand,skeleton} from "./body.js"
import {releasePose,pushUpPose} from "./gait.js"
import {character} from "./model.js"

// A row holds 12 affine transforms, 12 cloth/skin colours and accessory
// switches. One instanced draw per detail band, also in the shadow pass.
const width=64
const skin=[0xc99473,0xdeac8d,0xe5b597,0xecc2a8,0xd39878,0xedc4a4,0x96694e,0xb67e60,0xe8b399]
const hair=[0x302119,0x241e1b,0x513627,0x3e3029,0x9e7042,0xc0ad8e,0x242123,0x73442e,0x8e8477]
const jacket=[0x454954,0x48494c,0x4d5f78,0x34445d,0xe8dac0,0x826954,0x697258,0xb55140,0x2d524c,0xd08348,0x3d5274,0x514b5d,0x698890,0x545158,0xe0bb84,0x426375,0x53463f,0xd2c7b1]
const denim=[0x3c414d,0x393e4e,0x435673,0x40434a,0x69768d,0x626e80,0x4b4842,0x776b57,0x323535]
const sneaker=[0x353533,0x453731,0xe1dfd7,0x43516b,0x774838,0x746050]
const iris=[0x554331,0x6a462d,0x624a35,0x4c603e,0x446177,0x855937,0x486658,0x3e3024,0x727d84]
const detail=[0xe9b35d,0x9e3f36,0xc6afa2,0x73a298,0x9da2a0,0x373741,0x454a66]

export function outfit(seed){
 const r=rng(seed*719),pick=a=>a[Math.floor(r()*a.length)]
 const colors=[pick(skin),pick(hair),pick(jacket),pick(denim),pick(sneaker),pick(denim),pick(detail),
  0xdad7ca,0x393e47,pick(jacket),0xb57862,0x455b68]
 const style=r(),hat=r()<.17,pack=r()<.37,coat=r()<.25,scarf=r()<.33,glasses=r()<.13
 const cap=!hat&&r()<.16,bun=!cap&&!hat&&style>.31&&style<.48,long=style<.31
 const face=r()<.13?3:style<.48?1:r()<.38?2:0
 const jacketTile=coat?(r()<.32?18:5):pick([4,4,6,6,7,7,16,17])
 const hood=!scarf&&(jacketTile===7||jacketTile===18)
 if(face===3)colors[1]=pick([0x8c8279,0xb4ada4,0xc1b8aa,0x756960])
 const out=new Float32Array(4*(width-36))
 colors.forEach((v,i)=>new T.Color(v).toArray(out,i*4))
 new T.Color(colors[5]).lerp(new T.Color(0xece5da),.067).toArray(out,20)
 out[3]=face;out[11]=jacketTile
 const swept=!hat&&!cap&&!bun&&!long&&style<.79
 const switches=[true,pack,long,bun,hat,coat,scarf,glasses,hood,cap,swept,true]
 switches.forEach((v,i)=>out[48+4*i]=Number(v))
 out[49]=(face===1?.96:1)+.112*(r()-.44)
 out[50]=(face===1?.9:.976)+.075*(r()-.5)
 out[51]=(face===1?.94:1)+.082*(r()-.5)
 out[71]=face===1?.89+.05*r():.993+.115*(r()-.41)
 // Jaw width, nose projection, brow tilt and mouth curvature.
 out[96]=(face===1?.915:1)+.158*(r()-.4)
 out[97]=(face===1?-.004:0)+.011*(r()-.5)
 out[98]=(r()-.55)*.007
 out[99]=(r()-.48)*.006
 new T.Color(pick(iris)).toArray(out,104)
 out[107]=face===1?.26+r()*.68:r()*.16
 new T.Color(pick(detail)).toArray(out,108)
 out[111]=jacketTile
 // Layer 2 stores the length, wave amplitude and asymmetry of the hair.
 out[57]=.69+r()*.61;out[58]=.002+r()*.005;out[59]=(r()-.5)*.015
 out[89]=Number(hat||cap)
 out[90]=r()<.5?-1:1;out[91]=.73+r()*.62
 // Independent eye spacing, mouth width and inclination of the eyelids.
 out[65]=.925+r()*.144;out[66]=.893+r()*.203;out[67]=(r()-.47)*.0032
 out[54]=r();out[55]=.95+r()*.11
 new T.Color(pick([0x455b68,0x443832,0x384343,0x333443])).toArray(out,44)
 // The same mesh covers a leather shoe, panelled court sneaker and
 // lightweight running shoe. The outsole colour also changes by pair.
 new T.Color(pick([colors[2],colors[5],0xb35b43,0xe6e1d6,0x728a92,0xb7aa8c])).toArray(out,40)
 out[43]=Math.floor(r()*3)
 new T.Color(pick([0xe5ddd1,0xc0ad95,0xdfdcd8,0x686468,0xb9afa1])).toArray(out,28)
 return out
}
const basisX=new T.Vector3(),basisY=new T.Vector3(),basisZ=new T.Vector3()
const right=new T.Vector3(),headRight=new T.Vector3(),up=new T.Vector3(),forward=new T.Vector3(),temp=new T.Vector3()
// Offset by appearance so neighbouring pedestrians do not blink at once.
// The eyelid closes faster than it opens. The gaze settles before the head.
export function expression(p,data,i){
 const n=p.appearance,age=p.life||0
 const cycle=2.74+(n%47)*.067
 const t=(age+n*.1471)%cycle
 const blink=Math.max(0,Math.min(1,t/.071,(.237-t)/.139))
 const tense=p.brace||0
 const gaze=(p.look||0)+.29*((p.turnHead??p.look??0)-(p.look||0))
 data[i]=p.down&&p.down.age<.42?1:Math.max(blink,.12*tense)
 data[i+1]=clamp(3.1*gaze+.48*Math.sin(age*3.1+n),-3.8,3.8)
 data[i+2]=.34*Math.sin(age*1.35+n*.74)+.51*tense
 data[i+3]=p.item||0
}
const visualPose=skeleton(),skull=new T.Vector3(),shin=new T.Vector3()
function pose(data,slot,p,wet){
 const released=releasePose(p,visualPose)
 const support=p.down?.up?pushUpPose(p,visualPose):null
 const j=released||support!==null?visualPose:p.joints,s=p.size,w=p.build*s,at=slot*width*4
 if(!p.outfit)p.outfit=outfit(p.appearance)
 data.set(p.outfit,at+36*4)
 expression(p,data,at+61*4)
 data[at+57*4+1]=p.down?clamp(1-p.down.age*2.7,0,1):p.gait?.brace||0
 data[at+57*4+2]=p.down?0:p.gait?.w||0
 data[at+57*4+3]=wet
 if(support||p.plant){
  data[at+51*4+1]=support||p.plant
  data[at+51*4+2]=-s*Math.sin(p.a)
  data[at+51*4+3]=s*Math.cos(p.a)
 }
 function write(bone,pos,x,y,z){
  const k=at+bone*12
  data[k]=basisX.x*x;data[k+1]=basisY.x*y;data[k+2]=basisZ.x*z;data[k+3]=pos.x
  data[k+4]=basisX.y*x;data[k+5]=basisY.y*y;data[k+6]=basisZ.y*z;data[k+7]=pos.y
  data[k+8]=basisX.z*x;data[k+9]=basisY.z*y;data[k+10]=basisZ.z*z;data[k+11]=pos.z
 }
 function bind(bone,a,b,y,across=right,size=w){
  const origin=j[a]
  basisY.subVectors(j[b],origin)
  const len=Math.max(.012,basisY.length())
  basisY.multiplyScalar(1/len)
  if(y<0)basisY.negate()
  basisZ.crossVectors(across,basisY)
  if(basisZ.lengthSq()<.001)basisZ.crossVectors(temp.set(0,0,1),basisY)
  basisZ.normalize()
  basisX.crossVectors(basisY,basisZ)
  write(bone,origin,size,len/Math.abs(y),size)
 }
 right.subVectors(j[4],j[3]).normalize()
 bind(0,0,1,.518,right,w*.53+s*.47)
 up.copy(basisY);forward.copy(basisZ)
 // Guide the top of the neck to the animated skull. The collar stays
 // on the torso while the head can turn or lean away independently.
 skull.copy(j[2])
 if(p.down){
  // The head sphere can roll behind the shoulders during a collision.
  // Limit visible neck flexion and keep the chin above the collar.
  temp.subVectors(j[2],j[1])
  const h=temp.dot(up),tilt=Math.max(0,.17*s-h)
  skull.addScaledVector(up,tilt).addScaledVector(temp.addScaledVector(up,-h),-clamp(tilt*7/s,0,.62))
  skull.y=Math.max(skull.y,p.y+.113*s)
 }
 temp.subVectors(skull,j[0])
 const torsoWidth=w*.53+s*.47
 data[at+55*4+1]=temp.dot(basisX)/torsoWidth
 data[at+55*4+2]=temp.dot(basisZ)/torsoWidth
 data[at+55*4+3]=temp.dot(basisY)*.518/Math.max(.07,j[0].distanceTo(j[1]))
 const head=(released?p.gait.release.look*released:p.look)*.67
 headRight.copy(right).multiplyScalar(Math.cos(head)).addScaledVector(forward,Math.sin(head))
 const nod=p.down?0:.022*Math.sin(p.life*2.9+p.i)+.022*Math.cos(p.phase*Math.PI*4)*Math.min(p.speed,1)
 basisY.subVectors(skull,j[1]).normalize().lerp(up,.65).addScaledVector(forward,.075+nod).normalize()
 if(p.headPitch&&!p.down)basisY.applyAxisAngle(headRight,p.headPitch)
 basisZ.crossVectors(headRight,basisY).normalize()
 basisX.crossVectors(basisY,basisZ)
 write(1,skull,s*p.outfit[49],s,s)
 for(let i=0;i<2;i++){
  // Transfer the projection of each thigh to the corresponding coat panel.
  temp.subVectors(j[11+i],j[9+i])
  const leg=temp.dot(forward)/Math.max(.22*s,-temp.dot(up))
  const stance=temp.subVectors(j[9+i],j[0]).dot(forward)/(.15*s)
  const swing=p.down?1.07+.45*released:1.52
  data[at+53*4+i+1]=clamp(leg+stance,-swing,swing)
  const arm=w*p.outfit[50],legSize=w*p.outfit[51]
  bind(2+i,3+i,5+i,-.318,right,arm)
  bind(4+i,5+i,7+i,-.296,right,arm)
  bind(6+i,9+i,11+i,-.433,right,legSize)
  bind(8+i,11+i,13+i,-.433,right,legSize)
  basisZ.subVectors(j[13+i],j[15+i])
  if(p.freeFeet&&!p.down){
   // A swimmer's pointed foot may turn past vertical. Keep the sole
   // aligned with the hip axis through the kick, even at that pole.
   basisX.subVectors(j[10],j[9]).normalize()
   basisZ.applyAxisAngle(basisX,Math.atan2(.049,.177))
  }else basisZ.y-=.049*s*(p.down?released:1)
  basisZ.normalize()
  if(p.down){
   // As the body rolls, a shoe follows its own tibia. The shoulders
   // make a poor reference for the sole when a hip has rotated sideways.
   shin.subVectors(j[11+i],j[13+i]).normalize()
   shin.addScaledVector(basisZ,-shin.dot(basisZ))
   basisY.crossVectors(basisZ,right).multiplyScalar(.24).add(shin)
   if(basisY.lengthSq()<.001)basisY.crossVectors(basisZ,up)
   basisY.normalize()
   basisX.crossVectors(basisY,basisZ)
  }else if(p.freeFeet){
   basisY.crossVectors(basisZ,basisX).normalize()
   basisX.crossVectors(basisY,basisZ)
  }else{
   // A planted shoe may point across the torso while turning. It
   // should swivel on its sole without banking along with the chest.
   basisX.set(basisZ.z,0,-basisZ.x).normalize()
   basisY.crossVectors(basisZ,basisX)
  }
  write(10+i,j[13+i],s,s,s)
 }
}

const common=`
 attribute vec4 part;
 attribute vec4 surface;
 ${patternVaryings}
 uniform highp sampler2D crowdAtlas;
 uniform int firstRow;
 vec4 samplePart(int column){
   return texelFetch(crowdAtlas,ivec2(column, firstRow + gl_InstanceID),0);
 }
 vec3 dress(vec3 p){
   if(part.x==0. && part.y==0.){
     vec3 offset=samplePart(55).yzw;
     float blend=smoothstep(.579,.678,p.y);
     p.xz*=1.-.088*blend;
     p.xz+=blend*(clamp(offset.xy,vec2(-.136),vec2(.136))+vec2(0.,.019));
     p.y+=blend*clamp((offset.z-.701)*.53,-.043,.022);
   }
   if(part.x==1. && surface.z<0.){
     // Leave room beneath even the most asymmetric sweeps and hats.
     p.xz*=1.-.19*smoothstep(.066,.107,p.y);
     vec4 face=samplePart(60);
     vec2 q=vec2(abs(p.x),p.y);
     vec3 proportions=samplePart(52).yzw;
     float eyes=(1.-smoothstep(.009,.034,abs(p.y-.002)))*(1.-smoothstep(.047,.074,q.x));
     float lips=(1.-smoothstep(.01,.03,abs(p.y+.06)))*(1.-smoothstep(.025,.049,q.x));
     p.x*=mix(1.,proportions.x,eyes)*mix(1.,proportions.y,lips);
     p.x*=mix(face.x,1.,smoothstep(-.095,-.022,q.y));
     float nose=1.-smoothstep(.002,.023,q.x);
     p.z-=face.y*nose*(1.-smoothstep(.004,.032,abs(q.y+.028)))*step(p.z,-.062);
     float slope=clamp((q.x-.031)*56.,-1.,1.);
     // Respond to a horn or an approaching bumper with the inner brow
     // and the jaw before the shoulders lift into the bracing pose.
     float alarm=samplePart(57).y*step(p.z,-.047);
     p.y+=alarm*.0034*(1.-smoothstep(.013,.052,q.x))*(1.-smoothstep(.006,.019,abs(q.y-.021)));
     p.y-=alarm*.0047*(1.-smoothstep(-.077,-.047,q.y));
     p.y+=slope*proportions.z*eyes;
     p.y+=slope*face.z*(1.-smoothstep(.002,.017,abs(q.y-.018)));
     p.y+=face.w*smoothstep(.002,.023,q.x)*(1.-smoothstep(.004,.016,abs(q.y+.06)));
   }
   if(part.x==1. && part.y==1. && part.z==0.){
     vec4 cut=samplePart(58);
     float shape=cut.x*cut.w*smoothstep(.018,.111,p.y)*smoothstep(.003,.213,1.-surface.y);
     p.y+=shape*(.009+.092*cut.z*p.x);
     p.xz*=1.+.081*shape;
     p.x+=.0075*cut.z*shape;
     p.z-=.004*shape;
   }
   if(part.x==1. && part.z==2.){
     vec3 shape=samplePart(50).yzw;
     float tip=1.-smoothstep(-.19,.024,p.y);
     p.x+=tip*(shape.y*sin(p.y*44.+p.z*16.)+shape.z);
     p.y*=mix(1.,shape.x,tip);
     p.z+=tip*.006*sin(p.x*57.);
     p.xz*=1.-samplePart(58).y*.235*smoothstep(-.018,.039,p.y);
   }
   if(part.z==11. && (part.x-3.==samplePart(61).w || samplePart(61).w==3.)){
     // Rotate the individual finger sections around the grip. The bag
     // handles run across the palm, the umbrella shaft is slightly angled.
     float side=part.x==4.?-1.:1.;
     float u=surface.y;
     float a=.04+2.94*u;
     float curl=.023-(.019+clamp(p.z*.095,-.003,.003))*u*u;
     float r=(part.x==4.?.031:.027)+side*p.x-curl;
     p.x=side*r*cos(a);
     p.y=-.344-r*sin(a)+(part.x==5.?p.z*.27-.005:0.);
   }
   else if(part.z==11.){
     // Relax each phalanx independently. Spread the fingers briefly as
     // the hands rise to guard the face. The grip above is unaffected.
     vec2 state=samplePart(57).yz;
     float side=part.x==4.?-1.:1.;
     float u=surface.y;
     float flex=(.77+.23*state.y)*(1.-state.x)*(1.-samplePart(51).y);
     p.x+=side*(.011*state.x-.023*flex)*u*u;
     p.y+=.018*flex*u*u;
     p.z*=1.+(.23*state.x-.082*flex)*u;
   }
   if(part.y==2.){
     float coat=samplePart(63).w;
     if(part.x==0. && part.z==0. && surface.z==10.){
       if(coat==17.) p.y=.551+(p.y-.551)*.29;
       if(coat==18.) p.y+=smoothstep(.519,.585,p.y)*.016;
     }
     if(part.x==0.&&surface.z<0.){
       vec2 size=samplePart(49).zw;
       float belly=1.-smoothstep(.018,.212,abs(p.y-.161));
       p.z-=(size.x-.39)*.039*belly*smoothstep(.0,.11,-p.z);
       p.z*=mix(1.,size.y,1.-smoothstep(.031,.153,abs(p.y-.38)));
     }
     if(part.x==0.&&surface.z<0.&&coat==6.){
       float peak=fract((surface.y*256.-52.)/29.);
       float puff=smoothstep(.02,.47,peak)*(1.-smoothstep(.53,.98,peak));
       p.xz*=1.+puff*.053*smoothstep(-.05,.05,p.y)*(1.-smoothstep(.43,.51,p.y));
     }
     if(part.x==2.||part.x==3.){
       float cuff=smoothstep(-.57,-.46,p.y)*(1.-smoothstep(-.066,.022,p.y));
       if(coat==6.)p.xz*=1.+.085*cuff;
       if(coat==17.||coat==7.)p.xz*=1.-.065*cuff;
     }
   }
   if(part.x==0. && part.y==2. && p.y<.34){
     vec4 cut=samplePart(53);
     float hem=clamp((.14-p.y)*4.67,0.,1.);
     p.x*=mix(cut.w,1.,smoothstep(.0,.17,abs(.15-p.y)));
     float stance=mix(cut.y,cut.z,smoothstep(-.048,.048,p.x));
     float lift=smoothstep(.23,1.4,abs(stance));
     p.y-=hem*(mix(.105,.041,lift)*cut.x-.029*lift);
     p.x*=1.+hem*.03;
     p.z*=1.+hem*(.054+.068*cut.x);
     float depth=smoothstep(.015,.101,abs(p.z));
     if(stance*p.z>0.){
       float flare=depth*stance*max(.069-p.y,0.);
       p.z+=flare*(.94-.092*lift);
       p.y+=.084*abs(flare);
       p.x*=1.+.29*abs(flare);
     }
     p.xz*=1.+.092*lift*hem;
   }
   return p*samplePart(48+int(part.z)).x;
 }
 vec3 tailoredNormal(vec3 n){
   if(part.x==2. || part.x==3.){
     float amount=.58*smoothstep(-.095,.014,position.y);
     float signX=part.x==2.?-1.:1.;
     vec3 seam=normalize(vec3(signX*.59,.87+position.y*6.,n.z*1.4));
     n=mix(n,seam,amount);
   }
   return n;
 }
 vec3 transformBy(int id,vec4 v) {
   return vec3(dot(samplePart(id),v),dot(samplePart(id+1),v),dot(samplePart(id+2),v));
 }
 vec3 bendJoint(vec3 xyz,float w){
   int id=int(part.x)*3;
   vec4 v=vec4(xyz,w);
   if((part.x==4. || part.x==5.) && part.y==0.){
     vec4 palm=samplePart(51);
     if(palm.y>0.){
       // A weight-bearing hand bends at the wrist and lies palm-down.
       vec3 y=vec3(palm.z,0.,palm.w);
       vec3 x=vec3(0.,part.x==4.?-1.:1.,0.);
       vec3 z=cross(x,y);
       vec3 tip=transformBy(id,vec4(0.,-.296*w,0.,w));
       tip+=x*length(y)*xyz.x+y*(xyz.y+.296*w)+z*xyz.z;
       tip.y-=.034*length(y)*w;
       return mix(transformBy(id,v),tip,palm.y);
     }
   }
   if(part.w<=0.) return transformBy(id,v);
   vec4 lower=v;
   lower.y+=(part.x<6. ? .318 : .433)*w;
   if(part.w>=1.) return transformBy(id+6,lower);
   return mix(transformBy(id,v),transformBy(id+6,lower),part.w);
 }
`
function material(mat,atlas,firstRow,patterns){
 mat.onBeforeCompile=shader=>{
  shader.uniforms.crowdAtlas={value:atlas}
  shader.uniforms.firstRow=firstRow
  shader.vertexShader=common+shader.vertexShader
   .replace("#include <begin_vertex>", "vec3 transformed = bendJoint(dress(position),1.0);")
   .replace("#include <beginnormal_vertex>", "vec3 objectNormal = normalize(bendJoint(tailoredNormal(normal),0.0));")
  if(!patterns&&mat.vertexColors)shader.vertexShader=shader.vertexShader.replace("#include <color_vertex>","#include <color_vertex>\n vColor.rgb *= samplePart(36+int(part.y)).rgb;")
  if(patterns){
   shader.uniforms.patterns={value:patterns}
   shader.vertexShader=shader.vertexShader.replace("#include <color_vertex>",patternVertex)
   shader.fragmentShader="uniform sampler2D patterns;\n"+patternVaryings+shader.fragmentShader
    .replace("#include <color_fragment>",patternColor)
    .replace("#include <normal_fragment_maps>",patternNormal)
    .replace("#include <opaque_fragment>",patternLight)
  }
 }
 mat.customProgramCacheKey=()=>patterns?"crowd-dressed-6":"crowd-rig-6"
 return mat
}
let patterns
function fabrics(){
 if(typeof document!=="undefined")patterns??=textiles()
 return patterns
}
function rigTexture(capacity){
 const data=new Float32Array(capacity*width*4)
 const atlas=new T.DataTexture(data,width,capacity,T.RGBAFormat,T.FloatType)
 atlas.needsUpdate=true
 return atlas
}
function band(root,level,patterns,atlas,geometry=character(level)){
 const firstRow={value:0},data=atlas.image.data
 const mat=material(new T.MeshStandardMaterial({roughness:.89,metalness:0,vertexColors:true}),atlas,firstRow,patterns)
 const mesh=new T.Mesh(geometry,mat)
 mesh.name="Piesi / "+level
 mesh.frustumCulled=false;mesh.visible=false
 mesh.castShadow=level===0;mesh.receiveShadow=level!==2
 if(mesh.castShadow)mesh.customDepthMaterial=material(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),atlas,firstRow)
 root.add(mesh)
 return {data,atlas,firstRow,mesh,slots:0,queue:[]}
}
export function ambient(root,capacity=COUNT*3){
 const N=32,data=new Uint8Array(N*N*4)
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=4*(y*N+x),r=((x+.5)/16-1)**2+((y+.5)/16-1)**2
  data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(155*Math.max(0,1-r)**2)
 }
 const tex=new T.DataTexture(data,N,N)
 tex.needsUpdate=true;tex.magFilter=T.LinearFilter
 const plane=new T.PlaneGeometry(1,1);plane.rotateX(-Math.PI/2)
 const shadow=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map:tex,color:0x151921,
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),capacity)
 shadow.instanceMatrix.setUsage(T.DynamicDrawUsage)
 shadow.frustumCulled=false;shadow.count=0
 root.add(shadow)
 return shadow
}
// The playable character uses the same clothing, skin, facial expressions
// and depth pass as the crowd, with a single row of bones. Remote players
// share the middle-detail mesh. Each has an independent pose and outfit.
const avatarMeshes=[]
export function avatarSkin(root,level,custom){
 const key=custom?3:level
 const asset=avatarMeshes[key]??={shape:character(level,custom),refs:0}
 asset.refs++
 const {mesh,data,atlas}=band(root,level,fabrics(),rigTexture(1),asset.shape)
 mesh.name=level?"Gracz online":"Gracz"
 mesh.geometry.instanceCount=1
 mesh.geometry.boundingSphere??=new T.Sphere(new T.Vector3(0,.92,0),2.52)
 mesh.frustumCulled=true
 mesh.visible=true
 return {mesh,atlas,
  update(p,wet){
   pose(data,0,p,wet)
   // Bind in world space like a pedestrian, then recenter under the
   // moving group for ordinary object culling, shadows and attachments.
   const o=root.position
   for(let n=0;n<144;n+=12){
    data[n+3]-=o.x;data[n+7]-=o.y;data[n+11]-=o.z
   }
   atlas.needsUpdate=true
  },
  dispose(){
   mesh.customDepthMaterial?.dispose();mesh.material.dispose();atlas.dispose()
   if(!--asset.refs){asset.shape.dispose();avatarMeshes[key]=null}
  }
 }
}
export function peopleView(scene,camera=null){
 const root=new T.Group()
 root.name="Przechodnie";scene.add(root)
 // Each person appears in exactly one detail band. Share a single pose
 // texture across all three, even when everyone moves to the same band.
 const patterns=fabrics(),atlas=rigTexture(COUNT)
 const bands=[0,1,2].map(level=>band(root,level,level<2?patterns:null,atlas))
 const items=belongings(root,COUNT)
 const shadow=ambient(root),matrix=new T.Matrix4(),frustum=new T.Frustum()
 const bounds=new T.Sphere(),previous=new WeakMap()
 let actors=null,driver=null,raining=false

 // Camera-equipped views defer skinning until the final camera pose is
 // known. Photo mode can update the same frozen crowd without simulation.
 function draw(walkers,player){
  root.visible=true
  actors=walkers;driver=player;raining=player.raining
  if(!camera)paint(player,false,1)
 }
 function refocus(cam=camera,cabin=false){
  if(!cam||!actors||!root.visible)return
  // Light and rain can change while the photographer freezes time.
  if(raining!==driver.raining){
   raining=driver.raining
   for(const p of actors)if(p)p.item=equipment(p,raining)
  }
  cam.updateMatrixWorld()
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  const zoom=clamp(.565/Math.tan((cam.fov||60)*Math.PI/360),.9,1.6)
  paint(cam.position,true,zoom,cabin?42:22)
 }
 // For a landing, follow the torso and each shin. A single shadow
 // centred on the pelvis can leave an outstretched body looking airborne.
 function contactShadow(a,b,p,width,torso=false){
  const above=(a.y+b.y)*.5-p.y
  const spread=torso?p.size:p.size*clamp((.69-above)*2.9,0,1)
  if(spread<.02)return
  const x=b.x-a.x,z=b.z-a.z
  matrix.makeRotationY(Math.atan2(-z,x))
  matrix.scale(temp.set((width+Math.hypot(x,z)*1.48)*spread,.04,width*spread))
  matrix.setPosition((a.x+b.x)*.5,p.y+.008,(a.z+b.z)*.5)
  shadow.setMatrixAt(shadow.count++,matrix)
 }
 function paint(eye,cull,zoom,keep=22){
  items.begin()
  const wet=clamp(driver.wet||0,0,1)
  shadow.count=0
  for(const band of bands)band.slots=0
  for(const p of actors){
   if(!p)continue
   if(p.parcel)items.dropped(p,eye)
   const r=(p.x-eye.x)**2+(p.y-eye.y)**2+(p.z-eye.z)**2
   if(r>215**2)continue
   // Keep all nearby casters irrespective of the view direction.
   if(cull&&r>keep**2){
    bounds.center.set(p.x,p.y+.88,p.z)
    bounds.radius=p.down?2.58:1.64
    if(!frustum.intersectsSphere(bounds))continue
   }
   // Overlapping thresholds prevent toggling while walking along a band.
   const last=previous.get(p)
   const level=r<((last===0?21:18)*zoom)**2?0:r<((last===1?67:61)*zoom)**2?1:2
   previous.set(p,level)
   const group=bands[level]
   if(!p.down)stand(p)
   group.queue[group.slots++]=p
   if(p.item&&r<(p.item===2?121:68)**2)items.held(p)
   if(r<96**2){
    if(p.down){
     const j=p.joints
     contactShadow(j[0],j[2],p,.89,true)
     for(let i=0;i<2;i++)contactShadow(j[11+i],j[13+i],p,.38)
    }else{
     matrix.makeScale(1,.06,.79)
     matrix.setPosition(p.x,p.y+.027,p.z)
     shadow.setMatrixAt(shadow.count++,matrix)
    }
    // Share the ambient occlusion batch. The footprint shrinks through
    // toe-off and disappears in the air, separately under each shoe.
    if(!p.down&&r<22**2){
     const alpha=clamp((22-Math.sqrt(r))*.25,0,1)
     for(let i=0;i<2;i++){
      const k=p.gait.feet[i],ankle=p.joints[13+i]
      const a=k.touch*alpha*p.size
      if(a<.03)continue
      const center=basisX.copy(ankle).lerp(p.joints[15+i],.29)
      matrix.makeRotationY(-k.dir)
      matrix.scale(temp.set(.25*a,.02,.49*a))
      matrix.setPosition(center.x,p.y+p.size*k.floor+.008,center.z)
      shadow.setMatrixAt(shadow.count++,matrix)
     }
    }
   }
  }
  items.end()
  uploadInstances(shadow)
  // Pack slots contiguously in draw order. The colour and depth shaders
  // both use the same starting row. One upload also covers the shadow pass.
  let row=0
  for(const {mesh,firstRow,data,queue,slots} of bands){
   mesh.visible=slots>0
   mesh.geometry.instanceCount=slots
   firstRow.value=row
   for(let i=0;i<slots;i++){
    pose(data,row++,queue[i],wet)
    queue[i]=null
   }
  }
  if(row)atlas.needsUpdate=true
 }
 return {root,draw,refocus,bands,items,hide(){root.visible=false;actors=driver=null}}
}
