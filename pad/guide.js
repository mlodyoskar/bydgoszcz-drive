const $=id=>document.getElementById(id)
const tips={
 car:[["RT","Gaz"],["LT","Hamulec"],["A","Drift"],["X","Nitro"],["↑","Online"],["Menu","Garaż"]],
 kx:[["RT","Gaz"],["X","Nitro"],["B","Wystartuj"],["LB/RB","Ramię"],["Menu","Garaż"]],
 walk:[["LS","Ruch"],["X","Bieg"],["A","Skok"],["B","Jetpack"],["LS↓","Sokół"]],
 swim:[["LS","Płyń"],["X","Szybciej"],["A","Na brzeg"],["B","Jetpack"]],
 freefall:[["A","Spadochron"],["X","Nurkuj"],["LT","Hamuj"],["B","Jetpack"]],
 chute:[["LS","Steruj"],["LT","Hamuj"],["A","Zwiń"],["B","Jetpack"]],
 suit:[["LS","Lot"],["RT","W górę"],["LT","W dół"],["X","Turbo"],["RB","2× nitro"],["Y","Spadochron"]],
 jetpack:[["RT","W górę"],["LT","W dół"],["X","Turbo"],["B","Wyłącz"],["Y","Spadochron"]],
 heli:[["RT","W górę"],["LT","W dół"],["LB/RB","Obrót"],["A","Zawis"],["LS↓","Ląduj"]],
 jet:[["RT","Ciąg"],["LS","Stery"],["X","Turbo"],["B","Podwozie"],["A","Poziomuj"]],
 runway:[["RT","Gaz"],["LS↓","Unieś dziób"],["X","Turbo"],["A","Hamuj"]],
 wings:[["RT","Ciąg"],["LS","Stery"],["X","Turbo"],["B","Wyląduj"]]
}
function context(p){
 if(p.onFoot&&p.person?.mode==="jetpack"&&p.person.suit)return "suit"
 if(p.onFoot)return tips[p.person?.mode]?p.person.mode:"walk"
 if(p.winged)return "wings"
 if(p.helicopter)return "heli"
 if(p.flying)return p.flight?.onGround?"runway":"jet"
 return p.vehicle===3?"kx":"car"
}
export function padGuide(p,state){
 const board=$("padTips"),help=$("padHelp"),label=$("padStatus"),setup=$("padSetup")
 const triggers=[...help.querySelectorAll(".padGas s")],dots=[...help.querySelectorAll(".padLever i")]
 const colors="ABXY".split("").map(k=>help.querySelector('[data-face="'+k+'"]'))
 let previous="",last=-1
 for(const [selector,key] of [["#mini kbd","View"],["#jetToggle kbd","B"],["#suitToggle kbd","LS↓"],["#suitNitro kbd","RB"],["#suitHyper kbd","RB + X"],["#actionKey","Y"],["#aeroGarage kbd","Menu"],["#openCars span","☰"],["#launchKX kbd","B"],["#landKX kbd","B"],["#damage kbd","↓"]]){
  const el=document.querySelector(selector)
  if(el)el.dataset.padLabel=key
 }
 function use(active){
  document.body.classList.toggle("usingPad",active)
  board.hidden=!active
 }
 function status(ready,blocked=false){
  label.textContent=ready?"Połączony":blocked?"Brak dostępu":"Naciśnij A"
  label.classList.toggle("padLive",ready)
  setup.textContent=ready?"Rusz drążkami lub wciśnij spusty, żeby sprawdzić ich zakres.":blocked?"Przeglądarka zablokowała dostęp do pada. Otwórz grę w osobnej karcie.":"Na Macu połącz pad w ustawieniach Bluetooth. Wróć do gry i naciśnij A."
  if(!ready)test()
 }
 function test(){
  const {lt,rt,x,y,u,v}=state.signals
  triggers[0].style.transform="scaleX("+lt+")"
  triggers[1].style.transform="scaleX("+rt+")"
  dots[0].style.transform="translate("+x*14+"px,"+y*14+"px)"
  dots[1].style.transform="translate("+u*14+"px,"+v*14+"px)"
  colors.forEach((el,i)=>el.classList.toggle("lit",state.held(i)))
 }
 function step(now,active){
  if(help.open&&now-last>32){last=now;test()}
  if(!active)return
  const scene=context(p)
  if(previous===scene)return
  previous=scene
  board.replaceChildren()
  for(const [btn,what] of tips[scene]){
    const el=document.createElement("span"),k=document.createElement("kbd")
    k.textContent=btn;k.dataset.face=btn
    el.append(k," "+what);board.append(el)
  }
 }
 return {step,status,use}
}

// Preserve location titles and nicknames. Only translate instructional
// phrases rather than matching individual letters in arbitrary text.
export function padMessage(text){
 if(typeof text!=="string"||!document.body.classList.contains("usingPad"))return text
 return text
  .replace("↑ w dół · ↓ w górę · A i D skręcają","LS steruje lotem · LB i RB obracają")
  .replace("Spacja w górę · X w dół","RT w górę · LT w dół")
  .replace("2× lub 3× Shift · S hamuje","RB podwójne nitro · RB + X potrójne")
  .replace("Z anuluje","LS anuluje")
  .replace("Spacja hamuje","A hamuje")
  .replace("B przerywa manewr","Wciśnij LS, aby przerwać")
  .replace("X przerywa manewr","B przerywa manewr")
  .replace("W rusza · X startuje","RT rusza · B startuje")
  .replace("X start · Q / E ruch ramienia","B start · LB / RB ruch ramienia")
  .replace("G otwiera hangar","Menu otwiera hangar")
  .replace("F anuluje wyjście","Y anuluje wyjście")
  .replace("J anuluje","B anuluje")
  .replace("W lub + do startu","RT do startu")
  .replace("przytrzymaj W","przytrzymaj RT")
  .replace(/· R (naprawia|uruchamia|wraca)/,"· ↓ $1")
  .replace("R · przywróć","↓ · przywróć")
}

