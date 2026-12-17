import {rotorSound} from "./rotorSound.js"
import {model} from "./models.js"
import {clamp,rng} from "./util.js"
export function engine() {
 let blades,turbines,lowJet,blast,airy,intake,shafts=[]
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
  if(h.fragile){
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
 function update(rpm,p,mode){
  active=mode==="drive"
  if(!ctx)return
  let t=ctx.currentTime,speed=Math.abs(p.v),gas=!!p.throttle;
  const set=(param,value,k=.05)=>param.setTargetAtTime(value,t,k)
  blades(p,set)
  const f=p.flight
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
  let sq=clamp((p.skid-.13)*1.12,0,1)
  set(squeak.gain,sq*(p.surface===2||p.surface===3?.048:.26),.072)
  for(let i=0;i<tires.length;i++)set(tires[i].frequency,733+i*111+sq*348+speed*2+Math.sin(29*t+i)*33)
  set(buzz.frequency,1150+sq*505)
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
 return {toggle,update,impact,touchdown}
}
