import districts from './neighbourhoods.json' with {type:'json'}
import {contains} from "./util.js"
// Council boundaries are separate from the municipality. A search limited
// to Bydgoszcz must keep including all its districts.
export const local=districts.find(a=>a[0]==="Górzyskowo")
const shortNames={"Bocianowo-Śródmieście-Stare Miasto":"Śródmieście","Bydgoszcz Wschód-Siernieczek":"Bydgoszcz Wschód","Smukała-Opławiec-Janowo":"Smukała","Zimne Wody-Czersko Polskie":"Zimne Wody","Terenów Nadwiślańskich":"Nad Wisłą"}
export const simple=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ł/g,"l")
export const simplify=s=>simple(s).replace(/[.,·]/g,' ').replace(/\b(ulica|ul|nr|aleja|al|ks|ksiedza|im)\b/g,' ').trim().replace(/\s+/g,' ')
function district(x,z){
 for(const [name,[l,t,r,b],center,p] of districts){
    if(x>=l&&x<=r&&z>=t&&z<=b&&contains(x,z,p))return shortNames[name]||name
 }
}
export function addresses(d,rows=[]){
 d.district=district
 d.nearby=(x,z)=>district(x,z)||d.place(x,z)
 d.inGorz=(x,z)=>x>=local[1][0]&&x<=local[1][2]&&z>=local[1][1]&&z<=local[1][3]&&contains(x,z,local[3])
 const groups=[],total=[]
 d.addresses=total
 for(let [street,flat] of rows){
   const key=simplify(street),points=[]
   groups.push({street,key,points})
   for(let j=0;j<flat.length;j+=3){
      const x=flat[j]*.1,z=flat[j+1]*.1,number=flat[j+2]
      const entry={x,z,number,street,type:"adres",name:street+" "+number}
      const c=d.at(x,z);(c.addresses??=[]).push(entry)
      total.push(entry);points.push(entry)
   }
 }
 d.byStreet=groups
 d.districtNames=districts.map(([name,bb,[x,z]])=>({name,x,z,type:"osiedle",location:"Bydgoszcz"}))
 d.findNumbers=(q,gorz=false)=>{
   const m=q.match(/^(.*?)\s*(\d+[A-Za-z0-9\/-]*)$/),list=[]
   let key=m?m[1].trim():q
   if(key.length<2&&!gorz)return list
   const target=m?m[2].toUpperCase():""
   const words=key.split(" ").filter(Boolean)
   for(let street of groups){
     if(!words.every(w=>street.key.includes(w)))continue
     for(let p of street.points){
        if(target&&!p.number.startsWith(target))continue
        if(gorz&&!d.inGorz(p.x,p.z))continue
        list.push(p)
     }
   }
   return list
 }
}
// Legible plot numbers on the last zoom levels. The same label positions
// are used for clicks. Skip intersecting labels on dense apartment blocks.
export function numberLabels(d,c,w,h,x,z,a,reserved=[]){
 const labels=[]
 if(a<1.46)return labels
 const l=x-w*.5/a,t=z-h*.5/a
 const rows=new Map(),font=a>3.491?12:10
 c.save()
 c.font='600 '+font+'px Arial';c.textAlign='center';c.textBaseline='middle'
 c.lineJoin="round";c.lineWidth=2.53;c.strokeStyle="#202e3a";c.fillStyle="#cadddc"
 d.cover(l,t,2*x-l,2*z-t,cell=>{
  for(let p of cell.addresses||[]){
     const X=(p.x-l)*a,Z=(p.z-t)*a
     if(X<5||X>w-5||Z<6||Z>h-6)continue
     const r=3+font*.292*p.number.length
     if(reserved.some(q=>Math.abs(X-q.x)<r+q.r&&Math.abs(Z-q.z)<font*.5+q.h))continue
     const i=Math.floor(Z/18)
     let skip=false
     for(let j=i-1;j<=i+1;j++){
        if(rows.get(j)?.some(q=>Math.abs(X-q.X)<r+q.r&&Math.abs(Z-q.Z)<font+3)){skip=true;break}
     }
     if(skip)continue
     c.strokeText(p.number,X,Z);c.fillText(p.number,X,Z)
     let tag={p,X,Z,r}
     if(!rows.has(i))rows.set(i,[])
     rows.get(i).push(tag);labels.push(tag)
  }
 })
 c.restore()
 return labels
}
