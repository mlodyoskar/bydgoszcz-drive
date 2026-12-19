const {chromium}=require("playwright-core")
const {pathToFileURL}=require("node:url")
const path=require("node:path")
const fs=require("node:fs/promises")
const assert=require("node:assert/strict")
const profiles={
 full:{width:1920,height:1080,n:126,cases:["kossaka","market","runway","bridge","low","high","dusk","rain"]},
 small:{width:1152,height:720,n:216,cases:["gersona","runway","bridge","low","high","dusk","rain","market","kossaka"]},
 audio:{width:1920,height:1080,n:211,cases:["kossaka","crowd","storm","rain","runway"]}
}
const [profile="full",game="Bydgoszcz-Drive.html"]=process.argv.slice(2)
assert(profiles[profile],"Use full, small or audio as the profile")
const {width,height,n,cases}=profiles[profile]

async function check(browser){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
 const errors=[]
 page.on("pageerror",err=>errors.push(err.message.slice(0,200)))
 page.on("console",message=>{if(message.type()==="error")errors.push(message.text().slice(0,200))})
 // Use the display's real refresh cadence, with an identical fixed step
 // for the simulation in both runs. No forced GPU readback in the sample.
 await page.addInitScript(()=>{
  window.clockRAF=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=f=>{
   if(window.ready&&!window.nextFrame){window.nextFrame=f;return 0}
   return clockRAF(f)
  }
 })
 await page.goto(pathToFileURL(path.resolve(game)).href+"#diagnostyka")
 await page.waitForFunction(()=>window.ready&&window.nextFrame,null,{polling:100,timeout:120000})
 await page.evaluate(()=>{
  document.querySelectorAll("#quality button")[2].click()
  window.ticks=performance.now()
  test.renderer.info.autoReset=false
 })
 if(profile==="audio"){
  await page.keyboard.press("v")
  assert(await page.evaluate(()=>document.querySelector("#audio use").getAttribute("href")==="#loud"))
 }
 const scenes={}
 for(const name of cases){
  scenes[name]=await page.evaluate(async({name,n})=>{
   const {renderer:r,player:car}=test
   const frame=()=>{
    const f=window.nextFrame
    window.nextFrame=null
    f(window.ticks+=1000/60)
   }
   const refresh=()=>new Promise(resolve=>clockRAF(resolve))
   const key=(down,code)=>window.dispatchEvent(new KeyboardEvent(down?"keydown":"keyup",{code}))
   const start=performance.now()
   if(name==="gersona")test.go(53)
   if(name==="kossaka")test.go(51)
   if(name==="market")test.go(1)
   if(name==="bridge")test.go(14)
   if(name==="runway")test.go(67)
   if(name==="low"||name==="high")test.gamepad.fly({air:true,x:-1570,z:1650,a:.74,speed:122,height:name==="low"?166:810})
   if(name==="dusk"){test.go(53);test.conditions.select(2)}
   if(name==="rain"){test.go(29);test.conditions.select(3)}
   if(name==="crowd"||name==="storm"){
    test.go(1);test.jump(12,338,-1.62);test.conditions.select(name==="storm"?3:0)
   }
   const jump=performance.now()-start
   for(let i=0;i<38;i++){await refresh();frame()}
   const driving=["gersona","runway","kossaka","rain","bridge"].includes(name)
   if(driving)key(true,"KeyW")
   if(name==="runway")key(true,"ShiftLeft")
   const interval=[],cpu=[],triangles=[],draws=[],x=car.x,z=car.z
   let previous=performance.now()
   for(let i=0;i<n;i++){
    await refresh()
    r.info.reset()
    const before=performance.now()
    frame()
    const end=performance.now()
    cpu.push(end-before);interval.push(end-previous);previous=end
    triangles.push(r.info.render.triangles);draws.push(r.info.render.calls)
   }
   if(driving)key(false,"KeyW")
   if(name==="runway")key(false,"ShiftLeft")
   function stats(a){
    a.sort((a,b)=>a-b)
    const p=f=>a[Math.floor(f*a.length)]
    return {mean:a.reduce((sum,v)=>sum+v,0)/a.length,p50:p(.5),p95:p(.95),p99:p(.99)}
   }
   const elapsed=stats(interval),gl=r.getContext()
   await refresh();frame()
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
   return {fps:1000/elapsed.mean,elapsed,cpu:stats(cpu),triangles:stats(triangles),draws:stats(draws),
    ratio:r.getPixelRatio(),metres:Math.hypot(car.x-x,car.z-z),jump,webgl:gl.getError()}
  },{name,n})
  assert.deepEqual(errors,[])
  const q=scenes[name]
  assert.equal(q.webgl,0)
  assert(q.triangles.mean>0&&Number.isFinite(q.fps))
  console.log(name,q.fps.toFixed(2)+" FPS",q.elapsed.p95.toFixed(2)+" ms p95",Math.round(q.triangles.mean)+" triangles")
 }
 const mean=Object.values(scenes).reduce((sum,q)=>sum+q.elapsed.mean,0)/cases.length
 console.log((1000/mean).toFixed(2)+" FPS across "+cases.length+" scenarios")
 await fs.mkdir("reports",{recursive:true})
 const out=path.join("reports","performance-"+profile+".json")
 await fs.writeFile(out,JSON.stringify({profile,width,height,n,browser:browser.version(),fps:1000/mean,scenes},null,2)+"\n")
 console.log(out)
}
async function run(){
 await fs.access(game)
 const browser=await chromium.launch({channel:"chrome",headless:true,
  args:["--disable-backgrounding-occluded-windows","--disable-renderer-backgrounding"]})
 try{await check(browser)}finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
