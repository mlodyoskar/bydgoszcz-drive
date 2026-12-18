import {clamp,lerp,TAU} from "../util.js"

const sq=x=>x*x
const soft=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const gaussian=(a,b)=>Math.exp(-a*a-b*b)

// Each row is a horizontal cut through the skull, from the chin to
// the crown. The bridge and lips follow the centre column of this
// profile. The same sections place the hair roots just inside the skin.
const profile=[
 [-108,7,24,0,-49,.58],[-106,28,40,0,-42,.74],[-101,41,53,0,-35,.91],
 [-94,50,62,0,-28,.96],[-86,56,68,0,-22],[-76,60,72,0,-17],
 [-69,61,75,0,-15],[-64,63,77,0,-14],[-60,64,78,0,-13],
 [-56,65,79,0,-12],[-52,66,80,0,-11],[-45,69,82,0,-10],
 [-40,71,84,0,-9],[-37,72,85,0,-8],[-34,73,86,0,-7],[-28,74,87,0,-6],
 [-21,75,89,0,-4],[-14,76,90,0,-3],[-8,77,91,0,-2],[-3,78,91,0,-1],
 [2,79,91,0,-1],[7,80,92],[12,80,93],[19,81,95],[29,81,96],[43,80,94],
 [61,77,91],[84,71,81],[105,56,66],[120,38,47],[129,21,28],[132,0,0]
]
const bridge=[0,0,0,0,0,0,1,1,1,1,1,2,6,14,21,23,21,17,14,12,10,9,7,4,2]
function hairline(c,s,t){
 return 59+9*Math.exp(-sq((Math.abs(s)-.63)/.24))
  -63*soft((.71-c)/.63)+Math.min(0,c)*61+2.3*Math.sin(5*t+.3)+1.2*Math.sin(13*t-.7)
}
function faceUV(v,c,s,t){
 // Project the eyes and mouth onto the front. Stretch to the back
 // gradually so stubble is not cut off along a vertical UV seam.
 const lateral=soft((.44-c)/.88)
 v.u=.5+lerp(v.x,s<0?-99:99,lateral)/198
 v.v=(137-v.y)/256
 // A narrow band of short, fine stubble on the scalp softens the
 // transition to the hair mesh. Store distance in the spare channel.
 v.fade=clamp(.5+(v.y-hairline(c,s,t))/48,0,1)
}
function facialPlanes(v,c,s,k,t){
 const x=Math.abs(v.x),y=v.y
 // The angle of the mandible rises before meeting the ear.
 v.y+=soft((-y-22)/75)*(1-Math.max(0,c))*8.5
 if(c>0){
  v.z-=c*(1-c)*30
  v.z-=(bridge[k]||0)*Math.exp(-sq(x/(y<-29?10.3:11.5)))
  v.z-=9*gaussian((x-12)/7,(y+34)/5.83)
  v.z+=3.8*gaussian((x-9)/4.3,(y+37)/2.75)
  v.z-=5.9*gaussian((x-41)/21,(y+17)/13)
  v.z+=3.8*gaussian((x-46)/17,(y+46)/15)
  v.z+=1.74*gaussian((x-23+y*.08)/4.3,(y+44)/12)
  // Eye socket, curved lid planes and brow ridge.
  v.z+=11.7*gaussian((x-31)/21,(y-2)/13)
  v.z-=6.9*gaussian((x-31)/13,(y-3)/6.7)
  v.z-=2.68*gaussian((x-31)/14,(y+5)/3.4)
  v.z-=5.6*gaussian((x-30)/22,(y-18)/10)
  v.z+=1.8*gaussian((x-26)/7,(y+9)/5)
  v.z-=2.3*gaussian((x-11)/8,(y-13)/12)
  // Blend both lip planes into the cheeks instead of extruding a ring.
  v.z-=3.4*gaussian(x/20,(y+58)/14)
  v.z-=1.7*gaussian((x-8)/8,(y+56)/3.4)
  v.z-=1.76*gaussian(x/16,(y+64)/4.2)
  v.z+=1.12*gaussian((x-24)/7,(y+59)/6.5)
  v.z-=3.1*gaussian(x/20,(y+92)/10)
  v.z+=1.34*gaussian(x/18,(y+72)/5)
 }
 faceUV(v,c,s,t)
}

