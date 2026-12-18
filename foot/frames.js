// Portraits are defined relative to the avatar, including while flying or
// in the water. Discard angles in which a wall, parked car or ship intervenes.
export function portraits(p,world,camera){
 const s=p.person||p
 const yaw=s.a,sn=Math.sin(yaw),cs=Math.cos(yaw)
 const water=s.mode==="swim",aerial=s.mode==="chute"||s.mode==="freefall"
 const low=s.mode==="ragdoll"||s.mode==="recover"
 const shots=[]
 // Lateral and forward offsets, height of the eye and target, lens.
 const views=s.mode==="jetpack"?[
   [-1.83,-3.69,1.34,.97,35],[2.65,-1.45,.96,1.04,39],[3.75,2.61,.62,1.06,38],
   [-.47,3.54,1.82,1.24,29],[-2.65,-7.36,5.24,.72,43]
 ]:s.mode==="freefall"&&s.dive>.36?[
   [3.53,.81,1.31,1,39],[-2.23,1.18,.36,1.15,47],[2.81,-3.92,2.57,.96,35],
   [-1.33,-2.62,3.82,.77,34]
 ]:water?[
  [.83,2.63,1.81,1.51,32],[-3.29,.87,2.33,1.4,42],[.43,-4.75,2.26,1.43,43],
  [1,.25,7.83,1.2,45],[-1.81,3.54,1.72,1.5,30]
 ]:aerial?[
   [3.25,8.07,1.95,1.15,30],[-12.75,7.72,3.99,3.76,47],[10.61,-6.73,6.17,3.5,53],
   [1.01,12.31,-.42,3.81,48],[.22,-9.41,2.52,1.28,34]
 ]:low?[
   [3.84,.77,.71,.63,38],[-1.9,3.8,1.77,.6,45],[-1.56,0,6.12,.71,39]
 ]:[
   [1.31,3.6,1.41,.99,36],[-1.45,2.27,1.62,1.45,24],
   [3.25,.84,.86,1.06,42],[-2.65,-4.03,1.93,1.14,42],
   [-1.77,5.63,.93,1.12,35],[0,-4.45,3.73,1.01,46],
   [-4.25,.25,1.04,1.14,38]
 ]
 for(const [side,ahead,height,target,lens] of views){
  const dx=side*cs+ahead*sn,dz=side*sn-ahead*cs
  let clear=true
  const n=Math.ceil(Math.hypot(dx,dz,height-target)/.214)
  for(let i=1;i<=n;i++){
   const k=i/n
   if(world.occluded(s.x+dx*k,s.y+Math.max(water?1.63:0,target+(height-target)*k),s.z+dz*k)){
    clear=false;break
   }
  }
  if(!clear)continue
  const fov=lens+Math.max(0,1-camera.aspect)*(aerial?54:15)
  shots.push([s.x+dx,s.y+height,s.z+dz,s.x,s.y+target,s.z,fov])
 }
 if(!shots.length){
  const c=camera.position
  shots.push([c.x,c.y,c.z,s.x,s.y+(water?1.52:1.04),s.z,camera.fov])
 }
 return shots
}
