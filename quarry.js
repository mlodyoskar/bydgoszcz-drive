// Scan derivatives, joints and wear in metres. Shared by city-square
// terrain and the opaque, batched deck geometry. The alpha channel is a
// separate 3 x 2 displacement atlas with the same gutters as streetNormal.
export const quarry=`
 uniform sampler2D roadGrain;
 float cutHash(vec2 xy){
    vec3 n=fract(vec3(xy.xyx)*vec3(.1031,.1030,.0973));
    n+=dot(n,n.yzx+33.33);
    return fract((n.x+n.y)*n.z);
 }
 float patina(vec2 uv){
    vec2 i=floor(uv),f=fract(uv);
    f=f*f*(3.-2.*f);
    return mix(mix(cutHash(i),cutHash(i+vec2(1.,0.)),f.x),
               mix(cutHash(i+vec2(0.,1.)),cutHash(i+1.),f.x),f.y);
 }
 vec3 mineral(vec2 q,vec2 gx,vec2 gy){
    vec3 t=textureGrad(roadGrain,q,gx,gy).rgb;
    float l=dot(t,vec3(.299,.587,.114));
    return vec3(l-.487,(t.rb-l)*.635);
 }
 float jointDepth(vec2 tile,vec2 uv,vec2 x,vec2 y){
    float h=textureGrad(roadGrain,roadPlace(tile,uv),clamp(x*texScale,-.012,.012),clamp(y*texScale,-.012,.012)).a;
    return clamp((1.-h)*1.7,0.,1.);
 }
 // Short relief search with a linear intersection along the viewing ray.
 // Keep the grazing-angle bound finite to avoid stretched silhouettes
 // across a step or under a vehicle tyre. Zero depth is the stone top.
 vec2 insetStone(vec2 tile,vec2 uv,vec2 gx,vec2 gy,vec2 ray,out float pit){
    float close=1.-smoothstep(.007,.036,max(length(gx),length(gy)));
    float a=jointDepth(tile,uv,gx,gy);
    vec2 offset=ray*close;
    float b=jointDepth(tile,uv+offset*.38,gx,gy)-.38;
    float c=jointDepth(tile,uv+offset*.77,gx,gy)-.77;
    float d=b<0.?.38*a/max(.001,a-b):.38+.39*b/max(.001,b-c);
    d=clamp(d,.0,.94);
    pit=mix(a,d,close);
    return uv+offset*d;
 }
 // Granite slabs with a half-course bond, rounded arrises and fine grit
 // in the recessed bedding. Derivatives come from *before* the row snap.
 vec3 cutFlags(vec2 m,vec2 unit,vec2 gx,vec2 gy,float age,out vec2 slope,out float coarse,out float pit){
   vec2 pattern=m/unit;
   pattern.x+=mod(floor(pattern.y),2.)*.5;
   vec2 id=floor(pattern);
   float lot=cutHash(id+32.17);
   float tone=cutHash(id+54.83);
   vec2 cell=fract(pattern)-.5;
   vec2 edge=(.5-abs(cell))*unit;
   float gap=min(edge.x,edge.y);
   vec2 pitch=vec2(.738,1.108);
   vec3 quartz=mineral(m*pitch+vec2(tone,lot),gx*pitch,gy*pitch);
   float px=max(.0012,.47*max(length(gx),length(gy)));
   float nearCut=1.-smoothstep(.029,.107,px);
   float grit=quartz.x;
   // A narrow weathered strip along some joints. Its position follows
   // the actual cut, never the periodic boundaries of the texture.
   float salt=patina(m*3.13);
   float erosion=smoothstep(.625,.892,patina(m*24.1)*.781+salt*.219);
   float width=.00229+age*.00168+grit*.004+.0039*erosion;
   float cut=(1.-smoothstep(width-px,width+px,gap))*min(1.,width/px)*nearCut;
   float feather=(1.-smoothstep(.002,.024+px,gap))*nearCut;
   vec2 bevel=(vec2(1.)-smoothstep(vec2(.003),vec2(.012+px),edge))*
      sign(cell)*nearCut*min(1.,.008/px);
   float traffic=patina(m*vec2(.38,.724));
   float stain=.58*traffic+.42*salt-.5;
   float runoff=smoothstep(.572,.798,traffic*.36+salt*.361+age*.279);
   float fleck=clamp(grit*1.63,-.52,.46);
   float slabFade=1.-smoothstep(.056,.323,px);
   lot=mix(.5,lot,slabFade);tone=mix(.5,tone,slabFade);
   vec3 tint=mix(vec3(.949,.968,1.02),vec3(1.047,1.016,.983),tone);
   vec3 chips=vec3(.339,.332,.318)*tint*
       ((.886+.19*lot)*(1.+fleck)+.149*stain-.158*runoff);
   slope=quartz.yz+bevel*(.303+.069*age)+vec2(tone-.5,lot-.5)*.021;
   pit=.36*feather+.64*cut;
   coarse=.693+.093*lot-.137*stain+pit*.187;
   // Pale mineral filler in dry slots, local dust and water-darkened
   // bedding. The narrow shadow and the edge are resolved separately.
   float soil=smoothstep(.327,.78,.342*traffic+.456*salt+.202*age);
   float dark=.282+.228*soil+.099*wetness;
   vec3 sand=mix(vec3(1.039,1.008,.969),vec3(.960,.954,.921),soil);
   return chips*mix(vec3(1.),sand,cut)*(1.-cut*dark-feather*(.087+.064*soil+.123*erosion));
 }
`

// Batched city architecture uses a Lambert material. Only horizontal
// deck faces receive this dielectric lobe. The shadowed, coloured direct
// term is already available, so no additional shadow query is needed.
export const deckLight=`
 if(deckFinish>0.){
    vec3 V=normalize(vViewPosition);
    float facing=max(.035,abs(dot(normal,V)));
    float polish=1.-deckFinish;
    float wet=deckPond*wetness;
    float rough=clamp(deckFinish-.409*wet,.216,.86);
    #if NUM_DIR_LIGHTS > 0
       vec3 L=directionalLights[0].direction,H=normalize(V+L);
       float noH=max(dot(normal,H),0.);
       float noL=max(dot(normal,L),0.);
       float VoH=clamp(dot(V,H),.0,1.);
       float a=rough*rough,a2=a*a;
       float den=1.+noH*noH*(a2-1.);
       float D=a2/(den*den);
       float k=(rough+1.)*(rough+1.)*.125;
       float G=.25/(mix(facing,1.,k)*mix(noL,1.,k));
       float F=.029+.961*pow(1.-VoH,5.);
       vec3 direct=reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.019));
       outgoingLight+=direct*D*G*F*deckSheen;
    #endif
    // Low-level sky scattering on the dry polished tops. The usual
    // screen-space wet surface pass still handles the puddles.
    float rim=pow(1.-facing,4.)*deckSheen;
    outgoingLight+=vec3(.034,.043,.057)*rim*(.48+polish+.88*wet)*(1.-cityNight*.83);
 }
`

// For horizontal road receivers only. The first 90 m cascade has a
// 44 mm texel. A 21 mm offset removes diagonal shadow acne on the deck.
// Leave vehicles, façades, railings and the distant cascade untouched.
export function pavingShadow(batched){
 const deck=batched?"(tile==-66.||tile==-65.||tile==-64.||tile==-63.||tile==48.||tile==49.||tile==50.)&&":""
 return `
 #include <shadowmap_vertex>
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  if(${deck}abs(normal.y)>.88){
    vDirectionalShadowCoord[0]+=directionalShadowMatrix[0]*vec4(0.,.021,0.,0.);
  }
 #endif
 `
}
