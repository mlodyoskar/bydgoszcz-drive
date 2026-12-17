import {shopSigns} from "./kossakaShop.js"
import {gorzHistoryLabels} from "./gorzHistory.js"
import {hospitalsLabels} from "./hospitals.js"
import {waterTowerLabels} from "./water-tower.js"
import {philharmonicLabels} from "./philharmonic.js"
import {fordonLabels} from "./fordon.js"
import {stationLabels} from "./station.js"
import {fixture} from "./fixture.mjs"
import {building} from "./architecture.js"
import {Batch} from "./geo.js"
import {gdanskaLabels} from "./gdanska.js"
import assert from "node:assert/strict"
const d=fixture()
d.legend=new Map();d.stationLabels=new Map();gdanskaLabels(d,[])
stationLabels(d,[])
shopSigns(d,[])
gorzHistoryLabels(d,[])
hospitalsLabels(d,[])
waterTowerLabels(d,[])
philharmonicLabels(d,[])
fordonLabels(d,[])
const g=new Batch(),panes=new Batch(),shade=new Batch(),f=new Batch()
g.panes=panes;shade.drape=d.ground
const start=performance.now(),large=[],legacy=new Map()
let seen=0,total=0,holes=0
for(let b of d.buildings){
 let id=b.index
 for(let detail of [true,false]){
  g.count=panes.count=shade.count=f.count=0
  g.base=0;panes.base=0;g.drape=null
  try{building(g,shade,d,b,detail,f)}catch(err){console.error(id,err);process.exit(1)}
  assert.equal((g.count+panes.count+shade.count+f.count)%3,0,"Triangle count "+id)
  const [l,bottom,r,top]=b.bounds
  const tris=(g.count+panes.count)/3
  total+=tris
  if(detail&&tris>=26000)large.push([tris,id,b[0],...b.bounds.map(Math.round)])
  for(const set of [g,panes,shade,f]){
   const data=set.buffer.xyz,index=set.buffer.idx
   for(let j=0;j<set.count;j+=3){
    const t=index[j]
    if(t>=36&&t<=47||t>=57&&t<=59)legacy.set(id,t)
    if(set===panes)holes++
    for(let i=5*j;i<5*j+15;i+=5){
     const x=data[i],y=data[i+1],z=data[i+2]
     if(y< -30||y>320||x<l-500||x>r+500||z<bottom-500||z>top+500)
      throw Error("Outlying vertex at "+id+" tile "+t+" "+[x,y,z])
    }
    for(let i=5*j;i<5*j+15;i++)if(!Number.isFinite(data[i]))throw Error('Non-finite at '+id+' tile '+t)
   }
  }
 }
 seen++
 if(seen%20000===0)console.log('scanned',seen,'elapsed',Math.round(performance.now()-start))
}
console.log('large',JSON.stringify(large.sort((x,y)=>y[0]-x[0]).slice(0,20)))
console.log({seen,total,holes,legacy:legacy.size,elapsed:Math.round(performance.now()-start)})
if(legacy.size)console.log([...legacy].slice(0,35))
assert.equal(legacy.size,0)
