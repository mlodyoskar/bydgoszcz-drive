import {fittedFence} from './fittedFence.js'
import {ground,line,paving} from './gorzHistoryLot.js'
import {each} from './gdanska-stone.js'
const white=0xe6e5d8,iron=0x5d6366,net=0xb6b8ad,red=0xc74328,green=0x416853
function ring(g,F,x,y,z,r){
 for(let i=0;i<12;i++){
   let point=(s,h=0,t=r)=>[x+t*Math.cos(Math.PI*s/6),y+h,z+t*Math.sin(Math.PI*s/6)]
   F.tube(point(i),point(i+1),.018,red,4)
   if(i%2===0)F.tube(point(i),point(i+1,-.314,.137),.007,white,3)
 }
}
export function hoop(g,F,x,y,z,freestanding=true){
 F.box(x,y+2.911,z,1.811,1.046,.072,0xe3e6e2)
 for(let s of [-1,1]){
    F.box(x+s*.321,y+3.073,z+.044,.043,.461,.014,red)
    F.box(x,y+3.291+s*.222,z+.045,.666,.045,.013,red)
    if(!freestanding)F.tube([x+s*.734,y+3.29,z],[x+s*.641,8.296,z-1.09],.041,iron)
 }
 ring(g,F,x,y+3.051,z+.287,.222)
 if(freestanding){
    F.box(x,y-.182,z-.806,.137,3.719,.136,iron)
    F.tube([x,y+2.681,z-.812],[x,y+3.414,z],.081,iron)
 }
}
function goal(g,F,x,y,z,w=4.892,h=1.996){
 let r=.5*w
 for(let s of [-1,1]){
   let a=x+r*s
   F.box(a,y-.122,z,.102,h+.172,.108,white)
   F.tube([a,y+h,z],[a,y+h-.064,z-.878],.042,iron)
   F.tube([a,y+h-.064,z-.878],[a,y,z-1.262],.046,iron)
   F.tube([a,y,z-1.262],[a,y,z],.061,white)
 }
 F.box(x,y+h-.047,z,w+.091,.105,.112,white)
 each(-r,r,26,u=>F.panel(x+u,y+.019,z-1.107,.018,h-.073,net))
 for(let i=1;i<12;i++)F.panel(x,y+i*h/12,z-1.108,w,.019,net)
}
// Both ends and both sidelines use the same local axes for physics and
// rendering. The access gap stops just before the last post on each side.
function perimeter(g,d,F,w,h,detail){
 for(let side of [-1,1])for(let end of [true,false]){
   const B=end?F:F.compose(0,0,Math.PI/2)
   const t=end?side*h:side*w,l=end?-w:-h,r=end?w:h-.911
   const tall=end?4.611:3.678,n=Math.ceil((r-l)*.31)
   const P=(u,y)=>[u,ground(d,B,u,t,g.base)+y,t]
   fittedFence(g,d,B,l,t,r,t,n,tall+.113,(i,a,b)=>{
     const x=l+(r-l)*a,X=l+(r-l)*b
     B.box(x,P(x,-.224)[1],t,.089,tall+.337,.087,green)
     if(i===n-1)B.box(X,P(X,-.224)[1],t,.089,tall+.337,.087,green)
     B.tube(P(x,tall),P(X,tall),.026,green,4)
     if(!detail)return
     for(let k=1;k<11;k++){
       const y=tall*k/11
       g.quad(B.P(...P(x,y)),B.P(...P(X,y)),B.P(...P(X,y+.016)),B.P(...P(x,y+.016)),19,green)
     }
     each(x,X,6,u=>B.panel(u,P(u,.014)[1],t,.018,tall,green))
   },{kind:'siatka',radius:.051,strength:.68})
 }
}
export function attachPitch(d,F,length,width,basket=false){
 let w=.5*width,h=.5*length
 perimeter(null,d,F,w,h,false)
 for(let s of [-1,1]){
    let z=s*(h-1.97)
    line(d,F,basket?0:-2.418,z,basket?0:2.418,z,basket?.132:.114,basket?'kosz do koszykówki':'bramka')
 }
}
export function pitch(g,d,F,length,width,detail,basket=false){
 let w=width*.5,h=length*.5,W=w-1.591,H=h-2.097,mark=white
 paving(g,d,F,0,-h,0,h,width,19,basket?0x946151:0x538351,.047,detail?1.438:3.88)
 perimeter(g,d,F,w,h,detail)
 if(!detail)return
 function stripe(x,z,X,Z,m=mark,t=.096){
    let h=Math.hypot(X-x,Z-z),n=Math.ceil(h/1.45),u=(Z-z)*t/h*.5,v=(x-X)*t/h*.5
    let P=(i,s)=>{
       let a=x+(X-x)*i/n+s*u,b=z+(Z-z)*i/n+s*v
       let [A,,B]=F.P(a,0,b)
       return [A,d.drawY(A,B)+.09-g.base,B]
    }
    for(let i=0;i<n;i++)g.quad(P(i,-1),P(i,1),P(i+1,1),P(i+1,-1),19,m)
 }
 for(let s of [-1,1]){
    let A=s<0?F:F.compose(0,0,Math.PI),y=ground(d,A,0,-H,g.base)+.067
    if(basket)hoop(g,A,0,y,-H+.632)
    else goal(g,A,0,y,-H)
    stripe(-W,H*s,W,H*s);stripe(W*s,H,W*s,-H)
    let w1=basket?2.459:W*.51,h1=basket?5.334:5.779
    stripe(-w1,s*(H-h1),w1,s*(H-h1))
    for(let a of [-w1,w1])stripe(a,s*H,a,s*(H-h1))
 }
 stripe(-W,0,W,0)
 let r=basket?1.79:4.491
 for(let j=0;j<39;j++){
    let t=j*Math.PI*2/39,b=t+Math.PI*2/39
    stripe(r*Math.cos(t),r*Math.sin(t),r*Math.cos(b),r*Math.sin(b))
 }
}
