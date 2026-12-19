import {handheld,yieldFrame} from "./device.js"
export const art={}
// Fill each binary grid directly. Response.arrayBuffer() would keep an
// additional full-size output buffer while copying a decompressed raster.
function chunks(bytes){
 let n=0
 return new ReadableStream({
   pull(c){
     if(n>=bytes.byteLength)return c.close()
     const stop=Math.min(n+65536,bytes.byteLength)
     c.enqueue(bytes.subarray(n,stop))
     n=stop
   }
 })
}
async function inflate(stream,length){
 const output=new Uint8Array(length),reader=stream.getReader()
 let n=0
 for(;;){
   const {done,value}=await reader.read()
   if(done)break
   output.set(value,n);n+=value.length
 }
 if(n!==length)throw Error("Niepełne dane terenu.")
 return output
}
export async function resources(){
 const downloaded=window.__driveBundle
 let assets={},stage=document.querySelector('#load p')
 let files=[...document.querySelectorAll('script.pack')]
 for(let el of files){
  let key=el.id.slice(5),data=el.textContent,format=el.dataset.type
  el.remove()
  const part=downloaded?.take?await downloaded.take(key):downloaded?.get(key)
  downloaded?.delete?.(key)
  if(format==='webp'){
   let image=new Image()
   image.src=downloaded?URL.createObjectURL(new Blob([part],{type:"image/webp"})):'data:image/webp;base64,'+data
   try{await image.decode()}finally{if(downloaded)URL.revokeObjectURL(image.src)}
   art[key]=image
  }else{
   let bytes
   if(downloaded)bytes=part
   else if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(data)
   else {
    let binary=atob(data)
    bytes=new Uint8Array(binary.length)
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i)
   }
   const input=(handheld?chunks(bytes):new Blob([bytes]).stream()).pipeThrough(new DecompressionStream("gzip"))
   const length=downloaded?.rawSize?.(key)
   assets[key]=format==="json"?await new Response(input).json()
       : length?await inflate(input,length):new Uint8Array(await new Response(input).arrayBuffer())
  }
  if(handheld&&format!=='webp')await yieldFrame()
  if(!downloaded?.take)stage.textContent=['Wczytywanie ulic…','Łączenie arkuszy terenu…','Odtwarzanie zabudowy…','Przygotowywanie materiałów…'][Math.min(3,files.indexOf(el))]
 }
 if(downloaded){downloaded.clear();delete window.__driveBundle}
 document.querySelector("#load .loader")?.style.removeProperty("--download")
 stage.textContent='Uruchamianie silnika…'
 return assets
}
