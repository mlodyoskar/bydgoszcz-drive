import {clamp} from "../util.js"

const ramp=(x,a,b)=>(x=clamp((x-a)/(b-a),0,1),x*x*(3-2*x))
const ridge=(x,w)=>Math.exp(-((x/w)**2))

// Follow the hip creases and shoulder blades with shallow folds in the
// shell itself. The tangents, silhouette and shadows move with the rig.
const jacket={sides:40,fit(v,c,s,j,t){
 const x=Math.abs(v.x),back=Math.max(0,-c),front=Math.max(0,c)
 const waist=ridge(v.y-83,146),torso=ridge(v.y-269,165)
 const fold=waist*(3.92*Math.sin(v.y*.047+3*s+1.6*c)+3.12*Math.cos(v.y*.113+7*s))
 const bias=Math.sin(t*7+v.y*.027)
 const seam=ridge(x-114+24*s,45)*torso
 const shoulder=ridge(v.y-436,115)*ridge(x-96,60)
 const tension=1.84*bias*torso+fold
 const indent=ridge(x,22)*torso
 v.x+=s*(2.3*waist+1.4*tension+5*torso)
 v.z+=back*(10.3*shoulder-4.3*indent-6.7*seam+tension)
 v.z-=front*(1.9*waist+tension)*ramp(x,14,66)
 v.y+=ramp(v.y,496,565)*(9.3-7.3*ramp(x,53,127))+back*waist*Math.sin(5*t)*3.2
 v.tone*=1+back*(.018*tension-.049*indent-.046*seam-.054*waist+.054*shoulder)
  +front*tension*.008
}}
const sleeve={sides:18,fit(v,c,s,j,t){
 const rise=ramp(v.y,-138,-7)
 const turn=Math.sin(5*t+v.y*.041)
 const loose=ridge(v.y+211,162)
 v.x*=1+.017*turn+.025*loose
 v.z*=1+.033*turn+.056*loose
 v.y+=rise*13.8+3*turn*loose
 v.v+=.045*ridge(v.y+137,103)
 v.tone*=1+.044*rise+.036*turn*loose
}}
const neck={sides:26,fit(v,c,s){
 const nape=Math.max(0,-c),shade=ridge(v.y-622,53)
 const root=ramp(v.y,667,569)
 v.x*=1.126+.121*root
 v.z+=(9+7*root)*nape
 v.tone*=.86+shade*.112-.178*root-.108*nape-.074*ridge(Math.abs(s)-.63,.19)
}}
const collar={sides:32,fit(v,c,s,k,t){
 const rim=ramp(v.y,529,583)
 v.y+=(9-11*c)*rim+Math.sin(4*t)*2.1
 v.x*=1.062
 v.z-=2.2*c
 v.tone*=.9+.098*rim-.143*ridge(k-2.7,.47)
}}
const portrait={sides:50,fit(v,c,s){
 // The collar and skull move independently. Give the jaw enough
 // breadth at its hinge to meet the neck when the head turns.
 const jaw=ridge(v.y+68,30)
 v.x*=1+.044*jaw*(1-.63*Math.max(c,0))
 v.z+=.95*s*ridge(v.y+47,32)*Math.max(0,c)
}}
const crop={sides:72,fit(v,c,s,k,t){
 const back=Math.max(0,-c)
 const flow=13*t+.63*k+.38*Math.sin(6*t-k*.78)
 const tuft=.74*Math.sin(flow)+.30*Math.cos(2*flow-.3)
 const lift=(k>0&&k<7?2.45:0)*tuft+back*[.1,4.1,3.6,.9,0,0,0,0][k]
 const fade=(1-ramp(v.y,-22,46))*(1-ramp(c,-.2,.43))
 v.x+=s*lift
 v.z-=c*(lift+back*[.6,1.1,3.5,2.1,1.4,.2,0,0][k])
 v.y+=back*[9,10,7,3,0,1,1,0][k]+(k<2?tuft*2.7:0)
 v.tone*=1+tuft*.073+.18*fade
 v.fade+=fade*(k<2?.059:.014)
}}

export const playerStyle={
 hair:crop,
 section(bone,dye,layer,tile){
  if(layer)return null
  if(!bone){
   if(dye===0)return neck
   if(dye===2&&tile<0)return jacket
   if(dye===2&&tile===10)return collar
  }
  if((bone===2||bone===3)&&dye===2)return sleeve
  if(bone===1&&dye===0&&tile<0)return portrait
  return null
 },
 finish(loft,oval){
  // Dark zip tape tucked under the stand collar, a brushed slider
  // with a loop, and a short hanging cord tipped with heat-shrink.
  loft(0,8,[[486,5.9,3,0,-118],[503,6,3,0,-114],[531,6,3,0,-106],
   [553,6,3,0,-115],[567,6,3,0,-107]],{n:6,power:.65})
  loft(0,7,[[527,6,3,0,-116],[533,6,5,0,-118],[546,7,4,0,-116],
   [550,5,3,0,-114]],{n:6,power:.65,shade:.79})
  loft(0,8,[[478,5,4,10,-127],[483,5,4,10,-127],[495,4,4,8,-126],
   [512,2,2,4,-125],[539,2,2,0,-121]],{n:7})
  oval(0,7,9,488,-126,5.5,2.7,4.7,{n:6,shade:.84},4)
 }
}

