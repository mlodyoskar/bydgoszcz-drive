// A short throw is a walk. Pushing beyond the ring starts a run without
// stealing the other thumb from the view, jump and canopy controls.
export function footStick(element){
 const input={turn:0,forward:0,sprint:false,clear}
 const thumb=element.firstElementChild
 let active=null,x=0,y=0,radius=1
 function clear(event){
  if(event&&event.pointerId!==active)return
  active=null;input.turn=input.forward=0;input.sprint=false
  element.classList.remove("active","run")
  thumb.style.transform=""
 }
 function move(e){
  if(active!==e.pointerId)return
  const dx=(e.clientX-x)/radius,dy=(y-e.clientY)/radius
  const length=Math.hypot(dx,dy),k=Math.max(1,length)
  const strength=Math.min(1,Math.max(0,(length-.12)/.61))/(length||1)
  input.turn=dx*strength;input.forward=dy*strength
  input.sprint=length>(input.sprint?.92:1.13)
  thumb.style.transform="translate("+dx*radius*.78/k+"px,"+(-dy*radius*.78/k)+"px)"
  element.classList.toggle("run",input.sprint)
 }
 element.onpointerdown=e=>{
  if(active!=null)return
  e.preventDefault()
  const b=element.getBoundingClientRect()
  x=b.x+b.width*.5;y=b.y+b.height*.5;radius=b.width*.388
  active=e.pointerId
  element.setPointerCapture(active)
  element.classList.add("active")
  move(e)
 }
 element.onpointermove=move
 element.onlostpointercapture=element.onpointerup=element.onpointercancel=clear
 return input
}
