// Run from the game directory after npm run build. This test never opens
// an HTTP page. A genuinely separate window drives into the first player's
// character. Neither the impact nor its outcome is injected by the test.
const assert=require("node:assert/strict")
const path=require("node:path")
const {pathToFileURL}=require("node:url")
const {chromium}=require("playwright-core")
const url=pathToFileURL(path.resolve(process.argv[2]||"Bydgoszcz-Drive.html")).href
async function verify(){
 const browser=await chromium.launch({channel:"chrome",headless:true,
  args:["--disable-backgrounding-occluded-windows","--disable-renderer-backgrounding"]})
 try{
  const c=await browser.newContext({viewport:{width:1360,height:840},deviceScaleFactor:1})
  await c.addInitScript(()=>Object.defineProperty(navigator,"getGamepads",{value:()=>[]}))
  const errors=[],network=[]
  c.on("request",r=>{if(/^https?:/.test(r.url()))network.push(r.url().slice(0,200))})
  c.on("page",p=>{
   p.on("pageerror",err=>errors.push(err.message))
   p.on("websocket",w=>network.push(w.url()))
   p.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,200))})
  })
  const p=await c.newPage()
  c.setDefaultTimeout(14500)
  const click=(id,page=p)=>page.locator("#"+id).click()
  const key=(value,page=p)=>page.keyboard.press(value)
  const ready=page=>page.waitForFunction(()=>window.ready,null,{timeout:85000})
  const mode=value=>p.waitForFunction(m=>test.player.onFoot&&test.foot.s.mode===m,value)
  const waitCar=()=>p.waitForFunction(()=>!test.player.onFoot&&!test.player.flying)
  const pair=async(page,role)=>{
   await key("g",page);await click("impactTrial",page);await click("trial"+role,page)
  }
  await p.goto(url+"#diagnostyka",{timeout:85000});await ready(p)
  for(const digit of ["1","2","3","6","4","5"]){
   await key(digit);await p.waitForTimeout(256)
   await key("f");await mode("idle")
   assert(await p.evaluate(()=>test.foot.available))
   await key("f");await p.waitForFunction(()=>!test.player.onFoot)
   assert.equal(await p.evaluate(()=>!!test.player.flying),digit==="4"||digit==="5")
  }
  console.log("Passed ground exit and re-entry for all six vehicles.")
  await key("1")
  await key("m");await p.locator('#tabs [data-view="5"]').click()
  await p.locator('#list button').filter({hasText:"Wysepka na Brdzie"}).first().click()
  await click("footJump");await mode("idle")
  await p.keyboard.down("w");await mode("wade");await mode("swim");await p.waitForTimeout(630)
  await p.keyboard.up("w")
  await p.keyboard.down("s");await mode("wade");await mode("walk");await p.keyboard.up("s");await mode("idle")
  await p.waitForFunction(()=>{const s=test.foot.s;return Math.cos(s.a-test.foot.view.yaw)>.999&&Math.cos(s.a)<-.998})
  await key("Space");await mode("jump");await mode("idle")
  console.log("Passed map, shallows, swim, automatic half-turn, return to shore and jump.")
  await key("m");await p.locator('#tabs [data-view="5"]').click()
  await p.locator('#list button').filter({hasText:"Spacer po Górzyskowie"}).first().click()
  await click("highJump");await mode("freefall")
  await p.waitForFunction(()=>test.foot.s.target&&!document.getElementById("dropPin").hidden)
  assert(await p.evaluate(()=>test.foot.s.agl>900&&test.foot.s.target.x< -1400))
  await p.setViewportSize({width:320,height:621});await p.waitForTimeout(117)
  assert(await p.evaluate(()=>{
   const v=document.getElementById("vehicleAction").getBoundingClientRect()
   const n=document.getElementById("nav").getBoundingClientRect()
   return v.right<=n.left||v.bottom<=n.top||n.bottom<=v.top
  }))
  await p.keyboard.down("Shift")
  await p.waitForFunction(()=>test.foot.s.dive>.93)
  await p.keyboard.up("Shift")
  await key("j");await mode("jetpack")
  await p.waitForFunction(()=>test.foot.jetpack?.root.visible&&!test.foot.canopy.root.visible&&Math.abs(test.foot.s.vy)<.28)
  assert(await p.evaluate(()=>test.foot.s.target&&!document.getElementById("nav").hidden))
  await key("f");await mode("chute")
  await p.waitForFunction(()=>test.foot.s.open===1)
  await click("cancel")
  await p.waitForFunction(()=>!test.foot.s.target&&document.getElementById("dropPin").hidden)
  await p.setViewportSize({width:1360,height:840})
  console.log("Passed map skydive, live marker, small display and navigation cancellation.")
  await key("g");await click("jetTrial");await mode("jetpack")
  await p.waitForFunction(()=>test.foot.s.agl>1.3&&Math.abs(test.foot.s.vy)<.04)
  await p.keyboard.down("Space");await p.keyboard.down("Shift")
  await p.waitForFunction(()=>test.foot.s.vy>12&&test.foot.s.agl>8)
  await p.keyboard.up("Space");await p.keyboard.up("Shift")
  await p.keyboard.down("x");await mode("idle");await p.keyboard.up("x")
  await key("g");await click("riverTrial");await mode("swim")
  await click("jetToggle");await mode("jetpack")
  await p.waitForFunction(()=>test.foot.s.agl>1.35)
  await key("j");await mode("swim")
  console.log("Passed dive, jetpack, air braking, launch from water, turbo ascent, ground and water landings.")
  await key("g");await click("skyTrial")
  await key("f");await mode("freefall");await key("Space");await mode("chute")
  await p.waitForFunction(()=>test.foot.s.open===1&&Math.abs(test.foot.s.vy)<5)
  await key("Space");await mode("freefall")
  await p.waitForFunction(()=>test.foot.s.open===0&&test.foot.s.vy< -15)
  assert.equal(await p.evaluate(()=>test.foot.canopy.root.children[1].visible),false)
  await click("vehicleAction");await mode("chute")
  await p.waitForFunction(()=>test.foot.s.open===1&&test.foot.s.vy> -4)
  assert.equal(await p.evaluate(()=>test.foot.canopy.root.children[1].visible),true)
  await key("r");await waitCar()
  await key("g");await click("impactTrial")
  await mode("ragdoll");await mode("recover");await mode("idle")
  console.log("Passed helicopter canopy, return, unassisted recovery from traffic.")
  await key("r");await waitCar()
  await key("o");await click("mpCreate")
  const popup=c.waitForEvent("page")
  await click("mpCopy")
  const other=await popup
  await ready(other)
  await p.waitForFunction(()=>test.online.net.peers.size===2)
  await other.locator('#mp').waitFor({state:"hidden"})
  await p.waitForTimeout(580)
  await pair(p,"Person");await pair(other,"Car")
  await p.waitForFunction(()=>{
    const x=test.online.net.peers.get(2).track.last
    return x&&Math.abs(Math.hypot(test.player.x-x.x,test.player.z-x.z)-24)<.1
  })
  await other.keyboard.down("w")
  await mode("ragdoll");await other.keyboard.up("w")
  await p.waitForFunction(()=>test.online.net.peers.get(2).track.last.v>9)
  await mode("recover");await mode("idle")
  const gap=await p.evaluate(()=>{
   const x=test.online.net.peers.get(2).track.last
   return Math.hypot(test.player.x-x.x,test.player.z-x.z)
  })
  assert(gap>3)
  await key("g",other);await click("skyTrial",other)
  await key("f",other);await key("Space",other)
  const relay=(m,f)=>p.waitForFunction(([m,f])=>{
    const peer=test.online.net.peers.get(2).track.last
    return peer?.mode===m&&peer.open===f
  },[m,f])
  await relay("chute",1)
  await key("Space",other);await relay("freefall",0)
  await key("Space",other);await relay("chute",1)
  await key("Space",other);await other.keyboard.down("Shift")
  await p.waitForFunction(()=>test.online.net.peers.get(2).track.last?.dive>.8)
  await key("j",other);await relay("jetpack",0)
  await other.keyboard.down("Space")
  await p.waitForFunction(()=>{
    const z=test.online.net.peers.get(2).track.last
    return z.thrust>.48&&z.boost>.72&&z.vy>7
  })
  await other.keyboard.up("Space");await other.keyboard.up("Shift")
  await key("f",other);await relay("chute",1)
  console.log("Passed fold, renewed free fall, dive, reopening and jetpack synchronization.")
  // Both players move over the river so that the remote pilot can be
  // inspected at full detail before flying beyond the horizon.
  await key("g");await click("riverTrial")
  await key("g",other);await click("suitTrial",other)
  await p.waitForFunction(()=>{
    const remote=test.online.cars.slots.get(2)
    return remote?.p?.suit&&remote.model?.mesh.getObjectByName("Brda Aero · Sokół")?.visible
  })
  await other.keyboard.down("w");await other.keyboard.down("Shift")
  await p.waitForFunction(()=>{
    const s=test.online.net.peers.get(2).track.last
    return s?.suit&&s.mode==="jetpack"&&s.speed>85&&s.pitch>1.47
  })
  await other.keyboard.up("w");await other.keyboard.up("Shift")
  await other.keyboard.down("n")
  await p.waitForFunction(()=>{
    const r=test.online.cars.slots.get(2)
    return r?.p?.overdrive>.7&&r.model?.mesh.getObjectByName("Dopalacze drugiego stopnia")?.visible
  })
  await p.waitForFunction(()=>{
    const s=test.online.net.peers.get(2).track.last
    return s?.suit&&s.overdrive>.98&&s.speed>174.6
  })
  await other.keyboard.up("n")
  await key("g",other);await click("suitTrial",other)
  await other.waitForFunction(()=>document.getElementById("footState").textContent==="Sokół · Zawis")
  await p.waitForFunction(()=>{
    const remote=test.online.net.peers.get(2).track.last
    return remote?.suit&&remote.speed<1.6&&!remote.overdrive&&!remote.hyper
  })
  for(let i=0;i<3;i++){await key("Shift",other);await other.waitForTimeout(66)}
  await p.waitForFunction(()=>{
    const r=test.online.cars.slots.get(2)
    return r?.p?.hyper>.65&&r.model?.mesh.getObjectByName("Sokół · teleskopowe gondole")?.visible
  })
  await p.waitForFunction(()=>{
    const s=test.online.net.peers.get(2).track.last
    return s?.suit&&s.hyper>.98&&s.speed>277.3
  })
  await key("s",other)
  await p.waitForFunction(()=>{
    const r=test.online.net.peers.get(2).track.last
    return r?.suit&&r.speed<1.6&&!r.hyper
  })
  await key("g",other);await click("suitTrial",other)
  await other.waitForFunction(()=>document.getElementById("footState").textContent==="Sokół · Zawis")
  await p.waitForFunction(()=>{
    const remote=test.online.net.peers.get(2).track.last
    return remote?.suit&&remote.speed<1.6&&!remote.overdrive&&!remote.hyper
  })
  await key("j",other)
  await p.waitForFunction(()=>{
    const remote=test.online.cars.slots.get(2)
    return remote?.p?.mode==="jetpack"&&!remote.p.suit&&remote.model&&!remote.model.mesh.getObjectByName("Brda Aero · Sokół").visible
  })
  await key("z",other);await p.waitForFunction(()=>test.online.net.peers.get(2).track.last.suit)
  await key("f",other);await relay("chute",1)
  console.log("Passed remote rescue suit visibility, 315/630/999 km/h, telescoping turbines, braking, switching and parachute recovery.")
  await other.close()
  await p.waitForFunction(()=>test.online.net.peers.size===1)
  assert.deepEqual(network,[]);assert.deepEqual(errors,[])
  console.log("Passed two real windows, player vs. vehicle impact, disconnection and zero external requests.")
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})

