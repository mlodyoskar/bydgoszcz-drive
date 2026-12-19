// An adaptive canvas resize discards the previous drawing buffer. A live frame
// must be drawn at the new size before returning to the compositor.
const {chromium,webkit,devices}=require("playwright-core")
const {resolve}=require("node:path")
const {pathToFileURL}=require("node:url")
const assert=require("node:assert/strict")
async function check(wk){
 const browser=await (wk?webkit:chromium).launch({headless:true,...wk?{}:{channel:"chrome"}})
 try{
  const p=await browser.newPage({...devices["iPhone 15 Pro landscape"],viewport:{width:874,height:402},deviceScaleFactor:2,offline:true})
  await p.addInitScript(()=>{
   let time,queue=[]
   const clock=performance.now.bind(performance)
   const native=requestAnimationFrame.bind(window)
   performance.now=()=>time??clock()
   window.requestAnimationFrame=fn=>window.ready?queue.push(fn):native(fn)
   window.testAdvance=()=>{
    time=(time??clock())+1000/30
    const frames=queue;queue=[]
    for(const fn of frames)fn(time)
   }
  })
  await p.goto(pathToFileURL(resolve(process.argv[2]||"Bydgoszcz-Drive.html")).href+"#diagnostyka")
  await p.waitForFunction(()=>window.ready&&window.test,null,{polling:100,timeout:140000})
  const result=await p.evaluate(()=>{
   const c=test.renderer.domElement,gl=test.renderer.getContext()
   const events=[]
   let previous=c.width
   const inspect=()=>{
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
    const row=new Uint8Array(4*w)
    gl.readPixels(0,Math.floor(h*.55),w,1,gl.RGBA,gl.UNSIGNED_BYTE,row)
    let low=255,high=0
    for(let i=0;i<row.length;i+=4){low=Math.min(low,row[i+1]);high=Math.max(high,row[i+1])}
    return high-low
   }
   for(let i=0;i<139;i++){
    testAdvance()
    if(previous!==c.width){
     events.push({i,previous,width:c.width,range:inspect()})
     previous=c.width
    }
   }
   return {events,after:inspect()}
  })
  console.log(wk?'WebKit':'Chrome',result)
  assert(result.events.length>0&&result.after>30,"No scale change or scene")
  assert(result.events.every(e=>e.range>30),"Empty color buffer during adaptive scaling")
 }finally{await browser.close()}
}
check(process.env.WK==='1').catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1})
