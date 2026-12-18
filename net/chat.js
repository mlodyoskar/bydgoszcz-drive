import {chatText,COLORS} from "./wire.js"

const $=id=>document.getElementById(id)
export function roomChat({net,open,close,paint,problem}){
 const form=$("mpCompose"),edit=$("mpText"),send=$("mpSubmit"),history=$("mpHistory"),feed=$("mpFeed")
 const badge=$("mpTalk").querySelector("b"),mute=$("mpMute")
 let active=false,unread=0,muted=false,busy,lastDraft=""
 $("hud").appendChild(feed)
 function reset(){
  end();history.replaceChildren();feed.replaceChildren()
  lastDraft=edit.value=""
  unread=0;badge.hidden=true;send.disabled=false;clearTimeout(busy)
 }
 function end(){active=false}
 function show(){
  if(!net.active)return
  open();active=true;unread=0;badge.hidden=true
  problem();paint()
  history.scrollTop=history.scrollHeight
  edit.focus()
 }
 function toggle(){
  muted=!muted
  mute.textContent=muted?"Pokaż podczas jazdy":"Ukryj podczas jazdy"
  mute.setAttribute("aria-pressed",String(muted))
  if(muted)feed.replaceChildren()
 }
 mute.onclick=toggle
 $("mpTalk").onclick=show
 $("mpBack").onclick=()=>{end();problem();paint();$("mpTalk").focus({preventScroll:true})}
 $("mpChatDrive").onclick=close
 form.onsubmit=e=>{
  e.preventDefault()
  const msg=chatText(edit.value)
  if(!msg||send.disabled)return
  if(!net.send({t:"say",text:msg})){problem("Poczekaj na połączenie z pokojem.");return}
  lastDraft=msg
  problem();edit.value="";edit.focus()
  send.disabled=true
  busy=setTimeout(()=>{send.disabled=false},860)
 }
 function again(){
  if(!edit.value)edit.value=lastDraft
  problem("Odczekaj chwilę i wyślij ponownie.")
 }
 function receive(m){
  const peer=net.peers.get(m.id)
  if(!peer)return
  const mine=m.id===net.id
  const row=document.createElement("div"),name=document.createElement("b"),msg=document.createElement("span")
  name.textContent=mine?"Ty":peer.name
  name.style.color=COLORS[m.id-1];msg.textContent=m.text
  msg.dir="auto"
  row.append(name,msg)
  const bottom=history.scrollHeight-history.scrollTop-history.clientHeight<35
  history.appendChild(row)
  if(history.children.length>40)history.firstChild.remove()
  if(mine||bottom)history.scrollTop=history.scrollHeight
  if(mine||active)return
  badge.hidden=false;badge.textContent=String(Math.min(99,++unread))
  if(muted)return
  const el=row.cloneNode(true)
  feed.appendChild(el)
  if(feed.children.length>3)feed.firstChild.remove()
  setTimeout(()=>el.remove(),6600)
 }
 return {get active(){return active},show,end,receive,again,reset}
}
