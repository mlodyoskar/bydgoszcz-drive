// Walking uses 16 bytes per slot. A falling body temporarily adds a
// 57-byte pose, so even late joiners see the same landing and recovery.
// The payload is bounded independently of crowd size.
export const slots=60,walkLength=slots*16,poseBytes=57,maxPoses=8
export const walkSizeOK=n=>n>=walkLength&&n<=walkLength+maxPoses*poseBytes&&(n-walkLength)%poseBytes===0
export function walkSize(walkers,center){
 let n=0
 for(const w of walkers)if(w?.down&&w.joints&&Math.abs(w.x-center.x)<=286&&Math.abs(w.z-center.z)<=286){
  if(++n===maxPoses)break
 }
 return walkLength+n*poseBytes
}
const fixed=(x,k,n=32767)=>Math.max(-n,Math.min(n,Math.round(x*k)))
export function writeWalkers(v,base,walkers,center){
 let p=base+walkLength
 for(let i=0;i<slots;i++){
  const w=walkers[i]
  if(!w)continue
  const dx=w.x-center.x,dz=w.z-center.z
  if(Math.abs(dx)>286||Math.abs(dz)>286)continue
  const b=base+i*16,r=w.down
  v.setUint16(b,w.appearance,true)
  v.setInt16(b+2,fixed(dx,64),true);v.setInt16(b+4,fixed(dz,64),true);v.setInt16(b+6,fixed(w.y,64),true)
  v.setInt16(b+8,fixed(Math.atan2(Math.sin(w.a),Math.cos(w.a)),10000),true)
  v.setInt8(b+10,fixed(w.vx,r?1:28,127));v.setInt8(b+11,fixed(w.vz,r?1:28,127))
  v.setUint8(b+12,fixed(w.phase,255))
  const state=r?r.up?2:1:w.stumble>0?3:0
  v.setUint8(b+13,state+4*fixed(w.brace,63,63))
  v.setInt8(b+14,fixed(w.look,126,126))
  v.setUint8(b+15,r?fixed(r.up||r.age,r.up?255:30,255):Number(!!w.lost))
  if(!r||!w.joints||p+poseBytes>v.byteLength)continue
  const root=w.joints[0],u=r.v[0]
  v.setUint8(p++,i)
  for(const a of [root.y-w.y,r.up?0:u.x,r.up?0:u.y,r.up?0:u.z]){
   v.setInt16(p,fixed(a,128),true);p+=2
  }
  for(let k=1;k<17;k++){
   const j=w.joints[k]
   v.setInt8(p++,fixed(j.x-root.x,92,127))
   v.setInt8(p++,fixed(j.y-root.y,92,127))
   v.setInt8(p++,fixed(j.z-root.z,92,127))
  }
 }
}
export function readWalkers(v,base,x,z){
 if(!walkSizeOK(v.byteLength-base))return
 const walkers=[]
 for(let i=0;i<slots;i++){
  const b=base+i*16,appearance=v.getUint16(b,true)
  if(!appearance)continue
  const f=k=>v.getInt16(b+k,true)/64,dx=f(2),dz=f(4),y=f(6)
  if(Math.abs(dx)>286||Math.abs(dz)>286||y< -40||y>380)return
  const flags=v.getUint8(b+13),state=flags&3,scale=state===1||state===2?1:28
  walkers[i]={i,appearance,x:x+dx,z:z+dz,y,a:v.getInt16(b+8,true)/10000,
   vx:v.getInt8(b+10)/scale,vz:v.getInt8(b+11)/scale,phase:v.getUint8(b+12)/255,
   lost:state!==1&&state!==2&&v.getUint8(b+15)===1,brace:(flags>>2)/63,look:v.getInt8(b+14)/126,state,age:v.getUint8(b+15)/(state===2?255:30)}
 }
 let p=base+walkLength
 while(p<v.byteLength){
  const w=walkers[v.getUint8(p++)]
  if(!w||w.pose||w.state!==1&&w.state!==2)return
  const val=()=>{const n=v.getInt16(p,true)/128;p+=2;return n}
  w.height=val();w.vx=val();w.vy=val();w.vz=val()
  if(w.height<-.1||w.height>160||Math.hypot(w.vx,w.vz,w.vy)>181)return
  const pose=w.pose=new Float32Array(51)
  for(let k=3;k<51;k++)pose[k]=v.getInt8(p++)/92
  for(let k=3;k<51;k+=3)if(Math.hypot(pose[k],pose[k+1],pose[k+2])>1.45)return
 }
 return walkers
}
