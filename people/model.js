import * as T from "three"
import {TAU,clamp} from "../util.js"
import {sculptHead} from "./sculpt.js"

// Horizontal sections, in millimetres. Each row gives the height, half
// width, half depth, lateral offset, longitudinal offset and occlusion.
// All outfit variants share this mesh. The pose texture selects the
// optional layers and the fabric and face tiles for each instance.
export function character(detail,custom){
 const position=[],color=[],tag=[],surface=[],index=[],joins=[],poles=[]
 const near=detail===0,mid=detail<=1,N=near?12:mid?8:5
 const sq=x=>x*x,signed=(x,p)=>Math.sign(x)*Math.abs(x)**p

 function loft(bone,dye,rows,{layer=0,shade=1,tile=15,n=N,power=1,back=false,split=0,dense=false,shape}={}){
  // A single hero can carry a more detailed cut without increasing
  // the mesh used by the instanced crowd.
  const refine=custom?.section(bone,dye,layer,tile,n)
  if(refine)n=refine.sides
  const first=position.length/3,low=rows[0][0],h=Math.max(1,...rows.map(row=>row[0]-low))
  for(const [j,[height,width,depth,x=0,z=0,value=1]] of rows.entries()){
   for(let i=0;i<=n;i++){
    const a=(i/n-.5)*TAU+(back?Math.PI:0)
    const t=dense?a-.43*Math.sin(a):a,c=Math.cos(t),s=Math.sin(t)
    const v={x:x+signed(s,power)*width,y:height,z:z-signed(c,power)*depth,
     tone:shade*value,u:i/n,v:1-(height-low)/h}
    if(shape)shape(v,c,s,j,t)
    if(refine)refine.fit(v,c,s,j,t)
    position.push(.001*v.x,.001*v.y,.001*v.z)
    const w=split?clamp(.5-(v.y+split)/125,0,1):0
    tag.push(bone,dye,layer,w*w*(3-2*w))
    surface.push(v.u,v.v,tile,v.fade||0)
    color.push(v.tone,v.tone,v.tone)
   }
   const start=first+j*(n+1)
   if(width)joins.push(start,start+n)
   else poles.push(start,start+n)
   if(!j)continue
   for(let i=0;i<n;i++){
    const a=start+i,b=a-n-1
    if(rows[j-1][1])index.push(b,a,b+1)
    if(width)index.push(b+1,a,a+1)
   }
  }
 }

 function oval(bone,dye,x,y,z,w,h,d,opt={},m=near?5:3){
  const rows=[]
  for(let i=0;i<=m;i++){
   const t=Math.PI*(i/m-.5),f=i===0||i===m?0:Math.cos(t)
   rows.push([y+h*Math.sin(t),w*f,d*f,x,z,.86+.14*i/m])
  }
  loft(bone,dye,rows,opt)
 }

 if(mid){
  sculptHead(loft,oval,near,custom?.hair)
  // Ribbed beanie with a folded brim. The front sits above the brows.
  loft(1,6,near?[
   [8,72,81,0,5,.64],[11,102,114,0,5],[17,105,116,0,5],
   [44,104,115,0,5],[49,101,110,0,5,.77],[52,98,108,0,5],
   [84,96,106,0,7],[120,81,94,0,11],[149,57,71,0,18],[164,29,44,0,20],[170,0,0,0,22]
  ]:[[8,104,117,0,5],[58,102,109,0,7],[132,74,87,0,12],[167,0,0,0,19]],
  {layer:4,n:near?18:9,tile:9,shape(v,c){v.y+=26*c*clamp(1-v.y/151,0,1)}})
  loft(1,5,[
   [13,69,82,0,4,.56],[12,98,111,0,4,.64],[18,102,114,0,4],[32,101,114,0,4],
   [80,97,107,0,6],[113,79,94,0,5],[137,52,65,0,6],[149,25,32,0,6],[152,0,0]
  ],{layer:9,n:near?18:8,tile:19,shape(v,c){v.y+=c*(150-v.y)*.14}})
  loft(1,5,[[29,0,0,0,-111,.61],[29,77,60,0,-111,.56],[35,86,63,0,-111],[38,77,60,0,-111],[38,0,0,0,-111]],
   {layer:9,n:near?16:6,power:.72,shape(v,c,s,j){if(j>0&&j<4)v.y-=9*s*s+6*c}})
  if(near){
   for(const side of [-1,1]){
    // Tilt both rims slightly and curve the lenses along the temple.
    function lens(v){
     const depth=v.y
     v.y=1+v.z+.054*side*v.x
     v.x+=side*34
     v.z=-106-depth+Math.abs(v.x)*.23
    }
    loft(1,8,[[0,0,0],[1,31,20],[3,32,20],[5,30,18],[6,0,0]],
     {layer:7,n:16,power:.74,shape:lens})
    loft(1,11,[[5.2,0,0],[5.3,29,17],[6.6,29,17],[8.4,18,11],[9,0,0]],
     {layer:7,n:16,power:.77,shape(v){lens(v);v.tone=.57+.78*Math.max(v.y/17,0)}})
    oval(1,8,side*74,9,-45,3,3,56,{layer:7,n:5,shape(v){v.x+=side*(v.z+45)*.19}},4)
   }
   oval(1,8,0,8,-108,14,3,3,{layer:7,n:5},3)
  }else for(const s of [-1,1])oval(1,8,s*34,3,-99,36,23,8,{layer:7,n:5,power:.61},3)
 }else{
  loft(1,0,[[-110,41,53,0,-31],[-24,83,98],[94,75,77],[124,0,0]])
  loft(1,1,[[8,90,99],[96,84,90],[148,0,0]])
  loft(1,1,[[-167,91,55,0,65],[65,96,79,0,40]],{layer:2})
  loft(1,6,[[22,111,118],[109,87,101],[174,0,0]],{layer:4})
  loft(1,5,[[22,108,124],[111,86,99],[168,0,0]],{layer:9})
  loft(0,9,[[81,145,78,0,165],[447,155,73,0,167],[505,0,0,0,157]],{layer:1,power:.58,n:6})
 }

 // Follow the shoulder seam and waist. Small oblique changes in the
 // surface normals catch sunlight at the hem and at the elbows.
 if(mid){
  const neck=near?18:9
  loft(0,0,[[540,61,58,0,-5,.74],[585,51,53,0,-9,.92],[613,49,55,0,-12],
   [654,51,59,0,-16,.84],[685,56,62,0,-21,.64]],{shade:.83,n:neck})
  loft(0,2,near?[
   [-61,0,0,0,0,.1],[-76,139,112,0,0,.49],[-73,201,146,0,0,.76],[-65,206,149],
   [-33,201,146],[-24,195,142,0,0,.82],[-16,202,150],[0,199,147],
   [35,193,142],[70,183,134],[106,178,132],[143,169,123],[180,168,123],[216,171,126],
   [252,177,132,0,-1],[288,183,139,0,-3],[324,190,144,0,-4],[360,193,144,0,-5],
   [397,199,141,0,-5],[433,205,133],[469,211,124],
   [499,210,113],[520,204,107],[539,181,99],[552,149,93],
   [564,107,82],[565,72,60,0,0,.72],[564,0,0,0,0,.61]
  ]:[
   [-61,0,0,0,0,.13],[-76,201,146],[11,199,146],[142,168,122],[335,192,145],[459,208,126],
   [518,203,110],[545,164,92],[565,80,62]
  ],{tile:-1,n:near?16:8,power:.86,shape(v,c,s,j,t){
   if(near){
    const a=Math.sin(t*5+(j-1)*.75),f=clamp(1-Math.abs(v.y-59)/208,0,1)
    v.y+=f*(a*6+s*8)
    v.z+=c*f*3*a
   }
  }})
  // Outer collar and knitted insert return inside the neck. Matching
  // radial divisions avoid narrow gaps where the two rims meet.
  loft(0,2,[[526,95,99,0,-6,.83],[545,103,109,0,-6],[576,99,107,0,-8],
   [591,91,99,0,-6],[593,86,91,0,-6],[584,77,82,0,-6,.76],[552,71,75,0,-6,.6]],
   {shade:.89,tile:10,n:neck,shape(v,c,s,k){v.y-=c>0?c*c*[22,20,22,23,22,22,24][k]:0}})
  loft(0,5,[[540,83,86,0,-7],[578,74,79,0,-7],[591,65,68,0,-8],
   [594,58,61,0,-8],[590,46,48,0,-8,.77]],
   {tile:9,n:neck,shape(v,c){v.y-=c>0?c*c*13:0;v.v*=.62}})
  loft(0,6,near?[
   [487,89,117,0,-13,.69],[514,120,128,0,-9],[539,122,127,0,-7],
   [550,118,123,0,-8,.81],[565,120,125,0,-8],[603,108,108],[615,79,84],[602,65,66,0,-3,.88],
   [589,53,56,0,-6,.68],[557,45,46,0,-9,.45]
  ]:[[489,113,133,0,-14],[557,127,129],[614,86,88],[563,51,53,0,-7,.6]],{layer:6,tile:14,n:near?16:8,shape(v,c,s,j){v.y+=s*(j<4?12:-9)-c*16}})
  loft(0,2,near?[[368,69,28,0,123],[423,134,48,0,113],[519,153,67,0,86],
   [558,131,69,0,66],[590,102,67,0,35],[604,82,39,0,45]]:[[376,75,31,0,119],[519,144,71,0,88],[600,87,59,0,32]],
  {layer:8,tile:10,n:near?10:6})

  // Rectangular pack, front pouch and padded shoulder straps.
  loft(0,9,near?[
   [64,113,44,0,168,.64],[78,143,69,0,172],[113,154,73,0,174],
   [354,151,72,0,169],[442,143,67,0,167],[489,112,56,0,159],
   [505,69,41,0,149],[510,0,0,0,148]
  ]:[[77,148,74,0,169],[409,152,76,0,168],[485,119,51,0,157],[505,0,0,0,142]],{layer:1,power:.48,tile:12,back:true})
  if(near)loft(0,9,[[94,100,26,0,237,.78],[116,126,37,0,241],[241,127,32,0,238],
   [265,109,25,0,235],[270,0,0,0,233]],
  {layer:1,tile:10,shade:.77,power:.45,back:true})
  for(const side of [-1,1]){
   loft(0,9,near?[
    [107,10,16,side*145,69],[124,17,23,side*168,19],
    [148,17,17,side*164,-27],[236,23,17,side*148,-79],
    [341,25,17,side*128,-122],[425,24,17,side*125,-111],
    [498,26,20,side*128,-92],[531,25,31,side*134,-64],
    [552,24,69,side*130,0],[564,22,55,side*124,8],[570,16,29,side*121,5],[573,0,0,side*121,5]
   ]:[[153,16,15,side*163,-34],[331,25,21,side*125,-118],[495,23,18,side*128,-89],[558,22,54,side*131,-6],[562,0,0,side*131,-6]],{layer:1,tile:10,shade:.92,n:near?7:5,power:.68})
   if(near){
    loft(0,8,[[283,24,16,side*139,-108],[310,25,17,side*134,-115]],
     {layer:1,n:6,power:.53})
    loft(0,9,[[91,18,41,side*138,180],[105,28,59,side*141,181],
     [222,25,59,side*146,181],[240,21,55,side*144,181]],
    {layer:1,n:8,tile:10,shade:.68,power:.56})
   }
  }
  if(near){
   loft(0,6,[[159,24,3,0,278],[191,24,3,0,278]],{n:6,layer:1,power:.4})
   loft(0,8,[[255,119,5,0,262],[261,119,5,0,263]],{n:8,layer:1})
  }
 }else loft(0,2,[[-73,205,149],[148,171,123],[488,221,121],[570,96,78]])

 for(let i=0;i<2;i++){
  const arm=2+i,hand=4+i,thigh=6+i,boot=10+i,side=2*i-1
  const fold=(v,c,s,j,t)=>{
   const a=Math.sin(j*1.7+t*3),f=.3+.7*Math.cos(j*.85)
   v.y+=6*(a+2*f*s);v.z+=3*c*a;v.x+=3*s*a
  }
  // One uninterrupted strip per limb. At the elbows and knees vertices
  // blend between the adjacent joints instead of intersecting two cuffs.
  loft(arm,2,near?[
   [-599,35,39],[-595,43,47],[-562,43,48],[-556,40,44],[-548,49,53],
   [-531,48,52],[-501,49,54],[-447,56,62],[-396,61,66],[-357,63,69],
   [-338,60,63],[-321,64,69],[-312,65,66],[-298,62,65],[-283,57,59],
   [-263,63,67],[-231,61,64],[-196,63,68],[-119,70,76],[-52,72,80],
   [-21,70,78],[-2,66,74],[11,57,66],[21,44,48],[25,22,32],[27,0,0]
  ]:mid?[[-599,42,45],[-511,49,53],[-374,58,66],[-321,62,68],[-289,59,64],
   [-197,62,67],[-58,71,79],[-1,67,76],[22,45,57],[27,0,0]]:
   [[-592,42,46],[-318,60,63],[0,76,82],[39,0,0]],{split:318,tile:10,n:near?10:mid?6:5,shape(v,c,s,j,t){
    if(near&&v.y<-62&&v.y>-552)fold(v,c,s,j,t)
    if(v.y>-72)v.y-=(4+side*v.x*.36)*clamp((v.y+72)/76,0,1)
    else v.x+=side*22*clamp((-v.y-337)/244,0,1)
  }})
  loft(hand,0,near?[
   [-358,6,32,0,-1,.78],[-350,16,39],[-337,19,42],
   [-315,23,42],[-292,25,36],[-263,24,33],[-240,28,35]
  ]:mid?[[-406,7,17,-side*19],[-375,20,39],[-314,26,41],[-255,22,32]]:
   [[-399,19,29],[-261,27,40]],{shade:.93,power:.78,n:near?8:mid?5:4,shape(v){v.x+=side*22}})
  if(near){
   loft(hand,0,[[-369,3,4,-side*24,-49],[-362,11,12,-side*23,-50],[-344,14,15,-side*18,-52],
    [-333,15,16,-side*13,-45],[-316,16,17,-side*6,-34],[-305,8,7,-side*3,-23]],
   {n:7,shade:.95,shape(v){v.x+=side*11}})
   // Each finger has two phalangeal creases and a rounded tip. The
   // longitudinal texture coordinate also parametrizes the arc of a grip.
   for(let f=0;f<4;f++){
    const length=[69,77,73,58][f],r=[10.4,10.8,9.95,8.73][f],z=[-30.5,-9.6,10.9,29.3][f]
    const rows=[]
    for(const [u,scale,shade] of [[1,0,.81],[.96,.68,.94],[.89,.81,1],[.74,.84,.99],
     [.695,.8,.82],[.647,.89,.98],[.46,.92,1],[.41,.94,.87],[.37,.99,.99],[0,1.08,.87]]){
     rows.push([-338-u*length,r*scale,r*scale,side*(23-(16+2*f)*u*u),z*(1+.075*u),shade])
    }
    loft(hand,0,rows,{n:6,layer:11,shade:.93,power:.91})
   }
  }

  loft(thigh,3,near?[
   [-864,50,59],[-854,56,66],[-827,54,67],[-813,60,71],[-800,55,66],
   [-769,57,67],[-709,58,65,0,6],[-652,63,70,0,14],[-586,69,76,0,12],
   [-544,68,76,0,8],[-516,65,72,0,9],[-498,71,77,0,5],
   [-478,67,75,0,3],[-458,70,76],[-442,66,74],[-422,67,75],[-393,70,77],[-379,65,73],
   [-357,70,81],[-332,73,83],[-272,75,87],[-167,82,96],[-111,83,98],
   [-84,80,95],[-36,73,83],[7,70,78],[35,54,60],[56,20,29]
  ]:mid?[[-866,54,63],[-780,59,69],[-644,63,71,0,10],[-551,70,75,0,11],
   [-481,69,76],[-444,68,74],[-418,69,77],[-258,78,87],[-123,85,101],[-32,74,84],[36,44,53]]:
   [[-866,52,61],[-433,68,74],[28,84,93]],{split:433,n:near?10:mid?7:5,tile:8,shape(v,...a){
    if(near&&(v.y<-744||v.y>-521&&v.y<-300))fold(v,...a)
   }})

  // Heel, toe box, padded collar, sole with a toe spring, and laces.
  const shoe=(v,c,s)=>{
   v.y+=8*Math.max(0,c)**4
   v.x*=1+.075*c
   v.v=clamp((35-v.y)/116,0,1)*.86
  }
  loft(boot,4,near?[
   [-79,56,139,0,-58],[-55,58,142,0,-58],[-41,57,139,0,-57],
   [-31,54,127,0,-47],[-21,54,108,0,-32],[8,53,86,0,-15],
   [29,52,69,0,2],[35,48,65,0,2],[33,40,52,0,0,.68]
  ]:mid?[[-77,57,140,0,-57],[-38,58,137,0,-56],[6,54,89,0,-13],[37,50,60]]:
   [[-94,58,141,0,-57],[-40,61,139,0,-56],[33,50,70]],
  {tile:13,power:.7,n:near?12:mid?8:5,shape:shoe})
  if(mid)loft(boot,7,near?[
   [-94,0,0,0,-57,.44],[-94,57,138,0,-57,.67],[-90,61,143,0,-57,.81],
   [-74,61,144,0,-57],[-68,60,144,0,-57],[-67,55,138,0,-57,.83]
  ]:[[-94,60,142,0,-57],[-68,60,144,0,-57]],
  {tile:13,power:.69,shade:.8,n:near?12:8,shape(v,c){
   shoe(v,c);v.v=.887+.105*clamp((-67-v.y)/27,0,1)
  }})
  if(near){
   // Each pair crosses above the tongue before it disappears into
   // the eyelet facing. The heel binding covers the trouser cuff.
   for(let j=0;j<4;j++)for(const turn of [-1,1]){
    const y=-19+11*j,z=-145+14*j
    loft(boot,7,[[-29,2.4,2.8],[0,2.4,2.8],[29,2.4,2.8]],
     {n:4,shade:.91,shape(v){
      const x=v.y,offset=turn*x*.176
      v.y=y-v.x+offset
      v.z+=z+offset*1.17+12*sq(x/29)+1.4*turn
      v.x=x
     }})
   }
   loft(boot,4,[[19,54,76,0,-1,.59],[24,56,74,0,1,.95],[33,54,68,0,4,.86]],
    {tile:13,power:.77,n:10,shape:shoe})
  }
 }

 custom?.finish(loft,oval)
 const g=new T.InstancedBufferGeometry()
 g.setAttribute("position",new T.Float32BufferAttribute(position,3))
 g.setAttribute("color",new T.Float32BufferAttribute(color,3))
 g.setAttribute("part",new T.Float32BufferAttribute(tag,4))
 g.setAttribute("surface",new T.Float32BufferAttribute(surface,4))
 g.setIndex(index);g.computeVertexNormals()
 // UV seams must not introduce lighting seams.
 const normal=g.attributes.normal,a=new T.Vector3(),b=new T.Vector3()
 for(let i=0;i<joins.length;i+=2){
  const first=joins[i],last=joins[i+1]
  a.fromBufferAttribute(normal,first).add(b.fromBufferAttribute(normal,last)).normalize()
  normal.setXYZ(first,a.x,a.y,a.z);normal.setXYZ(last,a.x,a.y,a.z)
 }
 // Average pole normals across all fan triangles. They have separate
 // vertices because the texture wraps at the tip of a rounded section.
 for(let i=0;i<poles.length;i+=2){
  a.set(0,0,0)
  for(let j=poles[i];j<=poles[i+1];j++)a.add(b.fromBufferAttribute(normal,j))
  a.normalize()
  for(let j=poles[i];j<=poles[i+1];j++)normal.setXYZ(j,a.x,a.y,a.z)
 }
 g.instanceCount=0
 return g
}
