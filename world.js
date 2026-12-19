import {handheld,compact} from "./device.js"
import {legend} from "./twardowski.js"
import {partition} from "./range.js"
import {residentBays} from "./districtBays.js"
import {gardenPlants} from "./districtGarden.js"
import {residentCars} from "./districtCars.js"
import {kossakaStreet} from "./kossakaStreet.js"
import {padPaint} from "./padPaint.js"
import {leisure} from "./gorzLeisure.js"
import {plaza} from "./gorzSkate.js"
import {breakage} from "./falling.js"
import {botanic} from "./parkGarden.js"
import {fordonStreet,fordonWater} from "./fordon.js"
import {curtainWall} from './curtain.js'
import {university} from "./university.js"
import {marketStreet} from "./market.js"
import {signals} from "./regulations.js"
import {streetscape} from "./signs.js"
import {curbSection,crossingsGreen} from "./curbs.js"
import {riversideCafe} from "./riversideCafe.js"
import {fences,fenceMaterial} from "./gardens.js"
import {grow} from "./wood.js"
import {materials as pavement, terrainPatch} from "./pavement.js"
import * as T from "three";
import { rng, hash, vec, TAU } from "./util.js";
import { Batch, materials } from "./geo.js";
import { building } from "./architecture.js";
import { road,lamp } from "./street.js";
import { S } from "./data.js";
import {waterSeam} from "./riverFlow.js"
function deferPartition(){}
export function world(scene, d, env) {
  const wrecks=breakage(scene,d)
  const paving=pavement(d),iron=fenceMaterial()
  const m = materials(env,d),
    loaded = new Map(),
    land = new Map();
  const marketWindow=legend(scene,d,m.mat)
  const glazing=curtainWall(m);m.glass=glazing
  function ground(cell) {
    let g = new Batch(),
      w = new Batch();
    for(let area of cell.areas){
     let [typ,p,tri,ends]=area
     if(typ!==1)continue
     let y=area.y
     for(let i of tri){
      let x=p[i*2],z=p[i*2+1]
      w.v([x,d.pool(area,i),z],x/5,z/5,0xffffff,19)
     }
     let start=0
     for(let end of ends){
      for(let i=start;i<end;i++){
       let j=i+1<end?i+1:start,x=p[i*2],z=p[i*2+1],X=p[j*2],Z=p[j*2+1]
       if(waterSeam(d,area,i,j))continue
       let t0=d.pool(area,i),t1=d.pool(area,j)
       let steps=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/3))
       for(let k=0;k<steps;k++){
        let a=x+(X-x)*k/steps,b=z+(Z-z)*k/steps,c=x+(X-x)*(k+1)/steps,e=z+(Z-z)*(k+1)/steps
        let q=t0+(t1-t0)*k/steps,Q=t0+(t1-t0)*(k+1)/steps
        let h=Math.max(q+.018,d.terrainY(a,b)+.066),H=Math.max(Q+.018,d.terrainY(c,e)+.066)
        g.quad([a,Math.min(q-4.1,d.terrainY(a,b)-.32),b],[c,Math.min(Q-4.1,d.terrainY(c,e)-.32),e],[c,H,e],[a,h,b],53,0xaaa590,Math.hypot(c-a,e-b)/3,Math.max(1.156,(h+H-q-Q+8)/6.7))
       }
      }
      start=end
     }
    }
    let group = new T.Group();
    g.build(m.mat, group, false);
    w.build(m.water, group, false, false);
    scene.add(group);
    return group;
  }
  function* generate(cell, detail) {
    let g = new Batch(),
      other = new Batch(),
      leaf = new Batch(),f=new Batch(),
      shade = new Batch(),screens=new Batch();
    g.panes=new Batch();g.cabins=detail
    f.grade=d.ground;f.local=detail
    shade.drape=d.ground
    // A dense Górzyskowo block can exceed the streaming budget by itself.
    // Yield to the existing timer between buildings, also in the outer ring.
    // The full group is still swapped atomically once all meshes are ready.
    g.stages=[]
    let j=0
    for(let b of cell.b) {
      building(g,shade,d,b,detail,f)
      if(g.stages.length){
        for(const stages of g.stages)yield* stages
        g.stages.length=0
      }
      if(detail||++j%8===0)yield
    }
    if(j%8)yield
    g.base=0;j=0
    for (let s of cell.s){
      road(other,g,shade,s,detail,d,f)
      if(++j%21===0)yield
    }
    if(detail)signals(d,cell,g)
    if(detail)curbSection(d,cell,g,other)
    if(detail||j%21)yield
    streetscape(d,cell,g,f,detail,lamp)
    crossingsGreen(d,cell,g,f,detail)
    fences(d,cell,g,screens,f,shade,detail)
    yield
    if(cell.helipads)padPaint(g,d,cell,detail)
    if(cell.plaza){plaza(g,d,detail);if(detail)yield;leisure(g,d,detail);if(detail)yield}
    if(cell.university||cell.pylon){university(g,cell,detail);if(detail)yield}
    if(cell.planting){gardenPlants(g,d,cell,f,shade,detail);if(detail)yield}
    if(cell.residentBays)residentBays(g,d,cell,detail)
    if(cell.residentCars){residentCars(g,d,cell,shade,detail);if(detail)yield}
    if(cell.kossaka){kossakaStreet(g,d,cell,shade,detail);if(detail)yield}
    if(cell.market){marketStreet(g,d,detail,f);if(detail)yield}
    if(cell.riversideCafe)riversideCafe(g,d,cell,detail)
    if(cell.fordon){fordonStreet(g,shade,d,cell,detail,f);if(detail)yield}
    if(cell.trees.length)yield
    let grove=grow(cell,g,leaf,f,shade,d,detail)
    yield
    let group = new T.Group();
    if(cell.botanic){botanic(g,d,cell,detail,f,group,m);if(detail)yield}
    if(cell.fordon)fordonWater(group,m,d,cell,detail)
    const prepare=mesh=>partition(mesh,cell,detail)
    // Give the scheduler a checkpoint between vertex preparation and
    // spatial partitioning. Large shared meshes make both passes costly.
    const split=detail&&g.count>36000
    const wood=g.build(m.mat,group,true,true,split?deferPartition:prepare)
    if(split){
      yield
      prepare(wood)
      yield
    }
    g.panes.build(glazing,group,false,false);
    g.fountain?.(group,m)
    g.seats?.(group)
    g.poloniaSeats?.(group)
    g.cemetery?.(group)
    g.depot?.(group,m)
    if(detail)yield
    other.build(m.mat, group, false);
    const leaves=leaf.build(m.leaf, group, detail, detail,prepare);
    const sprays=f.build(m.plant, group, detail, detail,prepare);
    screens.build(iron,group,detail,detail)
    const under=shade.build(m.shadow, group, false, false);
    yield
    if(grove)group.userData.timber={cell,grove,meshes:[wood,leaves,sprays,under]}
    group.detail = detail;
    group.userData.bulbs=[...g.bulbs||[],...other.bulbs||[]];
    group.add(terrainPatch(d,cell,paving,detail))
    return group;
  }
  let revision=0
  function drop(group) {
    revision++
    wrecks.unbind(group);scene.remove(group);
    group.children.forEach((o)=>{o.geometry.dispose();o.userData.cleanup?.()});
  }
  let prevX = Infinity,
    prevZ = Infinity,
    previousLOD = 0, queue = [],job=null;
  function update(x,z,force=false,height=0){
    const lod=height>(previousLOD===2?615:722)?2:height>(previousLOD===1?68:95)?1:0
    const radius=lod===2?0:handheld?(compact?246:lod===1?304:356):lod===1?535:648
    if(force&&job){
      let a;do{a=job.gen.next()}while(!a.done)
      drop(a.value);job=null
    }
    if(force||!job&&(previousLOD!==lod||Math.hypot(x-prevX,z-prevZ)>38)){
      previousLOD=lod
      prevX = x;
      prevZ = z;
      let req = new Set(),
        tiles = new Set();
      queue = [];
      let u = Math.floor(x / 320),
        v = Math.floor(z / 320);
      if(lod<2)for (let i = u - 3; i <= u + 3; i++)
        for (let j = v - 3; j <= v + 3; j++) {
          let id = i * 1000 + j,
            cell = d.big.get(id);
          if (!cell) continue;
          tiles.add(id);
          if (!land.has(id)) land.set(id, ground(cell));
        }
      for (let [id, o] of land)
        if (!tiles.has(id)) {
          drop(o);
          land.delete(id);
        }
      if(lod<2)d.cover(x-radius,z-radius,x+radius,z+radius,c=>{
        let dist = Math.hypot((c.i + 0.5) * S - x, (c.j + 0.5) * S - z);
        if(dist>radius)return
        req.add(c.n);
        let old = loaded.get(c.n),
          detail=lod===0&&dist<(handheld?(old?.detail?178:compact?122:144):(old?.detail?276:218));
        if (!old || old.detail != detail) queue.push({ c, detail, dist });
      });
      queue.sort((a, b) => a.dist - b.dist);
      for (let [id, o] of loaded)
        if (!req.has(id)) {
          drop(o);
          loaded.delete(id);
        }
    }
    const start=performance.now()
    while(job||queue.length){
     if(!force&&performance.now()-start>=2.38)break
     if(!job){
      const {c,detail}=queue.shift()
      job={c,gen:generate(c,detail)}
     }
     let a=job.gen.next()
     if(a.done){
       let id=job.c.n,old=loaded.get(id)
       if(old)drop(old)
       wrecks.bind(a.value)
       scene.add(a.value)
       loaded.set(id,a.value);revision++
       job=null
       if(!force)break
     }
    }
    marketWindow(x,z,force,height)
  }
  // Switching between solo and multiplayer only rebuilds damaged sectors.
  // Restoring vertex ranges by hand would miss a tree omitted during LOD
  // generation or a lamp removed while the player was in another town.
  function switchScenery(saved){
    const past=wrecks.exchange(saved)
    if(!past.broken?.size&&!d.broken?.size)return past
    const affected=part=>past.broken?.has(part.id)||d.broken?.has(part.id)
    if(job){
      let step
      do{step=job.gen.next()}while(!step.done)
      drop(step.value)
      queue.unshift({c:job.c,detail:step.value.detail});job=null
    }
    for(const [id,old] of loaded){
      const c=d.grid.get(id)
      if(!c||!past.trees.has(c)&&!d.cleared.has(c)&&!old.children.some(o=>o.userData.fittings?.some(affected)))continue
      const gen=generate(c,old.detail)
      let step
      do{step=gen.next()}while(!step.done)
      drop(old)
      const group=step.value
      wrecks.bind(group);scene.add(group);loaded.set(id,group)
    }
    return past
  }
  return { update,switchScenery, materials: m,loaded,wrecks,streaming:()=>!!job||queue.length>0,revision:()=>revision+wrecks.revision() };
}
