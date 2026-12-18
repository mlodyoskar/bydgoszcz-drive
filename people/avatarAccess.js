import {Quaternion,Euler,Vector3} from "three"
import {ease,profile} from "../coach.js"
import {clamp,lerp} from "../util.js"

// Timed contacts in the parked machine's own axes (x, height, forward).
// The same paths run backwards on exit. Approach and tilt are applied
// after the solve so the hands follow the same part on a sloped street.
const frame={x:0,y:0,z:0,a:0,joints:null}
const rotation=new Quaternion(),angles=new Euler(),base=new Vector3()
function hand(p,rig,i,x,y,f,out,down,back,grip){
 const {solve,target,pole}=rig,j=frame.joints
 target.set(x,y,-f)
 pole.set(out,down,-back)
 solve(j,3+i,5+i,7+i,.318,.349)
 j[7+i].lerp(j[5+i],.053/.349)
 if(grip)p.item|=i+1
}
function shoe(rig,i,[x,y,f,turn,pitch],knee,spread=.185,mirror=1){
 const {solve,target,pole}=rig,j=frame.joints,s=i*2-1
 target.set(mirror*x,y,-f)
 pole.set(mirror*Math.sin(knee)+s*spread,.115,-Math.cos(knee))
 solve(j,9+i,11+i,13+i,.433,.433)
 const co=Math.cos(pitch),si=Math.sin(pitch),len=.177*co+.049*si
 j[15+i].set(mirror*Math.sin(turn)*len,.177*si-.049*co,-Math.cos(turn)*len).add(j[13+i])
}

const climb=profile([
 [0,-2.106,.923,.394,.033,0,0],
 [.128,-1.707,.956,.163,.288,.087,1.26],
 [.171,-1.793,.932,.073,.245,.031,1.14],
 [.25,-2.018,.898,.128,.241,0,.71],
 [.309,-1.936,.887,.319,.342,0,.91],
 [.396,-1.722,1.033,.481,.329,.037,1.217],
 [.456,-1.561,1.254,.477,.317,.044,1.253],
 [.538,-1.421,1.586,.516,.465,.06,1.044],
 [.588,-1.382,1.798,.542,.583,.073,.944],
 [.644,-1.262,1.988,.526,.691,.029,.733],
 [.693,-1.017,2.067,.573,.772,-.028,.413],
 [.753,-.795,2.074,.411,.684,-.109,.087],
 [.818,-.668,2.019,.319,.653,-.117,-.369],
 [.891,-.637,2.008,.307,.575,-.034,-.107],
 [1,-.637,2.009,.267,.408,0,0]
])
const rung=profile([
 [0,-2.223,.094,.446,.09,0],[.128,-1.954,.106,.302,.915,-.104],
 [.23,-2.147,.094,.279,1.118,0],[.303,-1.954,.317,.563,.961,-.197],
 [.373,-1.453,.609,.652,.471,-.134],[.396,-1.359,.581,.645,.386,0],
 [.485,-1.359,.581,.645,.386,0],[.549,-1.444,1.124,.718,.173,-.301],
 [.605,-1.357,1.729,.733,.123,-.123],[.679,-.895,1.806,.886,.08,.164],
 [.75,-.773,1.753,.945,.012,.356],[1,-.773,1.753,.945,.012,.356]
])
const step=profile([
 [0,-1.993,.094,.347,-.067,0],[.081,-1.739,.224,.108,.863,-.123],
 [.138,-1.612,.094,.053,1.172,0],[.234,-1.821,.094,.059,1.185,0],
 [.309,-1.921,.094,.198,1.127,0],[.376,-1.896,.094,.236,1.151,0],
 [.438,-1.724,.698,.257,1.041,-.345],[.505,-1.42,1.267,.32,.418,-.137],
 [.542,-1.295,1.258,.345,.141,0],[.638,-1.295,1.258,.345,.141,0],
 [.701,-1.334,1.747,.562,.173,-.036],[.772,-.839,1.833,.792,.46,.122],
 [.837,-.501,1.753,.948,.004,.357],[1,-.501,1.753,.948,.004,.357]
])
function excavator(p,t,rig,door){
 const [x,y,f,pitch,bank,turn]=climb(t)
 rig.torso(frame,x,y,f,pitch,bank,turn,.048,.172)
 p.headPitch=.247*ease(.352,.638,t)
 p.look=.26*Math.sin(Math.PI*t)-.189*ease(.67,.797,t)
 const knees=turn*(1-ease(.477,.69,t))
 const avoid=ease(.302,.45,t)*(1-ease(.663,.723,t))
 shoe(rig,0,rung(t),knees-.117,.222-.241*ease(.813,.912,t)+.142*ease(.413,.496,t)*(1-ease(.536,.612,t)))
 shoe(rig,1,step(t),lerp(knees+.13,-.454,avoid),.161)
 const co=Math.cos(door*1.52),si=Math.sin(door*1.52)
 const reach=ease(.006,.126,t),hold=ease(.24,.386,t)
 const draw=ease(.663,.789,t),drive=ease(.909,.994,t)
 const latchX=-1.211-.858*si,latchF=1.209-.858*co
 let hx=lerp(x-.232,latchX,reach),hy=lerp(y-.091,1.959,reach),hf=lerp(f+.092,latchF,reach)
 hx+=.095*Math.sin(Math.PI*reach)
 const clear=ease(.209,.267,t)*(1-ease(.27,.383,t))
 hx=lerp(hx,-1.189,hold)-.213*clear
 hy=lerp(hy,1.992+.329*ease(.371,.612,t),hold);hf=lerp(hf,1.056,hold)-.175*clear
 const along=.193
 hx=lerp(hx,-1.211+.229*co-along*si,draw)
 hy=lerp(hy,2.117,draw)
 hf=lerp(hf,1.209-.229*si-along*co,draw)
 hand(p,rig,0,lerp(hx,-.978,drive),lerp(hy,2.211,drive),lerp(hf,.661,drive),-.792+1.166*draw,-1,-.423+.275*draw,reach>.62)
 const brace=ease(.223,.374,t),pilot=ease(.611,.85,t)
 const px=lerp(x+.224,-1.204,brace),py=lerp(y-.083,1.818+.442*ease(.38,.614,t),brace)
 const pf=lerp(f-.043,.343,brace)+.136*Math.sin(Math.PI*pilot)
 hand(p,rig,1,lerp(px,-.296,pilot),lerp(py,2.211,pilot),lerp(pf,.661,pilot),lerp(-1.32,1.015,ease(.58,.688,t)),-.719,-.779,brace>.71)
}

