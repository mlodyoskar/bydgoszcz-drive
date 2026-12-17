import {createData,pois} from "./data.js"
import {terrain} from "./terrain.js"
import fs from 'node:fs'
export function fixture(){
 let files={addresses:JSON.parse(fs.readFileSync('addresses.json'))}
 for(let id of ['relief','cover','district','undergrowth','roofs','wood','curbs','furniture','props']){
  if(fs.existsSync(id+'.bin'))files[id]=fs.readFileSync(id+'.bin')
 }
 let d=createData(JSON.parse(fs.readFileSync('world.json')),files)
 terrain(d,files)
 return d
}
export {pois}
