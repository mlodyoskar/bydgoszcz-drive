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
     vec2 pixel=abs(dx)*8.+abs(dy)*8.;
     float mullion=step(.49,st.x);
     float daylight=1.-cityNight;
     vec2 edge=min(st,1.-st);
     float reveal=smoothstep(.001,.036,min(edge.x,edge.y))*(.62+.38*smoothstep(.0,.109,edge.y));
     // Intersection of a view ray with room depth, its sill and side walls.
     vec2 delta=shift*vec2(.82,.74);
     vec2 margin=vec2(.25,mix(.51,.28,step(0.,delta.y)));
     vec2 farPlane=(mix(st,1.-st,step(vec2(0.),delta))+margin)/max(abs(delta),vec2(.0001));
     float back=min(1.,min(farPlane.x,farPlane.y));
     vec2 wall=st+delta*back;
     float ceiling=step(1.276,wall.y);
     float depthShade=.47+.53*back;
     vec3 inside=vec3(.029,.025,.02)*depthShade*(.46+.47*seed);
     inside+=ceiling*vec3(.027,.023,.019);
     float away=smoothstep(.0,.4,back);
     if(kind<1.5){
       // A room extends beyond the four sides of the physical opening.
       // Rear cabinets and a luminous ceiling fixture move with head parallax.
       float decor=fract(seed*37.13);
       vec3 paint=mix(vec3(.091,.077,.061),vec3(.052,.073,.082),decor);
       inside+=paint*(.88-.68*back)*(.61+.39*ceiling);
       float side=1.-step(.998,back);
       float cabinetX=mix(wall.x,1.-wall.x,step(.49,decor));
       float cabinet=step(.24,decor)*step(wall.y,.26+.46*s)*step(cabinetX,.19+decor*.125)*(1.-side);
       inside*=1.-.73*cabinet;
       float closeUp=1.-smoothstep(324.,1521.,range2);
       float lamp=0.;
       if(closeUp>.0&&kind<.5&&s>.61){
         vec2 lightUV=(wall-vec2(.29+.47*decor,.84))*vec2(1.,1.24);
         float shadeBox=max(abs(lightUV.x)-.087+.51*lightUV.y,abs(lightUV.y)-.049);
         float shade=1.-smoothstep(.0,.012,shadeBox);
         float wire=(1.-smoothstep(.006,.011,abs(lightUV.x)))*step(.0,lightUV.y);
         lamp=max(shade,wire)*(1.-side)*closeUp;
         inside=mix(inside,vec3(.034,.024,.016),lamp);
         inside+=vec3(.037,.027,.014)*shade*lamp;
       }
       // Unequal depths and soft inner corners make the rear wall read
       // as an interior even when the camera is immediately under it.
       float lineY=.356+.301*decor;
       float cupboard=(1.-side)*step(.62,decor)*step(.23,wall.x)*step(wall.x,.98);
       float lip=1.-smoothstep(.007,.019+pixel.y,abs(wall.y-lineY));
       float shelf=step(lineY,wall.y)*step(wall.y,lineY+.117+.034*sin(17.*wall.x));
       inside*=1.-cupboard*.56*lip;
       inside+=cupboard*shelf*vec3(.039,.028,.021)*(.79+.56*cos(floor(wall.x*22.)));
       float light=1.-cabinet*.68-lamp*.51;
       inside+=lamp*cityNight*vec3(.141,.067,.018);
       vec2 q=st+shift*vec2(.101,.077);
       // Venetian slats and translucent pleated curtains sit in front of
       // the furniture. Soften their fine detail as the projected size falls.
       if(kind>.5||seed>.74){
         float roll=.076+s*.901;
         float shade=smoothstep(roll,roll+.018,q.y)*step(.29,seed);
         float slat=smoothstep(.055,.218,fract(q.y*49.));
         float stripes=.895+(.32*slat-.231)*closeUp*(1.-smoothstep(.009,.028,pixel.y));
         vec3 cloth=mix(vec3(.113,.122,.127),vec3(.287,.251,.199),decor);
         inside=mix(inside,cloth*stripes*(.73+.27*st.y),shade*.89);
         inside+=vec3(.092,.082,.061)*step(roll-.016,q.y)*step(q.y,roll)*step(.29,seed);
         light=mix(light,.47-.29*decor,shade);
       }else{
         float tie=1.-smoothstep(.0,.46,abs(q.y-.268));
         float part=abs(q.x-.497+(decor-.5)*.136)-tie*.093*s;
         float opening=.022+s*.414;
         float draw=smoothstep(opening,opening+.021,part)*step(.066,seed);
         float fold=q.x*(79.+26.*s)+q.y*2.7+tie*2.17;
         float wave=.792+(.255*sin(fold)+.108*cos(fold*2.05))*(.48+.52*closeUp);
         vec3 cloth=mix(vec3(.181,.157,.128),vec3(.312,.30,.264),decor);
         if(seed<.2)cloth*=vec3(.67,.75,.811);
         inside=mix(inside,cloth*wave*(.51+.49*q.y),draw);
         light=mix(light,.21+.36*wave,draw*.86);
       }
       // Life on the windowsill, in front of the draw curtains. At
       // close range the pot moves against the room with the eye ray.
       if(range2<729. && kind<.5 && seed<.255){
         vec2 pot=st+shift*vec2(.042,.027)-vec2(.165+.633*decor,.013);
         float aa=.001+min(.025,pixel.x);
         float clay=1.-smoothstep(.0,aa,max(abs(pot.x)-.048-.153*pot.y,abs(pot.y-.046)-.046));
         float lip=1.-smoothstep(.0,aa,max(abs(pot.x)-.067,abs(pot.y-.099)-.012));
         vec2 p=pot-vec2(.0,.093);
         float leaf=0.;
         for(int j=0;j<5;j++){
          float jf=float(j)-2.;
          vec2 bend=vec2(1.,jf*.39);
          vec2 q=vec2(dot(p,bend),dot(p,vec2(-bend.y,bend.x)));
          q.y-=.107-.014*abs(jf)+.028*sin(58.*decor+jf*8.);
          vec2 scale=q*vec2(37.,11.1);
          leaf=max(leaf,1.-smoothstep(.69,1.+aa*82.,dot(scale,scale)));
         }
         float plant=max(clay,max(lip,leaf))*(1.-smoothstep(289.,729.,range2));
         vec3 colour=mix(vec3(.139,.063,.029),vec3(.028,.057,.018),leaf);
         colour*=.74-.14*abs(pot.x*8.)+.22*lip+.28*s;
         inside=mix(inside,colour,plant);
         light*=1.-plant*.97;
       }
       roomTransmission=mix(1.,light,fade);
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
     float reflections=(.57+.39*sky)*(.68+.39*seed);
     reflections*=1.+.092*(mullion-.5)*sin(9.3*s);
     float grazing=pow(clamp(1.-abs(dot(ray,nor)),0.,1.),4.);
     reflections+=grazing*.239;
     vec3 neutral=vec3(dot(outgoingLight,vec3(.22,.7,.08)));
     vec3 reflected=mix(outgoingLight,neutral,.211)*reflections;
     vec3 filtered=reflected+inside*(1.-.86*f)*(.95-.719*cityNight);
     filtered*=.48+.52*reveal;
     if(range2<400.){
       // A thin film on the room-side edges, and much longer drainage
       // trails on the exterior during rain. Coordinates stay on the pane.
       float close=1.-smoothstep(81.,400.,range2);
       vec2 density=vec2(.311,.084);
       vec2 loc=st*density+vec2(seed,s);
       vec3 residue=textureGrad(facadeMineral,loc,dx*8.*density,dy*8.*density).rgb;
       float field=1.-smoothstep(.014,.089,min(edge.x,.93*edge.y));
       float runoff=clamp(.511-residue.b,.0,.37);
       float film=(.034+.18*field)*runoff+wetness*runoff*.26;
       filtered=mix(filtered,vec3(.469,.425,.373)*(.19+.63*daylight),film*close);
     }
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
