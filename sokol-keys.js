// The latch lives with the game's physical key set. A pause, map, chat,
// teleport or lost window focus clears both the stage and the tap sequence.
const tap="suit:tap",double="suit:2",triple="suit:3"
const times=new WeakMap()
export function cancelBurn(keys){
 keys.delete(tap);keys.delete(double);keys.delete(triple)
}
export function selectedBurn(keys){
 return keys.has(triple)?3:keys.has(double)?2:0
}
export function shiftTap(keys,when){
 // A repeat event and pressing both Shift keys simultaneously are holds.
 if(keys.has("ShiftLeft")||keys.has("ShiftRight"))return
 const elapsed=when-(times.get(keys)??-Infinity)
 const next=keys.has(tap)&&elapsed>=0&&elapsed<=425
 times.set(keys,when)
 if(!next){
  cancelBurn(keys);keys.add(tap)
 }else if(keys.has(double)){
  keys.delete(double);keys.add(triple);keys.delete(tap)
 }else keys.add(double)
}
export function suitTurn(keys,left,right,stick){
 // When two keys overlap for a few frames, honour the most recent one.
 // Set iteration follows keydown order. Releasing it restores the old key.
 if(!left&&!right)return Math.max(-1,Math.min(1,stick))
 if(left!==right)return right-left
 let side=0
 for(const code of keys){
  if(code==="KeyD"||code==="ArrowRight")side=1
  if(code==="KeyA"||code==="ArrowLeft")side=-1
 }
 return side
}
