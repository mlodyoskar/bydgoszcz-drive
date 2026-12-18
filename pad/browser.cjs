// npm run build && npm run test:pad:browser
// An actual WebGL page reads a simulated standard-mapping device. Physical
// pairing and the optional rumble actuator are outside this test.
const assert=require("node:assert/strict")
const path=require("node:path")
const {pathToFileURL}=require("node:url")
const {chromium,webkit}=require("playwright-core")
async function check(){
 const useWK=process.env.WEBKIT==="1"
 const browser=await (useWK?webkit:chromium).launch({headless:true,...(useWK?{}:{channel:"chrome"})})
 const failures=[]
 try{
  const p=await browser.newPage({viewport:{width:1360,height:840}})
  p.on("pageerror",e=>failures.push(e.message))
  p.on("console",e=>{if(e.type()==="error")failures.push(e.text())})
  await p.addInitScript(()=>{
   window.testPad={id:"Xbox Wireless Controller",index:1,mapping:"standard",connected:true,
    axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
   window.bursts=[]
   window.testPad.vibrationActuator={playEffect(type,effect){
    window.bursts.push({type,...effect})
    return Promise.resolve("complete")
   }}
   window.slots=[null,null,null,null]
   Object.defineProperty(navigator,"getGamepads",{value:()=>window.slots})
  })
  const connected=async active=>{
   await p.evaluate(active=>{slots[1]=active?testPad:null},active)
   await p.waitForTimeout(120)
  }
  const pad=async (buttons={},axes=[],ms=110)=>{
   await p.evaluate(([b,a])=>{
    testPad.buttons.forEach((v,i)=>{v.value=b[i]||0;v.pressed=v.value>.5})
    for(let i=0;i<4;i++)testPad.axes[i]=a[i]||0
   },[buttons,axes])
   await p.waitForTimeout(ms)
  }
  const tap=async k=>{await pad({[k]:1});await pad()}
  const mode=m=>p.waitForFunction(m=>test.gamepad.mode()===m,m)
  const pose=m=>p.waitForFunction(m=>test.foot.s.mode===m,m)
  const url=pathToFileURL(path.resolve(process.argv[2]||"Bydgoszcz-Drive.html"))
  await p.goto(url.href+"#diagnostyka")
  await p.waitForFunction(()=>window.ready,null,{timeout:112000})
  await p.bringToFront()
  await connected(true)
  await pad({7:.48},[.04,-.05],380)
  assert(await p.evaluate(()=>test.player.throttle>.3&&test.player.throttle<.65&&!test.player.steer))
  await pad({7:1,2:1},[.36],205)
  assert(await p.evaluate(()=>test.player.injecting&&test.player.throttle>.97&&test.player.steer!==0))
  await pad();await tap(13);await tap(9);await mode("pause")
  await tap(2);assert(await p.evaluate(()=>document.getElementById("padHelp").open))
  await tap(1);await tap(5)
  assert.equal(await p.evaluate(()=>test.player.vehicle),1)
  await tap(9);await mode("drive")
  await tap(8);await mode("map")
  await pad({7:.65},[.58,.44],325);await pad()
  await tap(0)
  assert(await p.evaluate(()=>document.getElementById("teleport").hasAttribute("data-pad-focus")))
  await tap(1);await tap(13);await tap(0)
  await mode("drive");await tap(3);await pose("idle")
  await pad({2:1},[0,-1],420);await pose("run");await pad()
  await tap(0);assert(await p.evaluate(()=>test.foot.s.agl>.06||test.foot.s.mode==="jump"))
  await pose("idle");await tap(1);await pose("jetpack")
  await pad({7:1,2:1},[],1660);await pad()
  await tap(3);await pose("chute")
  await tap(0);await pose("freefall");await tap(0);await pose("chute")
  await tap(10);await pose("jetpack")
  await p.waitForFunction(()=>test.foot.s.suit&&test.foot.suit?.root.visible)
  await pad({7:1,2:1},[],2120)
  await pad({2:1},[0,-1],2640)
  assert(await p.evaluate(()=>test.foot.s.speed>74&&test.foot.s.pitch>1.31))
  await p.evaluate(()=>{window.bursts=[]})
  await pad({5:1},[],235)
  await p.waitForFunction(()=>test.foot.s.speed>174.75&&test.foot.s.overdrive>.99)
  assert(await p.evaluate(()=>test.foot.suit.root.getObjectByName("Dopalacze drugiego stopnia")?.visible))
  assert.deepEqual(await p.evaluate(()=>bursts.map(x=>[x.type,x.duration])),[["dual-rumble",162]])
  await pad({2:1,5:1},[],235)
  await p.waitForFunction(()=>test.foot.s.speed>277.32&&test.foot.s.hyper>.99)
  assert(await p.evaluate(()=>test.foot.suit.root.getObjectByName("Sokół · teleskopowe gondole")?.visible))
  assert.deepEqual(await p.evaluate(()=>bursts.map(x=>[x.type,x.duration])),[["dual-rumble",162],["dual-rumble",203]])
  await pad({2:1},[0,-1])
  await p.waitForFunction(()=>test.foot.s.speed<89&&test.foot.s.overdrive<.004)
  await pad();await tap(1)
  await p.waitForFunction(()=>!test.foot.s.suit&&test.foot.jetpack?.root.visible)
  await tap(10);await pose("jetpack");await tap(3);await pose("chute")
  await connected(false);await mode("pause")
  await connected(true);await tap(1);await mode("drive")
  await p.keyboard.press("g");await mode("pause")
  assert.equal(await p.evaluate(()=>!!test.gamepad.controller.current),false)
  assert.deepEqual(failures,[])
  console.log("Passed analog car, garage, map, walking, jump, jetpack, chute, level suit flight, RB afterburner, RB+X stage III, disconnect, reconnect and keyboard takeover.")
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
