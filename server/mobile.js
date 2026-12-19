// Read one file at a time. The only retained bytes belong to the part
// currently being decoded. Never keep slices of a whole city's download.
export function phoneReader(manifest,readPart,progress){
 const {size,files,entries}=manifest
 let block=null,index=-1,cursor=0,received=0
 const names=new Map(entries.map(q=>[q[0],q]))
 return {
   rawSize:key=>names.get(key)?.[4],
   async take(key){
     const record=entries[cursor++]
     if(!record||record[0]!==key)throw Error("Niepełny pakiet gry. Odśwież zaproszenie.")
     const [,part,offset,len]=record
     if(index!==part){
       if(part!==index+1)throw Error("Niepoprawna kolejność danych gry.")
       block=null
       block=await readPart(part,files[part],n=>progress((received+n)/size))
       received+=block.byteLength
       index=part
     }
     if(offset+len>block.byteLength)throw Error("Niepełne dane gry.")
     const result=block.subarray(offset,offset+len)
     if(offset+len===block.byteLength)block=null
     return result
   },
   clear(){block=null;names.clear()},
 }
}
export async function fetchPart(part,info,report,headers,sha){
 const response=await fetch("/pack/"+part,{cache:"no-store",headers,signal:AbortSignal.timeout(180000)})
 if(!response.ok)throw Error(response.status===404?"Pokój jest już zamknięty.":"Przerwano pobieranie gry.")
 const data=new Uint8Array(info.size)
 const reader=response.body.getReader()
 let n=0
 for(;;){
   const {done,value}=await reader.read()
   if(done)break
   data.set(value,n);n+=value.byteLength;report(n)
 }
 if(n!==info.size||await sha(data)!==info.sha)throw Error("Niepełne dane gry. Odśwież zaproszenie.")
 return data
}
