// Pixel budgets include Retina, browser zoom and large external displays.
// A change of camera/slower streaming must not permanently blur the session.
export function renderScale(mode,w,h,dpr){
 const maxScale=[1.42,.84,1.56,2][mode]
 const pixels=[2950000,1250000,4110000,6900000][mode]
 return Math.min(maxScale,mode===3?Infinity:dpr,Math.sqrt(pixels/Math.max(1,w*h)))
}
export function automaticResolution(){
 let target=1,scale=1,slow=0,fast=0,frames=0,elapsed=0,retry=0,hold=0
 function clear(){slow=fast=frames=elapsed=0}
 function reset(value){
  clear()
  retry=hold=0
  return target=scale=value
 }
 function step(ms,active){
  // Ignore tab suspension, loading and the first frame after a long pause.
  if(!active||!Number.isFinite(ms)||ms>360||ms<=0){clear();return false}
  elapsed+=ms;frames++
  if(elapsed<2100)return false
  const fps=1000*frames/elapsed
  frames=elapsed=0
  const minimum=Math.min(.78,target)
  // Shrink in smaller steps near the native scale. Reserve sub-native
  // resolution for sustained frame times over ~32 ms.
  slow=fps<(scale<=1.01?31:38)?slow+1:0
  fast=fps>52?fast+1:0
  if(hold>0)hold--
  if(retry>0)retry--
  if(slow>=2&&scale>minimum+.001){
   const f=fps<26?.83:.915
   let next=Math.max(minimum,scale*f)
   if(scale>1.01&&next<1&&fps>=26)next=1
   scale=next
   if(retry>0)hold=12
   retry=0;clear()
   return true
  }
  if(fast>=3&&!hold&&scale<target-.001){
   const up=Math.min(target,scale*1.105)
   scale=target-up<.035?target:up
   retry=4;clear()
   return true
  }
  return false
 }
 return {reset,step,get scale(){return scale},get target(){return target}}
}

