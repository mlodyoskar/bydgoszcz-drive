import {palette} from './helicopterModelParts.js'
import * as T from 'three'
import {finishes} from './coach.js'
export function heliFinishes(env){
 const m=finishes(env)
 const lacquer=(color,metalness=.313,roughness=.223)=>new T.MeshPhysicalMaterial({
  color,metalness,roughness,clearcoat:1,clearcoatRoughness:.082,side:T.DoubleSide,
  envMap:env,envMapIntensity:.97
 })
 const glaze=(color,tint)=>m.sky(color,.664,.089,1.129,{transparent:true,opacity:tint,depthWrite:false,forceSinglePass:true})
 const pearl=lacquer(0xfffcf1,.271),teal=lacquer(0x093743,.444),aqua=lacquer(0x18b9ad)
 const spice=lacquer(0xf46322,.352),belly=lacquer(0x122931,.397)
 const bronze=m.sky(0xa3673b,.814,.372,.97),gun=m.sky(0x454947,.694,.332,.913)
 const dash=m.mat(0x212831,.111,.687),fabric=m.mat(0x363d43,.03,.881)
 const amber=m.lit(0xffbd53,2.1),green=m.lit(0x41ff99,2.4),strobe=m.lit(0xf9fcff,2.771)
 palette(aqua,[pearl,teal,aqua,spice,belly])
 palette(m.brushed,[m.brushed,m.alloy,m.silver,gun,bronze])
 palette(m.rubber,[m.seal,m.black,m.rubber,fabric])
 palette(green,[green,amber,strobe,m.white,m.led])
 return {...m,pearl,teal,belly,aqua,spice,gun,bronze,dash,fabric,amber,green,strobe,
  clear:glaze(0x729ba4,.478),tint:glaze(0x325363,.581)}
}