// BH-03. Step on the right skid before bringing the far leg beneath
// the panel. Keep the right shoulder outside until the shoe is clear.
const rotorSeat=profile([
 [0,2.05,.923,.55,.031,0,0],
 [.086,1.882,.884,.284,.215,-.089,-1.301],
 [.16,1.917,.864,.177,.16,-.036,-.567],
 [.242,1.723,.879,.396,.252,-.064,-.917],
 [.324,1.474,.994,.535,.319,-.048,-1.17],
 [.401,1.225,1.173,.653,.475,-.121,-1.034],
 [.487,.989,1.211,.731,.63,-.147,-.687],
 [.568,.759,1.244,.759,.626,-.131,-.33],
 [.671,.534,1.23,.719,.533,-.035,-.173],
 [.782,.438,1.211,.683,.344,.153,.342],
 [.909,.438,1.213,.682,.373,.31,.674],
 [1,.438,1.206,.686,.224,0,0]
])
const skid=profile([
 [0,1.934,.104,.451,0,0],[.071,1.876,.224,.198,-.741,-.174],
 [.125,1.823,.104,.056,-1,0],
 [.225,1.493,.481,.378,-1.054,-.171],
 [.309,1.035,.388,.396,-.31,0],[.499,1.035,.388,.396,-.31,0],
 [.571,1.069,.914,.778,-.163,-.043],[.634,.811,1.118,1.053,-.214,.062],
 [.708,.432,.987,1.237,-.412,.147],[.776,.311,.921,1.374,-.033,.343],
 [1,.311,.921,1.374,-.033,.343]
])
const rotorFloor=profile([
 [0,2.043,.104,.563,0,0],[.146,1.973,.122,.465,-.586,0],
 [.284,1.966,.104,.47,-.644,0],[.38,1.501,.535,.733,-.822,-.191],
 [.454,1.152,1.018,1.052,-.467,-.112],[.525,.823,.997,1.244,-.262,.093],
 [.622,.561,.921,1.369,.012,.343],[1,.561,.921,1.369,0,.343]
])
function helicopter(p,t,rig,door){
 const [x,y,f,pitch,bank,turn]=rotorSeat(t)
 rig.torso(frame,x,y,f,pitch,bank,turn,.057,.168)
 p.headPitch=.273*ease(.217,.441,t)-.15*ease(.72,1,t)
 p.look=.333*Math.sin(t*Math.PI)-.218*ease(.8,1,t)
 const knee=turn*(1-ease(.281,.51,t))
 shoe(rig,0,skid(t),knee-.118,.141)
 shoe(rig,1,rotorFloor(t),knee+.083,.141)
 const latch=ease(.003,.101,t),reach=ease(.119,.266,t),brace=ease(.277,.453,t)
 const draw=ease(.734,.952,t),cyclic=ease(.941,1,t)
 const c=Math.cos(door*1.2),s=Math.sin(door*1.2)
 const grip=(a,b)=>.899+.024*door+c*a+s*b
 const along=(a,b)=>1.799+s*a-c*b
 let hx=lerp(x+.221,grip(.184,1.413),latch)
 let hf=lerp(f+.097,along(.184,1.413),latch)
 let hy=lerp(y-.091,.907,latch)
 hx=lerp(hx,lerp(1.997,.989,brace),reach)
 hf=lerp(hf,lerp(1.174,1.29,brace),reach)
 hy=lerp(hy,1.183+.325*brace,reach)
 hx=lerp(hx,grip(.018,1.348),draw)
 hf=lerp(hf,along(.018,1.348),draw)
 hy=lerp(hy,1.101,draw)
 hand(p,rig,1,lerp(hx,.456,cyclic),lerp(hy,1.251,cyclic),lerp(hf,1.135,cyclic),
  .918,-.518,-.367,t>.05)
 const post=ease(.182,.339,t),lower=ease(.462,.674,t)
 hand(p,rig,0,lerp(lerp(x-.221,1.073,post),.194,lower),
  lerp(lerp(y-.087,1.423,post),1.145,lower),lerp(lerp(f-.043,.229,post),1.15,lower),
  lerp(1,-.867,ease(.395,.576,t)),-.837,-.739,post>.683)
}

