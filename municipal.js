// Special surface of the main market square. Keep all joints in world
// metres so that they continue across the masks of neighbouring cells.
export const cityPaving=`
 if(p.x>-80.&&p.x<93.&&p.y>270.&&p.y<400.){
    const mat2 frame=mat2(.956218,-.292653,.292653,.956218);
    vec2 sq=frame*(p-vec2(18.3,338.));
    vec2 ax=abs(sq);
    bool inner=(sq.y>-37.87&&sq.y<40.32&&sq.x<55.83&&sq.x>-37.);
    float ring=length(sq-vec2(-72.08,-3.9));
    if(inner){
      if(ax.x>35.05||ax.y>21.33){
        // The narrow cobbled pedestrian streets have a flat, lighter strip.
        if(ax.x>35.61&&ax.x<43.29||ax.y>21.91&&ax.y<26.92||length(sq-vec2(20.,-33.))<9.){
          diffuseColor.rgb=granite*wear*.922;
        }else diffuseColor.rgb=castStone*wear*1.126;
      }else{
        float d=max(ax.x-33.512,ax.y-19.876);
        // Discard the underlying road label's normals as well as its
        // diffuse response. A bright reflection belongs to a single flag.
        float width=max(.0015,.49*max(length(px),length(py)));
        vec2 face;
        vec3 slab=cutFlags(sq,vec2(1.211,.591),frame*px,frame*py,patchNoise,face,microRough,hollow);
        slab*=.868+.205*patchNoise+.072*splotch;
        cutSurface=1.;
        pavingSlope=face*frame;
        polish=0.;
        // Charcoal border, old town hall foundations in dark rose granite.
        float border=abs(d);
        vec2 town=abs(sq.yx-vec2(-.364,5.716));
        float outline=max(town.x-12.14,town.y-5.748);
        float spine=max(town.x-15.15,town.y-.45);
        float blockLine=max(abs(town.x-6.998)-.469,town.y-5.55);
        float courtyard=max(abs(town.x-13.45)-1.715,town.y-2.329);
        float footings=min(min(abs(outline)-.505,min(spine,blockLine)),abs(courtyard)-.409);
        float pink=1.-smoothstep(-width,width,footings);
        vec3 color=mix(slab,slab*vec3(.59,.433,.428),pink*.786);
        color=mix(color,slab*.342,1.-smoothstep(.651-width,.656+width,border));
        // A narrow saw cut defines the inlaid outline, even where it
        // crosses a large slab. Keep the red stone's bedding below it.
        float inlay=min(abs(footings),abs(border-.653));
        float score=(1.-smoothstep(.0027-width,.004+width,inlay))*min(1.,.004/width);
        color*=1.-score*.417;
        hollow=max(hollow,score*.783);
        microRough=clamp(microRough-.064*pink+.118*score,.416,.931);
        if((ax.y>20.75||ax.x>34.61)&&min(ax.x,ax.y)<17.93)color*=.788;
        diffuseColor.rgb=color;
      }
      soil=.0;rgb=vec3(.05,.4,.55);
    }
    if(sq.x< -37.&&sq.x> -82.6&&sq.y>-34.&&sq.y<38.3){
       float n=max(max(-sq.x-67.,sq.x+40.),abs(sq.y+18.763)-11.905);
       float s=max(max(-sq.x-67.62,sq.x+40.12),abs(sq.y-15.8)-19.19);
       float lawn=min(n,s);
       if(lawn<0.&&ring>10.23){
         diffuseColor.rgb=lawn>-.194?vec3(.265,.247,.233):turf*vec3(1.,1.074,.89)*wear;
         soil=.98;rgb=vec3(.0);
       }else{
         diffuseColor.rgb=granite*wear*(ring<9.58?vec3(1.72,1.47,1.17):vec3(1.03));
         if(abs(sq.y+5.052)<1.717)diffuseColor.rgb=castStone*1.309;
         soil=.03;rgb=vec3(.0,.28,.7);
       }
    }
 }
`
