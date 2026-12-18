import assert from "node:assert/strict"
import {serialize} from "node:v8"
import {DriveRoom} from "./room.js"
import {historyLimit} from "./debris.js"
import {batchLimit,objects,breakData,validateData,applyBreak} from "../net/damage.js"
import {encodePose,encodeAuth,decodeAuth,randomString,PROTOCOL} from "../net/wire.js"

let time=100000
const data=new Map(),kv={get:key=>data.get(key),put:(k,v)=>data.set(k,structuredClone(v)),delete:k=>data.delete(k)}
let room=new DriveRoom(()=>time,kv)
const sessions=[]
function join(scenery=1){
 const entry={id:randomString(26),code:randomString(10),auth:"",name:"Kierowca",resume:false,weather:0,scenery}
 const request={...decodeAuth(PROTOCOL+", "+encodeAuth(entry)),open:room.size===0}
 const socket={readyState:1,messages:[],send(m){if(typeof m==="string")this.messages.push(JSON.parse(m))},
  close(){this.readyState=3},serializeAttachment(m){assert(serialize(m).byteLength<=2048);this.attachment=structuredClone(m)}}
 room.add(socket,room.admit(request),request)
 sessions.push(socket)
 return socket
}
const driver=join(),near=join(),older=join(0)
const pose={x:56,y:60,z:12,vehicle:3,v:198,vx:198,a:Math.PI*.5}
room.message(driver,encodePose(pose))
const segment=(prop,x=56)=>breakData({x,y:60,z:12,prop,ix:1,iz:0,incident:58.3,speed:1.04,severity:45,impulse:.13,twist:.03,height:1.07,radius:1.15})
const batch=items=>{time+=118;room.message(driver,JSON.stringify({t:"break",items}))}
const types=["hedge","bush","fence","planter","parasol","lamp","chair","table"]
batch(types.map(type=>segment(type)))
assert.equal(near.messages.at(-1).items.length,types.length)
assert.equal(older.messages.filter(m=>m.t==="break").length,1)
assert.equal(older.messages.at(-1).item[2],objects.indexOf("lamp"))
assert.equal(driver.messages.filter(m=>m.t==="break").length,0)
const {items}=near.messages.at(-1)
const wall={x:56,z:12,kind:"mur"},pole={x:56,z:12,kind:"latarnia"}
const d={at:()=>({solid:[wall,pole]}),surface:()=>({bridge:false})}
const shown=[],wrecks={impact:(h,p,quiet)=>shown.push([h.id,quiet,h.ix,h.iz])}
for(const item of items)applyBreak(d,wrecks,pose,item)
for(const item of items)applyBreak(d,wrecks,pose,item)
assert.deepEqual([...d.broken],["H","B","F","P","U","","C","D"].map(k=>k+"5600:1200"))
assert(!wall.broken&&pole.broken)
assert.deepEqual(items[0].slice(11),[1.07,1.15])
assert.equal(shown.length,types.length)
assert(shown.every(s=>!s[1]))
const late=join()
for(const item of late.messages[0].broken)applyBreak({at:d.at},wrecks,pose,item,true)
assert(shown.slice(types.length).every(s=>s[1]))
assert.deepEqual(shown[types.length].slice(2),[1,0])
assert.deepEqual(late.messages[0].broken.map(row=>row[3]),[0,0,...Array(6).fill(undefined)])
const invalid=segment("bush");invalid[10]=Infinity
assert(!validateData(invalid,pose))
assert(!validateData(segment("fence",80),{...pose,v:0}))
assert(!validateData(segment("fence"),{...pose,flying:true}))
assert(!validateData(segment("other"),pose))
batch([segment("bush",1000),segment("hedge"),segment("fence"),[1,2],null,{}])
assert.equal(room.broken.size,types.length)
// Four ticks in a clump due to network jitter, including quadrant wraparound.
time+=400
for(const [i,angle] of [1.32,-Math.PI/2,Math.PI,-Math.PI/128].entries()){
 const probe=segment("bush",57+i)
 probe[4]=Math.cos(angle);probe[5]=Math.sin(angle)
 room.message(driver,JSON.stringify({t:"break",items:[probe]}))
 const key=room.broken.snapshot(true).at(-1)
 assert.equal(key[0],(57+i)*100)
 applyBreak({},wrecks,pose,key,true)
 const [,,ux,uz]=shown.at(-1)
 assert(ux*probe[4]+uz*probe[5]>=Math.cos(Math.PI/256))
}
assert.equal(room.broken.size,types.length+4)
room.message(driver,JSON.stringify({t:"break",items:[segment("bush",62)]}))
assert.equal(room.broken.size,types.length+4)
time+=360

function hibernate(){
 const snapshot=room.broken.snapshot(true)
 room=new DriveRoom(()=>time,kv)
 for(const ws of sessions)room.restore(ws,ws.attachment)
 room.recover()
 assert.deepEqual(room.broken.snapshot(true),snapshot)
 assert.deepEqual(join().messages[0].broken,snapshot)
}
hibernate()
assert.equal(data.size,0)
for(let i=0;i<48;i++){
 const list=Array.from({length:batchLimit},(_,j)=>segment("hedge",65+(i*batchLimit+j)*.01))
 batch(list)
 assert.equal(near.messages.at(-1).items.length,batchLimit)
 if(i===2)hibernate()
}
assert.equal(data.size,1)
assert.equal(room.broken.size,historyLimit)
hibernate()
batch([segment("sign",72)])
assert.equal(older.messages.at(-1).item[2],objects.indexOf("sign"))
assert.equal(near.messages.at(-1).items.length,1)
assert.equal(room.size,sessions.length)
for(const socket of sessions)room.remove(socket)
assert.equal(data.size,0)
assert.equal(room.broken.size,0)
assert.deepEqual(join().messages[0].broken,[])
console.log("Shared scenery: indexed layers, no rigid wall deletion, old guests, oriented brush after silent late join, network jitter, 48-item bursts, rolling history of",historyLimit,"items, hibernation and room cleanup passed")

{
 const handmade={x:56.002,z:12,kind:"drzewo",r:.24,woodRadius:.123,height:3.74}
 const foundation={x:56,z:12,kind:"filar",r:.227}
 const cell={solid:[foundation,handmade],trees:[56.007,12,8]}
 const world={at:()=>cell,ground:()=>61,surface:()=>({bridge:false})}
 const tree=segment("tree")
 const result=applyBreak(world,wrecks,pose,tree)
 assert(result&&result.index==null&&result.height===3.74&&result.radius===.123)
 assert(handmade.broken&&!foundation.broken&&!cell.felled)
 assert.equal(applyBreak(world,wrecks,pose,tree),undefined)
 const border={trees:[159.997,12,4]}
 const atlas={...world,broken:null,at:x=>x<160?border:cell}
 applyBreak(atlas,wrecks,pose,[16000,1200,0],true)
 assert(border.felled.has(0))
 assert(!cell.felled)
 assert(!applyBreak(atlas,wrecks,pose,[6600,1200,0],true))
 assert(!atlas.broken.has("T6600:1200"))
}
console.log("Authored tree, solid neighbour, boundary rounding and late join passed")
