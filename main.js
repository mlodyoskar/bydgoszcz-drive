import {handheld,compact,yieldFrame,frameScale} from "./device.js"
import {airstream} from "./sokol-air.js"
import {rangeProbe} from "./coatProbe.js"
import {cityTour} from "./labTour.js"
import {automaticResolution,renderScale} from "./resolution.js"
import {reversingView} from "./chase.js"
import {onFoot} from "./foot/driver.js"
import {startFromView,arrivalMessage} from "./approaches.js"
import {marketView} from "./marketView.js"
import {legendTarget} from "./twardowski.js"
import {pedestrians} from "./people/crowd.js"
import {peopleView} from "./people/render.js"
import {onlineDrive} from "./net/drive.js"
import {createFlight} from "./flight.js"
import {runwayScenery} from "./runway.js"
import {cityView} from "./panorama.js"
import {showroomView} from "./showroomView.js"
import {weather} from "./weather.js"
import {daylight} from "./sun.js"
import {optics} from "./optics.js"
import {photographer} from "./photo.js"
import {resources} from "./assets.js"
import {effects} from "./effects.js"
import {terrain} from "./terrain.js"
import { traffic } from "./traffic.js";
import { specials } from "./places.js";
import { game } from "./game.js";
import * as T from "three";
import { vec, clamp, damp, lerp, near } from "./util.js";
import { sky } from "./sky.js";
import { createData, pois } from "./data.js";
import { makeCar } from "./car.js";
import { world } from "./world.js";
const $ = (id) => document.getElementById(id);
async function init() {
  const files=await resources()
  const progress=text=>{const el=document.querySelector("#load p");if(el)el.textContent=text;return yieldFrame()}
  if(handheld)await progress("Przygotowywanie ulic i budynków…")
  const d=createData(files.world,files)
  if(handheld){
    for(const key of ["roofs","wood","props","curbs","furniture","addresses"])delete files[key]
    await progress("Odtwarzanie terenu…")
  }
  terrain(d,files)
  for(const key of Object.keys(files))delete files[key]
  if(handheld)await progress("Przygotowywanie oświetlenia…")
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(54, innerWidth / innerHeight, 0.125, 1950);
  const windowView=marketView(camera),reversing=reversingView(d)
  const renderer = new T.WebGLRenderer({
    canvas: $("view"),
    antialias: !handheld,
    powerPreference: "high-performance",
  });
  const post=optics(renderer),stream=airstream(scene,renderer)
  let mode=0
  const resolution=automaticResolution()
  const heavy=post.options.enabled
  if(handheld){post.options.enabled=false;post.options.samples=0}
  function selectQuality(i){
    mode=i
    post.options.enabled=heavy&&i!==1&&(!handheld||!compact&&i>=2)
    post.options.samples=handheld||i===1?0:4
    resize()
  }
  const resize = () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    resolution.reset(frameScale(renderScale(mode,innerWidth,innerHeight,devicePixelRatio),mode,innerWidth,innerHeight))
    applyScale()
  }
  function applyScale(){
    renderer.setDrawingBufferSize(innerWidth,innerHeight,resolution.scale)
    const el=$("renderPixels")
    el.textContent=$("view").width+" × "+$("view").height
    el.title=resolution.scale<resolution.target?"Auto tymczasowo obniżyło rozdzielczość":"Rozdzielczość renderowania"
  };
  resize();
  window.addEventListener("resize", resize);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  scene.background = new T.Color(0xcfddef);
  scene.fog = new T.FogExp2(0xd3e0ee, 0.00225);
  const sunDir = vec(0.91, 0.56, -0.39).normalize();
  const air=sky(scene,sunDir,renderer);
  const sun=daylight(scene,sunDir)
  const {light}=sun
  const target = new T.WebGLCubeRenderTarget(handheld?96:256, {
    type: handheld?T.UnsignedByteType:T.HalfFloatType,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  });
  const probe = new T.CubeCamera(0.35, 1300, target);
  const localProbe=rangeProbe(target.texture)
  post.options.env=target.texture;
  const car = makeCar(target.texture);
  scene.add(car.root);
  if(handheld)await progress("Przygotowywanie materiałów…")
  let world3d = world(scene, d, target.texture);
  const airport=runwayScenery(scene,d,world3d.materials.mat)
  const panorama=cityView(scene,d,world3d,camera)
  let player = { x: 93.7, z: 166, a: -2.863, v: 0, steer: 0, acc: 0 };
  specials(scene, world3d.materials.mat,d);
  const fx=effects(scene,d,player);
  const flow = traffic(scene, d, world3d.materials, player);
  let ca = player.a,
    cam = 0,
    orbit = 0,
    pitch = 0,
    zoom = 0,
    drag = false, lookTime=0,
    intro = true, lift=0,
    online,gamepad,foot,shock=0,grade=0,alt=null;
  let oldX = Infinity,
    oldZ = Infinity,
    prev = performance.now(),
    time = 0,
    lastEnv = -999;
  const crowd=flow.people=pedestrians({d,flow,player,signalClock:world3d.materials.signalClock,view:peopleView(scene,camera),
    impact(w,h,own){
      const energy=h.event.speed
      if(energy<1.6)return
      const attenuation=own?1:1/(1+Math.hypot(w.x-player.x,w.z-player.z)*.27)
      gamepad?.collision({kind:"pieszy",speed:energy*attenuation})
      if(own){
        shock=Math.max(shock,Math.min(.46,h.delta*.125))
        if(energy>15&&!player.flying)car.dent(player,{kind:"pieszy",dx:h.dx,dz:h.dz,nx:h.nx,nz:h.nz,speed:Math.min(14,energy*.33)})
      }
    }
  })
  if(handheld)await progress("Przygotowywanie pojazdów…")
  const flight=createFlight({
    scene,d,player,car,env:target.texture,
    toast:s=>gamepad?.toast(s),
    impact:h=>{gamepad?.collision(h);fx.impact(h);shock=1}
  })
  const conditions=weather({renderer,scene,sun,air,world:world3d,post,d,car,p:player,refresh:()=>{oldX=Infinity}})
  function relight(){
    const save=camera.clone(),visible=car.root.visible,jetVisible=flight.root.visible;
    const name=conditions.next()
    render(0)
    camera.copy(save);car.root.visible=visible;flight.root.visible=jetVisible
    return name
  }
  const photo=photographer({footWorld:()=>foot.motion.world,crowd,relight,flight,panorama,conditions,post,sun,d,p:player,camera,renderer,car,scene,light,sunDir,world:world3d,canvas:$("view"),resize})
  const garage=showroomView({player,d,car,camera,quality:selectQuality,conditions,render,
    fly:options=>gamepad.fly(options,true),restore
  })
  foot=onFoot({scene,env:target.texture,d,camera,player,car,flight,flow,garage,fx,getGame:()=>gamepad,online:()=>online,jump,
    change(on){
      windowView.reset(false)
      intro=drag=false;lift=orbit=zoom=pitch=shock=grade=cam=0
      alt=null;ca=player.a;oldX=Infinity;reversing.reset()
      camera.up.set(0,1,0)
      camera.fov=52
      if(!player.flying&&!on)panorama.hide()
      garage.redraw()
    }
  })
  function launchFlight(options={}){
    foot.detach()
    windowView.reset(false)
    drag=false;pitch=zoom=orbit=lift=shock=0
    intro=false;cam=0;alt=null;oldX=Infinity
    car.driver.mode(false);fx.reset()
    player.air=false
    online?.net.teleport()
    flight.start(online?online.launchSite(options):options)
    car.root.visible=false;garage.aero(true)
    const {x,z,flight:f}=player
    airport.update(x,z,true)
    if(!options.winged)world3d.update(x,z,true,f.agl)
    panorama.update(x,z,f.agl,true)
    if(!options.winged)flow.update(0,true)
    return f
  }
  function touchdown(){
    flight.stop()
    panorama.hide()
    garage.aero(false)
    camera.up.set(0,1,0)
    ca=player.a;alt=null;grade=0;lift=0;intro=false;orbit=pitch=zoom=0;reversing.reset()
    car.root.visible=true;oldX=Infinity
    gamepad.physics.land()
    gamepad.ground(true)
    car.step(player,0)
  }
  function restore(){
    if(player.onFoot){foot.restore();return}
    if(!flight.active)return
    const {x,z,a}=player
    let q={x,z,a}
    if(!player.flight.onGround||!d.surface(x,z).runway||!d.clearPose(q))
      q=d.safe(x,z,{a})||d.destination(pois[21])
    jump(q.x,q.z,q.a,q)
  }
  function jump(x, z, a,arrival) {
    foot?.detach()
    online?.net.teleport()
    windowView.reset(arrival?.show)
    if(arrival?.show){cam=0;zoom=0;camera.fov=52}
    if(flight.active){
      flight.stop();panorama.hide()
      gamepad?.ground()
      garage.aero(false)
      camera.up.set(0,1,0);camera.fov=52;cam=0;zoom=0
      car.root.visible=true
    }
    world3d.update(x,z,true)
    if(arrival&&!d.clearPose(arrival,arrival.approach?0:4)){
      const q=d.safe(x,z,{a})
      if(q){
       if(Math.hypot(x-q.x,z-q.z)>45)world3d.update(q.x,q.z,true)
       arrival=q
       x=q.x;z=q.z;a=q.a
      }
    }
    let level=arrival?.s?(arrival.s.y!=null?d.deckY(arrival.s,x,z):d.ground(x,z)):Infinity
    Object.assign(player, {site:arrival?.site, x, z, a, v: 0, steer: 0, acc: 0 });
    ca = a;reversing.reset()
    shock=0;alt=null;grade=0;
    gamepad?.reset(level);
    if(!gamepad)player.y=d.surface(x,z).y
    orbit = cam>=2?0:arrival?.orbit||0;
    intro = !!orbit; lift=arrival?.lift||0;
    pitch = 0;
    oldX = Infinity;
    flow.update(0, true);
  }
  function render(dt) {
    windowView.restore()
    const { x, z, a, v } = player;
    lookTime=Math.max(0,lookTime-dt)
    if(!drag&&!lookTime&&pitch) pitch=Math.abs(pitch)<.002?0:damp(pitch,0,dt*5.2)
    const floor=player.y,flying=flight.active,walking=player.onFoot,agl=walking?foot.s.agl:player.flight?.agl||0
    const high=walking&&(agl>38||foot.s.mode==="jetpack"&&agl>9||foot.s.mode==="chute"||foot.s.mode==="freefall")
    camera.near=flying?(cam===2?.083:cam===3?.31:.637):.125
    camera.far=flying?15200:1950
    world3d.wrecks.step(dt,player)
    fx.update(dt,renderer.domElement.height)
    shock*=Math.exp(-dt*6.2)
    airport.update(x,z,player.flying||high)
    world3d.update(x,z,false,agl)
    if(flying||high)panorama.update(x,z,agl)
    else panorama.drive(x,z)
    world3d.materials.signalClock.value=online?.net.sharing?(online.net.now()*.001)%3200:time
    post.options.rainTime=time;air.wind.value=time;world3d.materials.wind.value=time;world3d.materials.focus.value.set(x,floor+1,z)
    const packDraft=walking&&foot.s.mode==="jetpack"&&agl<10
    world3d.materials.rotorDraft.value.set(x,floor+(packDraft?.98:1.433),z,
      packDraft?-foot.s.thrust:player.helicopter&&agl<32?(player.rotor??0)**2:0)
    world3d.materials.water.uniforms.time.value = time;
    function waterContact(){
      const swimmers=[]
      if(walking&&(foot.s.wet||foot.s.impact||foot.s.mode==="jetpack"&&agl<10)){
        const {x,y,z,a,vx,vy,vz,wet,impact,mode,depth,pitch,bank,thrust,boost}=foot.s
        swimmers.push({id:0,x,y,z,a,vx,vy,vz,wet,impact,mode,depth,anchors:foot.avatar?.anchors,
          agl,pitch,bank,thrust,boost,nozzles:mode==="jetpack"?foot.jetpack?.nozzles:null})
      }
      if(online?.net.sharing)for(const slot of online.cars.slots.values()){
        const q=slot.p
        if(q?.onFoot&&(q.wetFeet||q.mode==="jetpack"&&q.agl<10)){
          swimmers.push({...q,wet:q.wetFeet,impact:0,anchors:slot.model?.anchors,
            nozzles:q.mode==="jetpack"?slot.model?.nozzles:null})
        }
      }
      world3d.materials.water.userData.swimmer?.(scene,d,time,swimmers.length?swimmers:null)
      if(walking)foot.s.impact=0
    }
    if(!walking)waterContact()
    sun.update(x,floor,z,!isFinite(oldX))
    conditions.update(x,floor,z,time)
    if(!flying&&!walking){
    car.root.position.set(x, floor+.007, z);
    car.root.rotation.set(player.pitch,-a,player.bank,"YXZ");
    }
    if (
      !isFinite(oldX) ||
      (Math.hypot(x - oldX, z - oldZ) > 12 && time - lastEnv > 0.47)
    ) {
      const wasJet=flight.root.visible,wasWalking=foot.rig.visible
      foot.rig.visible=false
      flight.root.visible=false
      probe.position.set(x, floor+1.43, z);
      car.root.visible = false;
      world3d.materials.water.visible = false;
      const autoShadows=renderer.shadowMap.autoUpdate,autoWorld=scene.matrixWorldAutoUpdate
      renderer.shadowMap.autoUpdate=false
      if(!Number.isFinite(oldX))renderer.shadowMap.needsUpdate=true
      world3d.materials.glazing.value=null
      world3d.materials.eye.value.copy(probe.position)
      if(online)online.cars.root.visible=false
      const showCrowd=crowd.view.root.visible
      crowd.view.root.visible=false
      // All six faces sample one instant. Update transforms and any dirty
      // directional shadows once, then release the scene to the main view.
      try{
        if(autoWorld)scene.updateMatrixWorld()
        scene.matrixWorldAutoUpdate=false
        localProbe.cityOrigin.value.copy(probe.position)
        localProbe.capturing.value=1
        probe.update(renderer,scene)
      }finally{
        localProbe.capturing.value=0
        scene.matrixWorldAutoUpdate=autoWorld
        renderer.shadowMap.autoUpdate=autoShadows
        crowd.view.root.visible=showCrowd
        if(online)online.cars.root.visible=true
        flight.root.visible=wasJet;foot.rig.visible=wasWalking
        world3d.materials.glazing.value=target.texture
        world3d.materials.water.visible=true
      }
      oldX = x;
      oldZ = z;
      lastEnv = time;
    }
    let parked=garage.active()
    post.options.suit=null
    document.body.classList.toggle("pilot",flying&&cam===2)
    if(walking){
      post.options.body=null;post.options.boost=foot.s.suit&&!parked&&!photo.active()?foot.s.boost*clamp((foot.s.speed-43)/47,0,.81):0
      if(foot.s.suit&&!parked&&!photo.active())post.options.suit=foot.s
      foot.render(dt,time,parked)
      windowView.update(legendTarget(d),!parked&&foot.s.mode==="idle"&&!foot.view.manual&&!photo.active())
      waterContact()
      camera.updateProjectionMatrix()
      crowd.view.refocus?.(camera)
      if(agl<120)world3d.materials.water.userData.reflect(renderer,scene,camera,d,time)
      const droplets=stream(post.options.suit,dt,player.raining)
      post.draw(scene,camera)
      if(droplets)droplets.visible=false
      return
    }
    if(flying){
      car.root.visible=false
      post.options.body=null;post.options.boost=photo.active()||parked?0:player.boost*.614*clamp(v/114,0,1)
      if(!drag&&!lookTime)orbit=damp(orbit,0,dt*3.1)
      flight.render(dt,time,camera,{cam,orbit,pitch,zoom,parked,photo:photo.active()})
      if(parked)garage.pose()
      camera.updateProjectionMatrix()
      crowd.view.refocus?.(camera)
      if(agl<120)world3d.materials.water.userData.reflect(renderer,scene,camera,d,time)
      post.draw(scene,camera)
      return
    }
    car.root.visible = parked||cam !== 3;
    if(car.driver.inside()!==(cam===2&&!parked))car.driver.mode(cam===2&&!parked)
    car.driver.step(player,time)
    car.nitro(player,time,parked)
    post.options.boost=parked||photo.active()?0:(player.boost||0)*clamp(Math.abs(player.v)/29,0,1)
    car.wipe(!!player.raining,time)
    post.options.body=cam===2&&!parked?car.body:null

    let targetAngle=a-clamp(player.slip,-1.05,1.05)*Math.min(.5,Math.abs(v)*.043)
    const delta=Math.atan2(Math.sin(targetAngle-ca),Math.cos(targetAngle-ca))
    ca=damp(ca,ca+delta,dt*(player.recoil>0?4.7:7.7));
    const reverse=reversing.turn(player,dt,gamepad?.forward(),drag||lookTime>0||parked)
    const crossing=cam<2?Math.abs(Math.sin(reverse)):0
    if (Math.abs(v) > 0.32) intro = false;
    if (!intro)lift=damp(lift,0,dt*4.5);
    if (!drag && !lookTime && !intro) orbit = damp(orbit, 0, dt * 3.1);
    let angle = (cam >= 2 ? a : ca+reverse) + orbit,
      dx = Math.sin(angle),
      dz = -Math.cos(angle);
    const crawler=car.spec.id===3
    let distance = cam == 1 ? (crawler?14:10) : cam >= 2 ? -0.31 : crawler?10.13:7.17;
    const narrow=cam===0?clamp((.78-innerWidth/innerHeight)*4,0,1):0
    if (cam < 2) distance += zoom+post.options.boost*.658+car.spec.ride*.93+narrow*2.67+crossing*(.96+narrow*1.76);
    const y = crawler?(cam===1?7.51:cam>=2?2.43:4.41):(cam == 1 ? 5 : cam >= 2 ? 1.31 : 2.88)+car.spec.ride*(cam===0?1.72:1);
    grade=alt==null?player.pitch:damp(grade,player.pitch,dt*6.1)
    alt=alt==null?floor:damp(alt,floor,dt*(cam>=2?38:14))
    alt=clamp(alt,floor-.31,floor+.31)
    let slope=Math.tan(grade)*Math.cos(a-angle)*(cam<2&&(player.air||player.zone?.ramp)?.31:1)
    let altitude=y+pitch+alt-slope*distance*.83+crossing*.56
    if(cam<2)altitude=Math.max(altitude,d.ground(x-dx*distance,z-dz*distance)+1.08);
    if (cam < 2)
      for (let k = 1.5; k < distance + 0.54; k += 0.43) {
        if (d.blocking(x - dx * k, z - dz * k)) {
          distance = Math.max(1.37, k - 0.55);
          altitude = Math.max(alt+3.45, altitude);
          break;
        }
      }
    if(cam<2&&!parked)distance=reversing.roomBehind(distance,dt)
    if(cam<2&&Number.isFinite(d.ceiling(x,z,floor,4.2))){
     // The lens must stay under an arcade even while crossing its threshold.
     altitude=Math.min(altitude,Math.max(floor+1.64,d.ceiling(x,z,floor,4.2)-.35))
    }
    if(cam<2){
      for(let j=0;j<=4;j++){
       let s=distance*(1-j*.172), h=d.ceiling(x-dx*s,z-dz*s,floor-slope*s,4.2)
       if(h>floor+1.62)altitude=Math.min(altitude,h-.34)
      }
    }
    camera.position.set(x - dx * distance+shock*.12*Math.sin(time*73),
      altitude+shock*.112*Math.sin(time*85)+player.bump*.45,z - dz * distance+shock*.15*Math.sin(time*107));
    camera.lookAt(
      x + dx * (cam >= 2 ? 12 : 3.0) + (intro ? dz * 0.38 : 0),
      alt+(crawler?.832:car.spec.ride)+(cam >= 2 ? .84+slope*12 : .74+slope*2.35+lift-narrow*.29),
      z + dz * (cam >= 2 ? 12 : 3.0) - (intro ? dx * 0.38 : 0),
    );
    camera.rotateZ(clamp(player.lat*.00098,-.024,.024)+shock*.017*Math.sin(time*57))
    camera.fov = damp(
      camera.fov,
      (cam >= 2 ? 66 : crawler?48:52) + Math.min(Math.abs(v) * 0.23, cam===2?3:9)+post.options.boost*(cam>=2?2.54:5.74),
      dt * 6,
    );
    windowView.update(legendTarget(d),intro&&cam===0&&!parked&&!drag&&!photo.active())
    if(parked)garage.pose();
    else if(cam===2){
       car.driver.view(camera,player,orbit,pitch,shock)
    }
    camera.updateProjectionMatrix();
    crowd.view.refocus?.(camera,!parked&&cam===2)
    if(!parked&&cam===2)car.driver.rearView(renderer,scene,time,player)
    world3d.materials.water.userData.reflect(renderer,scene,camera,d,time)
    post.draw(scene, camera);
  }
  jump(player.x, player.z, player.a);
  intro = true;
  orbit = -0.59;
  gamepad = game(d, player, jump, {
    flow,garage,conditions,foot,flight,launchFlight,restore,touchdown,watchWindow:()=>windowView.reset(true),online:()=>online,photoOn(on){drag=false;photo.toggle(on,time)},photo,
    look(dt,x,y,behind){
      if(drag||player.onFoot)return
      intro=false;lookTime=.36
      orbit=behind?Math.PI:Math.atan2(Math.sin(orbit+x*dt*3.27),Math.cos(orbit+x*dt*3.27))
      pitch=clamp(pitch+y*dt*4.63,-1.25,4.6)
    },
    bump:v=>shock=Math.min(1.02,v*.099),
    onLanding:world3d.wrecks.onLanding,
    impact:(h)=>{
      if(h.fragile){world3d.wrecks.impact(h,player);online?.broken(h);crowd.commotion(h)}
      fx.impact(h);car.dent(player,h)
      shock=Math.max(shock,Math.min(1.48,h.speed*(h.fragile?.032:.054)))
    },
    repair:()=>{car.repair();fx.reset();shock=0},
    switch: () => {
      if(player.onFoot){gamepad.toast(foot.view.next());return}
      cam = (cam + 1) % 4;
      reversing.clearLimit();
      intro = false;
      zoom = 0;
      pitch = 0;
      orbit = 0;
      gamepad.toast(
        player.winged?["Za koparko-samolotem","Szeroki kadr","W kabinie","Widok z przodu"][cam]:player.helicopter?["Za helikopterem","Szeroki kadr","W kabinie","Kamera pod kadłubem"][cam]:flight.active?["Za odrzutowcem","Szeroki kadr","W kokpicie","Widok z dziobu"][cam]:player.vehicle===3?["Za koparką","Kamera oddalona","W kabinie","Widok z przodu"][cam]:["Kamera pościgowa", "Kamera oddalona", "Za kierownicą", "Kamera na masce"][cam],
      );
    },
  });
  online=onlineDrive({scene,d,fx,env:target.texture,player,camera,garage,gamepad,conditions,jump,flow,pois,foot,wrecks:world3d.wrecks,switchScenery:world3d.switchScenery})
  world3d.wrecks.onSecondary(h=>{
    online.broken(h)
    crowd.commotion(h)
    gamepad.collision(h)
  })
  let rx, ry, ra, rp;
  $("view").onpointerdown = (e) => {
    if(photo.active())return;
    if(player.onFoot){foot.view.grab(e);$("view").setPointerCapture(e.pointerId);return}
    drag = true;
    intro = false;
    rx = e.clientX;
    ry = e.clientY;
    ra = orbit;
    rp = pitch;
    $("view").setPointerCapture(e.pointerId);
  };
  $("view").onpointermove = (e) => {
    if(player.onFoot){foot.view.move(e);return}
    if (drag) {
      orbit = ra + (e.clientX - rx) * 0.007;
      pitch = clamp(rp + (e.clientY - ry) * 0.018, -1.25, 4.6);
    }
  };
  $("view").onpointerup = $("view").onpointercancel = () => {
    drag = false;
    foot.view.release();pitch = 0;
  };
  $("view").onwheel = (e) => {
    if(photo.active())return;
    if(player.onFoot){foot.view.dolly(e.deltaY);return}
    windowView.reset(false)
    zoom = clamp(zoom + e.deltaY * 0.005, -1.5, 5);
  };
  function frame(now) {
    const elapsed=now-prev
    let dt = clamp(elapsed / 1000, 0, 0.06);
    prev = now;
    gamepad.controller.poll(dt,now)
    garage.step()
    if(photo.active())photo.step(dt,time,gamepad.controller.current)
    online.step(now,dt,time)
    const redraw=gamepad.update(dt,now)
    // Resizing discards the drawing buffer. Do this before drawing the
    // new frame so the compositor never sees an empty city for one tick.
    if(mode===0 && resolution.step(elapsed,redraw && !document.hidden && gamepad.mode()==="drive"))applyScale()
    if (redraw) {
      time+=dt
      flow.update(dt);
      if(player.onFoot)foot.after(dt)
      else if(!flight.active)car.step(player,dt);
      render(dt);
      gamepad.street(crowd.walkers,camera,player,cam===2)
      online.after(now)
    }
    requestAnimationFrame(frame);
  }
  if(handheld)await progress("Uruchamianie widoku 3D…")
  const opening=startFromView(d,pois,location.hash)
  if(location.hash==="#sokol")$("suitTrial").click()
  else if(opening){
    const {point,pose}=opening
    jump(pose.x,pose.z,pose.a,pose)
    gamepad.toast(arrivalMessage(point))
  }
  cityTour(gamepad,conditions,foot.view)
  gamepad.update(0);
  const detachPreview=handheld?()=>{}:world3d.wrecks.prime(),detachRunway=handheld?()=>{}:airport.prepare()
  try{render(0)}finally{detachRunway();detachPreview()}
  prev=performance.now()
  $("load").remove();
  window.ready = true;
  if(handheld)window.__driveLoaded?.()
  if (location.hash === "#diagnostyka")
    window.test = {
      jump,launchFlight,flight,foot,online,crowd,airport,panorama,photo,post,sun,air,conditions,garage,renderer,flow,gamepad,world3d,scene,camera,car,render,
      d,
      player,
      pois,
      turn: (q) => {
        intro = true;
        orbit = q;
      },
      setCam: (c) => (cam = c),
      go: (i) => {
        let p = pois[i],
          q = d.destination(p);
        jump(q.x, q.z, q.a,q);
      },
    };
  requestAnimationFrame(frame);
}
init().catch((err) => {
  console.error(err.stack);
  const load=$("load")
  if(!load)return
  if(!handheld||!window.__driveBundle&&!window.__driveLoaded){load.textContent=err.message;return}
  window.__driveBundle?.clear()
  delete window.__driveBundle
  const p=load.querySelector("p")
  p.textContent=/^(Niepełne|Pokój|Przerwano)/.test(err.message)?err.message:"Nie udało się uruchomić gry. Spróbuj w trybie oszczędnym."
  load.querySelector(".loader")?.remove()
  const retry=document.createElement("button")
  retry.textContent="Wróć do zaproszenia"
  retry.onclick=()=>location.reload()
  p.after(retry)
});
