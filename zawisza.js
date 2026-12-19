import {parking} from "./zawiszaParking.js"
import {plaza,plazaStops} from "./zawiszaPlaza.js"
import {frame} from './masonry.js'
import {sx,sz,az,datum} from './zawiszaGrade.js'
import {pitch} from './zawiszaField.js'
import {stand} from './zawiszaSeats.js'
import {canopy,west,floodlights,masts,scoreboard} from './zawiszaStructure.js'
import {frontage,press} from './zawiszaEast.js'

export const stadiumFrame=g=>frame(g,sx,sz,az)
export function attachZawisza(d){
 const F=stadiumFrame(null),{P}=F
 const stop=(x,z,X,Z,r,kind)=>{
  let [u,,v]=P(x,0,z),[U,,V]=P(X,0,Z)
  if(x===X&&z===Z)d.obstacle({x:u,z:v,r,kind})
  else d.obstacle({x:u,z:v,X:U,Z:V,r,kind})
 }
 plazaStops(stop,d,F)
 for(let [x,z] of masts)stop(x,z,x,z,1.169,'maszt')
 stop(103.691,-21.326,103.691,17.163,.298,'schody')
 for(let k of [-1,1]){
  stop(103.691,-2.16+19.166*k,99.175,-2.16+23.087*k,.247,'schody')
  stop(99.175,-2.16+23.087*k,104.327,-2.16+33.546*k,.299,'schody')
  stop(104.327,-2.16+33.546*k,94.678,-2.16+38.292*k,.167,'schody')
 }
}
export function zawisza(g,shade,d,b,detail,f){
 let i=b.index
 let external=i===25787||i===25788||i===10677
 if(!external&&(i<56557||i>56561))return false
 g.base=datum;g.drape=null
 let F=stadiumFrame(g)
 if(external){plaza(g,d,F,detail,i);parking(g,shade,d,F,detail,b)}
 if(i===56557){stand(g,F,3,detail);floodlights(g,F,detail,-1);scoreboard(g,F,detail)}
 if(i===56558){stand(g,F,0,detail);frontage(g,F,detail);press(g,F,detail);canopy(g,F,detail)}
 if(i===56559)west(g,F,detail)
 if(i===56560){stand(g,F,2,detail);floodlights(g,F,detail,1)}
 if(i===56561){stand(g,F,1,detail);pitch(g,F,detail)}
 return true
}
