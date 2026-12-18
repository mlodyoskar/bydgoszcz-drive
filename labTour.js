const places=[
 ["most","Mostowa",75.35,232.5,.409,0],
 ["port","Stary Port",111,157.5,1.263,0],
 ["rynek","Stary Rynek",13.2,341,3.261,0],
 ["kawiarnia","Witryny Rynku",24.06,375.25,-1.86,1],
 ["gersona","Gersona",-1415.4,1581.49,1.2894,0],
 ["kossaka","Kossaka",-1203.259,1285.743,2.699,0],
 ["niemcz","Niemcz",2243.209,-6392.464,.121,0],
 ["wieczor","Rynek po zmroku",13.2,341,3.261,2],
 ["deszcz","Po burzy",21,310,-.557,4]
]
export function cityTour(game,conditions,view){
 const root=document.getElementById("labPlaces")
 let current=-1
 function visit(i){
  if(i<0||i>=places.length||!["drive","pause"].includes(game.mode()))return
  const [id,name,x,z,a,weather]=places[i]
  current=i
  game.map.cancel()
  game.set("drive")
  if(game.walk({name,x,z,a})){
    if(conditions.current()!==weather)conditions.select(weather)
    view.preview(a,[-.165,-.382,-.344,-.286,-.206,-.178,-.192,-.345,-.276][i])
    game.map.update()
    game.toast(name+"  ·  "+(i+1)+" / "+places.length+"  ·  I dalej")
  }else game.toast("Brak miejsca na chodniku")
 }
 places.forEach(([id,name],i)=>{
  const button=document.createElement("button")
  button.type="button";button.textContent=name;button.dataset.stop=id
  button.onclick=()=>visit(i)
  root.appendChild(button)
 })
 window.addEventListener("keydown",event=>{
  if(event.defaultPrevented||event.repeat||event.code!=="KeyI"||event.metaKey||event.altKey||event.ctrlKey)return
  if(event.target.matches?.("input,textarea,select")||event.target.isContentEditable)return
  const direction=event.shiftKey?-1:1
  visit((current<0?(direction>0?0:places.length-1):current+places.length+direction)%places.length)
 })
 const id=location.hash.match(/^#lab-([a-z]+)$/)?.[1]
 if(id)visit(places.findIndex(x=>x[0]===id))
 else if(!location.hash)game.toast("Laboratorium · I przenosi do kolejnego miejsca")
}

