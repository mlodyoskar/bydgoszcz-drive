import {fittedFence} from './fittedFence.js'
import {face} from './shell.js'
import {aperture,glass} from './villaWindows.js'

export const milk=0xf5f2e7,wood=0x8e5e3d,steel=0x858485,metal=0x353639,oak=0xc39a70,ash=0x49342a
export function grade(g,d,F,x,z){
 let [u,,v]=F.P(x,0,z)
 return d.drawY(u,v)-g.base
}
export function side(F,x,z,X,Z){return F.compose((x+X)*.5,(z+Z)*.5,Math.atan2(Z-z,X-x))}
export function facade(g,F,detail,w,H,color,tile,lights,frame=milk,sill=steel,skirt=0x827264,low=-1.52){
 const {P,box,panel}=F
 let loop=[P(-w/2,low),P(w/2,low),P(w/2,H),P(-w/2,H)],cuts=[loop]
 for(let [x,y,a,h,n=2,b=0,t=-22] of lights){
  if(!detail){panel(x,y,.031,a,h,0x3a4850,t);continue}
  let shade=t===-22?0x465964:0x394550
  cuts.push(aperture(g,F,x,y,a,h,.156,frame,.089,0xb7aa9e))
  glass(g,F,x,y+.07,-.187,a-.12,h-.14,shade,(x+39)*71|0,t,b===2?3:1)
  if(b>0)box(x,y+h-.5,-.106,a-.05,.071,.089,frame)
  for(let i=1;i<n;i++)box(x+(i/n-.5)*a,y,-.101,.073,h,.092,frame)
  if(b!==2)box(x,y-.05,-.023,a+.077,.059,.303,sill)
  if(b===2){
   box(x,y-.019,-.041,a+.015,.045,.36,steel)
   for(let j of [-1,1])box(x+j*.123,y+.81,-.012,.025,.512,.077,steel)
  }
 }
 face(g,cuts,tile,color,3.8)
 if(detail&&skirt)panel(0,low,.013,w,.171-low,skirt)
}
// Timber battens between load-bearing posts, with a top cap and through
// rail. All heights follow the rendered ground triangle at each end.
export function palings(g,d,F,x,z,X,Z,h,color,detail,space=.172){
 const width=Math.hypot(X-x,Z-z),n=Math.ceil(width/2.5)
 const edge=side(F,x,z,X,Z),level=s=>grade(g,d,edge,s,0)
 const {box,tube}=edge
 const post=(s,y)=>{
  box(s,y-.12,0,.108,h+.198,.108,color)
  box(s,y+h+.073,0,.118,.039,.118,metal)
 }
 return fittedFence(g,d,F,x,z,X,Z,n,h,(i,t0,t1)=>{
  const c=(t0-.5)*width,b=(t1-.5)*width,y=level(b),Y=level(c)
  if(!detail){box((b+c)/2,(y+Y)/2-.005,0,b-c,h,.075,color);return}
  if(!i)post(c,Y)
  post(b,y)
  for(const m of [.234,h-.145,h+.021])tube([c,Y+m,-.017],[b,y+m,-.017],.048,color,4)
  const count=Math.floor((b-c)/space)
  for(let j=0;j<count;j++){
   const u=c+(j+.5)*(b-c)/count
   box(u,level(u)+.101,.02,space*.721,h-.094,.04,color)
  }
 },{radius:h<1?.086:.075,strength:h<1?.67:.97})
}
export function bench(F,x,y,z,a=0){
 let W=F.compose(x,z,a),{box,tube}=W
 for(let s of [-.923,.923]){
  box(s,y-.106,0,.121,.511,.488,0x9a9289,53)
  tube([s,y+.271,.086],[s,y+.892,-.358],.031,metal,4)
  tube([s,y+.411,.293],[s,y+.411,-.285],.037,metal,4)
 }
 for(let j=0;j<4;j++)box(0,y+.425,.222-j*.146,2.38,.061,.137,j%2?oak:wood)
 for(let j=0;j<3;j++)box(0,y+.559+j*.125,-.223-j*.048,2.38,.113,.053,j%2?wood:oak)
}
export function placard(F,x,y,z,w,h){
 let {box,panel}=F
 box(x,y,z,w,.021,.052,steel)
 panel(x,y+.017,z+.034,w,h,milk)
 for(let i=0;i<5;i++)panel(x-.054*w,y+h*(.218+i*.107),z+.043,w*.704,.023*h,0x625e58)
 panel(x,y+h*.78,z+.043,w*.808,.072*h,0x367b70)
}
