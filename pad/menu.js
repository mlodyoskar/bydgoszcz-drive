import {A,B,X,Y,LB,RB,VIEW,MENU,LS,RS,UP,DOWN,LEFT,RIGHT} from "./standard.js"
const $=id=>document.getElementById(id)
const shown=e=>e&&e.isConnected&&!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden"
const cycle=(a,i,n)=>a[(i+n+a.length)%a.length]
const axis=d=>d===LEFT||d===UP?-1:1
const horizontal=d=>d===LEFT||d===RIGHT

// Walk through the actual button positions. The garage can reflow, show a
// hangar or add an online row while a controller has focus.
function adjacent(root,from,dir){
 const p=from.getBoundingClientRect(),horizontalMove=horizontal(dir),sign=axis(dir)
 const x=p.x+p.width*.5,y=p.y+p.height*.5
 let best=Infinity,item
 for(const el of root.querySelectorAll("button,summary,select,input:not([readonly])")){
  if(el===from||!shown(el)||el.closest("[inert]"))continue
  const r=el.getBoundingClientRect()
  if(!r.width||!r.height)continue
  const dx=r.x+r.width*.5-x,dy=r.y+r.height*.5-y
  const along=sign*(horizontalMove?dx:dy),normal=Math.abs(horizontalMove?dy:dx)
  if(along<2)continue
  const overlap=horizontalMove?(r.height+p.height)*.5:(r.width+p.width)*.5
  const offset=Math.max(0,normal-overlap+.5)
  const score=along+.37*normal+2.7*offset+(offset>0?60:0)
  if(score<best){best=score;item=el}
 }
 return item
}
export function navigation(state,{map,press,mode,toast}){
 const {tap,cross}=state
 let chosen=null,previous="",fallback="",row=-1,action=0
 const tip=$("tip").textContent
 function focus(el){
  chosen?.removeAttribute("data-pad-focus")
  chosen=null
  if(!el||!shown(el))return
  chosen=el
  el.setAttribute("data-pad-focus","")
  if(!el.matches("input,select"))el.focus({preventScroll:true})
  el.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"})
 }
 function clear(){
  focus(null);row=-1;action=0;previous=fallback=""
  $("tip").textContent=tip
  $("bigbox").classList.remove("padPin")
 }
 function activate(el){
  if(el.matches("input,select")){el.focus();return}
  el.click()
  // A role chooser and a meetup picker are revealed by a normal click.
  if(el.id==="impactTrial"&&shown($("trialPerson")))focus($("trialPerson"))
  if(el.id==="mpLocate"&&shown($("mpPlaces")))focus($("mpPlaces"))
  if(el.matches("summary")&&el.parentElement.open)el.nextElementSibling?.scrollIntoView({block:"nearest"})
 }
 function panel(which,now,dt){
  const online=which==="online",root=online?$("mp"):$("sheet")
  if(online&&$("qrZoom")?.open){
   if(tap(A)||tap(B)||tap(MENU))$("qrExit").click()
   return
  }
  const dir=cross(now)
  const first=online?shown($("mpCopy"))?"mpCopy":shown($("mpCreate"))?"mpCreate":shown($("mpCancel"))?"mpCancel":shown($("mpBack"))?"mpBack":"mpClose":"resume"
  if(!chosen||!shown(chosen)||first!==fallback)focus($(first))
  fallback=first
  if(tap(B)||tap(MENU)){
   if(!online&&$("padHelp").open){
    $("padHelp").open=false;focus($("resume"));return
   }
   if(online)$("mpClose").click()
   else press("Escape")
   return
  }
  if(!chosen)return
  if(online){
   if(tap(X)&&shown($("mpReady"))){$("mpReady").click();return}
   if(tap(Y)&&shown($("mpStart"))){$("mpStart").click();return}
  }else{
   if(tap(VIEW)){map.open();return}
   if(tap(Y)){press("KeyT");return}
   if(tap(X)){
    const help=$("padHelp");help.open=!help.open
    focus(help.open?help.querySelector("summary"):$("resume"))
    if(help.open)$("padBoard").scrollIntoView({block:"nearest"})
    return
   }
   if(tap(LB)||tap(RB)){
    const group=[...$("models").querySelectorAll("button")].filter(shown)
    const n=group.findIndex(el=>el.matches(".on,.current,.selected,[aria-pressed=true]"))
    const el=cycle(group,n<0?0:n,tap(LB)?-1:1)
    if(el){el.click();focus(el)}
    return
   }
  }
  if(Math.abs(state.signals.v)>.08)root.scrollTop+=state.signals.v*dt*510
  if(dir){
   if(online&&dir===RIGHT&&chosen.id==="mpCopy"&&shown($("qrShow"))){
    focus($("qrShow"))
   }else if(online&&dir===LEFT&&chosen.id==="qrShow"&&shown($("mpCopy"))){
    focus($("mpCopy"))
   }else if(horizontal(dir)&&chosen.tagName==="SELECT"){
    chosen.selectedIndex=(chosen.selectedIndex+axis(dir)+chosen.options.length)%chosen.options.length
    chosen.dispatchEvent(new Event("change",{bubbles:true}))
   }else{
    const next=adjacent(root,chosen,dir)
    if(next)focus(next)
   }
  }
  if(tap(A)&&shown(chosen))activate(chosen)
 }
 function atlas(dt,now,first){
  const d=cross(now,false),{x,y,lt,rt}=state.signals
  if(first){
   $("tip").textContent="LS Przesuń · A Wybierz · ↑↓ Lista · LB/RB Kategorie · LT/RT Skala"
   $("bigbox").classList.add("padPin")
  }
  if(tap(VIEW)||tap(MENU)){map.close();return}
  if(tap(B)){
   if(map.selected){$("unpick").click();focus(null);row=-1;action=0}
   else map.close()
   return
  }
  if(tap(RS)||tap(LS)){$("follow").click();return}
  if(tap(LB)||tap(RB)){
    const group=[...$("tabs").children]
    const tab=group.findIndex(n=>n.classList.contains("on"))
    const next=cycle(group,tab,tap(LB)?-1:1)
    row=-1;action=0;next.click();focus(next)
  }else if(d===UP||d===DOWN){
    const group=$("list").querySelectorAll("button")
    if(!group.length)return
    row=row<0?(d===DOWN?0:group.length-1):(row+axis(d)+group.length)%group.length
    group[row].click();group[row].scrollIntoView({block:"nearest",behavior:"instant"})
    action=0
  }else if(x||y||Math.abs(rt-lt)>.02){
    if(x||y){focus(null);row=-1;action=0}
    map.panPad(x,y,rt-lt,dt)
  }
  const picked=!!map.selected
  $("bigbox").classList.toggle("padPin",!picked)
  if(!picked){
    if(tap(A)||tap(X)||tap(Y)){map.pickCenter();action=0}
    return
  }
  const opts=[...$("destination").querySelectorAll(".actions button")].filter(shown)
  if(!opts.length)return
  if(horizontal(d))action=(action+axis(d)+opts.length)%opts.length
  if(action>=opts.length)action=0
  if(chosen!==opts[action])focus(opts[action])
  if(tap(A))chosen.click()
  else if(tap(X))$("footJump").click()
  else if(tap(Y))$("route").click()
 }
 function studio(){
  if(tap(B)||tap(MENU))$("photoExit").click()
  else if(tap(A))$("snap").click()
  else if(tap(Y))$("vista").click()
  else if(tap(X))$("photoHide").click()
  else if(tap(UP))$("photoTime").click()
  else if(tap(DOWN))$("carOn").click()
  else if(tap(RS))$("photoReset").click()
 }
 function step(dt,now){
   const which=mode(),first=which!==previous
   if(first){clear();previous=which}
   if(which==="pause"||which==="online")panel(which,now,dt)
   else if(which==="map")atlas(dt,now,first)
   else if(which==="photo")studio()
   if(mode()!==which){clear();state.release()}
 }
 return {step,clear}
}

