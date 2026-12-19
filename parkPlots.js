import {fittedFence} from './fittedFence.js'
import {metal} from './parkSite.js'
import {frame} from './masonry.js'

// Each garden installation belongs to its own world tile. Large pieces
// use the same local metre coordinates for their collision volumes.
export const entrancePoints=[
 [2701.62,-5381.74,Math.PI+.032,1],
 [2486.54,-4717.32,-.004,2],
 [2905.76,-5678.29,Math.PI+.629,3]
]
export const fallPoint=[2516.17,-5144.6,-.18]
export const monoliths=[
 [2490.43,-5079.74,.81,2.1,1.167],
 [2490.81,-5081.02,.512,1.19,.723],
 [2495.827,-5097.74,.955,1.016,.87],
 [2505.22,-5117.44,1.234,.986,1.022],
 [2510.39,-5126.12,.931,.842,1.014],
 [2532.19,-5160.73,.928,1.42,.825],
 [2545.17,-5189.41,.671,1.579,.902]
]
export function attachGarden(d){
 function add([x,z,a,type]){
  let c=d.at(x,z);(c.botanic??=[]).push(type)
  return frame(null,x,z,a)
 }
 function obstacle(F,x,z,X,Z,r,kind){
  const [u,,v]=F.P(x,0,z),[U,,V]=F.P(X,0,Z)
  if(x===X&&z===Z)d.obstacle({x:u,z:v,r,kind})
  else d.obstacle({x:u,z:v,X:U,Z:V,r,kind})
 }
 for(let point of entrancePoints){
  let F=add(point)
  if(point[3]===3){
   obstacle(F,-5.921,2.519,-3.11,2.519,.131,'tablica')
   continue
  }
  gardenFence(null,d,F,false)
  obstacle(F,-4.331,3.456,-4.331,5.156,.098,'tablica')
  obstacle(F,-4.331,7.144,-4.331,9.215,.097,'tablica')
  obstacle(F,3.425,4.904,5.378,4.904,.092,'drogowskaz')
 }
 let F=add([...fallPoint,4])
 obstacle(F,-4.915,1.662,4.387,.594,1.678,'skały')
 obstacle(F,-1.464,6.214,1.241,6.145,.551,'kamienie')
 for(let [x,z,r] of monoliths)d.obstacle({x,z,r:r*.897,kind:'głaz'})
 add([2494,-5114,0,5])
 add([2509,-4745,0,6])
}

export function gardenFence(g,d,F,detail){
 const pine=0x304737,{box}=F
 const height=x=>{let [u,,v]=F.P(x,0,0);return d.drawY(u,v)}
 for(let s of [-1,1]){
  fittedFence(g,d,F,s*2.636,0,s*2.876,-2.62,1,1.88,()=>{
   let x=2.636*s,Y=height(x)
   box(x,Y-.251,0,.205,2.091,.204,pine)
   box(x,Y+1.804,0,.256,.077,.247,metal)
   let W=F.compose(2.753*s,-1.31,-s*1.479)
   for(let h of [.119,1.512])W.box(0,Y+h,0,2.652,.061,.052,pine)
   for(let j=0;j<=16;j++)W.box(-1.28+.16*j,Y+.091,0,.025,1.484,.025,pine)
  },{kind:'brama',radius:.094,strength:1.04})
  fittedFence(g,d,F,s*2.695,0,s*(2.695+6*2.104),0,6,1.4,j=>{
   let a=s*(2.695+2.104*j),b=a+s*2.104,A=height(a),B=height(b)
   box(b,B-.167,0,.061,1.519,.061,pine)
   for(let h of [.165,1.25])F.tube([a,A+h,0],[b,B+h,0],.032,pine,4)
   if(detail)for(let k=1;k<11;k++)box(a+(b-a)*k/11,A+(B-A)*k/11+.13,0,.019,1.16,.025,pine)
  },{strength:.75})
 }
}
