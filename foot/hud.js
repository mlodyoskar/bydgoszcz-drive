import {pullWarning} from "../skydive/dive.js"
const $=id=>document.getElementById(id)
const write=(id,t)=>{const el=$(id);if(el.textContent!==t)el.textContent=t}
const names={idle:"Pieszo",walk:"Marsz",run:"Bieg",jump:"Skok",land:"Lądowanie",swim:"Pływanie",wade:"Brodzenie",
 climb:"Na brzeg",jetpack:"Jetpack",ragdoll:"Upadek",recover:"Wstawanie",freefall:"Swobodny spadek",chute:"Spadochron",enter:"Wsiadanie",exit:"Wysiadanie"}
const decimal=v=>v.toFixed(1).replace(".",",")
export function footHud(p,d,foot){
 const btn=$("vehicleAction"),action=$("actionLabel"),key=$("actionKey"),guide=$("walkKeys")
 const meter=$("suitThrust"),throttle=$("suitNitro"),hyper=$("suitHyper"),brake=$("suitBrake"),panel=$("footPanel")
 const bars=meter.querySelectorAll("i"),levels=[-1,-1,-1]
 function bar(n,amount){
  const value=Math.round(100*(amount||0))
  if(levels[n]===value)return
  bars[n].style.transform="scaleX("+value/100+")"
  levels[n]=value
 }
 function gauge(s,armored){
  if(!armored&&meter.hidden)return
  meter.hidden=!armored
  brake.hidden=!armored||!s.lockedThrust
  bar(0,armored&&s.boost);bar(1,armored&&s.overdrive);bar(2,armored&&s.hyper)
  const three=levels[2]>17||armored&&s.lockedThrust===3
  const two=!three&&(levels[1]>17||armored&&s.lockedThrust===2)
  panel.classList.toggle("fullThrust",two)
  panel.classList.toggle("maxThrust",three)
  throttle.setAttribute("aria-pressed",String(two))
  hyper.setAttribute("aria-pressed",String(three))
 }
 const suitButton=$("suitToggle"),suitText=suitButton.querySelector("span")
 const packButton=$("jetToggle"),drop=$("packDown"),packText=packButton.querySelector("span")
 const sprint=$("nitroKey"),jump=document.querySelector('[data-code="Space"]')
 const set=(el,label)=>{if(el.textContent!==label){el.textContent=label;el.title=label;el.setAttribute("aria-label",label)}}
 let control="",prior=""
 function prompt(label,code){
  btn.hidden=!label
  if(!label)return
  if(action.textContent!==label)action.textContent=label
  if(key.textContent!==code){
   key.textContent=code
   key.dataset.padLabel=code==="R"?"↓":code==="Spacja"?"A":"Y"
  }
 }
 function show(tips){
  const next=tips.map(t=>t.join(" ")).join(" ")
  if(prior===next)return
  guide.replaceChildren()
  for(const [key,txt] of tips){
   const el=document.createElement("span"),k=document.createElement("kbd")
   k.textContent=key;el.append(k," "+txt);guide.append(el)
  }
  prior=next
 }
 function update(){
  if(!p.onFoot){
   gauge(null,false)
   suitButton.hidden=packButton.hidden=drop.hidden=true
   if(control==="foot"&&!p.flying){set(sprint,"NITRO");set(jump,"DRIFT")}
   control=p.flying?"sky":"car"
   btn.classList.remove("pullNow")
   prompt(p.flight?.crashed?"":foot.braking?"Anuluj wyjście":p.flying&&!p.flight.onGround?"Wyskocz":"Wysiądź","F")
   return
  }
  control="foot"
  const s=foot.s,pack=s.mode==="jetpack",fall=s.mode==="freefall",sky=pack||fall||s.mode==="chute",wade=s.mode==="wade",river=s.mode==="swim"
  const wait=["enter","exit","climb","ragdoll","recover"].includes(s.mode)
  const armored=pack&&s.suit
  gauge(s,armored)
  suitButton.hidden=packButton.hidden=wait
  suitButton.setAttribute("aria-pressed",String(!!armored))
  const suitLabel=armored?"Zdejmij pancerz":"Sokół"
  if(suitText.textContent!==suitLabel)suitText.textContent=suitLabel
  drop.hidden=!pack
  packButton.setAttribute("aria-pressed",String(pack&&!armored))
  const packLabel=pack&&!armored?"Wyłącz jetpack":"Jetpack"
  if(packText.textContent!==packLabel)packText.textContent=packLabel
  const dist=foot.distance
  const label=sky?Math.round(s.agl)+" m":Math.round((river?s.swimDistance:s.walkDistance))+" m"
  const levelFlight=s.pitch>1.18
  const phase=armored?(s.age<.52?"Sokół · Start":s.hyper>.17?"Sokół · Nitro ×3":s.overdrive>.17?"Sokół · Nitro ×2":s.boost>.45?"Sokół · Dopalacz":levelFlight?"Sokół · Lot":s.speed<.24&&Math.abs(s.vy)<.28?"Sokół · Zawis":"Sokół"):pack?(s.boost>.45?"Jetpack · Turbo":s.speed<.24&&Math.abs(s.vy)<.28?"Jetpack · Zawis":null):fall&&s.open>.01?"Zwijanie":s.mode==="chute"&&s.open<1?(s.rotorWait>0?"Pod wirnikiem":"Rozwijanie"):null
  write("footState",phase||(fall&&s.dive>.25?"Nurkowanie":names[s.mode]||"Pieszo"))
  write("footRead",pack?Math.round(Math.hypot(s.speed,s.vy)*3.6)+" km/h":sky?"↓ "+decimal(Math.max(0,-s.vy))+" m/s":decimal(s.speed*3.6)+" km/h")
  write("footTrip",wade?"Głębokość "+decimal(s.depth)+" m":sky?label+" nad terenem":label+(river?" wpław":" pieszo"))
  const station=isFinite(dist)?foot.label+" · "+Math.round(dist)+" m":""
  write("footParking",station)
  $("footParking").hidden=!station||sky||wait
  $("footPanel").classList.toggle("diving",sky)
  const warning=pullWarning(s)
  $("footPanel").classList.toggle("pullNow",warning)
  btn.classList.toggle("pullNow",warning)
  if(wait)prompt("")
  else if(pack)prompt(s.agl>3.1?"Na spadochron":"", "F")
  else if(fall)prompt(warning?"Otwórz teraz":"Otwórz spadochron","Spacja")
  else if(sky)prompt(s.open<.01?"Anuluj otwarcie":"Zwiń spadochron","Spacja")
  else if(foot.approaching)prompt("Anuluj wsiadanie","F")
  else if(foot.available)prompt("Wsiądź · "+foot.label,"F")
  else if(!sky)prompt("Wróć na drogę","R")
  else prompt("")
  set(jump,pack?"W GÓRĘ":fall?"OTWÓRZ":sky?"HAMUJ":river||wade&&s.depth>=.74?"BRZEG":"SKOK")
  set(sprint,armored?"2× NITRO":pack?"TURBO":fall?"NURKUJ":river||wade||sky?"SZYBCIEJ":"BIEG")
  show(wait?[]:pack?[["WASD","Lot"],["Spacja","W górę"],["X","W dół"],["Shift","Turbo"]]:fall?[["Shift","Nurkuj"],["A D","Skręt"],["W","Naprzód"],["S","Hamuj"]]:sky?[["A D","Skręt"],["W","Przyspiesz"],["S","Hamuj"]]:
    river||wade?[["WASD",wade?"Brodź":"Płyń"],["Shift","Szybciej"],["Spacja","Na brzeg"]]:
    [["WASD","Chód"],["Shift","Bieg"],["Spacja","Skok"],["A D","Skręt"]])
  const h=d.nearest(s.x,s.z,false,s.a,s.y)
  write("city",d.nearby(s.x,s.z))
  const rynek=Math.abs(s.x-18)<53&&Math.abs(s.z-338)<37
  const reaches=s.x>-445&&s.x< -135&&s.z>172&&s.z<422&&s.waterY>35.3
  const channel=reaches?"Młynówka":s.x>8750&&s.waterY<31?"Wisła":Math.abs(s.x)<950&&Math.abs(s.z-180)<256?"Brda":"Na wodzie"
  write("road",river||wade?channel:
   sky?"Nad miastem":s.runway?"Pas 08/26":s.roof?"Dach budynku":rynek?"Stary Rynek":h&&h.d<565&&h.s.name?h.s.name:"Ścieżka")
 }
 function reset(){
  if(!p.flying){set(sprint,"NITRO");set(jump,"DRIFT")}
  update()
 }
 suitButton.onclick=()=>{foot.jet(true);suitButton.blur();update()}
 packButton.onclick=()=>{foot.jet();packButton.blur();update()}
 btn.onclick=()=>{
  if(p.onFoot&&key.textContent==="R")foot.restore()
  else if(p.onFoot&&key.textContent==="Spacja")foot.action()
  else foot.toggle()
  btn.blur()
  update()
 }
 return {update,reset}
}

