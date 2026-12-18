// A single locally drawn atlas. The turbine stencils wrap around the
// actual cylinders, and each plate has its own UV island.
import * as T from 'three'

export function markings(){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=1024
 const c=canvas.getContext('2d')
 if(!c?.fillText)return null
 const white='#edf1e9',dark='#122b45',ink='#101b24',red='#ff5a28',steel='#9fa6a7'
 const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const print=(s,font,color,x,y,limit)=>{
  c.fillStyle=color;c.font=font;c.textAlign='left';c.textBaseline='alphabetic'
  c.fillText(s,x,y,limit)
 }
 // Manufacturer plate and three swept blades of the Brda Aero mark.
 rect(dark,0,0,1024,504)
 rect('#62849d',28,23,968,3)
 rect('#62849d',28,470,968,3)
 c.save()
 c.transform(1,0,-.418,1,86,59)
 for(let i=0;i<3;i++)rect(i===0?red:white,51*i,(2-i)*13,37,56+i*13)
 c.restore()
 print('BRDA  AERO','italic 800 99px Arial',white,246,143,652)
 print('JP–02','italic 1000 315px Arial',white,42,415,898)
 rect(red,932,74,28,349)
 // Serial plate, service codes and serial barcode.
 rect(steel,0,506,1024,135)
 print('JP02  /  PL 0027','bold 77px monospace',ink,30,608,626)
 for(let j=0;j<35;j++)rect(ink,686+9*j,533,2+(j*13%5),80)
 // Intake and hot-section warnings.
 rect('#f1ece0',0,652,1024,183)
 rect(red,0,663,56,163)
 print('WLOT','900 149px Arial',ink,97,796,532)
 for(let j=0;j<3;j++){
  const x=711+j*112
  c.fillStyle=red;c.beginPath();c.moveTo(x,671)
  c.lineTo(x-51,787);c.lineTo(x+51,787);c.fill()
 }
 rect('#eeb740',0,851,1024,173)
 print('GORĄCE','900 134px Arial',ink,199,983,796)
 for(let i=0;i<3;i++)rect(ink,43+43*i,884+(i%2)*18,21,92)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const xyz=[],uv=[],normals=[],index=[]
 function strip(x,y,z,w,h,top,bottom,r=0){
  const count=r?10:1
  for(let i=0;i<=count;i++){
   const k=i/count,angle=r?w*(k-.5)/r:0
   const dx=r?r*Math.sin(angle):w*(k-.5),dz=r*Math.cos(angle)
   const start=xyz.length/3
   xyz.push(x+dx,y-h*.5,z+dz,x+dx,y+h*.5,z+dz)
   for(let j=0;j<2;j++)normals.push(Math.sin(angle),0,Math.cos(angle))
   uv.push(k,1-bottom/1024,k,1-top/1024)
   if(i<count)index.push(start,start+2,start+1,start+1,start+2,start+3)
  }
 }
 strip(0,.161,.2326,.205,.094,6,494)
 strip(0,-.208,.209,.159,.02,513,638)
 for(const s of [-1,1]){
  strip(.298*s,.244,.091,.111,.022,655,830,.1104)
  strip(.298*s,-.035,.091,.075,.013,857,1022,.1007)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index)
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map,metalness:.1,roughness:.48,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 mesh.name='Tabliczki JP-02 i oznaczenia bezpieczeństwa'
 return mesh
}
