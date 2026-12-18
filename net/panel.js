import {invitationQR} from "./qr.js"
import {roomChat} from "./chat.js"
import {multiplayerOrigin,problems,canCreate} from "./connect.js"
import {normalizeCode,normalizeName,pretty,COLORS,VEHICLES,kindOf,distances,formatDistance,CAPACITY} from "./wire.js"

const $=id=>document.getElementById(id)
const node=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls||""})
const set=(el,text)=>{if(el.textContent!==text)el.textContent=text}
function randomName(){
 const names=["Kierowca","Pilot","Rajdowiec","Sokół","Bóbr","Ryś","Żuraw","Jeż"]
 return names[Math.floor(Math.random()*names.length)]+" "+(10+Math.floor(Math.random()*90))
}
export function roomPanel({gamepad,player,net,pois,meet,signal}){
 const dialog=$("mp"),nick=$("mpNick"),code=$("mpCode"),manual=$("mpManual")
 const error=$("mpProblem"),openBtn=$("mpOpen")
 const form=$("mpForm"),wait=$("mpWait"),room=$("mpRoom")
 const qr=__BRDA_LOCAL__?null:invitationQR(multiplayerOrigin)
 if(qr)code.addEventListener("input",()=>qr.update(code.value))
 const rows=new Map(),filter=$("mpFilter")
 const lookup=s=>s.toLowerCase().replaceAll("ł","l").normalize("NFD").replace(/\p{M}/gu,"").trim()
 function filterPlayers(){
  let count=0
  $("mpFind").hidden=net.peers.size<6
  if(net.peers.size<6)filter.value=""
  const query=lookup(filter.value)
  for(const r of rows.values()){
   r.el.hidden=!!query&&!r.lookup.includes(query)
   if(!r.el.hidden)count++
  }
  $("mpEmpty").hidden=count!==0||!query
 }
 filter.oninput=()=>{filterPlayers();$("mpRoster").scrollTop=0}
 const chat=roomChat({net,open,close,paint,problem})
 let lastPaint=-1,copyTimer
 const defaultNote=$("mpCopyNote").textContent
 function problem(text=""){
  error.hidden=!text;error.textContent=text
 }
 function open(){
  if(dialog.open)return
  if(gamepad.mode()==="map")gamepad.map.close()
  gamepad.set("online")
  dialog.showModal()
  dialog.scrollTop=0
  if(net.active)$("mpDrive").focus({preventScroll:true})
  else $("mpClose").focus({preventScroll:true})
  paint()
 }
 function reveal(id){
  filter.value=""
  open();filterPlayers()
  const row=rows.get(id)
  if(row&&!row.self){row.action.focus({preventScroll:true});row.el.scrollIntoView({block:"nearest"})}
 }
 function close(){
  if(!dialog.open)return
  qr?.hide()
  dialog.close();chat.end();problem()
  gamepad.set("drive")
 }
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onkeydown=e=>{
  if(e.code==="KeyO"&&!["INPUT","SELECT"].includes(e.target.tagName)&&!e.repeat){e.preventDefault();e.stopPropagation();close()}
 }
 dialog.addEventListener("click",e=>{
  if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 })
 openBtn.onclick=open
 $("mpClose").onclick=$("mpDrive").onclick=close
 $("mpCancel").onclick=()=>net.leave()
 $("mpLeave").onclick=()=>{
  code.value="";net.leave();close();gamepad.toast("Grasz solo")
  if(location.protocol!=="file:")history.replaceState(null,"",location.pathname)
 }
 function enter(start=false){
  if(net.phase!=="idle")return
  const username=normalizeName(nick.value)
  if(!username){problem("Wpisz pseudonim.");nick.focus();return}
  const join=start?"":normalizeCode(code.value)
  if(!join&&!start){problem("Podaj link lub 10 znaków kodu pokoju.");code.focus();return}
  if(!multiplayerOrigin){problem("W tej kompilacji nie ustawiono serwera. Gra solo jest dostępna.");return}
  nick.value=username
  try{localStorage.setItem("bd.nick",username)}catch{}
  problem()
  net.start(username,join)
 }
 try{nick.value=normalizeName(localStorage.getItem("bd.nick"))}catch{}
 if(!nick.value)nick.value=randomName()
 $("mpDice").onclick=()=>{nick.value=randomName()}
 nick.onfocus=()=>nick.select()
 $("mpCreate").hidden=!canCreate
 form.querySelector(".mpSep").hidden=!canCreate
 $("mpCreate").onclick=()=>enter(true)
 form.onsubmit=e=>{e.preventDefault();enter(!code.value.trim()&&canCreate)}
 async function copy(link=false){
  const text=link?net.link:net.code
  if(!net.active)return
  clearTimeout(copyTimer)
  let ok=false
  try{await navigator.clipboard.writeText(text);ok=true}catch{
    manual.hidden=false;manual.value=text;manual.focus();manual.select()
    try{ok=document.execCommand("copy")}catch{}
  }
  manual.hidden=ok
  $("mpCopyNote").textContent=!__BRDA_LOCAL__?
   (ok?(link?"Link skopiowany. Możesz go wysłać znajomym.":"Kod skopiowany."):"Skopiuj zaznaczony tekst i wyślij znajomym."):
   ok?"Kod skopiowany. Użyj go w tej samej przeglądarce.":"Zaznaczony kod możesz wkleić w drugiej karcie tej przeglądarki."
  if(ok)copyTimer=setTimeout(()=>{$("mpCopyNote").textContent=defaultNote},3500)
 }
 $("mpCopyCode").onclick=()=>copy()
 $("mpCopy").onclick=()=>{
  if(!net.active)return
  if(!__BRDA_LOCAL__)return copy(true)
  const popup=window.open(net.link,"_blank","popup,width=1140,height=740")
  if(!popup){problem("Przeglądarka zablokowała drugie okno. Zezwól na otwieranie okien lub skopiuj kod pokoju.");return}
  close()
 }
 const locations=$("mpPlaces")
 for(const p of [...pois].sort((a,b)=>a.name.localeCompare(b.name,"pl"))){
  locations.add(new Option(p.name,String(p.id)))
 }
 $("mpLocate").onclick=()=>{
  $("mpChoose").hidden=!$("mpChoose").hidden
  if(!$("mpChoose").hidden){
   const closest=pois.reduce((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)<Math.hypot(b.x-player.x,b.z-player.z)?a:b)
   locations.value=String(net.target?.index??closest.id)
   locations.focus()
  }
 }
 $("mpMark").onclick=()=>{net.send({t:"mark",index:Number(locations.value)});$("mpChoose").hidden=true}
 $("mpClear").onclick=()=>net.send({t:"mark",index:-1})
 $("mpRoute").onclick=()=>{
  if(!net.target)return
  close()
  gamepad.map.routeTo(pois[net.target.index])
 }
 for(const [i,text] of ["Klakson","Jedziemy!","Poczekaj","Tutaj!"].entries()){
  const b=node("button");b.textContent=text
  b.onclick=()=>signal(i)
  $("mpSignals").appendChild(b)
 }
 function row(peer){
  const self=peer.id===net.id
  const el=node("div","mpPerson"),avatar=node("div","mpAvatar"),info=node("div","mpNameplate")
  const title=node("b"),note=node("small"),action=node(self?"em":"button")
  el.style.setProperty("--peer",COLORS[peer.id-1])
  avatar.textContent=[...peer.name][0].toUpperCase()
  info.append(title,note);el.append(avatar,info,action)
  if(!self){
    action.innerHTML='<svg><use href="#target"/></svg> Przenieś'
    action.setAttribute("aria-label","Przenieś do gracza "+peer.name)
    action.title="Przenieś się obok gracza"
    action.onclick=()=>{if(meet(peer))close();else problem("Nie znaleziono bezpiecznego miejsca w pobliżu.")}
  }
  $("mpRoster").appendChild(el)
  const entry={el,title,note,action,self,peer,lookup:lookup(peer.name)}
  rows.set(peer.id,entry)
  return entry
 }
 function roster(){
  for(const [id,r] of rows){
   if(net.peers.get(id)!==r.peer){r.el.remove();rows.delete(id)}
  }
  if(!net.active)return
  set($("mpPing"),net.ping==null?"Połączono":net.ping+" ms")
  for(const peer of net.peers.values()){
   const {self,action,title,note}=rows.get(peer.id)||row(peer)
   const host=peer.id===net.leader,p=self?player:peer.track.last
   set(title,peer.name+(self?" · Ty":host?" · Gospodarz":""))
   if(self)set(action,host?"Gospodarz":"Gość")
   else action.disabled=!p
   let text="Dołącza…"
   if(p){
    text=VEHICLES[kindOf(p)]+" · "+(!self&&p.paused?"Pauza":Math.round(Math.abs(p.v)*3.6)+" km/h")
    if(!self)text+=" · "+formatDistance(distances(player,p))
   }
   set(note,text)
  }
 }
 function paint(){
  const active=net.active,idle=net.phase==="idle",retry=net.phase==="retry"
  openBtn.dataset.state=net.phase
  const count=openBtn.querySelector("em")
  count.hidden=!active;set(count,String(net.peers.size))
  openBtn.title=active?"Twój pokój (O)":__BRDA_LOCAL__?"Pokój lokalny (O)":"Graj online (O)"
  set(openBtn.querySelector("span"),retry?"Wznawiam…":idle||active?(__BRDA_LOCAL__?"Lokalnie":"Online"):"Łączenie…")
  if(qr){
   if(dialog.open&&(idle||active&&!chat.active))qr.update(active?net.code:code.value,active&&net.peers.size>=CAPACITY)
   else qr.hide()
  }
  form.hidden=!idle;room.hidden=!active||chat.active;wait.hidden=active||idle
  $("mpChat").hidden=!active||!chat.active
  set(wait.querySelector("strong"),retry?"Przywracanie połączenia…":"Łączenie z pokojem…")
  set($("mpTitle"),active?(chat.active?"Czat pokoju":"Twój pokój"):__BRDA_LOCAL__?"Gra lokalna":"Wspólna gra")
  if(!__BRDA_LOCAL__)set($("mpSub"),active?(chat.active?"Gracze w pokoju · "+net.peers.size+" / "+CAPACITY:net.peers.size===1?"Zaproś znajomych do gry":net.peers.size>=CAPACITY?"Pokój jest pełny":"Razem na mapie miasta"):"Prywatny pokój dla maksymalnie "+CAPACITY+" osób")
  else set($("mpSub"),active?(chat.active?"Gracze w pokoju · "+net.peers.size+" / "+CAPACITY:net.peers.size===1?"Otwórz drugie okno, żeby dołączyć":"Wspólna gra w tej przeglądarce"):"Do "+CAPACITY+" graczy w tej samej przeglądarce")
  if(active){
   set($("mpCopyCode").querySelector("b"),pretty(net.code))
   set($("mpCount"),"Gracze  "+net.peers.size+" / "+CAPACITY)
   set($("mpLocate").querySelector("span"),net.target?"Zbiórka · "+pois[net.target.index].name:"Ustal punkt zbiórki")
   $("mpRoute").hidden=$("mpClear").hidden=!net.target
  }
  if(idle){
   filter.value=""
   $("mpChoose").hidden=manual.hidden=true
   $("mpCopyNote").textContent=defaultNote
   clearTimeout(copyTimer)
  }
  roster();filterPlayers()
 }
 function status(msg){
  if(msg.phase==="idle")chat.reset()
  paint()
  problem(msg.reason?problems[msg.reason]||problems.offline:"")
  if(msg.reason&&!dialog.open)gamepad.toast(error.textContent)
 }
 function step(now){
  if(!dialog.open||now-lastPaint<235)return
  lastPaint=now
  roster()
 }
 function invite(v){
  nick.value=normalizeName(v.name);code.value=v.code;open();enter()
 }
 return {open,close,reveal,chat,paint,status,step,invite,problem,visible:()=>dialog.open}
}
