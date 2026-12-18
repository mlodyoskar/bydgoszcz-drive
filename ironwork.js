import {TAU,hash} from "./util.js"

// Thin stamped steel on top of the triangulated road. Heights and the
// outer lip follow drawY, rather than the smoother suspension surface.
export function ironCover(g,x,z,a,detail=false){
 const seed=hash(x*11,z*17),iron=seed%3===0?0x504840:0x454746
 const n=detail?32:17
 const disk=(r,h,c)=>g.circle(x,z,h,r,19,c,1,n)
 const flange=(r,R,h,H,c)=>g.pole(x,z,h,H,r,R,c,n)
 const point=(u,t,y)=>[x+u*Math.cos(t+a),y,z+u*Math.sin(t+a)]
 // Repair seam, sloped rim, dark joint and a continuous centre plate.
 // Replace the old uniform repair disc with an irregular cutout.
 // UVs in metres from the centre keep the steel joint exactly circular
 // while the poured bedding follows a chipped, slightly larger rim.
 const radius=(i)=>.418+.029*Math.sin((i%n)*17.71+seed%9)+.017*Math.cos((i%n)*.65+seed%27)
 const patch=(u,t)=>{
   const p=point(u,t,.009)
   g.v(p,p[0]-x,p[2]-z,0xffffff,-67)
 }
 for(let i=0;i<n;i++){
   patch(0,0);patch(radius(i),TAU*i/n);patch(radius(i+1),TAU*(i+1)/n)
 }
 flange(.362,.349,.009,.016,0x736a5b)
 disk(.349,.016,0x605e58)
 disk(.319,.018,0x1e1d1b)
 disk(.306,.021,iron)
 if(detail){
  flange(.306,.292,.021,.027,0x77746b)
  disk(.292,.027,iron)
  disk(.104,.029,0x716c62)
  disk(.093,.031,0x343936)
  disk(.081,.033,0x555754)
  // Three water waves and a break in the ring at the two lifting holes.
  for(let sign of [-1,0,1]){
    let prev=null
    for(let i=0;i<8;i++){
     let u=(i-3.5)*.017,v=sign*.034+.009*Math.sin(i*1.36)
     const X=x+Math.cos(a)*u-Math.sin(a)*v,Z=z+Math.sin(a)*u+Math.cos(a)*v
     if(prev)g.path(prev[0],prev[1],X,Z,.036,.011,19,0xa39a84)
     prev=[X,Z]
    }
  }
  for(const [j,r,count] of [[0,.133,12],[1,.196,18],[2,.257,24]]){
   for(let i=0;i<count;i++){
    const t=(i+(j%2)*.5)*TAU/count
    if(j===2&&i%12===0){
     const u=point(r,t,.029)
     g.circle(u[0],u[2],.03,.024,19,0x191816,1,7)
     continue
    }
    const skew=(j===1?1:-1)*.177/r
    const p=point(r-.025,t-.069*skew,.027),q=point(r+.025,t+.069*skew,.027)
    const b=point(r,t+.019/r,.033),c=point(r,t-.019/r,.033)
    g.tri(p,b,q,19,0x5e605c);g.tri(p,q,c,19,0x77756c)
   }
  }
 }else{
  for(let i=0;i<13;i++){
   const t=i*TAU/13
   const p=point(.108,t,.023),q=point(.264,t+.16,.024)
   g.path(p[0],p[2],q[0],q[2],.024,.019,19,0x6a6860)
  }
  disk(.084,.025,0x373a38)
 }
}

