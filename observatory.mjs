import {fixture} from "./fixture.mjs"
let d=fixture()
import fs from 'node:fs'
for(let l of fs.readFileSync(process.argv[2],'utf8').trim().split('\n')){
 let [id,x,z,a,w,h]=l.split(' ').map(Number)
 let b=d.buildings[id],p=b[3],u=Math.cos(a),v=Math.sin(a)
 let point=(X,Z)=>[(X-x)*u+(Z-z)*v,(Z-z)*u-(X-x)*v]
 let pos=(U,V)=>[x+U*u-V*v,z+U*v+V*u]
 let gr=(U,V)=>d.ground(...pos(U,V))
 console.log([id,x,z,a,w,h,b.datum,b.rise,b.form,b[1]*.1,b.pass,b.garage].join(' '))
 let arow=[]
 for(let i=0;i<p.length;i+=2){
    let A=point(p[i],p[i+1]),B=point(p[(i+2)%p.length],p[(i+3)%p.length])
    arow.push(A.map(q=>q.toFixed(1)).join('/'))
 }
 console.log(arow.join(' '))
 for(let j of [-.57,0,.57])console.log(j,...Array.from({length:7},(_,i)=>+gr(w*(i/6-.5),h*j).toFixed(1)))
}
