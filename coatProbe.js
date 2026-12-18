import {bareMetal} from "./panelWear.js"
import * as T from "three"

// The same local panorama is shared by the paint, side windows and the city.
// Static meshes write radial range only while that panorama is being refreshed.
// A half-float alpha channel gives sub-centimetre resolution for nearby detail.
// One is reserved for the sky, untagged objects and the edge of the city.
const probes=new WeakMap()
export function rangeProbe(env){
 if(!env?.isCubeTexture)return null
 let record=probes.get(env)
 if(!record){
   record={
    capturing:{value:0},
    cityRadius:{value:env},
    cityOrigin:{value:new T.Vector3()}
   }
   probes.set(env,record)
 }
 return record
}

export const rangeOutput=`
 if(paintCapture>.5){
   float radius=length(panePt-probeEye);
   gl_FragColor.a=radius/(radius+12.0);
 }
`

// A small parallax correction is visible even on the opposite side of the
// street. Reproject the hit point onto a local sphere. Near disocclusions we
// cap the angular change instead of pulling an entire wall across the car.
// The lower hemisphere is intersected with the plane supporting the tyres.
const trace=`
 uniform samplerCube cityRadius;
 uniform vec3 cityOrigin;
 vec3 localCoat(vec3 r,float gloss,vec3 convolved){
   if(gloss>=.37)return convolved;
   vec3 delta=(cameraPosition-cityOrigin)-vViewPosition*mat3(viewMatrix);
   float d2=dot(delta,delta);
   if(d2>=361.)return convolved;
   float packedRange=textureLod(cityRadius,r,1.).a;
   float farD=12.0*packedRange/max(.001,1.-packedRange);
   // Sky directions and the river behind the car are effectively infinite.
   float radius=packedRange>.006?max(farD,1.2):500.;
   float dotR=dot(r,delta);
   float t=-dotR+sqrt(max(.0,dotR*dotR+radius*radius-d2));
   float maxStep=min(.32,4.0/max(1.,radius));
   vec3 adjusted=r+min(inversesqrt(max(d2,1.e-6))*maxStep,1./max(.1,t))*delta;
   vec3 toStreet=r*max(.06,1.435+delta.y)+delta*max(0.,-r.y);
   // Close to the ground the footprint of a cubemap texel can be large.
   float street=smoothstep(.047,.296,-r.y);
   vec3 l=normalize(mix(adjusted,normalize(toStreet),.89*street));
   float cone=clamp(log2(1.0+94.*gloss*gloss)+.29*street,.18,4.95);
   vec3 sampleLight=textureLod(cityRadius,l,cone).rgb;
   float weight=(1.-smoothstep(.085,.368,gloss))*(1.-smoothstep(127.,361.,d2));
   return mix(convolved,sampleLight,weight*.92);
 }
`
const localIBL=T.ShaderChunk.envmap_physical_pars_fragment.replace(
 "vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );",
 `vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
  envMapColor.rgb=localCoat(reflectVec,roughness,envMapColor.rgb);`
)
const beads=`
  uniform float coatWet;
  varying vec3 paneSurface;
  vec3 beadHash(vec2 q){
    vec3 n=fract(q.xyx*vec3(.1031,.103,.0973));
    n+=dot(n,n.yzx+33.33);
    return fract((n.xxy+n.yzz)*n.zyx);
  }
  // Random contact angles and a capillary tail. Derivatives attenuate
  // the lens when a bead falls below one output pixel.
  vec3 drop(vec2 p,float film){
    vec2 grid=floor(p);
    vec3 r=beadHash(grid);
    vec2 uv=fract(p)-.5-.56*(r.xy-.5);
    float rad=.035+.155*pow(r.z,2.4);
    uv.x+=uv.y*.14*(r.x-.5);
    uv.y*=1.-.33*pow(r.y,4.);
    float d=length(uv);
    float m=smoothstep(.15,.43,film+r.x-.57);
    float cover=1.-smoothstep(rad*.71,rad+.032,d);
    return vec3(uv/max(.045,rad),1.)*(m*cover);
  }
`
const laminate=`
 // Extra lobe on the outward pane. Let the interior show through on
 // straight views and reflect the skyline strongly at grazing angles.
 float ndv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
 vec3 nPane=normal;
 float bead=0.,lightEdge=0.;
 if(coatWet>.0){
    // Use body coordinates to keep the surface detail stable as the
    // camera moves. Clear the swept region of the forward screen.
    vec3 local=paneSurface;
    float front=1.-smoothstep(.15,.64,-local.z);
    vec2 uv=vec2(local.z+local.x,local.y+.188*abs(local.x));
    float size=clamp(.0043/(length(fwidth(uv))+.00013),0.,1.);
    vec3 a=drop(uv*vec2(48.,46.),coatWet);
    vec3 b=drop(uv*vec2(121.,107.)+.744,coatWet);
    vec3 film=(a+b*.67)*size*(.35+.65*front)*coatWet;
    vec3 up=mat3(viewMatrix)*vec3(0.,1.,0.);
    vec3 side=cross(up,normal);
    vec3 bend=side*film.x+cross(normal,side)*film.y;
    nPane=normalize(normal+.93*bend);
    bead=min(1.,film.z);
    lightEdge=clamp(.48*film.z-.81*film.y+.16*film.x,0.,1.);
 }
 float grazing=pow(1.-ndv,4.);
 vec3 glassDir=inverseTransformDirection(reflect(-normalize(vViewPosition),nPane),viewMatrix);
 vec3 rimLight=localCoat(glassDir,.061,vec3(.09,.125,.165));
 outgoingLight=mix(outgoingLight*.61+rimLight*vec3(.099,.118,.123),
                    rimLight*vec3(.79,.88,.94),grazing);
 outgoingLight+=lightEdge*(.135+.245*rimLight);
 diffuseColor.a=mix(diffuseColor.a*.93,.974,max(grazing,.77*bead));
 #include <opaque_fragment>
`

export function autoFinish(m,env){
 const state=rangeProbe(env)
 if(!state)return
 m.paint.metalness=.598
 m.paint.roughness=.182
 m.paint.clearcoatRoughness=.072
 m.paint.envMapIntensity=1.179
 for(const material of [m.paint,m.glass,m.sideGlass,m.mirror]){
  const pane=material===m.glass||material===m.sideGlass
  const previous=material.onBeforeCompile
  const cache=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>cache+(pane?"/laminate":"/varnish")
  material.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer)
   shader.uniforms.cityRadius=state.cityRadius
   shader.uniforms.cityOrigin=state.cityOrigin
   shader.fragmentShader=shader.fragmentShader.replace("#include <envmap_physical_pars_fragment>",trace+localIBL)
   if(material===m.paint)bareMetal(shader)
   if(pane){
     shader.uniforms.coatWet=m.wet
     shader.vertexShader="varying vec3 paneSurface;\n"+shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n paneSurface=position;")
     shader.fragmentShader=beads+shader.fragmentShader.replace("#include <opaque_fragment>",laminate)
   }
  }
 }
}
