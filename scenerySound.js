import {clamp,rng,TAU} from "./util.js"

// Short one-shots are assembled once, instead of creating several filters
// for every branch in a continuous hedge. Use separate random sequences so
// the motion of cars and walkers cannot change the recordings.
const families={bush:0,hedge:0,fence:1,planter:2,parasol:3,chair:4,table:4}
export function fractureWave(buffer,hz,type,variant){
 const rand=rng(39113+variant*3108+type*72401)
 const leaves=type===0,panel=type===1,pot=type===2,wood=type===4,glass=type===5
 const resonances=glass?[308,1389,2736,4247,5938]:leaves?[430,760,1560]:panel?[103,319,682,1149]:
  wood?[171,289,518,794]:pot?[163,469,1191,2170]:[186,453,852,1766]
 const clicks=[],pitch=.88+.22*rand()
 let peak=0,low=0,mid=0,deep=0
 for(let j=0;j<(glass?67:leaves?51:panel?17:wood?24:pot?31:9);j++){
  const start=(j===0?0:(glass?.427:leaves?.242:pot?.306:.185)*rand()**1.49)
  const speed=.7+rand()*.65
  clicks.push({i:Math.round(start*hz),f:(glass?1734+rand()*4860:leaves?2010+rand()*2760:pot?516+rand()*3229:317+rand()*1570)*speed,
   amp:(.31+.69*rand())*Math.exp(-5*start),d:(glass?112:leaves?311:wood?136:panel?106:pot?162:90)*speed})
 }
 // Twig snaps, individual pieces striking the ground and the short rattle
 // of a metal frame have different onset density and decay.
 for(const snap of clicks){
  const n=Math.min(buffer.length-snap.i,Math.floor(hz*6/snap.d))
  let noise=0
  for(let i=0;i<n;i++){
   const t=i/hz,s=Math.exp(-snap.d*t)*Math.min(t*3100,1)*snap.amp
   const x=rand()*2-1
   noise+=.36*(x-noise)
   buffer[snap.i+i]+=s*((x-noise)*(leaves?.92:wood?.72:.43)+Math.sin(TAU*snap.f*t)*(glass?.79:leaves?.109:.36)+noise*.73)
  }
 }
 const knee=1-Math.exp(-TAU*2670/hz),waist=1-Math.exp(-TAU*671/hz),foot=1-Math.exp(-TAU*190/hz)
 for(let i=0;i<buffer.length;i++){
  const t=i/hz,n=rand()*2-1
  deep+=(n-deep)*foot;low+=(n-low)*waist;mid+=(n-mid)*knee
  const sustain=(.6+.23*Math.sin(t*82)+.17*Math.sin(t*201))*Math.min(t*71,1)*Math.exp(-t*(leaves?10:17))
  let f=leaves?((mid-low)*1.24+(n-mid)*.351+low*.79)*sustain:(low*.86+deep*2.7)*sustain
  for(let j=0;j<resonances.length;j++){
    const decay=(glass?33:leaves?36:wood?33:panel?17:pot?23:14)*(1+j*.31)
    f+=Math.sin(TAU*resonances[j]*pitch*t*(1+.07*Math.exp(-52*t)))*Math.exp(-t*decay)*
      Math.min(1,t*710)*(leaves?.068:pot?.96:.63)/(1+j*.55)
  }
  if(!leaves)f+=(deep*3.1+(mid-low)*.79)*Math.min(t*380,1)*Math.exp(-t*27)
  buffer[i]=(f+buffer[i])*Math.min(1,(buffer.length-1-i)/(.024*hz))
  peak=Math.max(peak,Math.abs(buffer[i]))
 }
 for(let i=0;i<buffer.length;i++)buffer[i]*=.9/Math.max(peak,.01)
}
export function scenerySounds(ctx,volume){
 const clips=[],rand=rng(45164),next=[0,0,0,0,0,0]
 let voices=0
 function clip(kind,v){
  const slot=kind*3+v
  let buf=clips[slot]
  if(buf)return buf
  buf=ctx.createBuffer(1,Math.round((kind===0?.37:.5)*ctx.sampleRate),ctx.sampleRate)
  fractureWave(buf.getChannelData(0),ctx.sampleRate,kind,v)
  clips[slot]=buf
  return buf
 }
 // Fill the cache one short clip at a time between frames. If audio is
 // unlocked just before a crash, the requested clip is still ready on demand.
 if(typeof requestIdleCallback==="function"){
  let i=0
  function warm(slot){
   if(ctx.state==="closed")return
   if(slot.timeRemaining()>5){clip(i%6,Math.floor(i/6));i++}
   if(i<18)requestIdleCallback(warm)
  }
  requestIdleCallback(warm)
 }
 return function play(h,p){
  const group=h.glass&&!h.drop?5:h.panel==="timber"?4:families[h.prop]
  if(group==null)return false
  const t=ctx.currentTime,isLeaf=group===0,cafe=h.prop==="chair"||h.prop==="table"
  if(voices>=12||t<next[group]||h.speed<.013)return true
  const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.()
  source.buffer=clip(group,Math.floor(rand()*3))
  source.playbackRate.value=(h.prop==="hedge"?.89:h.prop==="chair"?1.43:h.prop==="table"?1.12:1.04)*(.91+.17*rand())*(h.drop?.89:1)
  gain.gain.value=(isLeaf?.42:cafe?.41:.69)*Math.min(1,h.speed/(isLeaf?.87:cafe?1.54:6.7))**.61*(h.drop?.56:1)
  source.connect(gain)
  if(pan&&p){
    const dx=h.x-p.x,dz=h.z-p.z
    pan.pan.value=clamp((dx*Math.cos(p.a)+dz*Math.sin(p.a))/Math.max(2,Math.hypot(dx,dz)),-.92,.92)
    gain.connect(pan);pan.connect(volume)
  }else gain.connect(volume)
  voices++;next[group]=t+(isLeaf?.064:.081)
  source.onended=()=>{voices--;source.disconnect();gain.disconnect();pan?.disconnect()}
  source.start(t)
  return true
 }
}

