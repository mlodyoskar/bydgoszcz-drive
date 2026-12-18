import {models,trials} from "./models.js"
import {colorways} from "./coach.js"
import {vec,clamp} from "./util.js"
const $=id=>document.getElementById(id)
export function showroomView({player:p,d,car,camera,quality,conditions,render,fly,restore}){
 let active=false,dirty=false,angle=-.757,elevation=1.51,drag,index=0,current=0
 const stored=camera.clone(),eye=vec(),aim=vec()
 let colors=models.map(s=>s.paint)
 let choice=0,previousPaint=false
 try{
    const cache=JSON.parse(localStorage.getItem('bd.garage.v1'))
    if(models[cache?.id]&&Number.isInteger(cache.id)){choice=cache.id;previousPaint=true}
    colors=colors.map((def,i)=>Number.isInteger(cache?.colors?.[i])&&colorways[cache.colors[i]]?cache.colors[i]:def)
 }catch{}
 if(location.hash==="#koparka")choice=3
 const silhouettes=[
   "M4 23 7 19 24 15 37 8 56 8 72 15 84 17 87 24 82 26 79 26 A8 8 0 0 0 63 26 L29 26 A8 8 0 0 0 13 26 L5 26Z M27 15 41 10 54 10 65 15Z",
   "M3 19 6 14 21 13 33 4 75 4 80 7 81 13 86 13 86 24 80 25 A9 9 0 0 0 62 25 L30 25 A9 9 0 0 0 12 25 L3 25Z M26 13 35 6 44 6 44 13Z M48 6H61V13H48Z M64 6H75V13H64Z M39 1H73V3H39Z",
   "M2 25 7 21 25 17 40 10 55 10 72 17 86 18 88 25 80 26 A9 9 0 0 0 62 26 L30 26 A9 9 0 0 0 12 26 L2 27Z M30 17 43 12 53 12 62 17Z M72 10 L88 10 88 13 83 13 81 18 78 18 79 13 72 13Z"
 ]
 const buttons=models.map(({id,type,short,name})=>{
    const b=$("models").appendChild(document.createElement('button'))
    b.type="button";b.title=name+" · "+type;b.setAttribute("aria-label",name+" "+type)
    if(id!==3)b.innerHTML='<svg aria-hidden="true" viewBox="0 0 91 35"><path fill-rule="evenodd" d="'+silhouettes[id]+'"/><circle cx="21" cy="25" r="6"/><circle cx="71" cy="25" r="6"/></svg><strong>'+short+'</strong><kbd>'+(id+1)+'</kbd>'
    if(id===3){
      b.id="kxModel"
      b.innerHTML='<svg aria-hidden="true" viewBox="0 0 91 35"><path fill-rule="evenodd" d="M37 24h43a5.5 5.5 0 1 1 0 11H37a5.5 5.5 0 0 1 0-11Zm1 3a2.5 2.5 0 1 0 0 5H79a2.5 2.5 0 1 0 0-5Z M34 22v-6l4-2h6l6-10h14v10h15l4 4v4Z M48 14h12V7h-8Z M41 13 27 1 18 2 11 25 6 25 2 30 3 34H22L15 25 21 6 27 7 36 14Z"/></svg><strong>'+short+'</strong><kbd>6</kbd>'
    }
    b.onclick=()=>select(id)
    return b
 })
 const jet=$("models").appendChild(document.createElement("button"))
 jet.type="button";jet.id="aeroModel";jet.title="Brda Aero · odrzutowiec (4)"
 jet.setAttribute("aria-label","Brda Aero · odrzutowiec")
 jet.setAttribute("aria-pressed","false")
 jet.innerHTML='<svg aria-hidden="true" viewBox="0 0 91 35"><path fill-rule="evenodd" d="M1 22 Q10 15 23 14 L34 9 Q40 7 46 12 L63 13 74 2 82 2 79 15 89 16 86 19 75 20 57 22 71 30 63 30 39 23 12 23 Z M29 14L36 10Q41 9 44 14Z"/></svg><strong>Aero</strong><kbd>4</kbd>'
 jet.onclick=()=>{if(!p.flying||p.helicopter||p.winged)fly({})}
 const heli=$("models").appendChild(document.createElement("button"))
 heli.type="button";heli.id="heliModel";heli.title="Brda Heli · helikopter (5)"
 heli.setAttribute("aria-label","Brda Heli · helikopter")
 heli.setAttribute("aria-pressed","false")
 heli.innerHTML='<svg aria-hidden="true" viewBox="0 0 91 35"><path fill-rule="evenodd" d="M4 3H65V5H36V9L47 10L50 14L74 17L80 6H84L82 17A5 5 0 0 1 77 25L75 21L50 20L41 26H38V29H50V31H10L5 29V27L10 29H20V26L9 25Q3 23 10 18L19 12Q23 10 28 10H33V5H4ZM13 19L23 13H27V20H12ZM31 13H37V20H31ZM23 26V29H35V26ZM79 18A2 2 0 1 0 79.1 18"/></svg><strong>Heli</strong><kbd>5</kbd>'
 heli.onclick=()=>{if(!p.helicopter)fly({heli:true})}
 $("models").appendChild(buttons[3])
 function aero(on){
   document.body.classList.toggle("flying",on)
   const rotary=on&&!!p.helicopter,hybrid=on&&!!p.winged
   document.body.classList.toggle("helicopter",rotary)
   jet.setAttribute("aria-pressed",String(on&&!rotary&&!hybrid))
   heli.setAttribute("aria-pressed",String(rotary))
   buttons.forEach((v,i)=>v.setAttribute("aria-pressed",String(hybrid?i===3:!on&&choice===i)))
   $("tryCar").hidden=on;$("finish").hidden=on;$("finish").previousElementSibling.hidden=on
   $("hangar").hidden=!on||rotary||hybrid
   $("kxHangar").hidden=!hybrid
   $("heliHangar").hidden=!rotary
   $("resume").textContent=on?"Wróć do lotu":"Wróć do jazdy"
   $("vehicleName").textContent=hybrid?"Brda KX · koparko-samolot":rotary?"Brda Heli · helikopter":on?"Brda Aero · odrzutowiec":models[choice].name+" · "+models[choice].type
   $("modelDesc").textContent=hybrid?"X · Lądowanie i powrót na gąsienice":rotary?"BH-03 · cztery łopaty · prędkość do 262 km/h":on?"Dwa silniki · start z pasa 08 · pułap 2200 m":models[choice].label
   $("pauseTitle").textContent=on?"Hangar":"Garaż"
   dirty=true
 }
 function select(id){
    if(p.onFoot||p.flying)restore()
    const s=models[id]
    choice=id
    $("launchKX").hidden=id!==3
    car.change(id,p)
    p.vehicle=id
    $("vehicleName").textContent=s.name+" · "+s.type
    $("modelDesc").textContent=s.label
    $("trialName").textContent=trials[id][0]
    $("carHud").textContent=s.name
    buttons.forEach((v,i)=>v.setAttribute("aria-pressed",String(i===id)))
    repaint(colors[id])
    return s.name+" · "+s.type
 }
 const picks=colorways.map(([name,color],i)=>{
    let b=document.createElement("button")
    b.type="button";b.title=name
    b.setAttribute("aria-label",name)
    b.style.setProperty("--paint","#"+color.toString(16).padStart(6,"0"))
    b.onclick=()=>{previousPaint=true;repaint(i)}
    return $("finish").appendChild(b)
 })
 function repaint(id){
   index=id;colors[choice]=id
   try{localStorage.setItem("bd.garage.v1",JSON.stringify({id:choice,colors}))}catch{}
   const [label,rgb]=colorways[id]
   car.m.paint.color.set(rgb)
   $("paintName").textContent=label
   picks.forEach((v,i)=>v.setAttribute("aria-pressed",String(i===id)))
   dirty=true
   return label
 }
 const presets=["Auto","Oszczędna","Wysoka","Ultra"].map((name,i)=>{
    const b=document.createElement('button')
    b.type='button';b.textContent=name
    b.onclick=()=>adjust(i)
    return $("quality").appendChild(b)
 })
 function adjust(i){
   current=i
   try{localStorage.setItem("bd.quality",String(i))}catch{}
   presets.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)))
   quality(i)
   dirty=true
 }
 select(choice)
 presets[0].setAttribute("aria-pressed","true")
 try{
  const saved=localStorage.getItem("bd.quality")
  if(/^[123]$/.test(saved))adjust(Number(saved))
 }catch{}
 $("weather").addEventListener('click',()=>dirty=true)
 let pad=$("garage")
 function spin(n){angle+=n;dirty=true}
 pad.onpointerdown=e=>{
    drag=[e.clientX,e.clientY,angle,elevation];pad.setPointerCapture(e.pointerId)
 }
 pad.onpointerup=pad.onpointercancel=()=>drag=null
 pad.onpointermove=e=>{
   if(!drag)return
   angle=drag[2]+(e.clientX-drag[0])*.009
   elevation=clamp(drag[3]+(e.clientY-drag[1])*.012,.37,4.7);dirty=true
 }
 pad.ondblclick=()=>{angle=-.757;elevation=1.51;dirty=true}
 function key(code){
   if(code==="KeyL"){conditions.next();dirty=true}
   if(!p.flying&&code==="KeyK"){previousPaint=true;repaint((index+1)%picks.length)}
   if(code==="ArrowLeft")spin(-.36)
   if(code==="ArrowRight")spin(.36)
 }
 function toggle(on){
   if(on===active)return
   active=on;dirty=true;drag=null
   if(on){stored.copy(camera);$("helpList").open=false;$("sheet").scrollTop=0}
   else {
     camera.copy(stored);camera.aspect=innerWidth/innerHeight
     camera.updateProjectionMatrix()
   }
 }
 function pose(){
    const W=innerWidth,H=innerHeight,rect=$("sheet").getBoundingClientRect()
    const stack=rect.left<W*.29
    const w=stack?W:Math.max(240,rect.left),h=stack?Math.max(88,rect.top):H
    let x=p.x,y=p.y,z=p.z
    const a=angle+p.a+(car.spec.id===3&&!p.flying&&!p.onFoot?-.442:0)
    const kx=!p.flying&&!p.onFoot&&car.spec.id===3
    const swim=p.person?.mode==="swim"
    const chute=p.person?.mode==="chute"
    let dist=chute?13.5:p.onFoot?4.65:p.helicopter?16.42:p.flying?20.45:kx?10.16:7.13
    let ux=Math.sin(a),uz=-Math.cos(a)
    if(!p.flying)for(let i=1.76;i<dist+.1;i+=.21)if(d.blocking(x-ux*i,z-uz*i)){
      dist=Math.max(2.6,i-.36);break
    }
    let ex=x-ux*dist,ez=z-uz*dist,ground=d.ground(ex,ez)
    eye.set(ex,swim?p.person.waterY+.56:Math.max(ground+.273,y+elevation*(p.flying?2.16:kx?2.184:chute?2.42:p.onFoot?.77:1)),ez)
    const focus=chute?3.43:swim?1.58:p.onFoot?1:p.winged?1.737:p.flying?.32:kx?1.754:.751+car.spec.ride*.88
    aim.set(x,y+focus,z)
    if(kx||p.winged){aim.x+=.68*Math.sin(p.a);aim.z-=.68*Math.cos(p.a)}
    if(p.helicopter){
      aim.x-=1.73*Math.sin(p.a)
      aim.z+=1.73*Math.cos(p.a)
    }
    camera.position.copy(eye)
    camera.lookAt(aim)
    // An off-centre projection lets a phone show the car above the controls
    // and a desktop show it alongside, at a constant perspective.
    const span=chute?Math.max(11.62*H/w,9.42*H/h):p.onFoot?Math.max(3.21*H/w,(swim?1.82:2.66)*H/h):p.helicopter?Math.max(14.13*H/w,6.91*H/h):p.flying?Math.max(16.42*H/w,8.05*H/h):kx?Math.max(7.349*H/w,4.918*H/h):Math.max(6.14*H/w,(car.spec.id===1?3.18:2.81)*H/h)
    camera.fov=Math.atan(span/(2*dist))*360/Math.PI
    camera.setViewOffset(W,H,(W-w)*.5,(H-h)*.5,W,H)
 }
 function step(){
   if(active&&dirty){dirty=false;render(0)}
 }
 window.addEventListener("resize",()=>dirty=true)
 new ResizeObserver(()=>dirty=true).observe($("sheet"))
 function onlinePaint(seat){
   if(!previousPaint&&choice===0&&seat>1)repaint([0,2,1,6,4,5,3,7][(seat-1)%8])
   previousPaint=true
 }
 return {key,aero,select,paint:()=>index,onlinePaint,toggle,step,pose,active:()=>active,redraw:()=>dirty=true,next:()=>{previousPaint=true;return repaint((index+1)%picks.length)},automatic:()=>current===0}
}
