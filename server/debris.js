import {legacyCount,objectKey,validateData,sceneryState} from "../net/damage.js"

// The most recent changes fit in the socket even during a full race. Only
// a run of more than 64 changes needs a room checkpoint. Store map keys
// and the bend of flattened shrubs, never the driver or their pose.
export const historyLimit=2048
const recentLimit=64,checkpoint="scenery"
// Keep the socket payload at three int32s per change. The low byte still
// identifies the prop. Zero in the high bits means no stored direction.
function pack(rows){
 const data=new Int32Array(rows.length*3)
 let i=0
 for(const [x,z,type,angle] of rows){
  data[i++]=x
  data[i++]=z
  data[i++]=angle==null?type:type|((angle+1)<<8)
 }
 return data
}
export class Debris extends Map{
 constructor(kv){
  super()
  this.kv=kv
  this.saved=false
  this.recent=new Int32Array()
 }
 add(id,item){
  if(this.size>=historyLimit)this.delete(this.keys().next().value)
  this.set(id,item)
 }
 record(items,where){
  const events=[],updates=[]
  for(const item of items){
   const record=validateData(item,where)
   if(!record)continue
   const id=objectKey(record)
   if(this.has(id))continue
   const state=sceneryState(record)
   this.add(id,state)
   updates.push(state)
   events.push(record)
  }
  if(events.length){
   if(this.recent.length+events.length*3>recentLimit*3){
    this.kv.put(checkpoint,pack([...this.values()]))
    this.saved=true
    this.recent=new Int32Array()
   }else{
    const tail=new Int32Array(this.recent.length+events.length*3)
    tail.set(this.recent)
    tail.set(pack(updates),this.recent.length)
    this.recent=tail
   }
  }
  return events
 }
 restore(recent,saved){
  // All live sockets receive the same tail after a change. Reading it once
  // also preserves insertion order when the oldest keys have rolled off.
  if(this.loaded)return
  this.loaded=true
  this.saved=!!saved
  this.recent=recent||new Int32Array()
  for(const items of [saved?this.kv.get(checkpoint):null,this.recent]){
   if(!items)continue
   for(let i=0;i<items.length;i+=3){
    const type=items[i+2],bend=type>>8
    const row=[items[i],items[i+1],type&255]
    if(bend)row.push(bend-1)
    this.add(objectKey(row),row)
   }
  }
 }
 snapshot(modern){
  const list=[...this.values()]
  return modern?list:list.filter(e=>e[2]<legacyCount).slice(-recentLimit)
 }
 clear(){
  super.clear()
  if(this.saved)this.kv.delete(checkpoint)
  this.saved=false
  this.recent=new Int32Array()
 }
}

