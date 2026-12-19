import assert from "node:assert/strict"
import {isHandheld} from "../device.js"
import {StreetPart,Junction} from "../compactRoads.js"
import {phoneReader} from "./mobile.js"

assert.equal(isHandheld({userAgent:"iPhone Mobile Safari"}),true)
assert.equal(isHandheld({userAgent:"Linux Android 13"}),true)
assert.equal(isHandheld({userAgent:"Macintosh",platform:"MacIntel",maxTouchPoints:5}),true)
assert.equal(isHandheld({userAgent:"Macintosh",platform:"MacIntel",maxTouchPoints:0}),false)
assert.equal(isHandheld({userAgent:"Windows",platform:"Win32",maxTouchPoints:5}),false)
const files=[{size:4},{size:3}],seen=[],progress=[]
const entries=[["html",0,0,1,0],["script",0,1,3,0],["world",1,0,3,24]]
const take=phoneReader({files,entries,size:7},async(index,file,notify)=>{
 seen.push(index)
 notify(file.size)
 return new Uint8Array(index===0?[1,2,3,4]:[5,6,7])
},x=>progress.push(x))
assert.deepEqual(Array.from(await take.take("html")),[1])
assert.deepEqual(Array.from(await take.take("script")),[2,3,4])
assert.deepEqual(seen,[0])
assert.deepEqual(Array.from(await take.take("world")),[5,6,7])
assert.equal(take.rawSize("world"),24)
assert.deepEqual(seen,[0,1])
assert.deepEqual(progress,[4/7,1])
await assert.rejects(take.take("world"),/Niepełny/)
take.clear()
const incomplete=phoneReader({files,entries,size:7},async()=>new Uint8Array(0),()=>{})
await assert.rejects(incomplete.take("html"),/Niepełne/)

const r=[42,2,51,4096|32,3,60,[5,10,8,14,9,16]]
const s=new StreetPart(r,0,124,5,0,"Mostowa",5.1,3)
assert.deepEqual([s.x,s.z,s.X,s.Z,s.ux,s.uz,s.first,s.last],[5,10,8,14,.6,.8,true,false])
assert.deepEqual([s.track,s.tram,s.double,s.cycle,s.speed],[true,false,true,true,60])
const nodes=[0,1,2,3].map(x=>new Junction(x,0))
for(let i=1;i<=3;i++)nodes[0].add(nodes[i],i)
nodes[0].e.push([nodes[2],13])
assert.equal(nodes[0].e.length,4)
assert.deepEqual(Array.from(nodes[0].e,([n,w])=>[n.x,w]),[[1,1],[2,2],[3,3],[2,13]])
console.log("Phone detection, sequential reads, truncation and street junctions passed")
