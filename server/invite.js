import {handheld} from "../device.js"
import {phoneReader,fetchPart} from "./mobile.js"
import {invitationQR} from "../net/qr.js"
import {normalizeCode,pretty} from "../net/wire.js"

const $id=id=>document.getElementById(id)
const qr=invitationQR(location.origin)
const pendingKey="bd.pending3d"
const setPending=on=>{
 if(!handheld)return
 try{
  if(on)sessionStorage.setItem(pendingKey,String(Date.now()))
  else sessionStorage.removeItem(pendingKey)
 }catch{}
}
let recovery=false
if(handheld){
 const size=$id("packSize")
 size.textContent=size.dataset.phone
 try{
  const time=Number(sessionStorage.getItem(pendingKey))
  recovery=time>0 && Date.now()-time<10*60000
 }catch{}
 $id("safeMode").hidden=false
 $id("safeCheck").checked=recovery
 if(recovery)$id("notice").textContent="Po przerwanym ładowaniu włączyliśmy tryb oszczędny."
}
const room=$id('room'),nick=$id('nick'),button=$id("enter"),notice=$id("notice"),bar=$id("bar")
function fill(){
 const c=normalizeCode(location.hash)
 room.value=c?pretty(c):""
 qr.update(c)
 if(c&&!matchMedia("(pointer:coarse)").matches)nick.focus({preventScroll:true})
}
room.addEventListener("input",()=>qr.update(room.value))
fill();window.onhashchange=fill
try{nick.value=localStorage.getItem('bd.nick')||""}catch{}
// A guest opening the full link may use the controller from the landing
// page. Require a release after focus before accepting the join button.
if(navigator.getGamepads){
 let armed=false,show=false
 function invitationPad(){
  if(!button.isConnected)return
  let pad=null
  try{
    if(document.hasFocus()&&!document.hidden)pad=Array.from(navigator.getGamepads()||[]).find(q=>
     q?.connected&&q.axes?.length>=4&&q.buttons?.length>=16&&(q.mapping==="standard"||(!q.mapping&&/xbox|xinput|045e/i.test(q.id))))
  }catch{return}
  const available=!!pad&&!button.disabled&&!document.getElementById("qrZoom").open&&!!normalizeCode(room.value)
  if(available!==show){
    show=available
    $id("joinPad").hidden=!available
    nick.placeholder=available?"X losuje pseudonim":"Np. Kierowca"
  }
  if(available){
    const confirm=pad.buttons[0].pressed,shuffle=pad.buttons[2].pressed
    if(armed&&(confirm||shuffle)){
      if(shuffle||!nick.value.trim())nick.value="Gracz "+(10+Math.floor(Math.random()*90))
      if(confirm)$id("invite").requestSubmit(button)
    }
    armed=!confirm&&!shuffle
  }else armed=false
  requestAnimationFrame(invitationPad)
 }
 requestAnimationFrame(invitationPad)
}
const SHA=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("")
const decompress=bytes=>new Response(new Response(bytes).body.pipeThrough(new DecompressionStream("gzip"))).text()
async function download(code){
 const opts={cache:"no-store",headers:{"X-Brda-Code":code},signal:AbortSignal.timeout(180000)}
 if(handheld)opts.headers["X-Brda-Profile"]="phone1"
 const r=await fetch("/join",opts)
 if(!r.ok)throw Error(r.status===409?"Ten pokój jest pełny.":r.status===404?"Pokój jest już zamknięty lub kod jest niepoprawny.":"Nie udało się połączyć. Sprawdź kod i spróbuj ponownie.")
 const manifest=await r.json()
 if(handheld&&manifest.profile==="phone1"){
   setPending(true)
   const pack=phoneReader(manifest,(i,info,report)=>fetchPart(i,info,report,opts.headers,SHA),fraction=>{
     const status=document.querySelector("#load p")
     const value=Math.min(100,Math.floor(fraction*100))
     if(status){
       const meter=document.querySelector("#load .loader")
       if(meter)meter.style.setProperty("--download",value+"%")
       status.textContent="Pobieranie gry · "+value+"%"
     }else{
       bar.value=fraction
       button.firstElementChild.textContent="Wczytywanie gry · "+value+"%"
     }
   })
   const markup=await decompress(await pack.take("html"))
   const doc=new DOMParser().parseFromString(markup,"text/html")
   const script=await decompress(await pack.take("script"))
   return {pack,script,doc}
 }
 const {size,files,entries}=manifest
 const bytes=new Uint8Array(size)
 let downloaded=0,offset=0
 const show=()=>{
  bar.value=downloaded/size
  button.firstElementChild.textContent="Wczytywanie gry · "+Math.floor(bar.value*100)+"%"
 }
 show()
 await Promise.all(files.map(async({size,sha},i)=>{
   const start=offset
   offset+=size
   const response=await fetch("/pack/"+i,opts)
   if(!response.ok)throw Error("Przerwano pobieranie gry. Sprawdź, czy pokój nadal jest otwarty.")
   let pos=start
   const reader=response.body.getReader()
   for(;;){
    const part=await reader.read()
    if(part.done)break
    bytes.set(part.value,pos)
    pos+=part.value.length;downloaded+=part.value.length;show()
   }
   if(pos!==start+size||await SHA(bytes.subarray(start,pos))!==sha)throw Error("Niepełne dane gry. Spróbuj jeszcze raz.")
 }))
 const pack=new Map(entries.map(([name,start,len])=>[name,bytes.subarray(start,start+len)]))
 const html=await decompress(pack.get("html")),doc=new DOMParser().parseFromString(html,"text/html")
 const script=await decompress(pack.get("script"))
 pack.delete("script");pack.delete("html")
 return {pack,script,doc}
}
$id("invite").onsubmit=async e=>{
 e.preventDefault()
 if(button.disabled||$id("qrZoom").open)return
 const name=nick.value.normalize("NFC").replace(/[^\p{L}\p{N}_. -]/gu,"").trim(),code=normalizeCode(room.value)
 if(!name){notice.textContent="Wpisz pseudonim.";return}
 if(!code){notice.textContent="Wpisz 10 znaków z zaproszenia.";return}
 if(!window.WebGL2RenderingContext||!window.DecompressionStream){notice.textContent="Do gry potrzebujesz nowszej przeglądarki z WebGL 2.";return}
 notice.textContent=""
 $id("safeCheck").disabled=true
 room.disabled=nick.disabled=button.disabled=true;bar.hidden=false
 button.firstElementChild.textContent="Łączenie…"
 try{
  const {pack,script,doc}=await download(code)
  window.onhashchange=null;qr.hide()
  window.__driveBundle=pack;window.__driveInvite={name,code}
  if(handheld){
   window.__driveSafe=$id("safeCheck").checked
   window.__driveLoaded=()=>{setPending(false);delete window.__driveLoaded}
   try{localStorage.setItem("bd.nick",name)}catch{}
  }
  history.replaceState(null,"","#"+code)
  document.head.replaceChildren(...doc.head.childNodes)
  document.body.replaceWith(doc.body)
  const app=document.createElement("script")
  app.textContent=script;document.body.appendChild(app)
 }catch(err){
  setPending(false)
  $id("safeCheck").disabled=false
  room.disabled=nick.disabled=button.disabled=false;bar.hidden=true
  button.firstElementChild.textContent="Spróbuj ponownie"
  notice.textContent=err.message.startsWith("Nie")||err.message.startsWith("Przerwano")||err.message.startsWith("Pokój")||err.message.startsWith("Ten ")?err.message:"Problem z pobieraniem gry. Sprawdź połączenie z internetem."
 }
}
