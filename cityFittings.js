import packed from "./art/fittings.json" with {type:"json"}

// Expand each mesh once at module load. UVs follow the source seams and part
// ranges stay in the regular city batch for damage, debris and shadows.
function unpack(s,scale=1){
 const bytes=Uint8Array.from(atob(s),x=>x.charCodeAt(0)),data=new DataView(bytes.buffer)
 const get=i=>data.getInt16(i*2,true)
 const offset=1+get(0)*5,vertices=new Float32Array((bytes.length/2-offset)*5)
 for(let i=offset,at=0;i<bytes.length/2;i++){
   let base=1+5*get(i)
   for(let j=0;j<5;j++)vertices[at++]=get(base+j)/30000*(j<3?scale:1)
 }
 return vertices
}
const hydrant=unpack(packed.hydrant),bin=unpack(packed.bin),cap=unpack(packed.cap)
function place(g,P,parts,tile,smooth=true){
 const first=g.count
 for(let i=0;i<parts.length;i+=5){
   g.v(P(parts[i],parts[i+1],parts[i+2]),parts[i+3],parts[i+4],0xffffff,tile)
 }
 if(smooth)(g.curves??=[]).push([first,g.count])
}
// Alternating open and edge-on links in a short loose safety chain.
function chain(g,F){
 const points=[0,.05,.11,.17,.245,.345,.515,.695,.8,.88,.945,1]
 for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i]
   const point=(t,off)=>F(.184-.113*t,.649-.031*t-.527*t*(1-t),-.012-.029*t+off)
   if(!(i%2)){
      g.bar(point(a,0),point(b,0),.0033,0x535654,3)
      continue
   }
   const v=(b-a)*.15,m=(a+b)*.5
   function ring(s){
     return [point(a-v*s,0),point(m,-.009*s),point(b+v*s,0),point(m,.009*s)]
   }
   const outer=ring(1),inner=ring(.56)
   for(let j=0;j<4;j++)g.quad(outer[j],outer[(j+1)%4],inner[(j+1)%4],inner[j],19,j<2?0xa9a59c:0x797976)
 }
}
export function castHydrant(g,P,seed){
 const tile=seed%5===0?-57:-56
 place(g,P,hydrant,tile)
 const [x,,z]=P(0,0,0),first=g.count
 for(let i=0;i<16;i++){
   const a=i*Math.PI/8,b=a+Math.PI/8
   const pt=(t,r,y)=>P(Math.sin(t)*r,y,Math.cos(t)*r)
   g.quad(pt(a,.074,.432),pt(b,.074,.432),pt(b,.096,.811),pt(a,.096,.811),tile,0xffffff,.127/8,.265,.232,.023+.127*(i%8)/8)
 }
 g.curves.push([first,g.count])
 g.pole(x,z,.44,.468,.096,.096,0x353942,16)
 g.pole(x,z,.468,.483,.096,.079,0x8c9395,16)
 g.pole(x,z,.793,.806,.098,.098,0x484340,16)
 g.bar(P(-.184,.705,0),P(.184,.705,0),.067,0x8c1f19,12)
 for(const side of [-1,1]){
   const F=(x,y,z)=>P(side*x,y,side*z)
   place(g,F,cap,tile)
   g.bar(F(.14,.705,0),F(.17,.705,0),.077,0x52595d,12)
   chain(g,F)
 }
}
export function streetBin(g,P,seed){
 const tile=seed%5===0?-59:-58
 place(g,P,bin,tile)
 const [x,,z]=P(0,0,0),paint=seed%3===0?0x2a6657:0x566268
 const sticker=(i,y)=>P(-.241*Math.sin((i-2)*.17),y,-.241*Math.cos((i-2)*.17))
 for(let i=0;i<4;i++)g.quad(sticker(i,.326),sticker(i+1,.326),sticker(i+1,.49),sticker(i,.49),tile,0xffffff,.038,.152,.805,.299+i*.038)
 g.pole(x,z,-.022,.094,.243,.243,paint,16)
 g.pole(x,z,.699,.745,.245,.245,paint,16)
 g.pole(x,z,.745,.745,.245,.221,paint,16)
 for(const side of [-1,1]){
    g.bar(P(.261*side,.042,0),P(.261*side,1.046,0),.023,paint,6)
    g.bar(P(.234*side,.54,0),P(.287*side,.54,0),.029,0x959b99,8)
    g.bar(P(.217*side,.075,0),P(.268*side,.075,0),.022,paint,5)
 }
 const lid=(side,i,h)=>{
   const a=i*Math.PI/12
   return P(.279*side,.93+h+.106*Math.cos(a),.288*Math.sin(a))
 }
 for(let i=-6;i<6;i++){
   g.quad(lid(-1,i,.022),lid(1,i,.022),lid(1,i+1,.022),lid(-1,i+1,.022),tile,seed%3===0?0x45a38e:0x7d8f93,.205,.207/12,.791+(i+6)*.207/12,.038)
   g.quad(lid(-1,i,0),lid(1,i,0),lid(1,i+1,0),lid(-1,i+1,0),19,paint)
   for(const side of [-1,1])g.quad(lid(side,i,.022),lid(side,i,0),lid(side,i+1,0),lid(side,i+1,.022),19,paint)
 }
}

const streetLight=unpack(packed.lamp,10),bollard=unpack(packed.bollard,10),skirt=unpack(packed.skirt,10)
export function modernLamp(g,x,z,ux,uz){
 const P=(u,y,v)=>[x+uz*u+ux*v,y,z-ux*u+uz*v]
 place(g,P,streetLight,-56,false)
 // Wrap a higher-resolution service cover around both front facets.
 const hatch=(j,h)=>{
    const r=.083-.0065*h
    return P((1-j)*r*.866,h,(j===1?r:.5*r)+.0012)
 }
 for(let j=0;j<2;j++)g.quad(hatch(j,.599),hatch(j,1.301),hatch(j+1,1.301),hatch(j+1,.599),-57,0xffffff,174/512,-17/512,(468-j*17)/512,102/512)
 // Individual LED lenses follow the five-degree pitch of the housing.
 // Falling lamps lose their -24 material and stop lighting the pavement.
 const led=(x,z)=>P(x,8.056+.083*z,1.94+z)
 for(let i=0;i<4;i++)for(let j=0;j<8;j++){
    const u=(i-1.5)*.045-.014,v=(j-3.5)*.05-.014
    g.quad(led(u,v),led(u+.028,v),led(u+.028,v+.028),led(u,v+.028),-24,0xfff5dc)
 }
}
export function streetPost(g,P){
 place(g,P,bollard,-58)
 place(g,P,skirt,-59)
}
// The buried connection stays on the pavement after the hydrant breaks.
// Its low rim is part of the static street batch and has no collision.
export function hydrantSocket(g,x,z){
 const ring=(r,R,h,H,c)=>g.pole(x,z,h,H,r,R,c,16)
 ring(.177,.163,-.032,.065,0x353330)
 ring(.163,.154,.065,.074,0x908176)
 ring(.154,.091,.074,.074,0x5a5550)
 ring(.091,.077,.074,.096,0xa1402b)
 ring(.077,.059,.096,.096,0xc0ad8e)
 ring(.059,.058,.096,.064,0x27201f)
 g.circle(x,z,.064,.06,19,0x141820,1,16)
 for(let i=0;i<6;i++){
   const a=i*Math.PI/3+.26,u=x+.126*Math.sin(a),v=z+.126*Math.cos(a)
   g.pole(u,v,.074,.087,.015,.013,0x484441,6)
   g.circle(u,v,.087,.013,19,0x9b9589,1,6)
 }
}