function crop(v,c,s,j,t){
 // A nearly flush hairline gradually grows into the crown. The arc
 // over the ear is cut back, with short, tapered temples on both sides.
 const line=hairline(c,s,t)
 const height=[line-6,line+7,lerp(line,129,.32),lerp(line,129,.64),117,133,141,144][j]
 const lift=[-5,2.4,6.8,10,11.3,9,5,0][j]
 const y=Math.min(130,height-[0,0,1,3,5,7,8,9][j])
 let k=1
 while(k<profile.length-1&&profile[k][0]<y)k++
 const a=profile[k-1],b=profile[k],f=clamp((y-a[0])/(b[0]-a[0]),0,1)
 v.y=height
 v.x=j===7?0:s*(lerp(a[1],b[1],f)+lift)
 v.z=j===7?0:lerp(a[4]||0,b[4]||0,f)-c*(lerp(a[2],b[2],f)+lift)
 if(c>0)v.z-=c*(1-c)*28*soft((140-y)/67)
 v.u+=s*.014*j/7
 v.v=lerp([1,.929,.827,.676,.525,.38,.18,0][j],
  [1,.944,.758,.522,.323,.224,.098,0][j],.5-.5*c)
 v.tone*=.98+.057*Math.sin(8*t-j*.56)
 v.fade=[.85,.21,.023][j]||0
}

// The higher resolution player cut shares the crowd's anchors. Between
// them add cubic midpoints. Interpolating the comb as well as position
// keeps fine fibres continuous around the crown and above the ears.
function scalp(loft,refine,near){
 if(!refine){
  loft(1,1,[[0,1,1],[1,1,1],[2,1,1],[3,1,1],[4,1,1],[5,1,1],[6,1,1],[7,0,0]],
   {tile:11,n:near?32:12,shape:crop})
  return
 }
 const points=[]
 const n=refine.sides
 for(let i=0;i<=n;i++){
  const t=(i/n-.5)*TAU,c=Math.cos(t),s=Math.sin(t)
  const strand=[]
  for(let j=0;j<=7;j++){
   const v={tone:1,u:i/n}
   crop(v,c,s,j,t)
   refine.fit(v,c,s,j,t)
   strand.push(v)
  }
  points.push(strand)
 }
 const rows=Array.from({length:15},(_,j)=>[j,j<14?1:0,j<14?1:0])
 loft(1,1,rows,{tile:11,n,shape(v,c,s,j){
  const k=j>>1,p=points[Math.round(v.u*n)]
  Object.assign(v,p[k])
  if(j%2){
   for(const name of ["x","z","y","u","v","tone","fade"]){
    const value=(p[k][name]+p[k+1][name])*.5
    v[name]=value+.0625*(2*value-p[Math.max(0,k-1)][name]-p[Math.min(7,k+2)][name])
   }
   v.fade=clamp(v.fade,0,1)
  }
 }})
}

