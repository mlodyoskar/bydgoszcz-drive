import {fittedFence} from './fittedFence.js'
// The masonry service building west of the tank has a tall hall toward
// Filarecka and a lower return along the park path.
import {along} from "./masonry.js"
import {openwork,each,turn} from "./gdanska-stone.js"
const brick=0xffe6da, cream=0xe0ded2, green=0x295a47, gate=0x5e2e25,
      blue=0x2e5e8e, metal=0x6a6b6b, steel=0xbbbaba
const side=-15.731,front=.569,back=-16.127
export function attachPump(d){
 pumpFence(null,d,along(null,...d.buildings[50][3]),false)
}
function pumpFence(g,d,F,detail){
 const post=0x335844
 for(const [A,h] of [[F.compose(side,front),13.859-side],
                    [F.compose(side,front,-Math.PI*.5),front-back],
                    [F.compose(13.861,front,-Math.PI*.5),front+.658]]){
  const point=x=>{let [u,,v]=A.P(x,0,0);return d.ground(u,v)-70.471}
  fittedFence(g,d,A,0,0,h,0,Math.ceil(h/2.293),1.47,(j,a,b)=>{
    const x=b*h,y=point(x),l=a*h,H=point(l)
    if(!j)A.box(l,H-.111,0,.074,1.581,.07,post)
    A.box(x,y-.111,0,.074,1.581,.07,post)
    for(let b of [.131,1.381])A.tube([x,y+b,0],[l,H+b,0],.024,post,4)
    if(!detail)return
    let m=Math.ceil((x-l)/.155)
    for(let i=1;i<m;i++){
       let u=l+i*(x-l)/m,v=H+i*(y-H)/m
       A.tube([u,v+.129,0],[u,v+1.381,0],.009,green,3)
    }
  },{radius:.076,strength:.79})
 }
}
function valve(g,A){
 let x=-14.567,z=-.527
 turn(g,A,x,0,z,[[-.247,.367,.359,blue],[.549,.347,.349,blue],[.68,.489,.481,blue],[1.042,.496,.495,blue],[1.209,.58,.58,blue],[1.291,.58,.58,blue],[1.332,.482,.478,blue],[1.532,.344,.341,blue],[1.663,.123,.123,blue],[1.927,.091,.092,blue],[2.013,.051,.056,blue]],14)
 A.disk(x,.707,z+.507,.372,blue,16)
 A.disk(x,.707,z+.533,.284,0x793f2a,16)
 for(let j=0;j<10;j++){
    let t=j*Math.PI*.2
    A.disk(x+.319*Math.cos(t),.707+.319*Math.sin(t),z+.53,.017,steel,6)
 }
 let c=0x974736
 for(let j=0;j<12;j++){
    let P=t=>[x+Math.cos(t*Math.PI/6)*.272,1.911,z+Math.sin(t*Math.PI/6)*.272]
    A.tube(P(j),P(j+1),.019,c,5)
    if(j%3===0)A.tube([x,1.909,z],P(j),.021,c,5)
 }
}
function bay(g,A,w,n,detail){
 const {recess,wall}=openwork(g,A,detail)
 each(-w*.5,w*.5,n,(x,i,cell)=>{
    let W=cell*.729
    recess(x,.817,W,4.307,{depth:.157,edge:.079,rim:0x9b5039,frame:green,bar:.05,columns:2,trans:.56,sill:.211,shadow:0x763528,glass:0x668174,back:-22})
    if(!detail)return
    A.panel(x,3.349,-.081,W-.104,1.722,i%3?cream:0xcacbc1)
    A.panel(x,3.237,-.079,W-.106,.087,steel)
    A.panel(x,3.107,-.077,W-.113,.114,0x5a8b7d)
    if(i===n-1||i===0||i===5)A.panel(x,.903,-.077,W-.115,2.185,0x5e7b6f,-25)
    for(let s of [-1,1])A.box(x+s*.5*W,.72,-.067,.084,4.484,.141,green)
    A.box(x,3.062,-.035,W,.069,.256,green)
    A.box(x,5.121,-.017,W+.168,.123,.294,0x873a2d)
 })
 wall(-w*.5,w*.5,-1.013,5.971,brick,-31,0,0x814939,2.938)
}
function service(g,A,w,detail,side){
 let {recess,wall}=openwork(g,A,detail)
 recess(.172,-.216,2.976,3.293,{depth:.175,edge:.113,rim:0x804332,frame:gate,columns:2,trans:0,back:0})
 wall(-w*.5,w*.5,-1.174,5.991,brick,-31,0,gate,2.938)
 let z=detail?-.151:.022
 A.panel(.172,-.216,z,2.981,3.299,gate)
 if(!detail)return
 for(let i=0;i<17;i++)A.panel(1.592-i*.179,-.082,z+.017,.034,3.117,0x522722)
 A.box(.172,3.093,-.061,3.291,.164,.466,gate)
 A.box(.172,.017,-.082,.071,3.122,.141,0x523934)
 A.box(.428,1.181,.041,.219,.061,.084,metal)
 A.box(-w*.379,.101,.064,.087,5.816,.135,metal)
}
export function pump(g,d,b,detail){
 const F=along(g,...b[3]),r=13.809,h=11.529
 bay(g,F,2*r,8,detail)
 let west=F.compose(-r,-h*.5,Math.PI*.5),east=F.compose(r,-h*.5,-Math.PI*.5)
 service(g,west,h,detail)
 bay(g,east,h,4,detail)
 F.box(0,5.853,-h*.5,r*2+.154,.221,h+.18,0x787777,53)
 F.box(0,-1.26,-h+.055,r*2,7.199,.127,brick,-31)
 let A=F.compose(-8.606,-18.284,Math.PI)
 F.box(-8.606,-1.24,-14.872,10.433,5.229,6.826,brick,-31)
 F.box(5.196,-1.24,-13.513,17.245,5.229,3.986,brick,-31)
 F.box(-8.606,3.96,-14.872,10.58,.133,6.916,metal,53)
 F.box(5.196,3.96,-13.513,17.391,.133,4.121,metal,53)
 pumpFence(g,d,F,detail)
 if(!detail)return
 for(let G of [F,east,west]){
   let w=G===F?r*2:h
   G.box(0,5.955,.055,w+.208,.149,.209,0x5c4d45)
   G.box(0,.141,.02,w,.187,.089,0x814337)
 }
 for(let [B,w] of [[A,9.198],[F.compose(5.193,-15.521,Math.PI),15.972],[F.compose(-13.835,-14.95,Math.PI*.5),6.411]]){
    B.panel(0,2.477,.032,w,1.007,green)
    each(-w*.5,w*.5,Math.round(w/.175),(u,i)=>{
       B.panel(u,2.521,.047,.142,.91,i%3?0x759385:0x617971,-22)
    })
    B.panel(0,2.977,.054,w,.021,green)
    B.box(.531,.014,.025,1.422,2.343,.175,gate)
    B.box(.531,2.299,.056,1.573,.126,.184,gate)
 }
 for(let [u,v,y] of [[-11.49,-4.366,6.041],[-3.307,-4.418,6.041],[5.524,-4.212,6.041],[10.038,-7.743,6.041],[-3.619,-12.59,4.099]]){
    F.box(u,y-.107,v,1.319,.308,1.341,0x666360)
    F.pole(u,y+.17,v,.376,.357,.351,steel,10)
    F.pole(u,y+.517,v,.162,.542,.547,0x686966,12)
    F.pole(u,y+.645,v,.179,.618,.247,0xb0adaa,12)
    F.pole(u,y+.804,v,.052,.25,.021,steel,10)
 }
 F.box(-2.127,6.101,-9.376,21.816,.123,.139,metal)
 valve(g,F)
}
