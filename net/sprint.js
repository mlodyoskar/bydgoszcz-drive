import {metres,grid,rankOrder,along} from "./course.js"
import {courseGates} from "./gates.js"

const $=id=>document.getElementById(id)
const text=(el,v)=>{if(el.textContent!==v)el.textContent=v}
const seconds=ms=>(Math.max(0,ms)/1000).toFixed(3).replace(".",",")+" s"
const faults={switch:"Zmiana lub teleport",left:"Rozłączenie",quit:"Rezygnacja",early:"Falstart",jump:"Skrót",out:"Poza pasem",timeout:"Koniec czasu",dns:"Brak na starcie"}
const empty=()=>({ready:[],racers:[],running:false,at:0})
const running=r=>r&&!r.result&&!r.fault

export function sprint({gamepad,net,jump,player,scene,d,panel}){
 const hud=$("sprintHud"),place=$("sprintPlace"),dist=$("sprintDist"),time=$("sprintTime"),roll=$("sprintCount"),bar=$("sprintProgress")
 const start=$("mpStart"),signup=$("mpReady"),status=$("mpRaceStatus"),board=$("mpResults")
 $("hud").appendChild(hud)
 let data=empty(),me,sceneArt,showUntil=0,staged=0,beep=-1,position=1
 const isMe=r=>r.id===net.id&&r.joined===net.peers.get(net.id)?.joined
 start.onclick=()=>net.send({t:"start"})
 signup.onclick=()=>{
  if(data.running&&running(me))net.send({t:"withdraw"})
  else if(!data.running)net.send({t:"ready",on:!data.ready.includes(net.id)})
 }
 function paint(){
  const n=data.ready.length,ready=data.ready.includes(net.id)
  start.hidden=data.running||!net.hosting||n<2
  text(status,data.running?"Pas 08 · trwa wyścig":!n?"Lotnisko · od 2 graczy":("Gotowi · "+n+" / "+net.peers.size))
  signup.setAttribute("aria-pressed",String(ready))
  text(signup,data.running?(running(me)?"Wycofaj się":"W toku"):ready?"✓ Gotów":"Zapisz się")
  signup.disabled=data.running&&!running(me)
  board.replaceChildren()
  board.hidden=!data.racers.length&&!n
  if(n){
   const el=document.createElement("div")
   el.textContent=data.ready.map(id=>net.peers.get(id)?.name).filter(Boolean).join(" · ")
   const help=document.createElement("div")
   help.textContent=(net.hosting?"Uruchom sprint, gdy zbierzesz ekipę.":"Gospodarz uruchamia sprint.")+" Na start trafią tylko zapisani."
   board.append(el,help)
  }
  for(const [i,r] of [...data.racers].sort(rankOrder).entries()){
   const el=document.createElement("div"),tag=document.createElement("b"),who=document.createElement("span"),score=document.createElement("strong")
   if(r.result&&!i)el.className="winner"
   tag.textContent=r.result?String(i+1):"–"
   who.textContent=r.name+(isMe(r)?" · Ty":"")
   score.textContent=r.result?seconds(r.result):faults[r.fault]||"Na trasie"
   el.append(tag,who,score);board.appendChild(el)
  }
 }
 function update(info){
  const before=me,old=data
  data=info||empty()
  me=data.racers.find(isMe)
  if(net.active&&!panel.visible()&&!data.running&&data.ready.length>old.ready.length&&!data.ready.includes(net.id)){
   gamepad.toast("Sprint 1 km · O otwiera zapisy")
  }
  if(me&&running(me)&&staged!==data.at){
   staged=data.at
   panel.close()
   gamepad.set("drive");gamepad.map.cancel()
   const q=grid(me.lane)
   jump(q.x,q.z,q.a)
   $("intro").style.opacity=0
   beep=-1;showUntil=0
  }
  if(before&&running(before)&&me&&!running(me)){
   showUntil=net.now()+6000
   if(me.result)gamepad.chime(4)
  }
  if(me)position=1+[...data.racers].sort(rankOrder).indexOf(me)
  if(data.running){
   sceneArt??=courseGates(scene,d)
   sceneArt.show(true)
  }else sceneArt?.show(false)
  if(!me||!data.at){hud.hidden=true;staged=0;showUntil=0}
  paint()
 }
 function locked(){return !!(running(me)&&net.now()<data.at)}
 function count(s,go=false,short=false){
  roll.hidden=!s
  if(!s||roll.textContent===s)return
  roll.textContent=s;roll.dataset.go=go;roll.dataset.short=short
  roll.animate?.([{opacity:0,transform:"translateY(4px) scale(.8)"},{opacity:1,transform:"none"}],{duration:142})
 }
 function step(){
  const now=net.now(),elapsed=now-data.at
  if(data.running)sceneArt?.step(elapsed)
  if(!me||(!running(me)&&now>showUntil)){
   if(!hud.hidden)hud.hidden=true
   return
  }
  hud.hidden=false
  const road=Math.max(0,Math.min(metres,along(player)))
  let progress=road/metres
  if(!running(me)){
   progress=me.result?1:0
   text(place,me.result?position+". miejsce":"Koniec")
   text(dist,me.result?"1 km":"Sprint")
   text(time,me.result?seconds(me.result):faults[me.fault])
   count(me.result?(position===1?"WYGRANA!":"META"):"",position===1,false)
  }else if(elapsed<0){
   const num=Math.ceil(-elapsed/1000)
   text(place,"Sprint 1 km")
   text(dist,"Pas 08")
   text(time,data.racers.length+" na starcie")
   count(num>3?("Tor "+(data.racers.indexOf(me)+1)+" · Trzymaj gaz"):String(num),false,num>3)
   if(num<=3&&beep!==num){gamepad.chime(num);beep=num}
  }else{
   if(beep!==0){if(elapsed<650)gamepad.chime(0);beep=0}
   const rank=1+data.racers.reduce((n,r)=>{
    if(r===me||r.fault)return n
    const p=net.peers.get(r.id)?.track.last
    return n+Number(!!r.result||(p&&!p.flying&&along(p)>road+.06)||false)
   },0)
   text(place,rank+" / "+data.racers.length)
   text(dist,Math.ceil(metres-road)+" m do mety")
   text(time,(elapsed/1000).toFixed(2).replace(".",",")+" s")
   count(elapsed<940?"START":"",true)
  }
  bar.style.transform="scaleX("+progress.toFixed(4)+")"
 }
 return {get data(){return data},locked,paint,step,update}
}
