import rows from "./gorzBays.json" with {type:"json"}
// The row axes follow groups of vehicles fitted to laser returns. Paint
// within those rows is inferred. Every empty rectangle is drive-tested.
export function districtBays(d){
 const slots=d.residentBays=[]
 for(let [X,Z,A,W,L,occupied,row] of rows){
   let x=X*.01,z=Z*.01,a=A*.0001,w=W*.01,l=L*.01
   const c=d.at(x,z),bay={x,z,a,w,l,occupied,row}
   ;(c.residentBays??=[]).push(bay)
   slots.push(bay)
 }
}
export function residentBays(g,d,c,detail){
 const {base,drape}=g
 g.base=0;g.drape=d.drawY
 for(let {x,z,a,w,l,row} of c.residentBays){
   let sx=Math.sin(a),cx=Math.cos(a)
   const n=detail?3:1,m=detail?6:2
   const P=(u,v)=>[x+cx*(u-.5)*w+sx*(v-.5)*l,.024,z+sx*(u-.5)*w-cx*(v-.5)*l]
   const mtl=row%7===1?0xead6cb:row%7===4?0xd9d3c8:0xe6e1d8
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
     let u=i/n,v=j/m,U=(i+1)/n,V=(j+1)/m
     g.quad(P(u,v),P(U,v),P(U,V),P(u,V),-62,mtl,1/n,1/m,v,u)
   }
 }
 g.base=base;g.drape=drape
}
export const bayPaving=`
 if(idx==-62.){
   vec2 st=orig*vec2(12.,44.);
   st.x+=mod(floor(st.y),2.)*.5;
   vec2 joint=min(fract(st),1.-fract(st));
   vec2 samplePt=panePt.xz*.436;
   vec2 atlas=(vec2(5.,1.)+.017+fract(samplePt)*.966)/8.;
   vec3 slab=textureGrad(map,atlas,clamp(dFdx(samplePt)*.12,vec2(-.02),vec2(.02)),clamp(dFdy(samplePt)*.12,vec2(-.02),vec2(.02))).rgb;
   float randomTile=fract(sin(dot(mod(floor(st),100.),vec2(12.81,31.599)))*9612.169);
   float a=length(panePt-cameraPosition);
   float fade=1.-smoothstep(8.,30.,a);
   float dark=smoothstep(.011,.026,min(joint.x*.205,joint.y*.111));
   float rough=1.+fade*(.088*(randomTile-.5)-.178*(1.-dark));
   vec2 border=min(orig,1.-orig);
   float track=smoothstep(.167,.314,abs(orig.x-.5))*(1.-smoothstep(.338,.455,abs(orig.x-.5)));
   float grime=smoothstep(.064,.334,length((orig-.5)*vec2(.942,1.66)));
   vec3 stone=(vec3(.195,.183,.16)+slab*.449)*rough*(.921+.092*grime-.093*track);
   float stripeWidth=.021;
   float af=min(.11,fwidth(orig.x)*.617+.0016);
   float stripe=1.-smoothstep(stripeWidth-af,stripeWidth+af,border.x);
   stripe=max(stripe,(1.-smoothstep(.013,.029,border.y))*(1.-smoothstep(.08,.121,border.x)));
   diffuseColor.rgb*=mix(stone,vec3(.642,.608,.541)*rough*(.897+slab.r*.386),stripe);
 }else `
