export const art={}
export async function resources(){
 let assets={},stage=document.querySelector('#load p')
 let files=[...document.querySelectorAll('script.pack')]
 for(let el of files){
  let key=el.id.slice(5),data=el.textContent,format=el.dataset.type
  el.remove()
  if(format==='webp'){
   let image=new Image()
   image.src='data:image/webp;base64,'+data
   await image.decode()
   art[key]=image
  }else{
   let bytes
   if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(data)
   else {
    let binary=atob(data)
    bytes=new Uint8Array(binary.length)
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i)
   }
   let unpack=new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')))
   assets[key]=format==='json'?await unpack.json():new Uint8Array(await unpack.arrayBuffer())
  }
  stage.textContent=['Wczytywanie ulic…','Łączenie arkuszy terenu…','Odtwarzanie zabudowy…','Przygotowywanie materiałów…'][Math.min(3,files.indexOf(el))]
 }
 stage.textContent='Uruchamianie silnika…'
 return assets
}
