import {square,approach} from './arenaSquare.js'
import {parked,parkingFixtures} from './arenaParking.js'
import {attachRoofs} from './arenaRoofs.js'
import {ice} from './arenaIce.js'
import {iceStops} from './arenaIceGround.js'
import {moderator} from './arenaModerator.js'
import {moderateStops} from './arenaModerGround.js'
import {site,base} from './arenaGrade.js'
import {frame} from './masonry.js'
import {luczniczka} from './arenaHall.js'

export const arenaFrame=g=>frame(g,...site)
export function attachArena(d){
 let F=arenaFrame(null)
 attachRoofs(d,F)
 parkingFixtures(d,F)
 const pts=(x,z)=>{let [u,,v]=F.P(x,0,z);return [u,v]}
 const stop=(x,z,X,Z,r,kind)=>{
  let [u,v]=pts(x,z),[U,V]=pts(X,Z)
  if(x===X&&z===Z)d.obstacle({x:u,z:v,r,kind})
  else d.obstacle({x:u,z:v,X:U,Z:V,r,kind})
 }
 square(d,F,stop)
 moderateStops(stop)
 iceStops(stop)
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   let x=-2.643+s*(32.681+i*2.736)
   stop(x,57.551,x,57.551,.182,'słupek')
  }
  stop(-2.643+s*21.886,54.743,-2.643+s*26.54,54.743,.533,'stojak rowerowy')
 }
}
export function arena(g,shade,d,b,detail,f){
 const i=b.index
 if(i!==37421&&i!==19441&&i!==26742)return false
 g.base=base;g.drape=null
 let F=arenaFrame(g)
 if(i===37421){
  luczniczka(g,F,d,f,detail)
  if(detail)approach(g,F,d,f)
 }
 if(i===19441)moderator(g,F,d,f,detail)
 if(i===26742)ice(g,F,d,f,detail)
 if(detail)parked(g,shade,d,b)
 return true
}
