// Exercise the actual #sokol launch URL without the diagnostics object.
// From the project root after npm run build, run node sokol/browser.cjs.
// Set WEBKIT=1 with the matching Playwright browser to check WebKit too.
const {chromium,webkit}=require("playwright-core")
const {pathToFileURL}=require("node:url")
const path=require("node:path")
const assert=require("node:assert/strict")
async function check(){
 const wk=process.env.WEBKIT==="1"
 const browser=await (wk?webkit:chromium).launch({headless:true,...wk?{}:{channel:"chrome"}})
 try{
  const p=await browser.newPage({viewport:{width:1440,height:858},deviceScaleFactor:1})
  const errors=[]
  p.on("pageerror",e=>errors.push(e.message))
  p.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,200))})
  await p.addInitScript(()=>Object.defineProperty(navigator,"getGamepads",{value:()=>[]}))
  p.setDefaultTimeout(20000)
  const url=pathToFileURL(path.resolve(process.argv[2]||"Bydgoszcz-Drive.html"))
  url.hash="sokol"
  await p.goto(url.href)
  const key=name=>p.keyboard.press(name)
  const speed=km=>p.waitForFunction(k=>document.getElementById("footRead").textContent===k+" km/h",km)
  const hover=()=>p.waitForFunction(()=>document.getElementById("footState").textContent==="Sokół · Zawis")
  const brake=()=>p.locator("#suitBrake").isVisible()
  const taps=async n=>{
   for(let i=0;i<n;i++){
    await key(i%2?"ShiftRight":"ShiftLeft")
    if(i+1<n)await p.waitForTimeout(73)
   }
  }
  await p.waitForFunction(()=>window.ready,null,{timeout:112000})
  await hover()
  assert(!await brake())
  await taps(2);await speed(630)
  assert(await brake())
  await p.keyboard.down("a")
  await p.waitForTimeout(419)
  await p.keyboard.down("d")
  await p.waitForTimeout(75)
  await p.keyboard.up("a")
  await p.waitForTimeout(396)
  await p.keyboard.up("d")
  await speed(630)
  await key("s");await hover()
  await taps(3);await speed(999)
  assert(await brake())
  await key("Shift");await hover()
  assert(!await brake())
  await key("g");await p.locator("#suitTrial").click();await hover()
  await p.keyboard.down("w");await taps(3);await speed(999)
  await p.keyboard.up("w");await hover()
  assert(!await brake())
  await p.keyboard.down("n");await speed(630)
  assert(!await brake())
  await p.keyboard.up("n");await hover()
  await p.locator("#suitHyper").hover()
  await p.mouse.down();await speed(999);await p.mouse.up()
  await hover()
  await taps(3);await speed(999);await key("f")
  await p.locator("#suitThrust").waitFor({state:"hidden"})
  await p.waitForFunction(()=>document.getElementById("footState").textContent==="Spadochron")
  assert.deepEqual(errors,[])
  console.log("Passed",wk?"WebKit":"Chrome","direct launch, left/right Shift, 630/999, turns, S, Shift, W release, N, mouse, chute.")
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
