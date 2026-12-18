// In the second city batch a whole opening becomes one quad. Keep the
// number of lights, transom and frame colour on that same quad. The vertex
// coordinates remain unchanged. The high U bits are removed before using
// the original room coordinates for the reflections, furnishings and lamps.
export function joinery(columns,transom,frame) {
 const dark=(frame>>8&255)<139
 return 1024*(columns+(transom?4:0)+(dark?8:0))
}

export const readJoinery = `
 float profile=floor(orig.x*(1./1024.));
 if(profile>0. && profile<16.)orig.x-=1024.*profile;
 else profile=0.;
 vec3 litSash=outgoingLight/max(diffuseColor.rgb,vec3(.008));
`

// Analytic footprint coverage for subpixel rails and thin muntins. The
// derivatives come from unwrapped coordinates shared by the whole batch.
export const drawJoinery = `
 if(profile>.5){
   vec2 st=fract(orig);
   vec2 px=max(vec2(.001),8.*(abs(dx)+abs(dy)));
   vec2 rim=min(st,1.-st);
   vec2 border=clamp(.5+(vec2(.055,.041)-rim)/px,0.,1.);
   float n=mod(profile,4.);
   float crossbar=step(4.,mod(profile,8.));
   float dark=step(8.,profile);
   vec2 delta=abs(st-vec2(.5,.71));
   if(n>2.5)delta.x=abs(delta.x-1./6.);
   vec2 line=vec2(.032,.023);
   vec2 bar=clamp(.5+(line-delta)/px,0.,1.)-clamp(.5+(-line-delta)/px,0.,1.);
   float twigs=max(bar.x*step(1.5,n),bar.y*crossbar);
   float weight=1.-smoothstep(.114,.472,max(px.x,px.y));
   float shape=max(max(border.x,border.y),twigs)*weight;
   float lintel=1.-smoothstep(.021,.18,rim.y);
   float edgeLight=.74+.223*twigs+.268*(1.-smoothstep(.018,.056,st.y))-.36*lintel;
   vec3 tint=mix(vec3(.77,.74,.663),vec3(.079,.067,.053),dark);
   outgoingLight=mix(outgoingLight*(1.-.33*lintel*weight),tint*litSash*edgeLight,shape);
 }
`
