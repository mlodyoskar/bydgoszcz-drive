import {encode} from "uqr"
import {normalizeCode,pretty} from "./wire.js"

// One local encoder for the desktop game and the lightweight join page.
// Encode only the configured site and a normalized room fragment. Never
// forward the raw field, a query, a name or the owner's creation key.
export function invitationQR(origin){
 const root=document.getElementById("joinQr")
 const zoom=root.querySelector("#qrZoom"),show=root.querySelector("#qrShow")
 const code=root.querySelector("#qrRoom"),helper=root.querySelector("#qrHelp")
 const hint=root.querySelector("#qrHint"),sheets=root.querySelectorAll(".qrPaper")
 let previous,wasFull
 function close(){
  if(zoom.open)zoom.close()
 }
 show.onclick=()=>zoom.showModal()
 root.querySelector("#qrExit").onclick=close
 zoom.onclick=e=>{
  if(e.target!==zoom)return
  const b=zoom.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()
 }
 zoom.oncancel=e=>{e.preventDefault();e.stopPropagation();close()}
 function hide(){
  if(root.hidden)return
  close();root.hidden=true;previous=undefined
  for(const sheet of sheets)sheet.firstElementChild.removeAttribute("d")
  code.textContent=""
 }
 function update(value,full=false){
  const room=normalizeCode(value||"")
  if(previous===room&&wasFull===full)return
  if(!origin||!/^https?:\/\//.test(origin))return hide()
  const address=origin+"/"+(room?"#"+room:"")
  // Keep the grid at 45 modules for both the form and the invitation.
  // The preview then uses exactly three or four CSS pixels per module.
  const {size,data}=encode(address,{ecc:"Q",border:4,minVersion:5})
  // Runs of dark modules form a single vector path. The four-module
  // white border stays inside the drawing at any zoom level.
  let path=""
  for(let y=0;y<size;y++){
   for(let x=0;x<size;){
    if(!data[y][x]){x++;continue}
    const start=x
    while(x<size&&data[y][x])x++
    path+="M"+start+" "+y+"h"+(x-start)+"v1H"+start+"z"
   }
  }
  for(const sheet of sheets){
   sheet.setAttribute("viewBox","0 0 "+size+" "+size)
   sheet.firstElementChild.setAttribute("d",path)
  }
  const help=full?"Pokój jest pełny. Dołącz, gdy zwolni się miejsce.":room?
    "Zeskanuj kod aparatem i podaj pseudonim.":"Zeskanuj kod aparatem i wpisz na telefonie kod pokoju."
  helper.textContent=hint.textContent=help
  code.hidden=!room;code.textContent=room?pretty(room):""
  previous=room;wasFull=full;root.hidden=false
 }
 return {update,hide}
}
