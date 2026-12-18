import {skylight} from "./diffuseSky.js"
import {rainfall} from "./rainfall.js"
import * as T from "three"
import {vec,clamp,lerp,rng} from "./util.js"
// Lampposts are recorded while staging real street furniture. A small
// light map around the player avoids a per-fragment loop over the city.
const n=256,buffer=new Uint8Array(n*n*4)
const pools=new T.DataTexture(buffer,n,n)
pools.minFilter=pools.magFilter=T.LinearFilter
pools.needsUpdate=true
export const climate={
 cityNight:{value:0},wetness:{value:0},lanterns:{value:pools},boxOrigin:{value:new T.Vector2()}
}
export const commonWeather=`
 uniform float cityNight,wetness;
 uniform sampler2D lanterns;
 uniform vec2 boxOrigin;
 vec3 localLamps(vec3 spot){
    if(cityNight<.001)return vec3(0.);
    vec2 p=(spot.xz-boxOrigin)/256.;
    float edge=max(abs(p.x-.5),abs(p.y-.5));
    vec4 lights=texture2D(lanterns,p);
    float h=lights.a*135.;
    float height=1.-smoothstep(3.,10.,spot.y-h);
    return 2.45*cityNight*lights.rgb*height*(1.-smoothstep(.392,.493,edge));
 }
`
const modes=[
 // Direction in world space, direct and ambient colour, haze and cloud cover.
 {name:"Dzień",dir:[.91,.56,-.39],sun:0xffe5c7,power:4.29,sky:0xcddfff,earth:0xdabd9e,light:1.49,haze:0xc9d7e5,fog:.00217,exposure:1.036,clouds:.015},
 {name:"Złota godzina",dir:[-.961,.206,-.234],sun:0xffbb78,power:4.71,sky:0xb8ceff,earth:0xe9a46e,light:1.47,haze:0xe3c7b1,fog:.00202,exposure:1.123,clouds:-.023,dusk:.22,night:.077},
 {name:"Zmierzch",dir:[-.812,.074,-.57],sun:0xff9371,power:.62,sky:0x779fed,earth:0x8c7798,light:.987,haze:0x9b97ba,fog:.00257,exposure:1.14,clouds:.002,dusk:.956,night:.996},
 {name:"Deszcz",dir:[.65,.83,.33],sun:0xe0ecff,power:.264,sky:0xc9d9ed,earth:0xb5aaa1,light:2.22,haze:0xc7d2df,fog:.00433,exposure:1.001,clouds:.23,storm:1,night:.379,wet:1},
 {name:"Po burzy",dir:[-.972,.333,-.08],sun:0xffc299,power:3.82,sky:0xb3caff,earth:0xce9b7c,light:1.57,haze:0xdbbfac,fog:.0027,exposure:1.06,clouds:.063,dusk:.32,night:.31,wet:.82}
]
function streetlights(px,pz,groups){
 const corner=climate.boxOrigin.value
 corner.set(Math.floor(px)-128,Math.floor(pz)-128)
 buffer.fill(0)
 for(let g of groups.values())for(let bulb of g.userData.bulbs||[]){
   if(bulb.failed)continue
   let {x,z,y,old,radius,strength=1}=bulb
   const xo=x-corner.x-.5,zo=z-corner.y-.5,r=radius||(old?11.8:17.2)
   if(xo<-r||xo>n+r||zo< -r||zo>n+r)continue
   const startX=Math.max(0,Math.floor(xo-r)),endX=Math.min(n-1,xo+r)
   const startZ=Math.max(0,Math.floor(zo-r)),endZ=Math.min(n-1,zo+r)
   const dy2=radius?radius*radius*.32:(old?19:49)
   for(let j=startZ;j<=endZ;j++)for(let i=startX;i<=endX;i++){
     let r2=((i-xo)**2+(j-zo)**2)
     if(r2>=r*r)continue
     const power=clamp(1-r2/(r*r),0,1)
     let k=(i+j*n)*4
     let luminance=strength*power*dy2/(dy2+1.52*r2)*power
     buffer[k]=Math.min(255,buffer[k]+luminance*222)
     buffer[k+1]=Math.min(255,buffer[k+1]+luminance*(old?121:182))
     buffer[k+2]=Math.min(255,buffer[k+2]+luminance*(old?52:139))
     buffer[k+3]=Math.max(buffer[k+3],Math.min(255,255*y/135))
   }
 }
 pools.needsUpdate=true
}
export function weather({renderer,scene,sun,air,world,post,d,car,p,refresh}){
 const {sky,sunDir,light}=sun
 post.options.sun=sun
 const irradiance=skylight(scene,renderer,air.panorama.texture)
 let active=0,oldX=Infinity,oldZ=Infinity,version=-1
 const river=world.materials.water.uniforms
 river.sun.value=sunDir;river.haze.value=scene.fog.color
 const rain=rainfall(scene)
 const bulbs=new T.Group()
 scene.add(bulbs)
 let headlights=[]
 for(let side of [-.672,.672]){
  const spot=new T.SpotLight(0xfff2d4,0,52,.517,.947,1.72)
  spot.position.set(side,.71,-2.16)
  spot.target.position.set(side*3.36,.18,-15.31)
  bulbs.add(spot,spot.target);headlights.push(spot)
 }
 let index=0
 const panel=document.querySelector('#weather')
 const buttons=modes.map((o,i)=>{
   let b=panel.appendChild(document.createElement('button'))
   b.type='button';b.textContent=o.name
   b.addEventListener('click',()=>select(i))
   return b
 })
 let policy=null
 function select(id,initial=false,network=false){
   if(!initial&&!network&&policy&&!policy(id))return "Pogodę ustawia gospodarz"
   index=id
   let o=modes[id]
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===id)))
   sunDir.set(...o.dir).normalize()
   sky.color.set(o.sky);sky.groundColor.set(o.earth);sky.intensity=o.light
   light.color.set(o.sun);light.intensity=o.power
   scene.fog.color.set(o.haze);scene.fog.density=o.fog;scene.background.copy(scene.fog.color)
   renderer.toneMappingExposure=o.exposure
   post.options.glow=.075+.153*(o.night||0)
   climate.cityNight.value=o.night||0;climate.wetness.value=o.wet||0
   d.wet=climate.wetness.value;p.wet=d.wet;p.raining=o.storm||0
   post.options.wet=d.wet
   post.options.particulate=[.00033,.00094,.00035,.00106,.00108][id]
   for(let bulb of headlights)bulb.intensity=(o.night||0)*258
   river.bright.value=clamp(o.power/3.98,.0,1.12)
   version=-1
   if(!initial){
     air.bake(o.clouds,o.storm||0,o.dusk||0)
     refresh()
   }
   irradiance.apply(id,o,sky,sunDir)
   return o.name
 }
 function update(x,y,z,t){
   let o=modes[index]
   // Extend clear-weather visibility with the geometric horizon. Rain and
   // dusk still scatter more light than a clear afternoon.
   const glide=p.onFoot?Math.min(1,Math.max(0,((p.person?.agl||0)-16)/94)):0
   scene.fog.density=o.fog*(p.flying?.083:(o.storm?.85:.608)*(1-glide)+.102*glide)
   // Leaving a car keeps both beams on the car. A pedestrian or pilot
   // arriving without a vehicle never carries two spotlights through town.
   const vehicle=p.onFoot?p.parked:p
   bulbs.visible=!!(o.night&&vehicle&&!vehicle.flying)
   rain.update(!!o.storm&&!Number.isFinite(d.ceiling(x,z,y)),p,t)
   if(bulbs.visible){
    bulbs.position.set(vehicle.x,vehicle.y,vehicle.z)
    for(const lamp of headlights)lamp.position.y=car.spec.id===3?2.447:car.spec.id===1?1.012:car.spec.id===2?.604:.71
    bulbs.rotation.set(vehicle.pitch||0,-vehicle.a,vehicle.bank||0,"YXZ")
   }
   illuminate(x,z)
 }
 function illuminate(x,z){
   let o=modes[index]
   if(o.night&&(Math.hypot(x-oldX,z-oldZ)>12||version!==world.revision())){
     oldX=x;oldZ=z;version=world.revision()
     streetlights(x,z,world.loaded)
   }
 }
 select(0,true)
 return {rain,update,illuminate,select,modes,policy:fn=>policy=fn,current:()=>index,next:()=>select((index+1)%modes.length)}
}
