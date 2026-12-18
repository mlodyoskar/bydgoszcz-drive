import {clamp,rng,TAU} from "../util.js"

// Generate three short mono samples once, when sound is enabled. Heel
// impact, compression of the sole and a softer toe contact are staggered.
// Surface 0 is paving, 1 damp paving, 2 loose earth or gravel.
export function stepWave(out,hz,kind){
 const random=rng(7952+kind*971),wet=kind===1,soft=kind===2
 let deep=0,mid=0,grain=0
 const k1=1-Math.exp(-TAU*490/hz),k2=1-Math.exp(-TAU*2800/hz)
 for(let i=0;i<out.length;i++){
  const t=i/hz,n=random()*2-1
  deep+=(n-deep)*k1;mid+=(n-mid)*k2
  if(random()<.003)grain=random()
  grain*=1-645/hz
  const toe=Math.max(0,t-.058)
  const thud=Math.exp(-56*t)*Math.min(1,t*710)
  const sole=Math.exp(-43*toe)*Math.min(1,toe*260)
  const brush=Math.exp(-(soft?17:23)*t)*Math.min(1,t*42)
  const body=.46*Math.sin(TAU*(146-293*t)*t)+deep*1.12
  const heel=(body+(mid-deep)*(soft?.25:.63))*thud
  const scuff=(mid*.64+deep*.42)*sole
  const grainAmp=wet?.37:soft?.27:.064
  const rustle=((mid-deep)*(soft?1.44:.75)+(n-mid)*(.21+.73*grain))*grainAmp*brush
  const water=wet?.081*Math.sin(TAU*t*(935+1166*t))*grain*brush:0
  out[i]=clamp((heel+scuff+rustle+water)*Math.min(1,(out.length-1-i)/(.012*hz)),-.98,.98)
 }
}
export function footfalls(ctx,volume){
 const samples=[0,1,2].map(kind=>{
  const b=ctx.createBuffer(1,Math.round(.22*ctx.sampleRate),ctx.sampleRate)
  stepWave(b.getChannelData(0),ctx.sampleRate,kind)
  return b
 })
 const random=rng(219814),tracked=new WeakMap()
 let voices=0
 function emit(w,type,level,side){
  const voice=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
  voice.buffer=samples[type]
  voice.playbackRate.value=.924+(w.appearance%11)*.016+random()*.067
  gain.gain.value=level*(.884+random()*.205)
  pan.pan.value=side
  voice.connect(gain);gain.connect(pan);pan.connect(volume)
  voices++
  voice.onended=()=>{
   voice.disconnect();gain.disconnect();pan.disconnect();voices--
  }
  voice.start()
 }
 return (walkers,camera,player,inside)=>{
  const ear=camera.position,m=camera.matrixWorld.elements
  const t=ctx.currentTime
  for(const w of walkers){
   if(!w)continue
   const x=w.x-ear.x,z=w.z-ear.z,r2=x*x+z*z+(w.y-ear.y)**2
   if(r2>144||w.down||w.stumble>0||w.speed<.31)continue
   let prev=tracked.get(w)
   if(!prev){
    tracked.set(w,{phase:w.phase,time:t,last:-1})
    continue
   }
   const a=prev.phase,b=w.phase,late=t-prev.time>.133
   prev.phase=b;prev.time=t
   // One heel contacts the ground at phase 0, the other at phase 1/2.
   // Ignore backward corrections to the animation clock on remote clients.
   if(late||voices>=6||t-prev.last<.164||((b-a+1)%1)>.305||Math.floor(a*2)===Math.floor(b*2))continue
   prev.last=t
   const r=Math.sqrt(r2)
   const level=clamp(.17+.163*w.speed,.21,.6)*(1-r/12)/(1+.061*r2)
   const side=clamp((x*m[0]+z*m[8])/Math.max(1.67,r),-.91,.91)
   const s=w.leg?.s,soft=s&&(s.flags&8||s.track)
   emit(w,soft?2:player.wet>.35?1:0,level*(inside?.46:1),side)
  }
 }
}