// BA-08. The tall sill needs a second contact on the wing root. Keep
// the head aft of the fixed windscreen bow while stepping into the tub.
const jetSeat=profile([
 [0,2.3,.923,1.7,.035,0,0],
 [.118,1.942,.799,1.691,.367,-.074,-1.317],
 [.213,1.74,1.008,1.723,.439,-.073,-1.318],
 [.296,1.516,1.274,1.787,.461,-.091,-1.414],
 [.381,1.282,1.643,1.794,.439,-.086,-1.463],
 [.473,1.049,2.031,1.706,.531,-.086,-1.337],
 [.558,.87,2.268,1.642,.609,-.074,-1.211],
 [.626,.655,2.383,1.636,.512,-.112,-.932],
 [.714,.328,2.336,1.636,.418,-.077,-.701],
 [.813,.119,2.11,1.702,.424,-.032,-.254],
 [.901,0,1.986,1.696,.306,0,.048],
 [1,0,1.986,1.75,.41,0,0]
])
const jetStep=profile([
 [0,2.417,.094,1.699,.018,0],[.13,2.014,.175,1.861,-1.19,-.177],
 [.221,1.561,.932,1.973,-1.168,-.312],[.279,1.227,1.006,1.952,-.721,0],
 [.411,1.227,1.006,1.952,-.721,0],[.514,1.144,1.769,1.924,-.352,-.297],
 [.596,.829,2.255,1.891,-.284,-.055],[.663,.376,2.245,1.93,-.34,.056],
 [.729,.166,1.961,2.151,-.118,.17],[.828,.133,1.848,2.401,0,.313],
 [1,.133,1.848,2.401,0,.313]
])
const wing=profile([
 [0,2.187,.094,1.758,-.033,0],[.119,1.852,.096,1.541,-1.161,0],
 [.211,1.773,.221,1.523,-1.24,-.361],[.302,1.694,.827,1.53,-1.143,-.512],
 [.405,1.267,1.63,1.52,-.789,-.178],[.467,.986,1.593,1.564,-.319,0],
 [.602,.986,1.593,1.564,-.319,0],[.696,.894,2.311,1.552,-.264,-.079],
 [.781,.392,2.225,1.932,-.671,-.118],[.845,-.101,1.898,2.237,-.364,.135],
 [.914,-.134,1.848,2.411,-.021,.319],[1,-.134,1.848,2.411,-.021,.319]
])
function jet(p,t,rig,side){
 const [x,y,f,pitch,bank,turn]=jetSeat(t)
 rig.torso(frame,side*x,y,f,pitch,side*bank,side*turn,.039,.159)
 p.headPitch=.223*ease(.115,.422,t)
 p.look=side*.216*Math.sin(t*Math.PI)
 const out=side>0?1:0,knee=turn*(1-ease(.316,.599,t))
 shoe(rig,out,jetStep(t),knee+.056,.19,side)
 const clear=ease(.257,.411,t)*(1-ease(.64,.748,t))
 shoe(rig,1-out,wing(t),knee-.22+.826*clear,.127,side)
 for(let i=0;i<2;i++){
  const right=i===1,front=i===out,s=2*i-1
  const support=ease(front?.038:.084,front?.275:.302,t),letGo=ease(front?.739:.617,front?.861:.822,t)
  const pilot=ease(front?.848:.816,.979,t)
  // Transfer the forward hand to the fixed canopy bow as the feet
  // come off the wing, then slide the hand to the flight controls.
  const catchBow=front?ease(.382,.555,t):0
  const x1=lerp(side*x+s*.221,(.754-.231*catchBow)*side,support)
  const y1=lerp(y-.084,1.944+.642*catchBow,support*support)
  const f1=lerp(f+.072,front?1.99+.143*catchBow:1.394,support)
  const hx=lerp(x1,s*.293,letGo)
  const hy=lerp(y1,2.291,letGo)
  const hf=lerp(f1,front?2.093:1.882,letGo)
  hand(p,rig,i,lerp(hx,right?.201:-.316,pilot),lerp(hy,right?2.003:1.99,pilot),
   lerp(hf,right?2.4:2.39,pilot),lerp(side*1.13,s*.78,letGo),-.714,
   lerp(front?.673:-.716,-.873,letGo),support>.627)
 }
}

