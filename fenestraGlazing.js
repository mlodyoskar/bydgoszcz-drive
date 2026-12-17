// Injected inside the reflective glass branch of the shared city shader.
// Each physical sash has independent UVs. The high integer part of U
// distinguishes residential, office, shop, vestibule and church glazing.
export const fenestraGlazing = `
 if(orig.x>=256.&&orig.x<896.){
   vec3 eyeToGlass=panePt-cameraPosition;
   float range2=dot(eyeToGlass,eyeToGlass);
   if(range2<15625.){
     float kind=floor((orig.x-256.)/128.);
     vec3 nor=inverseTransformDirection(normal,viewMatrix);
     vec3 ray=eyeToGlass*inversesqrt(max(range2,.01));
     vec2 shift=vec2(dot(ray.xz,vec2(nor.z,-nor.x)),ray.y)/max(.29,abs(dot(nor,ray)));
     float seed=jitter+.5;
     float s=fract(seed*9.137+.031);
     float fade=1.-smoothstep(2401.,15625.,range2);
     vec2 edge=min(st,1.-st);
     float reveal=smoothstep(.001,.036,min(edge.x,edge.y))*(.62+.38*smoothstep(.0,.109,edge.y));
     // Intersection of a view ray with room depth, its sill and side walls.
     vec2 delta=shift*vec2(.89,.73);
     vec2 farPlane=mix(-st,1.-st,step(vec2(0.),delta))/(delta+vec2(.0001));
     float back=min(.82,min(farPlane.x,farPlane.y));
     vec2 wall=st+delta*back;
     float ceiling=step(.994,wall.y);
     float depthShade=.36+.64*back;
     vec3 inside=vec3(.029,.025,.02)*depthShade*(.46+.47*seed);
     inside+=ceiling*vec3(.027,.023,.019);
     float away=smoothstep(.0,.4,back);
     if(kind<1.5){
       // A voile just behind the glazing, or a partly lowered roller blind.
       vec2 q=st+shift*vec2(.077,.058);
       float roll=1.-s*.82;
       if(kind>.5||seed>.77){
         float shade=smoothstep(roll,roll+.012,q.y)*step(.32,seed);
         float stripes=.73+.267*smoothstep(.055,.19,fract(q.y*48.))*max(0.,1.-range2*.0012);
         inside=mix(inside,vec3(.135,.131,.118)*stripes,shade*.82);
         inside+=vec3(.068,.056,.037)*step(roll-.012,q.y)*step(q.y,roll)*step(.32,seed);
       }else{
         float part=abs(q.x-.5)+.011*sin(q.y*5.6+s*6.28);
         float draw=smoothstep(.085+s*.33,.117+s*.33,part)*step(.11,seed);
         float wave=.7+.193*sin(q.x*83.+2.*q.y)+.118*cos(q.x*169.-.84*q.y);
         vec3 cloth=mix(vec3(.084,.077,.068),vec3(.165,.16,.148),s);
         inside=mix(inside,cloth*wave*(.51+.49*q.y),draw);
       }
     }else if(kind<3.5){
       // Deep shopfront and lobby glass. The recessed shelves, doorframes,
       // projecting signs, shades and merchandise are modelled separately.
       float line=step(.953,fract(wall.x*3.+s))*step(.46,wall.y);
       inside+=vec3(.065,.049,.034)*line*(1.-ceiling);
       float tube=(1.-smoothstep(.028,.046,abs(fract(back*4.)-.47)))*ceiling;
       inside+=vec3(.26,.219,.163)*tube*step(.14,wall.x)*step(wall.x,.86);
       inside+=vec3(.024,.017,.012)*away;
     }else{
       vec2 lead=fract(vec2(st.x*8.+st.y*13.,st.x*8.-st.y*13.));
       float lattice=smoothstep(.04,.108,min(lead.x,lead.y));
       inside*=.24;
       inside+=mix(vec3(.011,.026,.057),vec3(.061,.019,.016),step(.58,fract(st.x*3.+s)))*lattice;
     }
     float reflections=(.71+.29*sky)*(.91+.09*seed);
     vec3 filtered=outgoingLight*reflections+inside*(1.-.84*f)*(.97-.44*cityNight);
     filtered*=.48+.52*reveal;
     outgoingLight=mix(outgoingLight,filtered,fade);
   }
 }
`

// The surface atlas is metric. Auxiliary plaster cloud and streak samples
// come from the game's procedural material atlas, with gradients preserved
// across UV wraps. The first 256 U repeats are reserved for untagged assets.
export const fenestraPatina = `
 if(orig.x>=256. && orig.x<1280.){
   vec3 observer=panePt-cameraPosition;
   float range2=dot(observer,observer);
   if(range2<20736.){
    float family=floor((orig.x-256.)/128.);
    float age=.52+.28*step(3.5,family)+.117*mod(family,4.);
    vec2 scale=idx==-37.?vec2(4.7,3.8):vec2(2.156,2.47);
    vec2 coord=vec2(mod(orig.x-256.,128.),orig.y)*scale;
    vec2 blurX=dx*scale,blurY=dy*scale;
    vec2 low=coord*vec2(.073,.106)+vec2(.314,.732)*family;
    float cloud=textureGrad(map,(vec2(6.,7.)+.026+.948*fract(low))*.125,blurX*vec2(.073,.106),blurY*vec2(.073,.106)).g;
    float soft=textureGrad(map,(vec2(6.,7.)+.026+.948*fract(low*vec2(3.77,1.91)+.331))*.125,blurX*vec2(.275,.203),blurY*vec2(.275,.203)).g;
    vec2 runoff=coord*vec2(.176,.115)+vec2(family*.035,.11*soft);
    float wet=textureGrad(map,(vec2(6.,4.)+.024+.952*fract(runoff))*.125,blurX*vec2(.176,.115),blurY*vec2(.176,.115)).g;
    float film=clamp(.65*(cloud-.665)+.44*(soft-.665)+.39*(wet-.126),-.17,.13);
    float edge=1.-smoothstep(.06,.68+(.72-cloud)*2.,coord.y);
    float splash=1.-smoothstep(.0,1.21+clamp(.65-soft,-.1,.1)*5.,coord.y);
    float patina=film-.035-.15*splash-.22*edge-.39*clamp(.119-wet,.0,.074);
    vec3 gain=vec3(1.+patina*age);
    gain.b*=1.-edge*.055;
    gain.r+=.028*(soft-cloud);
    diffuseColor.rgb*=mix(vec3(1.),gain,1.-smoothstep(3969.,20736.,range2));
   }
 }
`
