import assert from 'node:assert/strict'
import {fixture} from './fixture.mjs'
import {Batch} from './geo.js'
import {building} from './architecture.js'
import {joinery} from './fenestraDistant.js'

// Every UV offset retains the identity of the lit room in both batches.
for(const columns of [1,2,3])for(const bar of [false,true])for(const frame of [0xffffff,0x44332a]){
 const tag=joinery(columns,bar,frame)
 const bits=tag/1024
 assert.equal(bits&3,columns)
 assert.equal(!!(bits&4),bar)
 assert.equal(!!(bits&8),frame===0x44332a)
 for(const room of [256,382,511])for(const x of [.002,.996,.998]){
   const u=Math.fround(tag+room+x)
   const recovered=u-Math.floor(u/1024)*1024
   assert.equal(Math.floor(recovered),room)
   assert(Math.abs(recovered-room-x)<.001)
 }
}

const d=fixture()
const result=[]
for(const id of [1874,1876,1877,1879,1949,1954,2702,1955,2720,2561,2562,2565]){
 const sizes=[]
 for(const detail of [false,true]){
   const g=new Batch(),s=new Batch(),f=new Batch()
   g.panes=new Batch();s.drape=d.ground
   building(g,s,d,d.buildings[id],detail,f)
   assert(g.count&&g.count%3===0)
   let profiles=0
   for(let j=0;j<g.count;j++){
     const {idx,xyz}=g.buffer
     for(let k=0;k<5;k++)assert(Number.isFinite(xyz[j*5+k]))
     const profile=Math.floor(xyz[j*5+3]/1024)
     if((idx[j]===-21||idx[j]===-22)&&profile>0){
       assert(profile<16&&profile%4)
       assert(!detail)
       profiles++
     }
   }
   sizes.push([g.count/3,profiles/3])
 }
 result.push([id,...sizes.flat()])
}
console.log('Building, medium triangles and distant windows, near triangles and distant windows',result)