export function sculptHead(loft,oval,near,refine){
 if(near){
  loft(1,0,profile,{tile:-1,n:34,dense:true,shape:facialPlanes})
  for(const side of [-1,1]){
   // Fold the shell back towards the canal. The lobe is rounder and
   // sits closer to the cheek than the thin upper rim.
   loft(1,0,[
    [66,0,0],[74,17,27,0,0,.81],[82,16,29],[88,15,27,0,1],
    [91,13,24,0,1],[89,10,21,0,2,.81],[85,9,19,0,3,.65],
    [87,7,17,0,3,.92],[86,6,12,0,1,.76],[81,0,0,0,-3,.41]
   ],{n:refine?16:13,shade:.96,shape(v){
    const y=v.z,z=v.x*side*(1+.009*y)
    v.x=side*(v.y+z*.18-Math.max(0,-y-5)*.24)
    v.z=z+3+.18*y
    v.y=y-13
    v.tone*=1-.14*gaussian((v.y+12)/17,(v.z+6)/11)
   }})
   oval(1,0,side*84,-17,-8,5,8,5,{n:7,shade:.89},4)
  }
 }else loft(1,0,[
  [-112,30,41,0,-39,.62],[-97,51,61,0,-30],[-61,66,79,0,-15],[-41,70,82,0,-9],
  [-29,75,88,0,-6],[-10,77,92,0,-2],[9,80,93],[31,81,96],[77,74,86],[125,20,20]
 ],{n:14,tile:-1,shape(v,c,s,j,t){
  if(c>0)v.z-=(1-c)*c*28+(j===4?21:j===5?9:0)*Math.exp(-sq(v.x/15))
  faceUV(v,c,s,t)
 }})

 scalp(loft,refine,near)
 // The crown and fringe share a surface. The per-person sweep is
 // applied to that surface instead of overlapping a separate hair cap.
 oval(1,1,0,80,112,56,59,57,{layer:3,tile:11,n:near?10:6})
 // A continuous double-sided curtain, open at the temples. The first
 // half of each ring is the outside, the other half returns underneath.
 loft(1,1,[
  [-202,1,1],[-169,1,1],[-109,1,1],[-32,1,1],[33,1,1],[78,1,1],[116,1,1],[130,1,1]
 ],{layer:2,tile:11,n:near?32:12,shape(v,c,s,j,t){
  const u=1-Math.abs(t/Math.PI)
  const cut=[1.05,1.08,1.16,1.10,1.02,.76,.61,.68][j]
  const angle=cut+(TAU-2*cut)*u
  const w=Math.sin(angle),d=Math.cos(angle)
  const outside=t<0?1:-1
  const edge=Math.sin(u*Math.PI)**.34
  const wave=Math.sin(9*angle+j*.54)
  const spread=outside*(j?9:.77)*edge+wave*(j<5?4.7:1.3)
  v.x=([88,92,97,94,88,77,49,27][j]+spread)*w
  v.z=([25,19,10,3,4,6,5,3][j])-([94,98,105,110,107,94,65,40][j]+spread)*d
  v.y+=(j===0?17:j===1?9:2)*wave
  v.u=u;v.tone*=(.86+.15*wave)*(j===0?.73:1)
 }})
 for(const s of [-1,1]){
  loft(1,1,near?[
   [-185,0,0,s*81,-35],[-158,13,16,s*85,-38],[-100,17,22,s*89,-35],
   [-41,18,25,s*84,-36],[8,18,28,s*78,-45],[49,20,27,s*69,-51],
   [79,23,28,s*56,-55],[109,23,28,s*39,-42],[129,21,24,s*21,-26],[140,0,0,s*9,-11]
  ]:[[-175,9,23,s*89,-15],[-21,22,44,s*80,-13],[92,14,32,s*64,-16]],
  {layer:2,tile:11,n:near?7:5,shape(v){v.y+=s*7}})
  if(near){
   loft(1,1,[[22,0,0,s*75,-42],[42,12,17,s*69,-58],[59,21,24,s*51,-70],
    [77,26,27,s*31,-76],[98,22,26,s*20,-69],[121,18,25,s*17,-49],[138,9,16,s*10,-22],[141,0,0,s*8,-11]],
   {layer:2,tile:11,n:8,shape(v,c,w,j){v.y+=s*(6-j)*1.13;v.u=v.u*.51+.22+s*j*.027}})
   loft(1,1,[[-135,0,0,s*79,-58],[-82,6,8,s*87,-56],[-24,7,12,s*80,-58],
    [36,8,15,s*71,-62],[76,12,17,s*56,-67],[107,6,7,s*37,-57]],
   {layer:2,tile:11,n:6,shade:1.17})
   loft(1,1,[[-95,0,0,s*81,-67],[-53,3.8,5,s*78,-67],[-6,4.7,6,s*72,-67],
    [31,6.3,8.5,s*67,-68],[57,8.5,12,s*60,-71],[84,6,8,s*46,-66]],
   {layer:2,tile:11,n:5,shade:.93})
   loft(1,1,[[-26,0,0,s*75,-26],[-18,4,7,s*76,-25],
    [6,7,14,s*78,-22],[34,9,19,s*76,-18],[61,6,16,s*70,-14]],
   {tile:11,n:6,shape(v,c,s,j){v.fade=j<2?.52:.06}})
  }
 }
}

