import * as T from "three"

// Eight original stencils. The atlas is only sampled by the close pilot.
// The small remote hull uses geometric bands and lights at every distance.
export function livery(){
 if(typeof document==="undefined")return null
 const atlas=document.createElement("canvas")
 atlas.width=1024;atlas.height=1024
 const c=atlas.getContext("2d")
 if(!c?.fillText)return null
 const orange="#fa591c",dark="#172530",light="#e3eeec",silver="#86959d"
 function cell(i){
  c.setTransform(1,0,0,1,(i%2)*512,Math.floor(i/2)*256)
 }
 function text(content,font,color,x,y,max){
  c.font=font;c.fillStyle=color;c.textAlign="center";c.fillText(content,x,y,max)
 }
 function rect(color,x,y,w,h){
  c.fillStyle=color;c.fillRect(x,y,w,h)
 }
 function wedge(color,points){
  c.fillStyle=color;c.beginPath();c.moveTo(...points[0])
  for(const p of points.slice(1))c.lineTo(...p)
  c.closePath();c.fill()
 }
 // A pair of swept wings above the Brda Aero callsign.
 cell(0)
 for(const h of [-1,1]){
  const side=(x,y)=>[256+x*h,y]
  wedge(dark,[side(11,95),side(81,43),side(215,20),side(108,70),side(33,112)])
  wedge(orange,[side(32,122),side(96,83),side(150,69),side(65,118)])
 }
 wedge(orange,[[226,62],[255,39],[286,61],[254,103]])
 text("S O K Ó Ł","900 88px Arial",dark,256,200,391)
 text("B R D A   A E R O    /    0 7","700 23px Arial",dark,256,238,363)
 // Polish search-and-rescue markings.
 cell(1)
 text("SAR","italic 900 196px Arial",dark,256,176,399)
 rect(orange,54,201,97,16)
 rect(dark,165,201,301,16)
 cell(2)
 rect(dark,6,6,500,244)
 text("S-07","italic 900 176px Arial",light,256,172,425)
 text("B Y D G O S Z C Z","700 32px Arial",orange,256,222,413)
 cell(3)
 for(let i=0;i<11;i++){
  const x=16+i*44
  wedge(orange,[[x,88],[x+22,88],[x+47,13],[x+25,13]])
  wedge(orange,[[x,244],[x+22,244],[x+47,169],[x+25,169]])
 }
 text("GORĄCA DYSZA","900 61px Arial",light,256,152,491)
 cell(4)
 rect(dark,6,6,500,244)
 rect(silver,13,13,486,230);rect(dark,20,20,472,216)
 text("BA     /     WS-7","900 68px Arial",light,256,95,419)
 text("SYSTEM   RATUNKOWY","700 35px Arial",light,256,148,408)
 for(let x=45;x<471;x+=7)rect(light,x,174,2+(x*x%5),37)
 cell(5)
 rect(dark,10,8,492,240);rect(light,36,33,143,93);rect("#df1927",36,126,143,92)
 text("PL","900 159px Arial",light,331,178,236)
 cell(6)
 for(let i=0;i<3;i++){
  const y=30+74*i
  wedge(i===0?orange:dark,[[37,y],[255,y+25],[473,y],[473,y+29],[255,y+59],[37,y+29]])
 }
 cell(7)
 rect(dark,7,9,498,238)
 for(let i=0;i<3;i++){
  const x=56+i*131
  wedge(i===0?orange:light,[[x+45,51],[x+124,51],[x+76,208],[x-3,208]])
 }
 const texture=new T.CanvasTexture(atlas)
 texture.name="Sokół · oznaczenia lotnicze"
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 return texture
}
