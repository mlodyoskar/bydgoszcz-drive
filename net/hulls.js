// Local X is right, Y is up, -Z is forward. Each box is specified by its
// centre, half extents and part name. Heights use each vehicle's mesh pivot.
export const mass=[1,1.36,1.13,2.38,3.8,1.44,2.38]
export const crashLimit=(kind,part)=>part==="rotor"?6.7:kind===5?17:kind===6?42:30
export const reach=[2.92,3.21,2.92,5.25,7.4,7.06,8.35,1.9]
const cars=[1.43,1.87,1.34].map((h,i)=>[
 [0,.49,0,.949,.414,2.225,"body"],
 [0,(h+.84)*.5,.15,.818,(h-.84)*.5,i===1?1.69:1.31,"cab"]
])
const base=[
 [0,.48,0,1.196,.46,2.36,"tracks"],
 [0,1.32,.37,1.145,.53,1.69,"body"],
 [-.66,2.23,-.33,.516,.88,.94,"cab"]
]
const jet=[
 [0,0,-.7,.73,.756,4.14,"body"],[0,.01,-5.43,.394,.38,.93,"nose"],
 [0,.21,4.28,.463,.429,1.94,"tail"],[0,1.235,5.026,.155,.996,.99,"tail"]
]
for(const s of [-1,1]){
 jet.push([s*1.41,-.19,1.61,.62,.615,2,"engine"])
 for(let i=0;i<5;i++)jet.push([s*(1+i*1.125),-.17+.019*i,.43+.51*i,.617,.171,1.355-.179*i,"wing"])
 jet.push([s*1.56,1.965,5.32,1.36,.149,.71,"tail"])
}
const wheels=[[0,-1.03,-3.138,.19,.405,.22,"gear"],[1.408,-1.032,.926,.194,.407,.356,"gear"],[-1.408,-1.032,.926,.194,.407,.356,"gear"]]
const heli=[
 [0,.023,-.318,1.008,.838,1.546,"body"],[0,-.168,-1.936,.607,.529,.516,"nose"],
 [0,.48,3.31,.302,.35,2.14,"tail"],[0,.619,5.875,.304,.944,.804,"tail"],
 [0,.591,4.272,1.145,.156,.337,"tail"],[0,1.246,.05,.334,.581,.412,"mast"]
]
for(const s of [-1,1])heli.push([s*1.023,-1.034,0,.1,.132,1.51,"gear"])
// Parallel strips follow the swept rotor disc, leaving the corners clear.
for(let i=-5;i<=5;i++){
 const x=.94*i
 heli.push([x,1.926,0,.47,.108,Math.sqrt(5.18**2-x*x),"rotor"])
}
const approach=(a,b,t)=>a+(b-a)*t
const clamp=t=>Math.max(0,Math.min(1,t))
function machine(p){
 const boxes=base.slice(),m=p.kind===6?clamp(p.flight.morph):0
 const f=clamp((m-.03)/.86),t=f*f*(3-2*f)
 const lift=Math.max(-.119,Math.min(.32,p.armHeight||0))
 const a=approach(-.036+lift,-.719,t),b=approach(.043+lift*.81,1.294,t)
 const y=1.361+2.251*Math.cos(a)+1.575*Math.sin(a)
 const z=-.667+2.251*Math.sin(a)-1.575*Math.cos(a)
 const Y=y-2.36*Math.cos(b)+.535*Math.sin(b)
 const Z=z-2.36*Math.sin(b)-.535*Math.cos(b)
 for(let i=1;i<=5;i++){
  const u=i/5
  boxes.push([.184,approach(1.361,y,u),approach(-.667,z,u),.21,.353,.296,"boom"])
  boxes.push([.184,approach(y,Y,u),approach(z,Z,u),.219,.315,.302,"boom"])
 }
 boxes.push([.184,Y-.381,Z+.03,.523,.48,.504,"bucket"])
 if(m>.12){
  const k=clamp((m-.15)/.82)
  for(const s of [-1,1]){
   for(let j=0;j<5;j++)boxes.push([s*(1.14+k*(j+.5)*1.12),1.69+k*.111*j,.04+k*j*.52,.14+.476*k,.196,.86-.097*j,"wing"])
   boxes.push([s*(1.1+k*1.401),1.442,1,.47,.463,.91,"engine"])
   if(k>.3)boxes.push([s*(.78+k*.512),2.33,1.88+2.19*k,.57,.505,1.19,"tail"])
  }
 }
 return boxes
}
export function hull(p){
 if(p.kind===7)return [[0,.89,0,.24,.89,.19,"person"]]
 if(p.kind<=2)return cars[p.kind]
 if(p.kind===4)return p.flight.gear>.45?jet.concat(wheels):jet
 if(p.kind===5)return heli
 return machine(p)
}
