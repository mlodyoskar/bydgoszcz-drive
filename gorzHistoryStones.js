// Instanced polished and rough stone profiles. No names are generated.
// Only section outlines and paths follow the survey. Individual placements
// inside those sections are representative and deliberately anonymous.
import * as T from "three"
import {rng,hash} from "./util.js"
import {bush} from "./wood.js"
import {line} from "./gorzHistoryLot.js"
const colors=[0x868787,0xb7b8b2,0x444645,0x535655,0x636260,0xaaa69a,0xd7d1c5,0x918479,0x6a6b63].map(m=>new T.Color(m))
const cityU=[[-91.97,-49.33],[-44.08,-1.719],[3.012,44.438],[50.367,92.306]]
const cityV=[[-54.386,-38.792],[-31.716,9.532],[15.362,56.794],[64.269,78.142]]
const parishU=[[31.701,65.247],[71.693,102.831],[110.953,145.833],[152.801,188.616],[195.323,233.888]]
const parishV=[[-77.947,-58.163],[-51.944,-27.875],[-21.812,17.479],[22.683,28.583]]
function sectors(parish,fn){
 for(let p of parish?parishU:cityU)for(let [B,A] of parish?parishV:cityV){
   let [L,R]=p
   if(parish&&B>20&&L>149)L+=4.843
   if(!parish&&B<0&&A>0){
     if(R<0&&R>-3)R-=5.948
     if(L>0&&L<4)L+=5.583
   }
   if(!parish&&B>60){
     if(R<0&&R>-3)R-=13.772
     if(L>0&&L<4)L+=15.284
   }
   fn(L,R,B,A)
 }
 if(parish)fn(-10.858,26.511,-77.932,-32.276)
}
export function attachRows(d,F,parish){
 sectors(parish,(l,r,b,a)=>{
   // The rows have continuous granite beds. Leave the surveyed paths
   // and the small paths between sections physically accessible.
   let n=Math.max(1,Math.floor((a-b)/3.175))
   for(let i=0;i<n;i++){
      let v=b+(i+.5)*(a-b)/n
      line(d,F,l+.81,v,r-.81,v,.947,'kamień')
   }
 })
}
function stone(kind,detail){
 let p=[],shade=[]
 const quad=(a,b,c,d,k=1)=>{
   p.push(...a,...b,...c,...a,...c,...d)
   for(let i=0;i<6;i++)shade.push(k,k,k)
 }
 function box(w,y,h,z,t,m=1){
    let u=w*.5,Y=y+h,a=z-t*.5,b=z+t*.5
    quad([-u,y,b],[u,y,b],[u,Y,b],[-u,Y,b],m)
    quad([u,y,a],[-u,y,a],[-u,Y,a],[u,Y,a],m)
    quad([u,y,b],[u,y,a],[u,Y,a],[u,Y,b],m)
    quad([-u,y,a],[-u,y,b],[-u,Y,b],[-u,Y,a],m)
    quad([-u,Y,b],[u,Y,b],[u,Y,a],[-u,Y,a],m)
 }
 box(1.151,-.239,.472,.028,2.079,.774)
 if(detail)box(1.219,.229,.083,.061,2.121,1.099)
 if(kind===1){
    box(1.044,.242,.618,-.773,.201)
    box(.112,.829,.722,-.764,.145)
    box(.54,1.233,.102,-.762,.153)
 }else if(kind===2){
    box(.846,.196,.183,-.699,.608,1.183)
    if(detail)box(.666,.365,.157,-.796,.439,.926)
 }else{
    box(1.061,.234,kind===3?.817:1.034,-.803,.207)
    if(detail){
       quad([-.429,.42,-.681],[.446,.42,-.681],[.446,.957,-.681],[-.429,.957,-.681],.323)
       if(kind===3){
        const poly=[[-.506,1.04],[-.257,1.243],[.257,1.242],[.506,1.04]]
        for(let i=1;i<poly.length;i++){
          let U=poly[i-1],V=poly[i]
          quad([...U,-.702],[...V,-.702],[...V,-.906],[...U,-.906],1.103)
        }
        quad([.506,1.04,-.699],[.256,1.242,-.699],[-.257,1.243,-.699],[-.506,1.04,-.699],1.089)
        quad([-.506,1.04,-.91],[-.257,1.243,-.91],[.257,1.242,-.91],[.506,1.04,-.91],1.089)
       }
       if(!kind){
        quad([-.031,.551,-.673],[.031,.551,-.673],[.031,.897,-.673],[-.031,.897,-.673],1.471)
        quad([-.122,.756,-.672],[.122,.756,-.672],[.122,.808,-.672],[-.122,.808,-.672],1.471)
       }
    }
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(shade,3))
 geo.computeVertexNormals()
 return geo
}
function place(group,points,kind,detail){
 if(!points.length)return
 let mat=new T.MeshLambertMaterial({vertexColors:true}),geo=stone(kind,detail)
 let mesh=new T.InstancedMesh(geo,mat,points.length)
 mesh.name="Górzyskowo · kwatery"
 let array=mesh.instanceMatrix.array
 for(let i=0;i<points.length;i++){
    let [x,y,z,t,c,s,w,h,depth]=points[i],j=i*16
    array[j]=w*c;array[j+2]=w*s;array[j+5]=h
    array[j+8]=-depth*s;array[j+10]=depth*c
    array[j+12]=x;array[j+13]=y;array[j+14]=z;array[j+15]=1
    mesh.setColorAt(i,colors[t])
 }
 mesh.receiveShadow=true
 mesh.userData.cleanup=()=>{mesh.dispose();mat.dispose()}
 group.add(mesh)
}
export function rows(g,d,F,parish,detail,f){
 const list=[[],[],[],[]],previous=g.cemetery
 sectors(parish,(l,r,b,a)=>{
    let n=Math.max(1,Math.floor((a-b)/3.175)),m=Math.round((r-l)/1.998)
    let random=rng(hash(l,r)^hash(b,a))
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
       if(!detail&&(i>0&&i<n-1&&j>0&&j<m-1))continue
       let v=b+(i+.5)*(a-b)/n+(random()-.5)*.24
       let u=l+(j+.5)*(r-l)/m+(random()-.5)*.17
       if(random()<.073)continue
       let [x,,z]=F.P(u,0,v),y=d.ground(x,z),angle=F.a+Math.PI*(i%2)+(random()-.5)*.062
       let pick=random(),type=!parish&&b>61&&r<0?2:pick<.163?1:pick<.29?2:pick<.61?0:3
       let col=type===2?5:Math.floor(colors.length*random())
       let height=.814+random()*.417
       list[type].push([x,y,z,col,Math.cos(angle),Math.sin(angle),.852+random()*.364,height,.967+random()*.04])
       let choice=random()
       if(detail&&choice<.087){
          let Y=y+.304*height-g.base
          g.pole(x,z,Y,Y+.177,.088,.069,random()>.6?0xbe4836:0xd9d3be,5)
          g.pole(x,z,Y+.17,Y+.196,.079,.087,0xc0ad73,5)
       }else if(detail&&f&&choice>.954){
          let Y=y+.296*height
          bush(f,x,Y,z,.483,.392,4,0x829b57,i+j)
          bush(f,x,Y+.125,z,.426,.364,7,j%3?0xcf4958:0xe1cc87,i*j)
       }
    }
 })
 // The batch is freed immediately after sector creation. Capture just
 // the instance lists, never retain a reference to the shared city batch.
 g.cemetery=group=>{
   previous?.(group)
   for(let i=0;i<4;i++)place(group,list[i],i,detail)
 }
}
