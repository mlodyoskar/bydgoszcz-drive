const $=id=>document.getElementById(id)
const comma=(n,k=1)=>n.toFixed(k).replace(".",",")
const bearing=n=>String((Math.round(n)+360)%360).padStart(3,"0")
const set=(key,v)=>{
 const node=$(key)
 if(node.textContent!==String(v))node.textContent=v
}
export function flightDisplay(d,p){
 const c=$("aeroBearing").firstChild.getContext("2d")
 const text=$("takeoffHelp"),tap=$("nitroKey"),brake=document.querySelector('[data-code="Space"]')
 const bar=$("thrustLine").querySelector("em")
 let last=-1,phase=""
 function compass(heading){
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,268,48)
  c.textBaseline="middle";c.textAlign="center";c.font="600 11px system-ui"
  c.shadowBlur=5;c.shadowColor="#091222";c.lineWidth=2
  for(let n=Math.floor(heading/5)*5-30;n<heading+31;n+=5){
   const x=134+(n-heading)*4.67
   let major=n%15===0,dir=(n+360)%360
   c.fillStyle="#ffffff"
   c.fillRect(Math.round(x)-.5,2,1.3,major?10:5)
   if(major){
    const t=["N","E","S","W"][dir/90]||bearing(dir)
    c.lineJoin="round";c.strokeStyle="#05122077"
    c.strokeText(t,x,20);c.fillText(t,x,20)
   }
  }
  c.shadowBlur=0;c.fillStyle="#081521e0";c.beginPath()
  c.roundRect(106,25,56,22,6);c.fill()
  c.fillStyle="#74f6d2";c.beginPath();c.moveTo(130,26);c.lineTo(134,20);c.lineTo(138,26);c.fill()
  c.font="700 14px system-ui";c.fillText(bearing(heading)+"°",134,35.6)
 }
 function touch(on){
  tap.textContent=on?"MAX":"NITRO";tap.title=on?"Pełna moc":"Przytrzymaj, aby użyć nitro bez limitu"
  tap.setAttribute("aria-label",on?"Pełna moc":"Nitro bez limitu")
  brake.title=on?"Hamulec":"Ręczny";brake.textContent=on?"STOP":"DRIFT"
  tap.classList.remove("using")
 }
 function stop(){
  $("landKX").hidden=true
  $("touchGear").setAttribute("aria-label","Podwozie")
  touch(false);$("landingGuide").hidden=$("aeroWarn").hidden=true
  $("aeroBearing").hidden=text.hidden=true
 }
 function start(){
  touch(true);last=-1;phase=""
  $("landKX").hidden=!p.winged
  $("touchGear").setAttribute("aria-label",p.winged?"Lądowanie KX":"Podwozie")
  if(p.winged){tap.textContent="NITRO";tap.title="Nitro bez limitu";tap.setAttribute("aria-label",tap.title)}
  set("aeroName",p.winged?"Brda KX":p.helicopter?"Brda Heli":"Brda Aero")
  set("powerLabel",p.helicopter?"Moc":"Ciąg")
  $("aeroBadge").firstChild.setAttribute("href",p.helicopter?"#heliIcon":"#plane")
  $("landingGuide").hidden=true
  $("aeroBearing").hidden=false
  location();refresh(0)
 }
 function help(s,t){
  if(p.winged){
   let level=s.crashed?3:s.landing?2:s.stage==="launch"?1:0
   if(phase!==level){
    phase=level
    text.innerHTML=[
     '<span><kbd>↓</kbd> W górę</span> <span><kbd>↑</kbd> W dół</span> <span><kbd>A</kbd><kbd>D</kbd> Zakręt</span> <span><kbd>Spacja</kbd> Zawis</span>',
     '<span>Rozkładanie skrzydeł</span> <span><kbd>Shift</kbd> Nitro</span>',
     '<span>Automatyczne lądowanie</span> <span><kbd>X</kbd> Przerwij</span>',
     '<span><kbd>R</kbd> Wróć na drogę</span>'
    ][level]
   }
   text.hidden=(!$("toast").hidden||level===0&&t>13)
   return
  }
  if(p.helicopter){
   const level=s.crashed?3:s.onGround?1:s.landing?2:0
   if(level!==phase){
    phase=level
    text.innerHTML=[
     '<span><kbd>↑</kbd><kbd>↓</kbd> Lot</span> <span><kbd>A</kbd><kbd>D</kbd> Obrót</span> <span><kbd>Spacja</kbd> Zawis</span> <span><kbd>B</kbd> Lądowanie</span>',
     '<span><kbd>W</kbd> Przytrzymaj do startu</span> <span><kbd>G</kbd> Hangar</span> <span><kbd>C</kbd> Kamera</span>',
     '<span>Automatyczne lądowanie</span> <span><kbd>B</kbd> Przerwij</span>',
     '<span><kbd>R</kbd> Wróć na lądowisko</span> <span><kbd>1</kbd>–<kbd>3</kbd> Wsiądź do auta</span>'
    ][level]
   }
   text.hidden=(!$("toast").hidden||level===0&&t>16)
   return
  }
  const level=s.crashed?4:s.onGround?s.landings>0?3:1:s.approach?2:0
  if(level!==phase){
   phase=level
   text.innerHTML=[
    '<span><kbd>↓</kbd> W górę</span> <span><kbd>↑</kbd> W dół</span> <span><kbd>A</kbd><kbd>D</kbd> Zakręt</span> <span><kbd>Shift</kbd> Moc</span>',
    '<span><kbd>W</kbd> Przytrzymaj do startu</span> <span><kbd>G</kbd> Hangar</span> <span><kbd>C</kbd> Kamera</span>',
    '<span>Asysta lądowania</span> <span><kbd>B</kbd> Przejmij stery</span>',
    '<span><kbd>Spacja</kbd> Hamuj</span> <span><kbd>W</kbd> Start</span>',
    '<span><kbd>R</kbd> Wróć na pas</span> <span><kbd>1</kbd>–<kbd>3</kbd> Wsiądź do auta</span>'
   ][level]
  }
  text.hidden=(!$("toast").hidden||level===0&&t>13||level===1&&s.ias>83||level===3&&s.ias<4)
 }
 function location(){
  const s=p.flight
  if(!s)return
  if(p.winged){
   set("city",d.nearby(p.x,p.z))
   set("road",s.landing?"Lądowanie":"Kurs "+bearing(s.heading)+"°")
   return
  }
  if(p.helicopter){
   const site=s.pad||s.near
   set("city",d.nearby(p.x,p.z))
   set("road",site?site.name:s.onGround?"Na ziemi":"Kurs "+bearing(s.heading)+"°")
   return
  }
  let field=Math.abs(s.crossTrack)<51&&s.toRunway<82&&s.toRunway>-2582
  let area=d.nearby(p.x,p.z)
  set('city',field||s.approach?"Bydgoszcz · EPBY":area)
  set('road',s.approach?"Podejście · "+s.runway:field?"Pas "+s.runway:s.onGround?"Kołowanie":"Kurs "+bearing(s.heading)+"°")
 }
 function helicopter(s){
   const guide=$("landingGuide")
   const mark=guide.firstChild,label=guide.lastChild
   const near=s.near
   if(near){
    const dx=near.x-p.x,dz=near.z-p.z,dist=Math.hypot(dx,dz)
    guide.hidden=s.crashed||s.onGround||p.v>33||dist>64||s.clearance>145
    if(!guide.hidden){
     const x=Math.cos(p.a)*dx+Math.sin(p.a)*dz,z=-Math.sin(p.a)*dx+Math.cos(p.a)*dz
     const scale=Math.min(3.43,31/Math.max(.01,dist))
     mark.style.transform="translate("+(x*scale)+"px,"+(z*scale)+"px)"
     label.textContent=dist<.512?"Nad H":comma(dist)+" m"
    }
   }else guide.hidden=true
   set("touchLand",s.crashed?"Reset":s.landing?"Przerwij":"Ląduj")
   $("touchLand").setAttribute("aria-pressed",String(s.landing))
   $("touchSpot").setAttribute("aria-pressed",String(s.light))
   if(s.crashed)return "STOP"
   if(s.landing)return "LĄDUJĘ"
   if(s.onGround)return s.rotating?"ROZRUCH":s.pad?"NA PŁYCIE":"NA ZIEMI"
   if(p.injecting)return "MAX"
   if(s.hover)return "ZAWIS"
   if(s.climb>1.3)return "W GÓRĘ"
   if(s.climb< -1.3)return "W DÓŁ"
   return s.brake>.28?"HAMUJĘ":"W LOCIE"
 }
 function refresh(t){
  if(t-last<.0333)return
  last=t
  const s=p.flight
  help(s,t)
  if(p.winged){
   const btn=$("landKX")
   const msg=s.crashed?"Wróć na drogę":s.landing?"Przerwij lądowanie":"Wyląduj"
   if(btn.firstElementChild.textContent!==msg)btn.firstElementChild.textContent=msg
   btn.lastElementChild.textContent=s.crashed?"R":"X"
  }
  const badge=p.winged?(s.crashed?"STOP":s.landing?"LĄDUJĘ":s.stage==="launch"?"START":p.injecting?"NITRO":p.v<.5?"ZAWIS":"W LOCIE"):p.helicopter?helicopter(s):s.crashed?"STOP":s.approach?"ASYSTA":s.brake>.23?"HAMULEC":p.injecting?"PEŁNA MOC":s.onGround?(s.landings&&s.ias>10?"DOBIEG":s.ias>84?"ROZBIEG":"NA ZIEMI"):"W LOCIE"
  set("jetStatus",badge)
  $("aeroHud").classList.toggle("afterburn",p.injecting)
  tap.classList.toggle("using",p.injecting)
  tap.setAttribute("aria-pressed",String(p.injecting))
  const gear=s.gear>.983?"wysunięte":s.gear<.017?"schowane":s.gearDown?"w dół":"w górę"
  set("aeroSpeed",Math.round(s.ias));set("aeroHeight",p.helicopter&&s.clearance<9.96?comma(s.clearance):Math.round(p.helicopter?s.clearance:s.agl))
  set("climb",(s.climb>.049?"+":"")+comma(s.climb)+" m/s")
  set("altimeter",Math.round(s.altitude)+" m n.p.m.")
  set("aeroG",p.helicopter&&s.light?"Światło":comma(s.g)+" g")
  set("aeroTrip",comma(s.distance*.001)+" km")
  set("gearState",p.winged?"Skrzydła "+Math.round(s.morph*100)+"%":p.helicopter?"Wirnik "+s.rpm+" RPM":"Podwozie "+gear)
  const v=Math.round(s.thrust*100)
  bar.style.width=v+"%";set("power",v+"%")
  const warn=$("aeroWarn")
  warn.hidden=!s.warning
  if(s.warning)set("aeroWarn",s.crashed?"Kolizja · "+s.kind:s.warning)
  $("aeroBearing").hidden=!$("nav").hidden
  if(!$("aeroBearing").hidden)compass(s.heading)
 }
 return {start,stop,refresh,location}
}

