import {pavers} from './villaShop.js'
import {bush} from './wood.js'
import {accessSpace} from './arenaIceGround.js'
import {white,metal,graphite,steel,zinc,title} from './arenaParts.js'
import {centre} from './arenaGrade.js'

// Parking lanes and forecourts share terrain masks and tyre physics.
// The court on the south-west is stepped back from the curved road.
export function square(d,F,stop){
 function surface(loop,paving='#00ff00'){
  let p=[],l=Infinity,t=l,r=-l,b=-l
  for(let i=0;i<loop.length;i+=2){
   let [x,,z]=F.P(loop[i],0,loop[i+1])
   p.push(x,z)
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z)
  }
  const polygon=[6,p,[],[p.length/2]]
  polygon.bounds=[l,t,r,b];polygon.paving=paving
  d.cover(l-4,t-4,r+4,b+4,c=>c.land.push(polygon))
 }
 surface([-61,39,-42,33,43,33,56.6,31.9,57.6,69.8,-19.8,71.2,-37.4,68.3,-60.72,61.83])
 surface([-61,-44,-46,-44,-46,45.1,-60,44.9])
 surface([42,-48,59.03,-48,59.71,45.13,42,45])
 surface([-44.7,-47,-36.74,-73.45,16.928,-73.18,25.389,-62.741,27.268,-37.994,-34.938,-35.152])
 surface([63,-53.27,77.13,-59.2,81.29,10.19,127.13,10.41,129.36,22.985,75.79,40.498,63.89,43.615])
 surface([66.72,-58.72,83.26,-84.41,126.14,-83.58,135.689,-67.749,140.714,-57.46,136.31,-53.041,111.914,-57.067,78.66,-55.43])
 surface([133.51,-57.211,158.024,-55.341,158.811,13.166,141.36,28.299,129.247,25.977,130.839,6.098])
 surface([-214.531,14.226,-131.647,14.931,-128.04,44.564,-145.956,43.377,-160.191,50.273,-214.019,50.163])
 surface([-225.024,-15.483,-211.256,-23.621,-207.693,43.376,-224.511,41.658])
 for(let j of [-1,1]){
  const x=centre[0]+j*45.473
  stop(x,55.954,x,55.954,.447,'gablota')
  const h=centre[0]+j*49.184
  stop(h,-26.317,h,33.451,1.617,'skarpa')
 }
 stop(7.936,-48.171,7.936,-53.012,.338,'schody')
 stop(9.25,-51.146,17.844,-51.146,1.447,'schody')
}
function guide(g,A,d){
 const {P,box,panel,tube,disk}=A,[x,,z]=P(0,0,0)
 const y=d.drawY(x,z)-g.base
 for(let s of [-1,1])box(s*.384,y-.209,0,.057,2.964,.066,metal)
 box(0,y+.668,0,1.237,2.151,.096,graphite)
 panel(0,y+1.903,.057,1.195,.889,0x443746)
 panel(0,y+.704,.061,1.191,.716,0x773534)
 panel(0,y+1.469,.061,1.194,.392,white)
 disk(0,y+2.436,.071,.207,zinc,20)
 disk(0,y+2.436,.077,.148,0x554750,18)
 tube([-.124,y+2.632,.091],[.111,y+2.294,.091],.028,white,4)
 title(g,A,'ŁUCZNICZKA',0,y+2.008,.084,.144,.99,white,19)
 title(g,A,'HALA',0,y+1.102,.084,.166,.581,white,19)
 title(g,A,'SPORTOWA',0,y+.906,.084,.131,.787,white,19)
 A.poly([[-.396,y+1.629,.081],[.141,y+1.629,.081],[.141,y+1.522,.081],[.424,y+1.662,.081],[.141,y+1.807,.081],[.141,y+1.701,.081],[-.396,y+1.701,.081]],graphite)
}
function bank(g,W,d,f){
 const {P,tube}=W
 const y=3.241,z=47.316,t=51.461
 const C=(x,h=0)=>{
  let [u,,v]=P(x,0,t)
  return [u,d.drawY(u,v)-g.base+.029+h,v]
 }
 for(let j=-10;j<10;j++){
  const a=3.103*j,b=3.103*(j+1),p=C(a),q=C(b)
  g.quad(P(a,y,z),P(b,y,z),q,p,15,0x93a45d,1.534,1.794)
  if(j===-10)g.tri(P(a,y,z),P(a,p[1],z),p,53,0xab9d96)
  if(j===9)g.tri(P(b,y,z),P(b,q[1],z),q,53,0xab9d96)
  if(j%5!==1){
   const [u,,v]=P(a+.808,0,z+1.684)
   bush(f,u,g.base+.576*y+.424*p[1]-.052,v,1.511,.693,j%4===0?5:7)
   continue
  }
  const point=(x,k)=>[x,y+(C(x)[1]-y)*k+.099,z+(t-z)*k]
  const l=a+.21,r=b-.21
  W.poly([point(l,.146),point(r,.146),point(r,.889),point(l,.889)],graphite)
  for(let x of [l,r])tube(point(x,.146),point(x,.889),.081,steel,4)
  for(let i=0;i<=10;i++){
   let k=.146+.0743*i
   tube(point(l,k),point(r,k),.054,steel,4)
  }
 }
}
export function approach(g,F,d,f){
 const Q=F.compose(...centre)
 for(let s of [-1,1]){
  const A=Q.compose(0,0,s*Math.PI*.5)
  bank(g,A,d,f)
  const W=Q.compose(s*45.473,53.875,.314*s)
  guide(g,W,d)
  const [x,,z]=Q.P(s*35.065,0,45.165)
  bush(f,x,d.drawY(x,z)-.114,z,2.864,1.728,4)
 }
 for(let i=0;i<18;i++){
  let x=-27.808+i*2.613
  pavers(g,d,F,x,-59.929,x,-54.817,.101,.105,19,white)
 }
 pavers(g,d,F,-27.808,-54.817,16.613,-54.817,.102,.107,19,white)
 const W=F.compose(67.724,0,Math.PI*.5)
 for(let x of [-10.026,-6.313,21.334,24.997,28.64,32.294])accessSpace(g,W,d,x,0)
}
