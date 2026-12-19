import * as T from "three"
import {climate} from "./weather.js"
// Semi-transparent solar glass. Opaque floor plates and objects are drawn
// before the panes. Fresnel response and the live environment change with view.
export function curtainWall({glazing,eye}){
 return new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
   vertexColors:true,fog:true,
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),city:glazing,eye,night:climate.cityNight,wet:climate.wetness},
   vertexShader:`
    varying vec3 vNormalWorld,pt,tint;
    varying float carPane;
    varying vec2 coord;
    attribute float tile;
    #include <fog_pars_vertex>
    void main(){
      vec4 mvPosition=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*mvPosition;
      vNormalWorld=normalize(mat3(modelMatrix)*normal);
      pt=(modelMatrix*vec4(position,1.)).xyz;
      tint=color;coord=uv;carPane=tile;
      #include <fog_vertex>
    }`,
   fragmentShader:`
    varying vec3 vNormalWorld,pt,tint;
    varying float carPane;
    varying vec2 coord;
    uniform samplerCube city;
    uniform vec3 eye;
    uniform float night,wet;
    #include <fog_pars_fragment>
    void main(){
     vec3 V=normalize(pt-cameraPosition),N=normalize(vNormalWorld);
     if(dot(N,V)>0.)N=-N;
     float f=pow(clamp(1.+dot(N,V),0.,1.),4.);
     vec3 R=reflect(V,N);
     R.y+=.007*sin(6.283*coord.x)*cos(3.14*coord.y);
     vec3 dir=normalize(R+clamp(pt-eye,-80.,80.)*.009);
     vec3 spec=textureLod(city,dir,.51).rgb*.8+textureLod(city,R,2.).rgb*.2;
     float edge=clamp(7.*min(min(coord.x,1.-coord.x),min(coord.y,1.-coord.y)),0.,1.);
     vec3 reflectance=spec*(.3+tint*.83)*(.75+.46*f+wet*.13);
     vec3 surface=tint*(.16-.111*night)+reflectance;
     float alpha=clamp(.53+.33*f-.174*night+.11*(1.-edge),.23,.94);
     if(carPane< -62.5){
       // A light front screen and privacy glass behind the B pillar.
       float band=1.-smoothstep(.0,.113,1.-coord.y);
       float dark=step(carPane,-63.5);
       alpha=clamp(.318+.226*dark+.122*band+.373*f+.141*(1.-edge),.21,.86);
       surface=tint*(.32-.16*night)+spec*(.24+.39*f-.077*dark+wet*.081);
     }
     gl_FragColor=vec4(surface*(.79+.21*edge),alpha);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     #include <fog_fragment>
    }`
 })
}
