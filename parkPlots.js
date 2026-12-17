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
  for(let j of [-1,1]){
   obstacle(F,j*2.636,0,j*15.332,0,.071,'ogrodzenie')
   obstacle(F,j*2.636,0,j*2.876,-2.62,.064,'brama')
  }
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
