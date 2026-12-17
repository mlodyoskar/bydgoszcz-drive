import {parkingLot} from "./villaParking.js"
import {supermarket,retail} from "./villaRetail.js"
import {clinic} from "./villaClinic.js"
import {cafe} from "./villaShop.js"
import {station,stationGarage} from "./villaStation.js"
import {contains} from './util.js'
import {envelope} from './villaEnvelope.js'
import {townhouse} from './villaWindows.js'
import {tiled} from './villaRoofs.js'

export function villa(g,shade,d,b,detail,f){
 const [l,t,r,c]=b.bounds,x=(l+r)*.5,z=(t+c)*.5
 if(x<445||x>3780||z< -8450||z> -5640||b.pass||!d.niemcz||!contains(x,z,d.niemcz))return false
 if(detail)parkingLot(g,shade,d,b)
 if(b.index===61064){supermarket(g,d,b,detail,f);return true}
 if(b.index>=68052&&b.index<=68054){retail(g,d,b,detail,f);return true}
 if(b.index===25996){clinic(g,d,b,detail,f);return true}
 if(b.index===39364){cafe(g,d,b,detail,f);return true}
 if(b.index===64425){station(g,d,detail,f);return true}
 if(b.index===64424){stationGarage(g,d,detail);return true}
 let ctx=envelope(g,d,b,detail,f)
 for(let wall of ctx.walls)townhouse(ctx,wall)
 tiled(ctx)
 return true
}