export function board(p,state,t,rig){
 const car=p.car,kx=(car.vehicle??car.kind)===3&&!car.flying
 const heli=car.helicopter||car.kind===5,plane=car.kind===4||car.flying&&!car.winged&&!heli
 if(!kx&&!heli&&!plane)return false
 frame.joints=p.joints
 const side=kx?-1:heli?1:state.side===1?1:-1
 if(kx)excavator(p,t,rig,state.door??Math.min(ease(.132,.311,t),ease(0,.189,1-t)))
 else if(heli)helicopter(p,t,rig,state.door??Math.min(ease(.035,.217,t),ease(0,.179,1-t)))
 else jet(p,t,rig,side)
 const tilt=ease(.184,.526,t),yaw=car.a??p.a
 const stand=side*(kx?2.106:heli?2.05:2.3),forward=kx?.394:heli?.55:1.7
 const high=kx?0:heli?1.285:1.434
 const compression=clamp(car.flight?.compression||0,0,1)
 const center=car.y+(kx?.007:heli?-.046*compression:-.067*compression)
 const lift=plane?1.77*ease(.14,.49,t)*(1-ease(.631,.821,t)):0
 const c=Math.cos(yaw),s=Math.sin(yaw)
 const start=1-ease(.026,kx?.38:.244,t)
 base.set(car.x+(p.x-car.x-stand*c-forward*s)*start,
  center+(p.y-lift-center+high)*(1-tilt),
  car.z+(p.z-car.z-stand*s+forward*c)*start)
 rotation.setFromEuler(angles.set((car.pitch||0)*tilt,-yaw,(car.bank||0)*(kx?tilt:-tilt),"YXZ"))
 for(const joint of frame.joints){
  joint.y-=high
  joint.applyQuaternion(rotation).add(base)
 }
 frame.joints=null
 return true
}
