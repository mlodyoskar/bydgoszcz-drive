import {looseBelts} from './aircraftAccess.js'
import {instrumentsPanel} from './jetPanel.js'
import {tools,group,batch,span} from './coach.js'
import {TAU,lerp,clamp} from './util.js'
import {canopy} from './jetBody.js'

// Enclosed pressure cell, high back seat and a five-point harness.
// The visor and helmet disappear from the pilot's own view.
export function flightDeck(parent,m,d){
 const deck=group(parent),crew=group(deck)
 crew.name='BA-08 · pilot'
 const {shell,tube,box,ellipsoid,disc}=tools(deck)
 const charcoal=m.mat(0x12161a,.061,.771),fabric=m.mat(0x353c45,.034,.94)
 box(m.black,0,.224,-1.709,1.083,.079,2.626,.034)
 for(let s of [-1,1]){
  shell(m.matte,23,4,(u,v)=>{
   let z=lerp(-3.39,.0,u),p=canopy(z,s,.006)
   return [lerp(p[0],.436*s,v),lerp(p[1],.154,v),z]
  })
  tube(charcoal,span(17,u=>canopy(lerp(-3.052,-.672,u),s,.012)),.044)
  box(m.trim,s*.484,.403,-1.892,.178,.277,1.696,.036)
  box(m.rubber,s*.503,.557,-1.658,.175,.064,.95,.024)
  box(m.navy,s*.31,.712,-1.321,.172,.687,.211,.071).rotation.x=.15
 }
 box(m.trim,0,.731,-1.358,.703,1.007,.191,.062).rotation.x=.134
 box(fabric,0,.764,-1.417,.58,.64,.139,.032).rotation.x=.136
 box(charcoal,0,1.142,-1.304,.473,.389,.24,.093).rotation.x=.137
 box(m.rubber,0,.389,-1.689,.672,.156,.736,.045)
 box(m.matte,0,.591,-.918,1.06,.726,.349,.071)
 shell(m.matte,33,16,(u,v)=>{
  const z=lerp(-1.154,.712,v)
  const [x,y]=canopy(z,2*u-1,-.027)
  return [x,y,z]
 })
 for(let s of [-1,1]){
  const X=s*.298
  tube(m.brushed,[[X,.582,-1.149],[X,1.135,-1.16],[s*.264,1.252,-1.22]],.022)
 }
 const loose=looseBelts(deck,m,0,.467,-1.689,m.coral)
 const suit=m.mat(0x222936,.103,.681)
 const pilot=tools(crew)
 pilot.ellipsoid(suit,0,.752,-1.677,.284,.371,.211)
 pilot.ellipsoid(m.pearl,0,1.117,-1.706,.207,.241,.237,crew,20)
 pilot.ellipsoid(m.glassOpaque,0,1.142,-1.847,.208,.146,.14,crew,20)
 pilot.ellipsoid(m.seal,0,.981,-1.916,.103,.126,.084)
 for(let s of [-1,1]){
  pilot.disc(m.navy,s*.204,1.101,-1.718,.096,.04,crew,'x',19)
  pilot.disc(m.coral,s*.225,1.101,-1.718,.053,.013,crew,'x',19)
  pilot.tube(suit,[[s*.212,.884,-1.696],[s*.336,.677,-1.788],[s*.266,.607,-2.066]],.081)
  pilot.tube(m.coral,[[s*.195,.947,-1.518],[s*.194,.988,-1.691],[s*.103,.72,-1.871],[s*.045,.531,-1.817]],.032)
  pilot.tube(m.navy,[[s*.022,1.257,-1.873],[s*.025,1.354,-1.71],[s*.024,1.28,-1.552]],.022)
 }
 pilot.tube(m.seal,[[0,.951,-1.956],[-.086,.854,-2.029],[-.171,.506,-1.852]],.034)
 const panel=instrumentsPanel(deck,m,d)
 batch(crew);batch(deck)
 return {update(p,time,inside,remote){
  crew.visible=!inside&&!p.vacant
  loose.visible=!!p.vacant&&!inside
  if(!remote)panel(p,time,inside)
 }}
}
