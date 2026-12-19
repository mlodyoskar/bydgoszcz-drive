import {shopSigns} from "./kossakaShop.js"
import {gorzHistoryLabels} from "./gorzHistory.js"
import {hospitalsLabels} from "./hospitals.js"
import {waterTowerLabels} from "./water-tower.js"
import {philharmonicLabels} from "./philharmonic.js"
import {fordonLabels} from "./fordon.js"
import {stationLabels} from "./station.js"
import {gdanskaLabels} from "./gdanska.js"
import {canvas} from "./util.js"
// 256x64 panels. 64..127 are permanent placards; the rest are generated from
// the local street register. Only the largest streets need a shared atlas.
const items=[
 ["LEMARA","#161618","#f5f4ed","Georgia"],["O P E R A    N O V A","#3f4240","#e7e3da","Georgia"],["MŁYNY ROTHERA","#f4f3ef","#302f2a"],
 ["BYDGOSZCZ GŁÓWNA","#f8fbff","#183771"],["BYDGOSZCZ","#fafafa","#303c4d"],
 ["Niemcz","#fff","#167146"],["Bydgoszcz","#fff","#167146"],["Myślęcinek","#fff","#167146"],
 ["BIBLIOTEKA","#efe1c0","#392c20","Georgia"],["GALERIA","#f3dfae","#25333a"],["LODY","#fcf6ee","#83312a","Georgia"],
 ["RESTAURACJA","#f4d5a5","#28211a","Georgia"],["APTEKA","#fff","#1f6846"],["KSIĘGARNIA","#efdcba","#3d352a","Georgia"],
 ["ZEGARMISTRZ","#e3d3bb","#382d2e","Georgia"],["CUKIERNIA","#ecd3b0","#5a3023","Georgia"],["PIZZERIA","#e7dcc1","#294135"],["KWIATY","#fdf4d7","#502f31","Georgia"],
 ["PIEKARNIA","#e9dcc0","#392a23","Georgia"],["KAWIARNIA","#f7dfb3","#1e2926","Georgia"],["BISTRO","#fde3ae","#1a2324"],["OPTYK","#e8eaf1","#323e53"],
 ["TEATR","#fff","#8d2124"],["MUZEUM","#eee5cf","#292321","Georgia"],["TOR BYDGOSZCZ","#fff","#172432"],["START · META","#fff","#a22919"],
 ["LOTNISKO","#f8f6f1","#1b3562"],["SZKOŁA PODSTAWOWA","#f4f0e2","#9c241b"],["URZĄD MIASTA","#e9dcb6","#46332a","Georgia"],
 ["STADION","#f5eddd","#213754"],["PRZYSTAŃ   BYDGOSZCZ","#f4f5ea","#343436"],["PRZYSTANEK","#eef4f7","#233a60"],
 ["TRAMWAJ","#fdc67b","#11120f"],["Fordon","#f6f7ed","#20643f"],["Centrum","#f7f9f2","#1f7349"],["Osielsko","#fff","#156438"],
 ["KARTODROM","#eee","#383836"],["SZPITAL","#fcfaf7","#33619a"],["POCZTA","#eddcb4","#8b1919","Georgia"],["POLITECHNIKA","#eee","#2d3947"],
 ["TEATR POLSKI","#eee","#332c28"],["RYNEK","#fcfaf4","#2b3c58"],["ZOO","#ededda","#314b37"],["BRDA","#fff","#2c5786"],
 ["UNIWERSYTET","#fff","#1f385f"],["DWORZEC","#dce4ef","#203252"],["URZĄD","#f6e5c4","#583d35","Georgia"],["PAŁAC","#f7edd1","#3b352a","Georgia"],
 ["SERWIS","#fafafa","#942622"],["AUTO MYJNIA","#fff","#1d4663"],["MARKET","#f4f2e7","#945030"],["WARSZTAT","#fff","#233845"],
 ["HOTEL","#eddbaf","#222326","Georgia"],["BAR","#fff","#173550"],["FRYZJER","#eee","#323238"],["ODZIEŻ","#eee","#353132"],
 ["KINO","#eee","#8e2c29"],["RECEPCJA","#eee","#333338"],["OSIEDLE","#fff","#173542"],["REJSY","#fff","#1c435b"],
 ["F I L H A R M O N I A","#33302b","#d9c8ac","Georgia"],["GRODZKA","#f7e4c4","#37332c"],["HALA TARGOWA","#f9f1d0","#593e2c","Georgia"],["DWORCOWA","#fff","#17416c"],
 ["ANTYKWARIAT","#39232a","#f2cf9d","Georgia"],["A P T E K A","#6a5327","#ede4ce","Georgia"],["POD ORŁEM","#ffecd9","#183d2d","Georgia"],
 ["STARY   RYNEK","#fcfaf4","#194172"],["KAWIARNIA","#fcf6e1","#792627","Georgia"],["RESTAURACJA","#ffe3b4","#6e3b24","Georgia"],
 ["GALERIA","#efefef","#18746e"],["HOTEL","#d8c694","#502b20","Georgia"],["KSIĘGARNIA","#fae8c1","#442f26","Georgia"]
]
export function legends(d){
 let ranks=new Map(),table=new Map()
 for(let s of d.segments){
  if(!s.name||s.cl>5)continue
  let len=(ranks.get(s.name)||0)+s.len/(1+s.cl*.44)
  ranks.set(s.name,len)
 }
 let ordered=[...ranks].sort((a,b)=>b[1]-a[1])
 const rows=[...items]
 gdanskaLabels(d,rows)
 stationLabels(d,rows)
 shopSigns(d,rows)
 gorzHistoryLabels(d,rows)
 hospitalsLabels(d,rows)
 waterTowerLabels(d,rows)
 philharmonicLabels(d,rows)
 fordonLabels(d,rows)
 d.civicPlaques=["RADA MIASTA","PREZYDENT MIASTA","URZĄD MIASTA","BYDGOSZCZY"].map(text=>{
   rows.push([text,"#f7e9d8","#8d2023"])
   return rows.length+63
 })
 d.destinationFirst=rows.length+64
 for(let entry of d.lines){
   entry.tile=rows.length+64
   rows.push([entry[0]+"  "+entry[1].toUpperCase(),"#ffaa34","#090f12"])
 }
 d.destinationEnd=rows.length+64
 for(let [name] of ordered.slice(0,512-items.length)){
    table.set(name,rows.length+64)
    rows.push([name,"#fdfcf9","#104270"])
 }
 d.legend=table
 d.stationLabels=new Map()
 for(let name of d.stops){
   if(!name||rows.length>=2048)continue
   d.stationLabels.set(name,rows.length+64)
   rows.push([name,"#172131","#f5f2e8"])
 }
 for(let [name] of ordered.slice(512-items.length,512-items.length+2048-rows.length)){
    table.set(name,rows.length+64)
    rows.push([name,"#fdfcf9","#104270"])
 }

 return canvas(4096,4096,c=>{
  c.scale(1,.5)
  for(let i=0;i<rows.length;i++){
    let [txt,fg,bg,font="Arial"]=rows[i]
    c.save();c.translate((i%16)*256,Math.floor(i/16)*64)
    c.fillStyle=bg;c.fillRect(0,0,256,64)
    if(i>=items.length&&bg==="#104270"){
     c.fillStyle="#c52536";c.fillRect(0,54,256,10)
     c.fillStyle=fg;c.fillRect(0,51,256,2)
    }
    c.fillStyle=fg;c.font=(i<items.length?"bold 43px ":"600 39px ")+font
    c.textAlign="center";c.textBaseline="middle"
    c.fillText(txt,128,i<items.length?34:29,232)
    c.restore()
  }
 })
}
