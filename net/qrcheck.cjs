// Run npm run test:qr from the project root. WEBKIT=1 selects WebKit.
// No room, private configuration, or Internet connection is required.
// Decode pixels with a library independent of the QR encoder.
const assert=require("node:assert/strict")
const sharp=require("sharp")
const jsQR=require("jsqr")
const {chromium,webkit}=require("playwright-core")
const {invitationPage}=require("../server/pack.cjs")

const base="https://bydgoszcz-drive.example-invitation.test/"
const code="ABCDE23456",other="G8W2F9RJ3Z"
async function check(){
 const useWK=process.env.WEBKIT==="1"
 const browser=await (useWK?webkit:chromium).launch({headless:true,...useWK?{}:{channel:"chrome"}})
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1})
  const html=invitationPage(60250000),issues=[]
  let scans=0
  page.setDefaultTimeout(7500)
  await page.addInitScript(()=>Object.defineProperty(navigator,"getGamepads",{value:()=>[]}))
  page.on("pageerror",err=>issues.push(err.message))
  await page.route("**/*",route=>{
   const request=route.request()
   if(request.isNavigationRequest()&&request.url().split(/[?#]/)[0]===base)
    return route.fulfill({contentType:"text/html; charset=utf-8",body:html})
   if(new URL(request.url()).pathname!=="/favicon.ico")issues.push("Unexpected "+request.resourceType()+" request")
   return route.fulfill({status:204})
  })
  const read=async (expected="",large=false)=>{
   const target=page.locator((large?"#qrZoom":"#qrShow")+" .qrPaper")
   const {info,data}=await sharp(await target.screenshot()).ensureAlpha().raw().toBuffer({resolveWithObject:true})
   const result=jsQR(new Uint8ClampedArray(data),info.width,info.height,{inversionAttempts:"dontInvert"})
   assert(result,"Unreadable "+info.width+" px symbol at "+page.viewportSize().width+" px")
   assert.equal(result.data,base+(expected?"#"+expected:""))
   scans++
  }
  await page.goto(base+"?ignored=private")
  await read()
  await page.fill("#nick","Prywatny pseudonim")
  await page.fill("#room","https://elsewhere.test/other?name=Alice#abcde–23456")
  await read(code)
  await page.fill("#room","ABCDEFGHI0")
  await read()
  await page.fill("#room","")
  await read()
  await page.goto(base+"#"+code)
  await page.waitForFunction(()=>document.getElementById("room").value==="ABCDE–23456")
  for(const [width,height]of [[1440,860],[1024,690],[810,610],[690,810],[390,844],[375,667],[320,568],[844,390],[568,320]]){
   await page.setViewportSize({width,height})
   await read(code)
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await page.click("#qrShow")
   await read(code,true)
   assert.equal(await page.textContent("#qrRoom"),"ABCDE–23456")
   if(width%3)await page.click("#qrExit")
   else await page.keyboard.press("Escape")
   assert(!await page.locator("#qrZoom").isVisible())
  }
  await page.goto(base+"#"+other)
  await page.waitForFunction(()=>document.getElementById("room").value==="G8W2F–9RJ3Z")
  await read(other)
  await page.goto(base+"#invalid")
  await page.waitForFunction(()=>!document.getElementById("room").value)
  await read()
  assert.deepEqual(issues,[])
  console.log((useWK?"WebKit":"Chrome")+" · "+scans+" decoded images, form, typed code, paste, fragment changes, zoom, no third-party requests")
 }finally{await browser.close()}
}
check().catch(err=>{console.error(err);process.exitCode=1})
