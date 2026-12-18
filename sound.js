import {scenerySounds} from "./scenerySound.js"
import {footfalls} from "./people/steps.js"
import {rotorSound} from "./rotorSound.js"
import {model} from "./models.js"
import {clamp,rng} from "./util.js"
export function engine() {
 let surroundings,listener,feet,hydraulics,joints,pump,moving,lastArm=0,lastFold=0
 let blades,turbines,lowJet,blast,airy,intake,diveAir,shafts=[]
 let burner=null,lit=false,podsLit=false
 let ctx,volume,drive,jet,turbine,whistle,wind,rain,splash,squeak,rough,cutoff,buzz,buf,enabled=false,active=false
 const tones=[], tires=[], rand=rng(7744)
 function gain(level,to){
  let g=ctx.createGain();g.gain.value=level;g.connect(to);return g
 }
 function filter(type,f,q,to){
  let n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.connect(to);return n
 }
 function noise(to,start=0){
  let n=ctx.createBufferSource();n.buffer=buf;n.loop=true;n.connect(to);n.start(start,rand()*.83);return n
 }
 function oscillator(type,f,g,to){
  let n=ctx.createOscillator();n.type=type;n.frequency.value=f;n.connect(gain(g,to));n.start();return n
 }
 function toggle(){
  if(!ctx){
   ctx=new AudioContext()
   let compressor=ctx.createDynamicsCompressor()
   compressor.threshold.value=-14;compressor.knee.value=9;compressor.ratio.value=5
   compressor.connect(ctx.destination)
   volume=gain(0,compressor)
   if(ctx.createStereoPanner)feet=footfalls(ctx,volume)
   surroundings=scenerySounds(ctx,volume)
   buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
   let a=buf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rand()*2-1;
   drive=gain(0,volume);wind=gain(0,volume);rain=gain(0,volume);splash=gain(0,volume);rough=gain(0,volume);squeak=gain(0,volume)
   cutoff=filter('lowpass',220,1.3,drive)
   for(let [f,type,g] of [[1.5,'sine',.51],[3,'sawtooth',.68],[4.5,'triangle',.24],[6,'sine',.32],[9,'sawtooth',.205],[2.976,'sine',.38],[12.046,'triangle',.14]]){
    tones.push([oscillator(type,45,g,cutoff),f])
   }
   // Separate broad exhaust, core rumble and two slightly detuned fan spools.
   turbines=gain(0,volume)
   lowJet=filter("lowpass",191,.774,gain(.913,turbines));noise(lowJet)
   blast=filter("bandpass",312,.754,gain(.65,turbines));noise(blast)
   airy=filter("highpass",3114,.625,gain(.051,turbines));noise(airy)
   intake=filter("bandpass",613,1.94,gain(.288,turbines));noise(intake)
   for(let ratio of [1,1.0082]){
     for(let [hz,level] of [[45,.114],[224,.072],[475,.043],[831,.028],[1433,.014]])
       shafts.push([oscillator("sine",hz,.43*level,turbines),hz*ratio])
   }
   blades=rotorSound(ctx,volume,gain,filter,noise,rand)
   jet=gain(0,volume)
   noise(filter("bandpass",585,.73,jet))
   noise(filter("highpass",3200,.61,gain(.181,jet)))
   turbine=oscillator("sine",604,.058,jet)
   whistle=oscillator("triangle",907,.033,jet)
   noise(filter("lowpass",330,.88,wind))
   diveAir=gain(0,volume)
   noise(filter("bandpass",779,.82,diveAir))
   noise(filter("highpass",2680,.87,gain(.067,diveAir)))
   noise(filter("bandpass",3040,.34,rain))
   noise(filter("lowpass",731,.69,rain))
   noise(filter("highpass",1184,.28,splash))
   noise(filter("bandpass",105,1.93,rough))
   noise(gain(.098,cutoff))
   buzz=filter('bandpass',1190,2.4,squeak)
   noise(buzz)
   for(let i=0;i<3;i++)tires.push(oscillator(i?"triangle":"sine",922+i*132,.11,buzz))
  }
  ctx.resume();enabled=!enabled
  document.getElementById("audio").querySelector("use").setAttribute("href",enabled?"#loud":"#mute")
 }
 function impact(h){
  if(!ctx||!active||!enabled)return
  let t=ctx.currentTime,s=clamp(h.speed/20,.1,1.25)
  function pulse(f,q,delay,lifetime,amp,type='bandpass'){
   let v=gain(.0001,volume),b=filter(type,f,q,v)
   v.gain.setValueAtTime(.0001,t+delay);v.gain.exponentialRampToValueAtTime(s*amp,t+delay+.007)
   v.gain.exponentialRampToValueAtTime(.0001,t+delay+lifetime)
   let n=noise(b,t+delay);n.stop(t+delay+lifetime+.04);n.onended=()=>{v.disconnect();b.disconnect()}
  }
  if(h.kind==="pieszy"){
   pulse(107,1.05,0,.215,1.83,'lowpass')
   pulse(311,.71,.029,.139,.32)
   return
  }
  if(h.fragile){
    if(surroundings(h,listener))return
    const lamp=h.prop==="lamp"||h.prop==="signal"
    const hollow=h.prop==="bin"||h.prop==="bench"
    s=clamp(h.speed/10,.027,1.044)
    if(h.drop)s*=.614
    if(h.prop==="tree"){
      // A low thump, sharp fibre breaks and a separate rustle on landing.
      pulse(h.drop?113:149,.963,0,h.drop?.493:.245,2.978,"lowpass")
      for(let j=0;j<(h.drop?6:9);j++)pulse((h.drop?730:391)+rand()*2190,
        1.53+rand()*2.832,j*j*.002,.077+rand()*.16,.325+rand()*.591)
      pulse(h.drop?2586:1333,.964,.025,h.drop?.954:.383,.812)
      return
    }
    pulse(lamp?197:278,1.72,0,.178,2.4,'lowpass')
    for(let k=0;k<4;k++){
       let f=(lamp?536:hollow?344:752)*[1,1.69,2.836,4.11][k]
       pulse(f,17.1-k, .006+k*.004, .323+k*.057, .971/(1+.53*k))
    }
    if(lamp)for(let j=0;j<7;j++)pulse(2600+rand()*3800,8,.014+rand()*.16,.094+rand()*.235,.225)
    if(h.prop==="hydrant"&&!h.drop)pulse(1581,.733,.129,5.86,.237)
    return
  }
  pulse(195,1,0,.48,4.0,'lowpass');pulse(842,1.8,.009,.32,1.55)
  pulse(2490,.7,.013,.26,.38);pulse(410,2.7,.078,.43,.98)
  if(s>.5)for(let i=0;i<7;i++)pulse(2000+rand()*3000,6,.05+rand()*.32,.1+rand()*.27,.11)
 }
 // Hydraulic hiss follows the actual motion of the boom and wing hinges.
 // Crawler shoe impacts follow the speed of the two lower runs.
 function equipment(p,set){
  const kx=!p.onFoot&&p.vehicle===3&&(!p.flying||p.winged)
  if(!kx&&!hydraulics)return
  if(!hydraulics){
   hydraulics=gain(0,volume)
   pump=filter('bandpass',1180,1.31,hydraulics)
   noise(pump);oscillator('triangle',337,.062,hydraulics)
   joints=gain(0,volume)
   const steel=filter("bandpass",631,1.89,joints)
   noise(steel);noise(filter("bandpass",131,2.4,joints))
   moving=oscillator("triangle",1,368,steel.frequency)
  }
  const arm=p.armHeight||0,fold=p.flight?.morph||0
  const ram=kx?Math.min(1,Math.abs(arm-lastArm)*162+Math.abs(fold-lastFold)*112):0
  set(pump.frequency,763+812*fold+690*arm)
  set(hydraulics.gain,ram*.226,.064)
  const speed=kx&&!p.flying?Math.abs(p.v)+.917*Math.abs(p.omega||0):0
  const rate=Math.min(81,6.11*speed)
  set(moving.frequency,rate)
  set(joints.gain,Math.min(.178,speed*.068),.042)
  lastArm=arm;lastFold=fold
 }
 function secondStage(s,set,t){
   const heat=s?.suit?s.overdrive||0:0
   if(heat>.31&&!lit){lit=true;person("burn",1,s)}
   else if(lit&&heat<.09){lit=false;if(s?.suit)person("purge",1,s)}
   const pods=s?.suit?s.hyper||0:0
   if(pods>.4&&!podsLit){podsLit=true;person("jets",1,s)}
   else if(pods<.08)podsLit=false
   if(!heat&&!burner)return
   if(!burner){
    // A lower-pitched central turbine and two slightly different streams
    // of air around the helmet. Keep the extra voices out of car starts.
    const bus=gain(0,volume),core=filter("lowpass",170,.982,bus)
    noise(core)
    const voices=[oscillator("sine",52,.209,bus),oscillator("triangle",107,.076,bus)]
    const vents=[]
    for(const side of [-1,1]){
     const pan=ctx.createStereoPanner?.()
     if(pan){pan.pan.value=side*.778;pan.connect(bus)}
     const air=filter("bandpass",850,.79,gain(.282,pan||bus))
     noise(air);vents.push(air)
    }
    burner={bus,core,voices,vents}
   }
   const {bus,core,voices,vents}=burner
   const velocity=heat?clamp((s.speed-66)/109,0,1):0
   const power=heat*(.669+.331*velocity)
   set(bus.gain,power*(.54+.022*Math.sin(t*38.9)),.046)
   if(!heat)return
   set(core.frequency,110+212*heat+77*velocity+263*pods,.058)
   set(voices[0].frequency,45+27*heat+23*velocity+22*pods,.071)
   set(voices[1].frequency,93+55*heat+44*velocity+37*pods,.112)
   for(let i=0;i<2;i++){
    const slip=(i?1:-1)*s.bank
    set(vents[i].frequency,801+1348*velocity+865*pods+201*slip+121*Math.sin(t*(i?8.7:6.4)),.062)
   }
 }
 function update(rpm,p,mode){
  active=mode==="drive";listener=p
  if(!ctx)return
  let t=ctx.currentTime,speed=Math.abs(p.v),gas=!!p.throttle;
  const set=(param,value,k=.05)=>param.setTargetAtTime(value,t,k)
  secondStage(p.onFoot?p.person:null,set,t)
  blades(p,set)
  equipment(p,set)
  const f=p.flight
  const dive=p.onFoot&&p.person.mode==="freefall"?p.person.dive||0:0
  set(diveAir.gain,.275*dive*clamp(-p.vy/74,0,1)*(.94+.05*Math.sin(t*41)+.034*Math.cos(t*22)),.164)
  if(p.onFoot){
   const s=p.person
   const pack=s.mode==="jetpack"
   for(const node of [jet,drive,rough,squeak])set(node.gain,0,.06)
   // Two smaller counter-rotating turbines, with audible spool-up and
   // a higher intake note than the full-size aircraft.
   if(pack){
    const power=clamp(s.thrust||0,0,1),extra=s.boost||0
    const windup=s.suit?clamp(s.speed/87.5,0,1):0
    const spool=(s.suit?.846:1.1)+1.013*power+.31*extra+.006*Math.sin(18*t)+windup*.207+(s.overdrive||0)*.588+(s.hyper||0)*.451
    for(const [n,hz] of shafts)set(n.frequency,hz*spool,.141)
    set(lowJet.frequency,(s.suit?108:183)+236*power,.073)
    set(blast.frequency,369+676*power+319*extra+windup*421,.078)
    set(intake.frequency,791+948*power,.098)
    set(airy.frequency,3780-1380*power)
    set(turbines.gain,.14+.235*power+extra*.064,.077)
   }else set(turbines.gain,0,.10)
   set(volume.gain,active&&enabled?.68:0,.03)
   set(rain.gain,(p.raining||0)*.087,.17)
   set(wind.gain,Math.min(.67,.006+speed*(s.suit?.0054:.003)+Math.abs(p.vy)*.011),.095)
   set(splash.gain,s.wet?.029+.007*s.speed:0,.14)
   return
  }
  if(p.flying&&f){
   const q=clamp(f.thrust,0,1),b=p.boost||0
   for(let [n,hz] of shafts)set(n.frequency,hz*(.53+1.12*q+.129*b+.0021*Math.sin(t*21)),.088)
   set(lowJet.frequency,122+q*213+b*54)
   set(blast.frequency,239+q*449+b*593)
   set(intake.frequency,440+q*689)
   set(airy.frequency,3789-q*1200)
   set(turbines.gain,p.helicopter||f.crashed?0:.18+.324*q+.069*b,.077)
   for(let node of [jet,drive])set(node.gain,0,.03)
   set(wind.gain,Math.min(.57,speed*.0022))
   set(rain.gain,(p.raining||0)*.087,.17)
   set(splash.gain,f.onGround?Math.min(.163,(p.wet||0)*speed*.00341):0)
   set(rough.gain,f.onGround?Math.min(.371,speed*.0051):0)
   set(squeak.gain,f.onGround&&speed>4?f.brake*.069:0)
   set(volume.gain,active&&enabled?.68:0,.03)
   return
  }
  set(turbines.gain,0)
  let base=(rpm/60)*model(p).tone*(1+Math.sin(t*23)*.00165)
  for(let [n,h] of tones)set(n.frequency,h*base,.043)
  const boost=p.boost||0
  set(jet.gain,boost*.387,.031)
  set(turbine.frequency,552+boost*475+speed*8,.084)
  set(whistle.frequency,942+boost*610+speed*4.871,.059)
  set(cutoff.frequency,157+rpm*.126+(gas?202:0)+boost*505)
  set(volume.gain,active&&enabled?.68:0,.03)
  set(drive.gain,gas?.229:.118)
  set(wind.gain,Math.min(.52,speed*.012))
  set(rain.gain,(p.raining||0)*.078,.17)
  set(splash.gain,(p.wet||0)*Math.min(.089,speed*.00285))
  set(rough.gain,Math.min(.96,speed*.039)*[.09,.49,.79,.87,.27,.54][p.surface])
  let sq=p.vehicle===3?0:clamp((p.skid-.13)*1.12,0,1)
  set(squeak.gain,sq*(p.surface===2||p.surface===3?.048:.26),.072)
  for(let i=0;i<tires.length;i++)set(tires[i].frequency,733+i*111+sq*348+speed*2+Math.sin(29*t+i)*33)
  set(buzz.frequency,1150+sq*505)
 }
 function street(walkers,camera,p,inside){
   if(feet&&enabled&&active&&!p.flying&&Math.abs(p.v)<13&&walkers)
    feet(walkers,camera,p,inside)
 }
 // A short rubber knock for the leading edge and a lower thud as the
 // tyre drops. The solver limits contacts independently on the two axles.
 const tyreHits=new Map(),axleReady=[0,0]
 function wheelHit(index,level,up){
   if(!ctx||!active||!enabled||level<.086)return
   const rear=index>>1,now=ctx.currentTime
   if(now<axleReady[rear])return
   axleReady[rear]=now+.082
   const key=rear*2+(up?1:0)
   let sample=tyreHits.get(key)
   if(!sample){
     const hz=ctx.sampleRate
     sample=ctx.createBuffer(1,Math.round(hz*.217),hz)
     const a=sample.getChannelData(0),freq=(rear?85:98)*(up?1:.86)
     const random=rng(35073+key)
     let low=0
     for(let i=0;i<a.length;i++){
       const t=i/hz,x=random()*2-1,phase=Math.PI*2*freq*t
       low+=.12*(x-low)
       const knock=Math.sin(phase*(1+.29*Math.exp(-52*t)))*.58*Math.exp(-26*t)
       const edge=(x-low)*.22*Math.exp(-112*t)+low*.83*Math.exp(-45*t)
       const bounce=t>.039?.137*Math.sin((t-.039)*freq*9.79)*Math.exp(-24*(t-.039)):0
       a[i]=(knock+edge+bounce)*Math.min(1,t*640,(a.length-i-1)*150/hz)
     }
     tyreHits.set(key,sample)
   }
   const pan=ctx.createStereoPanner?.(),g=gain((.14+.26*level)*Math.sqrt(level),pan||volume)
   if(pan){pan.pan.value=index%2?.54:-.54;pan.connect(volume)}
   const source=ctx.createBufferSource()
   source.buffer=sample;source.playbackRate.value=.961+rand()*.082
   source.connect(g);source.start()
   source.onended=()=>{source.disconnect();g.disconnect();pan?.disconnect()}
 }
 function touchdown(rate){
   if(!ctx||!active||!enabled)return
   const t=ctx.currentTime,amp=clamp(.19+rate*.124,.15,1)
   for(let [delay,hz,strength] of [[0,132,2.278],[.148,205,1.38],[.012,1266,.344]]){
    const bus=gain(amp*strength,volume)
    const filterNode=filter(hz<300?"lowpass":"bandpass",hz,.963,bus)
    bus.gain.setValueAtTime(amp*strength,t+delay)
    bus.gain.exponentialRampToValueAtTime(.0001,t+delay+.367)
    const n=noise(filterNode,t+delay)
    n.stop(t+delay+.385);n.onended=()=>{bus.disconnect();filterNode.disconnect()}
   }
 }
 function horn(range){
  if(!ctx||!enabled||range>300)return
  const t=ctx.currentTime,level=.143/(1+Math.pow(range/46,1.66))
  const bus=gain(.0001,volume)
  bus.gain.exponentialRampToValueAtTime(level,t+.021)
  bus.gain.setValueAtTime(level,t+.257)
  bus.gain.exponentialRampToValueAtTime(.0001,t+.337)
  const nodes=[392,494].map(f=>{
   const note=ctx.createOscillator()
   note.type="triangle";note.frequency.setValueAtTime(f,t)
   note.frequency.exponentialRampToValueAtTime(f*.987,t+.328)
   note.connect(bus);note.start();note.stop(t+.36)
   return note
  })
  nodes[0].onended=()=>{bus.disconnect();for(const n of nodes)n.disconnect()}
 }
 function chime(n){
  if(!ctx||!enabled||!active)return
  const t=ctx.currentTime,notes=n===4?[659,830,988,1319]:n===0?[1047]:[523]
  for(const [i,f] of notes.entries()){
   const start=t+i*.09,duration=n===0?.37:.16
   const bus=gain(.0001,volume),note=ctx.createOscillator()
   note.type="sine";note.frequency.value=f
   bus.gain.setValueAtTime(.0001,start)
   bus.gain.exponentialRampToValueAtTime(.153,start+.011)
   bus.gain.setValueAtTime(.14,start+duration*.6)
   bus.gain.exponentialRampToValueAtTime(.0001,start+duration)
   note.connect(bus);note.start(start);note.stop(start+duration+.01)
   note.onended=()=>{note.disconnect();bus.disconnect()}
  }
 }
 function person(key,strength,s){
  if(!ctx||!active||!enabled)return
  const t=ctx.currentTime
  function tap(hz,vol,seconds,delay=0,q=.92){
   const g=gain(.00001,volume),f=filter("bandpass",hz,q,g)
   g.gain.setValueAtTime(.00001,t+delay)
   g.gain.exponentialRampToValueAtTime(vol,t+delay+.008)
   g.gain.exponentialRampToValueAtTime(.00001,t+delay+seconds)
   const source=noise(f,t+delay)
   source.stop(t+delay+seconds+.01)
   source.onended=()=>{g.disconnect();f.disconnect();source.disconnect()}
  }
  if(key==="jets"){
   tap(806,.29,.215,.0,1.9);tap(1370,.26,.24,.046,2.1)
   tap(275,.69,.873,.098,.78);tap(147,.64,1.05,.17,.62)
   tap(2710,.117,.98,.18,1.1)
  }else if(key==="burn"){
   // Lock the cowls, light the chamber, then let the intake tone climb.
   tap(2180,.141,.129,.001,2.1);tap(510,.243,.188,.021)
   tap(141,.87,.94,.062,.61);tap(731,.329,.62,.089,1.19)
   const bus=gain(.0001,volume),note=ctx.createOscillator()
   note.type="sine"
   note.frequency.setValueAtTime(163,t+.037)
   note.frequency.exponentialRampToValueAtTime(49,t+.279)
   note.frequency.exponentialRampToValueAtTime(37,t+.692)
   bus.gain.setValueAtTime(.0001,t+.037)
   bus.gain.exponentialRampToValueAtTime(.294,t+.083)
   bus.gain.exponentialRampToValueAtTime(.0001,t+.783)
   note.connect(bus);note.start(t+.036);note.stop(t+.8)
   note.onended=()=>{note.disconnect();bus.disconnect()}
  }else if(key==="purge"){
   tap(1730,.11,.43);tap(552,.177,.289,.023)
  }else if(key==="step"||key==="land"||key==="jump"){
   const heel=key==="land"?.81:s.mode==="run"?.49:.29
   const hard=s.surface!==3
   tap((hard?135:96)+rand()*44,heel,.172)
   tap((hard?882:2220)+rand()*471,heel*(hard?.18:.16),.139,.014)
   if(!hard||listener.raining)tap(2800,.056,.206,.042)
  }else if(key==="wade"){
   const vol=Math.min(.235,.069+strength*.044)
   tap(157,vol,.18);tap(740,vol*.63,.29,.03)
   for(let j=0;j<4;j++)tap(1610+rand()*1690,vol*.31,.12,.038+j*.021,1.9)
  }else if(key==="splash"||key==="stroke"){
   const v=key==="splash"?clamp(strength*.045,.23,.95):.117
   tap(245,v*1.1,.61);tap(1245,v*.54,.76,.019)
   for(let j=0;j<6;j++)tap(1200+rand()*2384,v*.29,.16,j*.039,2)
  }else if(key==="ignite"){
   tap(134,.47,.42);tap(1140,.262,.44,.038);tap(2410,.144,.49,.073)
  }else if(key==="shutdown"){
   tap(364,.12,.43);tap(101,.17,.48,.083)
  }else if(key==="altimeter"){
   for(const delay of [0,.163]){
    const note=ctx.createOscillator(),g=gain(.00001,volume)
    note.frequency.value=delay?1245:988
    const start=t+delay
    g.gain.setValueAtTime(.00001,start)
    g.gain.exponentialRampToValueAtTime(.129,start+.009)
    g.gain.setValueAtTime(.118,start+.073)
    g.gain.exponentialRampToValueAtTime(.00001,start+.116)
    note.connect(g);note.start(start);note.stop(start+.121)
    note.onended=()=>{note.disconnect();g.disconnect()}
   }
  }else if(key==="deploy"){
   tap(98,.95,.56,.11);tap(369,.37,.45,.04)
   tap(1607,.23,.62,.18);tap(138,.43,.48,.41)
  }else if(key==="fold"){
   const tension=clamp(strength,.12,1)
   tap(1266,.24*tension,.135);tap(449,.293*tension,.292,.038)
   for(let j=0;j<4;j++)tap(2032-j*327,tension*(.147-j*.023),.14,.098+j*.074,1.3)
  }else if(key==="door"||key==="latch"){
   const close=key==="latch"
   tap(close?122:220,close?1.09:.38,.237);tap(1095,.18,.094,.012)
   tap(450,.094,.112,.069,2.4)
  }else if(["hit","tumble","nudge"].includes(key))impact({speed:strength,kind:"pieszy"})
 }
 return {toggle,update,impact,touchdown,wheelHit,horn,chime,street,person}
}
