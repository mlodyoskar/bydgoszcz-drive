// The loop spans complete revolutions so the blade, gearbox and exhaust
// harmonics stay phase-locked as the speed of the rotor changes.
import {TAU,clamp} from "./util.js"
export function rotorSound(ctx,output,gain,filter,noise,rand){
 const rpm=392,rev=12
 const loop=ctx.createBuffer(1,Math.round(ctx.sampleRate*60*rev/rpm),ctx.sampleRate)
 let a=loop.getChannelData(0),last=0
 for(let i=0;i<a.length;i++){
   const r=i/a.length*rev,period=r*4,u=period%1,t=r*TAU
   const c=Math.floor(period)%4
   const beat=Math.sin(t*4)+.79*Math.sin(t*8-.67)+.538*Math.sin(t*12-.97)
   const blade=Math.sin(t*16-.824)+.123*Math.sin(t*31)+.088*Math.sin(t*59)
   let thump=Math.exp(-14*u)*Math.sin(27*u)*[1.12,.913,1.016,.86][c]
   let rustle=rand()*2-1;last+=.15*(rustle-last)
   a[i]=.238*beat+.053*blade+.352*thump+last*(.583*Math.exp(-7*u)+.094)
 }
 const motor=gain(0,output),wash=filter("lowpass",283,.829,motor)
 const chop=ctx.createBufferSource()
 chop.loop=true;chop.buffer=loop;chop.connect(wash);chop.start()
 const core=gain(.091,motor),turbines=[]
 for(let [hz,v] of [[169,.69],[335,.203],[709,.34],[1068,.212],[1522,.249],[2744,.128]]){
   const o=ctx.createOscillator()
   o.frequency.value=hz;o.type="sine";o.connect(gain(v,core));o.start();turbines.push([o,hz])
 }
 const fan=filter("bandpass",553,1.49,gain(.65,motor)),air=filter("lowpass",274,.875,gain(.741,motor))
 noise(fan);noise(air)
 return (p,set)=>{
   if(!p.helicopter){set(motor.gain,0,.026);return}
   const r=clamp(p.rotor,0,1),c=p.flight.collective
   const wind=clamp(p.v*.028,0,1)
   set(motor.gain,Math.pow(r,.648)*(.474+.157*c),.048)
   set(chop.playbackRate,Math.max(.09,r),.039)
   set(wash.frequency,142+585*r+883*c+316*wind)
   set(core.gain,r*(.035+c*.035))
   set(fan.frequency,214+r*445+197*c)
   set(air.frequency,87+437*r*c+151*wind)
   for(let [o,hz] of turbines)set(o.frequency,hz*(r*.941+c*.107+.081),.117)
 }
}
