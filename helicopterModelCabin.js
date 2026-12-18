import {looseBelts} from './aircraftAccess.js'
import {batch} from './helicopterModelParts.js'
import {group,tools,span} from './coach.js'
import {clamp,lerp} from './util.js'
import {instruments} from './helicopterModelPanel.js'

function chair(o,m,x,z,rear=false){
 const {box,tube,disc}=tools(o)
 const w=rear?.643:.695
 box(m.trim,x,-.454,z,w*.739,.247,.486,.047)
 for(let s of [-1,1]){
  const l=x+s*.178
  box(m.brushed,l,-.547,z,.054,.084,.631,.012)
  tube(m.gun,[[l,-.492,z-.209],[l,-.326,z+.192]],.024)
 }
 box(m.black,x,-.317,z,w,.16,.617,.061)
 box(m.fabric,x,-.243,z-.057,w-.084,.112,.519,.055)
 box(m.dash,x,.081,z+.231,w,.812,.187,.089).rotation.x=.142
 box(m.fabric,x,.079,z+.148,w-.151,.701,.14,.069).rotation.x=.139
 box(m.rubber,x,.549,z+.243,w*.688,.266,.161,.071).rotation.x=.138
 box(m.carbon,x,.569,z+.169,w*.556,.187,.079,.049)
 for(let s of [-1,1]){
  let u=x+s*(w*.5-.043)
  box(m.carbon,u,.044,z+.117,.104,.668,.143,.044).rotation.x=.143
  tube(m.aqua,[[u,-.218,z+.024],[u,.029,z+.059],[u,.314,z+.09],[x+s*.203,.4,z+.144]],.008)
  disc(m.trim,u,-.181,z+.137,.057,.051,o,'x',13)
  if(x===.438)continue
  let loop=[[x+s*.143,.389,z+.223],[x+s*.161,.37,z+.051],[x+s*.153,.056,z+.024],[x+s*.021,-.131,z-.091]]
  tube(m.black,loop,.025)
  tube(m.spice,loop.map(([a,b,c])=>[a,b,c-.017]),.012)
 }
 if(x!==.438)box(m.brushed,x,-.132,z-.097,.093,.076,.058,.013)
}
function pilot(o,m){
 const crew=group(o,.438,0,-.637)
 crew.name='BH-03 · pilot'
 const head=group(crew,0,.457,-.054)
 const {ellipsoid,tube,box}=tools(crew)
 const suit=m.mat(0x1f3840,.117,.702),padded=m.mat(0x3e5a56,.084,.72)
 ellipsoid(suit,0,.019,.016,.246,.314,.181,crew,18)
 box(padded,0,.089,-.119,.379,.277,.098,.041)
 for(let sign of [-1,1]){
  tube(suit,[[sign*.151,.196,.007],[sign*.271,.117,-.063],[sign*.278,-.041,-.206],[sign*(sign<0?.248:.053),-.013,-.491]],.074,crew,8,15)
  tube(m.spice,[[sign*.174,.273,.097],[sign*.179,.256,-.086],[sign*.116,.089,-.182],[sign*.045,-.149,-.167]],.025)
  box(m.silver,sign*.138,.151,-.182,.058,.048,.019,.007)
  ellipsoid(m.black,sign*(sign<0?.248:.053),.012,-.501,.063,.071,.074)
  ellipsoid(suit,sign*.126,-.166,-.226,.115,.106,.227)
  tube(suit,[[sign*.134,-.166,-.231],[sign*.128,-.224,-.549],[sign*.124,-.416,-.781]],.081)
  ellipsoid(m.black,sign*.124,-.46,-.861,.085,.077,.152)
 }
 const shade=m.sky(0x19323d,.692,.141,1.016)
 const h=tools(head)
 h.ellipsoid(m.pearl,0,.016,.013,.191,.218,.204,head,21)
 h.ellipsoid(shade,0,.021,-.104,.198,.136,.162,head,21)
 h.ellipsoid(m.trim,0,-.118,-.113,.116,.094,.101)
 for(let s of [-1,1]){
  h.disc(m.teal,s*.191,.014,.017,.089,.056,head,'x',19)
  h.disc(m.spice,s*.228,.013,.017,.054,.019,head,'x',16)
  h.tube(s<0?m.aqua:m.spice,[[s*.033,.161,-.128],[s*.036,.233,.014],[s*.033,.157,.147]],.021)
 }
 h.tube(m.black,[[.217,-.032,-.039],[.188,-.081,-.162],[.038,-.131,-.225]],.009)
 h.ellipsoid(m.rubber,.026,-.131,-.229,.041,.023,.022)
 batch(head,false);batch(crew,false)
 return (f,inside)=>{
  crew.visible=!inside
  head.rotation.y=clamp(-(f.pedal||0)*.335-(f.cyclicX||0)*.107,-.458,.458)
  head.rotation.x=(f.cyclicZ||0)*.052
 }
}
export function cabin(parent,m,d){
 const deck=group(parent),{box,tube,ellipsoid,shell}=tools(deck)
 // Rolled side liners, central tunnel and the upholstered pressure bulkhead.
 box(m.black,0,-.591,-.15,1.463,.051,2.833,.029)
 shell(m.dash,19,15,(u,v)=>{
  let z=lerp(-1.862,1.456,v)
  return [(2*u-1)*(.829-.189*(2*v-1)**2),-.577+.024*Math.abs(u-.5),z]
 })
 box(m.dash,0,.047,1.171,1.323,1.162,.093,.071)
 box(m.trim,0,.218,1.093,.912,.449,.102,.049)
 box(m.trim,0,.797,.3,.708,.143,1.281,.046)
 for(let s of [-1,1]){
  tube(m.trim,[[s*.625,-.54,-1.701],[s*.738,-.571,-.994],[s*.751,-.541,-.143],[s*.921,-.409,.52],[s*.664,-.441,1.257]],.056)
  box(m.dash,s*.882,-.339,.231,.093,.119,.69,.036)
  box(m.brushed,s*.872,-.277,.131,.031,.027,.207,.012)
  tube(m.trim,[[s*.691,-.419,.984],[s*.833,-.089,.984],[s*.8,.473,.979],[s*.576,.743,.989]],.038)
  chair(deck,m,s*.438,-.584)
 }
 chair(deck,m,0,.668,true)
 const loose=looseBelts(deck,m,.438,-.187,-.641,m.spice,batch)
 const crew=pilot(deck,m),panel=instruments(deck,m,d)
 batch(deck,false)
 return (p,dt,time,inside,photo)=>{
  crew(p.flight||{},inside||p.vacant)
  loose.visible=!!p.vacant&&!inside
  panel(p,dt,time,inside||photo)
 }
}
