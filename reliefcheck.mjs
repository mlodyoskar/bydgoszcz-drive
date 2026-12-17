import {createData,pois} from "./data.js"
import {terrain} from "./terrain.js"
import fs from 'node:fs'
let d=createData(JSON.parse(fs.readFileSync("world.json")))
terrain(d,{relief:fs.readFileSync("relief.bin"),cover:fs.readFileSync("cover.bin")})
for(let z=138;z<223;z+=2){
 let x=91-.285*(z-176),sf=d.surface(x,z)
 console.log(z,+d.ground(x,z).toFixed(2),+sf.y.toFixed(2),sf.bridge?.name||sf.s?.name)
}
for(let i of [25,29,14,9,23,24,0]){
 let q=pois[i],sf=d.surface(q.x,q.z)
 console.log(i,q.name,sf.y,sf.kind,sf.s?.name)
}
