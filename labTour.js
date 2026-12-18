// id, display name, player x/z in metres, heading, weather, camera pitch offset
const places=[
 ["most","Mostowa",75.35,232.5,.409,0,-.165],
 ["port","Stary Port",111,157.5,1.263,0,-.382],
 ["spichrze","Spichrze nad Brdą",143,169,-3.0323,0,-.172],
 ["rynek","Stary Rynek",13.2,341,3.261,0,-.344],
 ["kawiarnia","Witryny Rynku",24.06,375.25,-1.86,0,-.286],
 ["gersona","Gersona",-1410.3,1579.1,1.2894,0,-.206],
 ["balkony","Dziedziniec",-1396.4,1594.7,2.573,0,-.388],
 ["kossaka","Kossaka",-1203.259,1285.743,2.699,0,-.178],
 ["niemcz","Niemcz",2243.209,-6392.464,.121,0,-.192],
 ["zachod","Złota godzina",19.1,364.81,3.389,1,-.38],
 ["wieczor","Rynek po zmroku",13.2,341,3.261,2,-.345],
 ["deszcz","Deszcz na Rynku",17,310,-.643,3,-.338],
 ["burza","Po burzy",91.5,187.56,-.446,4,-.157]
]
export function cityTour(game,conditions,view){
 const root=document.getElementById("labPlaces")
 document.getElementById("labCount").textContent=places.length+" miejsc"
 let current=-1
 function visit(i){
  if(i<0||i>=places.length||!["drive","pause"].includes(game.mode()))return
  const [,name,x,z,a,weather,angle]=places[i]
  game.map.cancel()
  game.set("drive")
  if(game.walk({name,x,z,a})){
    if(conditions.current()!==weather)conditions.select(weather)
    current=i
    view.preview(a,angle)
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
 else if(!location.hash)game.toast("Z · Pancerz Sokół     I · Zwiedzanie")
}
