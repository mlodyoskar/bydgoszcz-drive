// For the 90 m near cascade, the angular size of the sun matters at
// longer distances between the caster and receiver. Keep the 1-pixel
// contact filter beside the wheels and soften shadows cast by the roofs.
export const sunContact=`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 2
float closeSun(sampler2D depths,vec2 size,float bias,vec4 projected) {
  vec3 p=projected.xyz/projected.w;
  vec2 texel=1./size;
  if(any(greaterThan(abs(p-.5),vec3(.5))))return 1.;
  float compare=p.z+bias;
  vec2 w=p.xy*size-.5;
  vec2 at=(floor(w)+.5)*texel;
  vec2 f=fract(w);
  float nearShade=0.;
  float separation=0.,blockers=0.;
  // The same 4 x 4 footprint delivers bilinear coverage and a blocker
  // estimate without a separate depth pass or an extra shadow map.
  for(int j=-1;j<3;j++){
   for(int i=-1;i<3;i++){
    vec2 d=vec2(float(i),float(j));
    vec2 filterWeight=clamp(2.-abs(d-f),vec2(.0),vec2(1.));
    float diff=compare-unpackRGBAToDepth(texture2D(depths,at+d*texel));
    nearShade+=step(diff,.0)*filterWeight.x*filterWeight.y;
    float blocker=smoothstep(.001,.0035,diff);
    separation+=min(.14,diff)*blocker;
    blockers+=blocker;
   }
  }
  nearShade/=9.;
  if(blockers<.25)return nearShade;
  // 287 m depth span, tangent of the apparent solar half-angle is .00465.
  float radius=separation/max(blockers,1.)*(287.*.00465*size.x/90.);
  float spread=smoothstep(.56,1.98,radius);
  if(spread<.001)return nearShade;
  vec2 axis=vec2(.920505,.390731);
  vec2 span=texel*min(5.1,1.07+radius);
  float sum=0.,weights=0.;
  for(int k=0;k<16;k++){
   float t=(float(k)+.5)/16.;
   vec2 offset=span*sqrt(t)*axis;
   float coverage=1.-.56*t*t;
   float read=unpackRGBAToDepth(texture2D(depths,p.xy+offset));
   // Gradually reject the receiver surface when the wider kernel runs
   // across a sloping pavement. The tight footprint keeps contact detail.
   sum+=coverage*smoothstep(-.00175,-.00056,read-compare);
   weights+=coverage;
   axis=mat2(-.737369,.67549,-.67549,-.737369)*axis;
  }
  return mix(nearShade,sum/weights,spread*.85);
}
#endif
`

