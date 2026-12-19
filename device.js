// Decide once, before the first canvas or GPU allocation. iPadOS can
// present a desktop user agent, including when a controller is connected.
export function isHandheld(nav) {
  return !!nav && (nav.userAgentData?.mobile === true ||
    /iPhone|iPad|iPod|Android|Mobile/i.test(nav.userAgent || "") ||
    (nav.maxTouchPoints > 1 && /Mac/.test(nav.platform || "")))
}
export const handheld = isHandheld(globalThis.navigator)
export const compact = handheld && !!globalThis.__driveSafe
export function textureScale(w,h) {
  if(!handheld || w*h < 1024*1024)return 1
  if(w*h >= 4096*4096)return compact ? .25 : .375
  return compact ? .375 : .5
}
export function streetPixels(detail,far){
  if(far)return 160
  return handheld ? (detail?(compact?384:640):224) : (detail?1536:384)
}
export function frameScale(value,mode,w,h){
  if(!handheld)return value
  const pixels=compact ? 295000 : [485000,300000,675000,940000][mode]
  return Math.min(value,Math.sqrt(pixels/Math.max(1,w*h)))
}
export function yieldFrame(){
  if(!handheld)return
  return new Promise(resolve=>setTimeout(resolve,16))
}
