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
  const sound=engine(),panel=flightDisplay(d,p)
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
    view.garage.toggle(next==="pause")
    if(mode==="photo"||next==="photo")view.photoOn(next==="photo");
    mode = next;
    $("touch").hidden=mode!=="drive";
    keys.clear();if(!p.flying){p.boost=0;p.injecting=false;nitroDisplay()}
    $("hud").hidden = mode != "drive";
    $("atlas").hidden = mode != "map";
    $("paused").hidden = mode != "pause";
    $("pauseTitle").textContent = p.flying?"Hangar":"Garaż";
    document.activeElement?.blur();
    sound.update(850, p, mode);
  }
  function toast(s) {
    clearTimeout(toastTimer);
    $("intro").style.opacity = 0;
    $("toast").hidden = false;
    $("toast").textContent = s;
    toastTimer = setTimeout(() => ($("toast").hidden = true), 2400);
  }
  const map = cartography(d,p,{toast,jump,set,fly,online:view.online});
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
    if(code==="KeyJ"&&mode==="drive"){
      if(view.online()?.net.active)view.online().signal(0)
      else if(!p.flying)horn()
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
    if(code==="KeyX"&&(p.winged||p.vehicle===3&&!p.flying)){morph();return}
    if (code == "KeyP" || code == "KeyH" || code==="KeyG") {
      set(mode == "pause" ? "drive" : "pause");
      if(code==="KeyH"&&mode==="pause")$("helpList").open=true
      return;
    }
    if(mode==="pause"){view.garage.key(code);return}
    if (mode != "drive") return;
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
    if (code == "KeyF" && document.fullscreenEnabled) {
      if (document.fullscreenElement) document.exitFullscreen();
      else
        document.documentElement
          .requestFullscreen()
          .catch(() => toast("Tryb pełnoekranowy niedostępny"));
    }
    keys.add(code);
  };
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  window.addEventListener("blur", () => {
    keys.clear();
    if (mode == "drive" && (Math.abs(p.v) > 0.2||(p.helicopter||p.winged)&&!p.flight.onGround)) set("pause");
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
  $("tryCar").onclick=()=>{
    if(mode!=="pause")return
    const [label,x,z,a]=trials[p.vehicle||0]
    map.cancel()
    jump(x,z,a,{x,z,a})
    set("drive")
    toast("Jazda próbna · "+label)
  }
  for (let el of document.querySelectorAll("#touch button")) {
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId);
      if(el.dataset.code)keys.add(el.dataset.code);
    };
    el.onpointerup =
      el.onlostpointercapture =
      el.onpointercancel =
        () => keys.delete(el.dataset.code);
  }
  let bars = [];
  for (let i = 0; i < 22; i++)
    bars.push($("tach").appendChild(document.createElement("i")));
  function update(dt,now=performance.now()) {
    if (mode != "drive") return false;
    clock += dt;
    view.flow?.people?.begin(dt)
    if(p.flying){
      const s=p.flight
      let landed=s.landings
      view.flight.step(dt,keys);airTime+=dt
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
       lastUpdate=clock;map.update();panel.location()
      }
      return true
    }
    if(clock-driftTime>1.3)$("drift").hidden=true;
    const forward = keys.has("KeyW") || keys.has("ArrowUp"),
      back = keys.has("KeyS") || keys.has("ArrowDown"),
      left = keys.has("KeyA") || keys.has("ArrowLeft"),
      right = keys.has("KeyD") || keys.has("ArrowRight"),
      hand = keys.has("Space"),
      nitro = keys.has("ShiftLeft")||keys.has("ShiftRight")||keys.has("Nitro");
    if (forward || back || left || right || hand || nitro || was) {
      was = true;
      driveTime += dt;
      if (driveTime > 2.65) $("intro").style.opacity = 0;
    }
    let turn=(right?1:0)-(left?1:0)
    if(p.vehicle===3)p.armHeight=clamp((p.armHeight||0)+(Number(keys.has("KeyE"))-Number(keys.has("KeyQ")))*dt*.41,-.119,.32)
    const staging=view.online()?.race.locked()
    distance=physics.update(dt,staging?{forward:false,back:false,turn:0,hand:true,nitro:false}:{forward,back,turn,hand,nitro})
    view.online()?.constrain(now)
    view.flow?.people?.driver(dt)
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
      map.update();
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
  return { update, toast, ground,set,fly,horn,street:sound.street,onlineHit:h=>p.flying?view.flight.onlineHit(h):physics.onlineHit(h),chime:sound.chime,collision:sound.impact,map, reset:physics.reset, physics, mode: () => mode };
}
