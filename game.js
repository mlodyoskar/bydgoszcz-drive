import {shiftTap,cancelBurn} from "./sokol-keys.js"
import {padMessage} from "./pad/guide.js"
import {xbox} from "./pad/controller.js"
import {runway} from "./strip.js"
import {footHud} from "./foot/hud.js"
import {flightDisplay} from "./aeroDisplay.js"
import {transmission,trials} from "./models.js"
import { cartography } from "./map.js";
import { clamp, damp, lerp, near } from "./util.js";
const $ = (id) => document.getElementById(id);
import { chassis } from "./physics.js"
import { engine } from "./sound.js"
export function game(d, p, jump, view) {
  let mode = "drive",
    keys = new Set(),
    clock = 0,
    distance = 0,

    toastTimer,
    driveTime = 0,

    was = false,
    crash=-10, driftTime=-10, best=0,
    lastUpdate = -1;
  const sound=engine(),panel=flightDisplay(d,p),foot=view.foot,walking=footHud(p,d,foot)
  let launchPoint,airTime=0
  function ground(keepInput=false){
    if(!keepInput)keys.clear()
    map.cancel();lastUpdate=-1
    panel.stop()
    $("toast").hidden=true
  }
  function fly(options={},preview=false){
    if(!p.flying||!options.heli||options.air||(!p.helicopter&&p.flying))launchPoint=options.air?{x:options.x,z:options.z,a:options.a}:{x:p.x,z:p.z,a:p.a}
    if(!options.winged)keys.clear()
    map.cancel();clearTimeout(toastTimer)
    $("toast").hidden=$("drift").hidden=true;$("intro").style.opacity=0
    airTime=0;lastUpdate=-1;driftTime=-10
    view.launchFlight(options)
    panel.start()
    if(!preview&&mode!=="drive"&&mode!=="map")set("drive")
    if(options.approach)toast("Podejście automatyczne · pas 08")
    view.garage.redraw()
  }
  function morph(){
    if(p.onFoot)return
    if(p.vehicle!==3||mode!=="drive"&&mode!=="pause")return
    if(mode==="pause")set("drive")
    if(p.winged){
      if(p.flight.crashed){view.restore();toast("Brda KX · z powrotem na drodze")}
      else view.flight.key("KeyX")
      return
    }
    if(p.flying)return
    if(Number.isFinite(d.ceiling?.(p.x,p.z,p.y,5.25))){
      toast("Wyjedź spod zadaszenia przed startem");return
    }
    fly({winged:true})
  }
  const boostIndicator=$("nitro"),boostKey=$("nitroKey")
  function nitroDisplay(){
    const active=!!p.injecting
    boostIndicator.classList.toggle("using",active)
    boostKey.classList.toggle("using",active)
    if(boostKey.getAttribute("aria-pressed")!==String(active)){
      boostKey.setAttribute("aria-pressed",String(active))
      boostIndicator.setAttribute("aria-label",active?"Nitro bez limitu włączone":"Nitro bez limitu")
    }
  }
  try{best=Number(localStorage.getItem('bd.drift'))||0}catch{}
  view.onLanding?.(h=>{
    let distance=Math.hypot(p.x-h.x,p.z-h.z)
    if(distance<61)sound.impact({...h,speed:h.speed/(1+distance*.117)})
  })
  const physics=chassis(d,p,view.flow,{
    impact(h){
      view.impact(h);sound.impact(h)
      if(!h.online&&!h.fragile&&h.speed>5.85&&clock-crash>3.1){
       crash=clock;toast("Kolizja · R naprawia auto i przywraca je na drogę")
      }
    },
    wheelHit:sound.wheelHit,
    touchdown(info){
      sound.touchdown(info.speed)
      view.bump(info.speed)
      if(info.distance>3.1)toast("Skok · "+info.distance.toFixed(1).replace(".",",")+" m")
    },
    drift(chain){
      driftTime=clock
      $("drift").hidden=false
      $("drift").classList.remove("done")
      $("driftTag").textContent="DRIFT  ×"+chain.combo.toFixed(1).replace(".",",")
      $("result").textContent=Math.round(chain.score)
      $("driftStats").textContent=Math.round(chain.meters)+" m  ·  "+Math.round(Math.abs(p.slip)*57.296)+"°"
    },
    endDrift(chain,crash){
      if(chain.meters<=.7)return
      let record=!crash&&chain.score>best
      if(record){best=chain.score;try{localStorage.setItem('bd.drift',best)}catch{}}
      driftTime=clock+.67
      $("drift").classList.add("done")
      $("driftTag").textContent=crash?"PRZERWANY DRIFT":record?"NOWY REKORD":"UDANY DRIFT"
      $("driftStats").textContent=Math.round(chain.meters)+" m  ·  "+Math.round(chain.maxAngle)+"°"
    },
    reset(){
      $("drift").hidden=true;driftTime=-10;lastUpdate=-1
      $("toast").hidden=true;clearTimeout(toastTimer)
      nitroDisplay();view.repair()
    }
  })
  function set(next) {
    $("pairTrial").hidden=true
    view.garage.toggle(next==="pause")
    if(mode==="photo"||next==="photo")view.photoOn(next==="photo");
    mode = next;
    $("touch").hidden=mode!=="drive";
    keys.clear();foot.stick.clear();if(!p.flying){p.boost=0;p.injecting=false;nitroDisplay()}
    $("hud").hidden = mode != "drive";
    $("atlas").hidden = mode != "map";
    $("paused").hidden = mode != "pause";
    $("pauseTitle").textContent = p.onFoot?"Pauza":p.flying?"Hangar":"Garaż";
    $("resume").textContent=p.onFoot?"Wróć do gry":p.flying?"Wróć do lotu":"Wróć do jazdy"
    if(p.onFoot)foot.view.clear()
    document.activeElement?.blur();
    sound.update(850, p, mode);
  }
  function toast(s) {
    clearTimeout(toastTimer);
    $("intro").style.opacity = 0;
    $("toast").hidden = false;
    $("toast").textContent = padMessage(s);
    toastTimer = setTimeout(() => ($("toast").hidden = true), 2400);
  }
  function walk(site){
    // Accept an exact spot on the water or pavement. A building or a piece
    // of street furniture sends the player to the nearest free sidewalk.
    const {x,z}=site,w=foot.motion.world,ref=d.surface(x,z)
    const preferred=!!d.submerged(x,z)&&!ref.bridge
    const base=site.pad!=null?Infinity:ref.y
    let best
    for(const radius of [0,.9,1.8,3.2,5.3,8.6,13,19,29,44]){
     const n=radius?16:1
     for(let i=0;i<n;i++){
      const a=i/n*Math.PI*2,X=x+Math.sin(a)*radius,Z=z-Math.cos(a)*radius
      const y=radius?d.surface(X,Z).y:base,q=w.level(X,Z,y)
      if(!preferred&&q.river||q.roof&&site.pad==null||!w.clear(X,q.river?q.top-1.4:q.floor,Z,true))continue
      best={x:X,z:Z,y:q.river?q.top:q.floor,water:!!q.river,a:radius?a+Math.PI:site.a??(q.river?1.86:p.a)}
      break
     }
     if(best)break
    }
    if(!best)return
    jump(best.x,best.z,best.a)
    foot.walkAt(best.x,best.z,best.a,best.y)
    if(site.windowShow)view.watchWindow()
    return best.water?"Pływanie · Shift przyspiesza":"Pieszo · "+site.name
  }
  const map = cartography(d,p,{toast,jump,set,fly,walk,online:view.online,
    highJump(options){
      fly(options)
      foot.toggle()
      return p.onFoot
    }
  });
  const down = (e) => {
    let code = e.code;
    if(mode==="online")return
    if (code == "Escape") {
      e.preventDefault();
      if(mode==="photo")set("drive");
      else if (mode == "map") map.close();
      else set(mode == "pause" ? "drive" : "pause");
      return;
    }
    if (document.activeElement === $("query")) return;
    if (code == "Space" || code.startsWith("Arrow")) e.preventDefault();
    if (e.repeat) return;
    if(code==="KeyT"&&mode!=="map"){set(mode==="photo"?"drive":"photo");return}
    if(mode==="photo"){view.photo.key(e);return}
    if (code == "KeyM") {
      if (mode == "map") map.close();
      else map.open();
      return;
    }
    if (mode == "map") return;
    if(code==="KeyO"){view.online()?.open();return}
    if((code==="Enter"||code==="NumpadEnter")&&mode==="drive"&&view.online()?.net.active){
      e.preventDefault();view.online().chat();return
    }
    if(code==="KeyZ"&&mode==="drive"){
      e.preventDefault()
      if(!p.onFoot){
       if(!p.flying&&(p.air||Math.abs(p.v)>1.21)||p.flying&&p.flight.onGround&&Math.abs(p.v)>1.21){
        toast("Sokół · zatrzymaj pojazd lub wysiądź klawiszem F")
        return
       }
       foot.toggle()
      }
      if(p.onFoot){foot.jet(true);walking.update()}
      return
    }
    if(code==="KeyJ"&&mode==="drive"){
      if(p.onFoot){e.preventDefault();foot.jet();walking.update();return}
      if(view.online()?.net.active)view.online().signal(0)
      else if(!p.flying&&!p.onFoot)horn()
      return
    }
    if(/^(Digit|Numpad)5$/.test(code)){
      if(!p.helicopter)fly({heli:true},mode==="pause")
      else if(mode==="drive")toast("Brda Heli · G otwiera hangar")
      return
    }
    if(/^(Digit|Numpad)4$/.test(code)){
      if(!p.flying||p.helicopter||p.winged)fly({},mode==="pause")
      else if(mode==="drive")toast("Brda Aero · G otwiera hangar")
      return
    }
    if (/^(Digit|Numpad)[1-36]$/.test(code)&&(mode==="pause"||mode==="drive")){
      let label=view.garage.select(code.endsWith("6")?3:Number(code.at(-1))-1)
      if(mode==="drive"){lastUpdate=-1;toast(p.vehicle===3?"Brda KX · X start · Q / E ruch ramienia":label)}
      return
    }
    if(code==="KeyX"&&!p.onFoot&&(p.winged||p.vehicle===3&&!p.flying)){morph();return}
    if (code == "KeyP" || code == "KeyH" || code==="KeyG") {
      set(mode == "pause" ? "drive" : "pause");
      if(code==="KeyH"&&mode==="pause")$("helpList").open=true
      return;
    }
    if(mode==="pause"){view.garage.key(code);return}
    if (mode != "drive") return;
    if(code==="KeyF"){e.preventDefault();foot.toggle();walking.update();return}
    if(p.onFoot){
      if(foot.s.suit){
        if(code==="ShiftLeft"||code==="ShiftRight"){
          e.preventDefault()
          shiftTap(keys,e.timeStamp??performance.now())
        }
        if(code==="KeyS"||code==="ArrowDown")cancelBurn(keys)
      }
      if(code==="Space"){if(foot.s.mode==="jetpack")keys.add("Space");else foot.action();return}
      if(code==="KeyR"){foot.restore();return}
    }
    if(p.flying){
      if(code==="KeyR"&&p.winged){
        view.restore();toast("Brda KX · z powrotem na drodze");return
      }
      if(code==="KeyR"){fly(p.helicopter?{heli:true,pad:p.flight.startPad}:{});return}
      if(view.flight.key(code))return
    }
    if (code == "KeyR") {
      let q = d.safe(p.x, p.z,{a:p.a,y:p.y});
      if (q) {
        jump(q.x, q.z, q.a,q);
        toast(p.vehicle===3?"Koparka naprawiona":"Auto naprawione");
      }
    }
    if (code == "KeyV") sound.toggle();
    if(code==="KeyK"&&!p.flying)toast("Lakier · "+view.garage.next())
    if(code==="KeyL")toast(view.conditions.next())
    if (code == "KeyC") view.switch();
    if (code == "KeyU" && document.fullscreenEnabled) {
      if (document.fullscreenElement) document.exitFullscreen();
      else
        document.documentElement
          .requestFullscreen()
          .catch(() => toast("Tryb pełnoekranowy niedostępny"));
    }
    keys.add(code);
  };
  const controller=xbox({
    p,map,view,toast,mode:()=>mode,
    press(code){
      const alreadyDown=keys.has(code)
      down({code,repeat:false,preventDefault(){}})
      if(!alreadyDown)keys.delete(code)
    },
    onLoss(){
      if(mode==="drive"&&!view.online()?.net.active)set("pause")
    }
  })
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", e=>{
    keys.delete(e.code)
    if((e.code==="KeyW"||e.code==="ArrowUp")&&!keys.has("KeyW")&&!keys.has("ArrowUp"))cancelBurn(keys)
  });
  window.addEventListener("blur", () => {
    keys.clear();foot.stick.clear();foot.view.clear();
    if (mode == "drive"&&!view.online()?.net.active && (Math.abs(p.v) > 0.2||(p.helicopter||p.winged)&&!p.flight.onGround)) set("pause");
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && mode == "drive") set("pause");
  });
  $("photoMode").onclick=()=>set("photo")
  $("photoExit").onclick=()=>set("drive")
  $("cam").onclick = view.switch;
  $("audio").onclick = sound.toggle;
  $("aeroGarage").onclick=()=>set("pause")
  $("takeOff").onclick=()=>fly()
  $("startPad").onclick=()=>fly({heli:true})
  $("hoverHere").onclick=()=>fly({heli:true,air:true,...launchPoint,height:87})
  $("parkHeli").onclick=()=>fly({heli:true,air:true,x:-1653.2,z:1665.82,a:-.31,height:51})
  $("touchSpot").onclick=()=>{if(p.helicopter)view.flight.key("KeyX")}
  $("touchLand").onclick=()=>{if(!p.helicopter)return
    if(p.flight.crashed)fly({heli:true,pad:p.flight.startPad})
    else view.flight.key("KeyB")
  }
  $("above").onclick=()=>fly({air:true,...launchPoint,height:360,speed:138})
  $("finalApproach").onclick=()=>fly({approach:true})
  $("launchKX").onclick=$("landKX").onclick=morph
  $("touchGear").onclick=()=>{if(p.winged)morph();else if(p.flying)view.flight.key("KeyX")}
  $("openCars").onclick = $("pausebtn").onclick = () => set("pause");
  $("help").onclick = () => {
    set("pause");
    $("pauseTitle").textContent = "Sterowanie";$("helpList").open=true;
  };
  $("resume").onclick = () => set("drive");
  function exercise(k){
    map.cancel()
    set("drive")
    if(k==="suit"){
      // Long clear course from the bridge along the Brda, with enough
      // altitude to try turns, the speed brakes or the parachute.
      if(view.online()?.race.locked()){toast("Poczekaj na start");return}
      const x=86.4,z=193.4,a=1.387
      jump(x,z,a)
      foot.walkAt(x,z,a,d.surface(x,z).y,92)
      if(foot.jet(true))toast("Sokół · 2× lub 3× Shift · S hamuje")
      walking.update()
    }else if(k==="jetpack"){
      const launched=walk({name:"Stary Rynek",x:20,z:333,a:3.26})
      if(launched&&foot.jet())toast("Jetpack · Spacja w górę · X w dół")
      walking.update()
    }else if(k==="swim"){
      walk({name:"Brda",x:61.5,z:167,a:1.91})
      toast("Brda · płyń pod mostem lub na brzeg")
    }else if(k==="jump"){
      fly({heli:true,air:true,x:100,z:139,a:-2.86,height:108})
      toast("F · wyskocz z helikoptera")
    }else{
      if(view.online()?.net.sharing){
        toast("Próba z autem treningowym jest dostępna w grze solo")
        return
      }
      const site=runway.position(333)
      jump(site.x,site.z,site.a)
      foot.walkAt(site.x,site.z,site.a+Math.PI,d.surface(site.x,site.z).y)
      view.flow.runUp(site)
      toast("Tor próbny · odskocz w bok lub sprawdź zderzenie")
    }
  }
  $("riverTrial").onclick=()=>exercise("swim")
  $("skyTrial").onclick=()=>exercise("jump")
  $("jetTrial").onclick=()=>exercise("jetpack")
  $("suitTrial").onclick=()=>exercise("suit")
  // In a local room both screens opt in separately. The second player
  // is never moved by an action in the first window. Stage away from the sprint.
  $("impactTrial").onclick=()=>{
    if(!view.online()?.net.sharing){exercise("impact");return}
    const panel=$("pairTrial")
    panel.hidden=!panel.hidden
    if(!panel.hidden)panel.scrollIntoView({block:"nearest"})
  }
  function positionForTrial(person){
    if(!view.online()?.net.active||view.online()?.race.locked()){
     set("drive");toast("Dołącz do pokoju poza odliczaniem wyścigu");return
    }
    const site=runway.position(1700-(person?0:24),-14)
    map.cancel();set("drive")
    if(person){
     const a=site.a+Math.PI
     jump(site.x,site.z,a)
     foot.walkAt(site.x,site.z,a,d.surface(site.x,site.z).y)
     toast("Pieszy · w drugim oknie wybierz Kierowca")
    }else{
     jump(site.x,site.z,site.a)
     toast("Kierowca · poczekaj na pieszego i przytrzymaj W")
    }
  }
  $("trialPerson").onclick=()=>positionForTrial(true)
  $("trialCar").onclick=()=>positionForTrial(false)
  $("tryCar").onclick=()=>{
    if(mode!=="pause")return
    const [label,x,z,a]=trials[p.vehicle||0]
    map.cancel()
    jump(x,z,a,{x,z,a})
    set("drive")
    toast("Jazda próbna · "+label)
  }
  for (let el of document.querySelectorAll("#touch button, #suitNitro, #suitHyper")) {
    el.onpointerdown = (e) => {
      if(el.id==="suitNitro"||el.id==="suitHyper")e.preventDefault()
      el.setPointerCapture(e.pointerId);
      if(p.onFoot&&el.dataset.code==="Space"&&foot.s.mode!=="jetpack"){if(foot.s.mode==="chute")keys.add("TouchBrake");else foot.action()}
      else if(el.dataset.code)keys.add(el.dataset.code);
    };
    el.onpointerup =
      el.onlostpointercapture =
      el.onpointercancel =
        () => {keys.delete(el.dataset.code);if(el.dataset.code==="Space")keys.delete("TouchBrake")};
  }
  let bars = [];
  for (let i = 0; i < 22; i++)
    bars.push($("tach").appendChild(document.createElement("i")));
  function update(dt,now=performance.now()) {
    if (mode != "drive") return false;
    const pad=controller.current
    clock += dt;
    view.flow?.people?.begin(dt)
    if(p.onFoot){
      foot.update(dt,keys,pad)
      if(!p.onFoot)return true
      sound.update(0,p,mode)
      if(foot.s.suit)map.prepareMini()
      if(clock-lastUpdate>.06){
       lastUpdate=clock;map.update();walking.update()
      }
      return true
    }
    if(p.flying){
      const s=p.flight
      let landed=s.landings
      view.flight.step(dt,foot.braking?new Set(["Space"]):keys,foot.braking?null:pad);airTime+=dt
      foot.checkBrakes();if(p.onFoot)return true
      if(p.winged&&s.finished){
        view.touchdown();sound.touchdown(1.64);toast("Gąsienice na ziemi · W rusza · X startuje")
        return true
      }
      view.online()?.constrain(now)
      view.flow?.people?.driver(dt)
      sound.update(p.rpm,p,mode)
      if(s.landings>landed)sound.touchdown?.(s.landingRate)
      panel.refresh(airTime)
      if(clock-lastUpdate>.078){
       lastUpdate=clock;map.update();panel.location();walking.update()
      }
      return true
    }
    if(clock-driftTime>1.3)$("drift").hidden=true;
    const forward = keys.has("KeyW") || keys.has("ArrowUp") || pad?.rt || false,
      back = keys.has("KeyS") || keys.has("ArrowDown") || pad?.lt || false,
      left = keys.has("KeyA") || keys.has("ArrowLeft"),
      right = keys.has("KeyD") || keys.has("ArrowRight"),
      hand = keys.has("Space") || !!pad?.a,
      nitro = keys.has("ShiftLeft")||keys.has("ShiftRight")||keys.has("Nitro")||!!pad?.fast;
    if (forward || back || left || right || pad?.x || hand || nitro || was) {
      was = true;
      driveTime += dt;
      if (driveTime > 2.65) $("intro").style.opacity = 0;
    }
    const analog=pad?.x||0
    const turn=(right?1:0)-(left?1:0)||analog*(.62+.38*Math.abs(analog))
    if(p.vehicle===3)p.armHeight=clamp((p.armHeight||0)+(Number(keys.has("KeyE"))-Number(keys.has("KeyQ"))||pad?.shoulder||0)*dt*.41,-.119,.32)
    const staging=view.online()?.race.locked()
    distance=physics.update(dt,foot.braking?{forward:p.v<-.45,back:p.v>.45,turn:0,hand:true,nitro:false}:staging?{forward:false,back:false,turn:0,hand:true,nitro:false}:{forward,back,turn,hand,nitro})
    view.online()?.constrain(now)
    view.flow?.people?.driver(dt)
    foot.checkBrakes();if(p.onFoot)return true
    nitroDisplay()
    let v=p.v,speed=Math.abs(v)
    const ratio=transmission(p,speed), gear=p.gear;
    let rpm =
      Math.max(
        870,
        Math.min(
          7200,
          750 + ratio * 6330,
        ),
      ) + (forward||p.injecting ? 175 : 0);
    if(p.hand&&p.throttle>0&&speed>3)rpm=Math.max(rpm,4700+p.skid*1700)
    p.rpm=rpm;
    sound.update(rpm,p,mode);
    if (clock - lastUpdate > 0.078) {
      lastUpdate = clock;
      map.update();walking.update();
      const h=d.nearest(p.x,p.z,false,p.a,p.y),s=h?.s,offRoad=!h||h.d>(s.w/2+.92)**2
      $("damage").hidden=p.damage<.038
      $("damage").style.setProperty("--hit",Math.round(p.damage*100)+"%")
      $("damage").title="Uszkodzenia "+Math.round(p.damage*100)+"%"

      let limit = s?.speed || 30,
        kmh = Math.round(3.6 * speed);
      $("city").textContent = d.nearby(p.x, p.z);
      const rx=p.x-18.3,rz=p.z-338
      const rynek=Math.abs(rx*.95622+rz*.29265)<47&&Math.abs(rz*.95622-rx*.29265)<27
      if(p.zone?.runway)$("city").textContent="Bydgoszcz · EPBY"
      $("road").textContent =p.zone?.ramp?"Skatepark":p.zone?.runway?"Pas 08/26":rynek?"Stary Rynek":
        h && h.d < 230
          ? s.name ||
            [
              "Trasa szybkiego ruchu",
              "Droga główna",
              "Droga główna",
              "Droga miejska",
              "Droga lokalna",
              "Droga dojazdowa",
              "Droga gruntowa",
              "Deptak",
            ][s.cl]
          : "Poza drogą";
      $("limit").textContent = offRoad ? "–" : limit;
      $("limit").style.fontSize = limit > 99 ? "16px" : "";
      $("speed").textContent = kmh;
      $("gear").textContent = v < -0.1 ? "R" : kmh ? gear : "N";
      $("trip").lastElementChild.textContent =
        (distance / 1000).toFixed(1).replace(".", ",") + " km";
      bars.forEach((b, i) =>
        b.classList.toggle("active", i < Math.round((rpm / 7200) * 22)),
      );
    }
    return true;
  }
  function horn(who){
    const range=who?Math.hypot(who.x-p.x,who.z-p.z,who.y-p.y):0
    if(!(who??p).flying)view.flow?.people?.horn(who?.x??p.x,who?.z??p.z,who?.y??p.y)
    sound.horn(range)
  }
  return { update, toast, ground,set,fly,controller,
  forward:()=>keys.has("KeyW")||keys.has("ArrowUp")||keys.has("ShiftLeft")||keys.has("ShiftRight")||keys.has("Nitro")||!!(controller.current?.rt||controller.current?.fast),horn,walk,exercise,resetInput:()=>{keys.clear();foot.stick.clear();walking.reset();lastUpdate=-1;nitroDisplay()},resumeFlight:()=>{panel.start();lastUpdate=-1},personSound:sound.person,
  personImpact(h){
    const speed=h.event.speed
    sound.impact({kind:"pieszy",speed})
    view.bump(Math.min(3.9,h.delta*1.67))
    view.flow?.people?.commotion({...h.event,speed})
    if(speed>15&&!p.flying)view.impact({...h,kind:"pieszy",speed:Math.min(14,speed*.33),x:p.x+h.dx,z:p.z+h.dz})
  },street:sound.street,onlineHit:h=>p.flying?view.flight.onlineHit(h):physics.onlineHit(h),chime:sound.chime,collision:sound.impact,map, reset:physics.reset, physics, mode: () => mode };
}
