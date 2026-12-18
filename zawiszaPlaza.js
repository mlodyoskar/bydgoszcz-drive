import {fittedFence} from './fittedFence.js'
import {flag} from './masonry.js'
import {grade,facade} from './parkSite.js'
import {lettering} from './villaText.js'
import {approach,runnerStops} from './zawiszaSprint.js'

const navy=0x22334b,steel=0x637581,white=0xe6e5db,tan=0xcca178,silver=0xb6b8bf,sand=0xc6b49a
const gateX=135.072,gateZ=-2.164
export function plazaStops(stop,d,F){
 entrance(null,d,F,false)
 for(let x of [-16.432,16.432,32.433])for(let k of [-1,0,1]){
  let s=gateX-2.014,t=gateZ-x-k*1.643
  stop(s,t,s,t,.119,'maszt')
 }
 runnerStops(stop)
}
function entrance(g,d,F,detail){
 const W=F.compose(gateX,gateZ,-Math.PI*.5)
 const {box,panel,tube,pole}=W
 const yAt=x=>grade(g,d,W,x,0)
 function railing(a,b,central=false){
  const n=Math.ceil((b-a)/2.236)
  fittedFence(g,d,W,a,0,b,0,n,2.55,(i,t0,t1)=>{
   const c=a+(b-a)*t0,x=a+(b-a)*t1,y=yAt(x),Y=yAt(c)
   if(!i)box(c,Y-.133,0,.084,2.669,.086,navy)
   box(x,y-.133,0,.084,2.669,.086,navy)
   for(const h of [.162,2.468])tube([c,Y+h,0],[x,y+h,0],.053,navy,4)
   if(!detail)return
   for(const h of [.563,1.311,2.017])tube([c,Y+h,0],[x,y+h,0],.024,steel,4)
   for(let j=1;j<=9;j++){
    const u=c+(x-c)*j/10
    panel(u,yAt(u)+.147,.01,.021,2.337,steel)
   }
   if(central&&i===Math.floor(n/2)){
    box(0,yAt(0)+2.611,.03,3.951,.541,.226,white)
    lettering(g,W,'TRYBUNA B',0,yAt(0)+2.755,.158,.24,navy,0)
    for(const s of [-1,1])box(s*1.686,yAt(s*1.686)+2.332,0,.052,.378,.087,steel)
   }
  },{radius:.082,strength:1.28})
 }
 // The paired turnstiles have a full-height revolving rotor in each
 // lane, a ribbed drum and a bronze panel on the central post.
 function rotors(x,y){
  box(x,y+2.446,.021,2.168,.218,1.613,navy)
  box(x,y+2.601,.021,2.203,.048,1.656,steel)
  box(x,y-.081,.004,.473,2.603,.918,navy)
  box(x,y+.221,.689,.772,2.156,.063,0xa66944,-25)
  for(let k of [-1,1]){
   let v=x+k*.719
   box(x+k*1.043,y-.037,.003,.083,2.519,.824,navy)
   if(!detail)continue
   pole(v,y+.037,-.081,2.44,.064,.067,silver,6)
   for(let j=0;j<11;j++){
    let h=y+.169+.196*j
    // Cross arms at staggered heights prevent passage between slats.
    tube([v-.336,h,-.072],[v+.336,h,-.072],.026,steel,4)
    tube([v,h,-.421],[v,h,.301],.028,silver,4)
    tube([x+k*.369,h+.083,.216],[v,h+.083,.068],.022,steel,4)
   }
   for(let j of [-.21,.2])box(x+k*1.094,y+.06,j,.039,2.415,.046,silver)
   for(let i=0;i<4;i++)W.disk(v+(i-1.5)*.117,y+2.542,.846,.037,i===1?0xdc443b:0xeeeacf,7)
   W.disk(v,y+2.551,.865,.026,0xdac18a,6,-20)
   box(x+k*.362,y+.962,.511,.106,.251,.189,navy)
  }
  if(!detail)return
  panel(x,y+.247,.732,.704,2.09,tan,-25)
  for(let j of [-1,1])box(x+j*.327,y+.337,.739,.013,1.911,.019,0xe4c197)
  W.disk(x,y+1.822,.751,.204,0xae7247,12)
  W.disk(x,y+1.822,.755,.161,0xe7bd85,12)
  for(let j=0;j<5;j++)panel(x,y+.493+.114*j,.751,j%2?.411:.524,.025,0x855539)
 }
 railing(-4.782,4.782,true)
 for(let s of [-1,1]){
  let last=4.782
  for(let [mid,count] of [[8.061,3],[16.452,2],[24.817,3],[33.161,2]]){
   let a=mid-1.088*count,b=mid+1.088*count
   if(a>last+.101)railing(Math.min(a*s,last*s),Math.max(a*s,last*s))
   if(!g){
    // The full-depth steel drums are anchored independently of the rails.
    const [x,,z]=W.P(s*a,0),[X,,Z]=W.P(s*b,0)
    d.obstacle({x,z,X,Z,r:.477,kind:'kołowrót',height:2.647})
    last=b
    continue
   }
   for(let j=0;j<count;j++){
    let x=s*(mid+(j+.5-count*.5)*2.176)
    rotors(x,yAt(x))
   }
   let x=s*mid,y=yAt(x)
   box(x,y+2.649,.217,1.994,.404,.173,0xdfd5bf)
   if(detail){
    let [u,,v]=W.P(x,0,.699)
    const lamps=g.bulbs??=[]
    lamps.push({x:u,z:v,y:g.base+2.42,old:true,radius:5.186,strength:.577})
   }
   if(detail)lettering(g,W,'WEJŚCIE',x,y+2.762,.319,.164,navy,0)
   last=b
  }
  railing(Math.min(s*last,s>0?41.041:-45.855),Math.max(s*last,s>0?41.041:-45.855))
 }
 if(!detail)return
 for(let x of [-16.432,16.432,32.433]){
  for(let j of [-1,0,1]){
   let p=x+j*1.643,y=grade(g,d,W,p,-2.014)
   if(j===0)flag(W,p,y,-2.014,8.243,1.415)
   else pole(p,y-.114,-2.014,8.421,.061,.041,silver,7)
   pole(p,y-.186,-2.014,.464,.154,.118,steel,8)
  }
 }
}
function office(g,d,F,detail,w,t,n,sign){
 const {box,panel}=F
 let y=grade(g,d,F,0,0),h=y+3.226
 box(0,y-.962,-t*.5-.264,w,4.022,t-.573,0xdadddf,-37)
 for(let s of [-1,1])box(s*(w*.5-.066),y-.962,-.319,.132,4.022,.633,0xdadddf,-37)
 box(0,h-.161,-t*.491,w+.274,.197,t+.279,steel)
 box(0,h+.016,-t*.491,w+.212,.146,t+.191,0x5e6664)
 let windows=[],dx=w/(n+1)
 for(let i=0;i<n;i++)windows.push([(i-(n-1)*.5)*dx,y+.952,1.362,1.153,2])
 facade(g,F,detail,w,h-.113,0xe0e0df,-37,windows,navy,steel,0x585f66)
 box(0,h-.763,.467,w+.061,.136,1.039,silver)
 box(0,h-.686,.93,w+.098,.557,.124,navy)
 if(!detail)return
 lettering(g,F,sign,0,h-.608,1.001,.339,white,.031,silver)
 for(let [x,v,a] of windows){
  box(x,v-.068,.154,a+.123,.081,.478,silver)
  box(x,v+.001,.137,.411,.052,.329,0x383c41)
  for(let j of [-1,1])box(x+j*.879,y-.222,-.031,.07,2.657,.173,steel)
 }
 for(let s of [-1,1])box(w*.5*s,y-.11,-t+.162,.149,3.234,.137,navy)
}
function service(g,d,F,detail){
 let W=F.compose(110.201,-102.971,-1.741)
 let y=grade(g,d,W,0,0),w=10.556,t=11.861
 W.box(0,y-1.311,-t*.5-.268,w,4.472,t-.572,0xd5d4c9,-37)
 for(let s of [-1,1])W.box(s*(w*.5-.065),y-1.311,-.313,.13,4.472,.621,0xd5d4c9,-37)
 W.box(0,y+3.127,-t*.499,w+.341,.173,t+.296,0x697b7b)
 W.box(0,y+3.289,-t*.499,w+.383,.207,t+.316,0x46534c,-32)
 facade(g,W,detail,w,y+3.142,0xcacfc7,-37,[[-3.423,y+1.071,2.27,1.222],[.344,y+.072,1.244,2.305,1,2],[3.513,y+1.066,2.274,1.25]],0x586365)
 if(!detail)return
 W.box(.351,y+2.43,.393,2.267,.154,1.041,steel)
 W.panel(3.627,y+2.422,.089,2.32,.544,navy)
 lettering(g,W,'ZAWISZA',3.636,y+2.566,.113,.219,white,0)
 for(let s of [-1,1]){
  let Q=W.compose(w*s*.5,-t*.502,-s*Math.PI*.5)
  for(let x of [-3.816,-1.274,1.281,3.818]){
   Q.panel(x,y+1.103,.061,1.935,1.189,0x364857,-22)
   for(let i of [-1,0,1])Q.box(x+i*.945,y+1.025,.093,.083,1.307,.087,0x626b64)
   Q.box(x,y+1.024,.103,2.019,.096,.251,silver)
   Q.box(x,y+2.291,.087,2.043,.061,.101,steel)
  }
  Q.pole(-5.695,y-.111,.074,3.384,.078,.073,steel,7)
 }
}
export function plaza(g,d,F,detail,i){
 // The two long, low ticket buildings at either end of the gate and
 // the small block north of it retain their surveyed size and alignment.
 if(i===25787){
  office(g,d,F.compose(156.916,-45.113,.0177),detail,16.899,2.821,6,'KASY')
  approach(g,d,F,detail)
 }else if(i===25788){
  office(g,d,F.compose(133.26,53.637,-1.576),detail,20.176,3.611,7,'KASY')
  entrance(g,d,F,detail)
 }else service(g,d,F,detail)
}
