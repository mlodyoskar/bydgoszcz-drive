import {clamp,lerp} from "./util.js"
// Round the junctions in the bus lane itself. At a right turn two offset
// tangents can intersect several metres before a mapped road junction,
// especially where five one-way lanes merge into a two-way street.
export function busway(legs,length,sample,find){
 const pitch=1.236,n=Math.ceil(length/pitch)+1
 const x=new Float64Array(n),z=new Float64Array(n)
 for(let i=0;i<n;i++){
   let p=sample(i*pitch)
   x[i]=p.x;z[i]=p.z
   // Leave the kerb where a narrow building line hugs the outside of a
   // bend. The whole bus body needs to clear the corner, not just its axles.
   if(Math.abs(p.x-939)<24&&Math.abs(p.z+632)<20){
      let t=clamp(2-Math.abs(p.x-939)/10.88,0,1)
      x[i]-=.772*t;z[i]+=1.328*t
   }
   if(Math.abs(p.x+2923)<16&&Math.abs(p.z+1372)<9){
      let t=clamp(2-Math.abs(p.x+2923)/7.81,0,1)
      z[i]-=1.09*t
   }
 }
 const arc=(a,b,c,t)=>a*(1-t)*(1-t)+2*b*t*(1-t)+c*t*t
 for(let j=1;j<legs.length;j++){
    const a=legs[j-1],b=legs[j]
    const cross=a.ux*b.uz-b.ux*a.uz,cos=a.ux*b.ux+a.uz*b.uz
    if(cos>.948)continue
    let u=b.x-a.uz*a.track,v=b.z+a.ux*a.track
    let U=b.x-b.uz*b.track,V=b.z+b.ux*b.track
    const t=((U-u)*b.uz-(V-v)*b.ux)/cross,w=((U-u)*a.uz-(V-v)*a.ux)/cross
    const from=Math.min(19.2,Math.max(3,6.91-t)),to=Math.min(19.2,Math.max(3,6.91+w))
    const start=b.a-from,end=b.a+to,centreX=u+a.ux*t,centreZ=v+a.uz*t
    const p0=sample(start),p1=sample(end)
    // Short legs frequently form one roundabout. Blend into the existing
    // tangents and cap the reach at tiny-radius corners.
    for(let i=Math.max(0,Math.ceil(start/pitch));i<Math.min(n,end/pitch);i++){
      let m=i*pitch,l=(m-start)/(end-start)
      let mix=clamp(7*Math.min(l,1-l),0,1)
      if(m<b.a-a.s.len||m>b.a+b.s.len)mix*=.46
      let tx=arc(p0.x,centreX,p1.x,l),tz=arc(p0.z,centreZ,p1.z,l)
      if(Math.hypot(tx-x[i],tz-z[i])>9.2)continue
      x[i]=lerp(x[i],tx,mix);z[i]=lerp(z[i],tz,mix)
    }
 }
 for(let a of [x,z])for(let pass=0;pass<2;pass++){
    let p=a.slice()
    for(let i=3;i<n-3;i++)a[i]=(p[i]*4+3*(p[i-1]+p[i+1])+2*(p[i-2]+p[i+2])+p[i-3]+p[i+3])/16
 }
 function point(t){
   let u=t/pitch,i=clamp(u|0,0,n-2),f=u-i
   return {x:lerp(x[i],x[i+1],f),z:lerp(z[i],z[i+1],f),s:find(t).s}
 }
 return point
}
