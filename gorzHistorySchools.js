import {fittedFence} from './fittedFence.js'
import {flagStaff,ground,line} from './gorzHistoryLot.js'
import {each} from './gdanska-stone.js'
import {bush} from './wood.js'
const lead=0x42464c, zinc=0x7d848b, amber=0xeaa548, gray=0x93989b, pale=0xe4e3df
export function rails(F,l,z,r,Z,h,H,ink=0x919a9f){
 let n=Math.max(1,Math.ceil(Math.hypot(l-r,z-Z)/1.563))
 let P=(u,y)=>[l+(r-l)*u,h+(H-h)*u+y,z+(Z-z)*u]
 for(let i=0;i<=n;i++)F.tube(P(i/n,-.032),P(i/n,1.093),.028,ink,6)
 for(let y of [.728,1.078])F.tube(P(0,y),P(1,y),.033,ink,6)
}
export function schoolFence(g,d,F,l,z,r,Z,detail,m,height=1.547,kind='ogrodzenie',extra){
 let U=r-l,V=Z-z,L=Math.hypot(U,V),A=F.compose(l,z,Math.atan2(V,U)),n=Math.ceil(L/2.63)
 let h=i=>ground(d,A,i,0,g.base)
 fittedFence(g,d,F,l,z,r,Z,n,height,(i,a,b)=>{
   const x=L*a,H=L*b,y=h(x),Y=h(H)
   if(i===n-1)A.box(L,h(L)-.178,0,.099,height+.211,.099,m)
   if(detail||i%3===0)A.box(x,y-.13,0,.089,height+.183,.089,m)
   for(let p of [.175,height-.087]){
      g.quad(A.P(x,y+p,0),A.P(H,Y+p,0),A.P(H,Y+p+.057,0),A.P(x,y+p+.057,0),19,m)
   }
   extra?.(i)
   if(!detail)return
   each(x,H,15,u=>{
      let t=y+(Y-y)*(u-x)/(H-x)
      A.panel(u,t+.099,.012,.024,height-.091,m)
   })
 },{kind,strength:kind==='furtka'?.59:.88})
}
export function crest(A,x,y,z,label,n){
 // Red government plate, national emblem and number beside the vestibule.
 A.box(x,y,z,.747,.438,.046,0xac1d21)
 A.panel(x,y+.194,z+.031,.721,.184,0xffffff,label)
 A.panel(x,y+.076,z+.035,.536,.037,0xf5f2e7)
 A.relief([[x-.171,y+.932],[x+.171,y+.932],[x+.165,y+.697],[x,y+.567],[x-.165,y+.697]],z+.029,z,0xbb2827)
 for(let s of [-1,1])A.poly([[x,y+.726,z+.045],[x+s*.127,y+.864,z+.045],[x+s*.137,y+.741,z+.045],[x+s*.09,y+.682,z+.045],[x,y+.696,z+.045]],pale)
 A.disk(x,y+.796,z+.046,.031,pale,6,19,0,Math.PI*2,.087)
 A.panel(x,y+.867,z+.05,.063,.029,amber)
 if(n)A.panel(x,y-.238,z+.038,.352,.211,0xffffff,n)
}
export function door(A,x,y,z,w,h,m=lead){
 A.panel(x,y,z,w,h,m)
 each(x-w*.5,x+w*.5,2,(u,i,b)=>{
   A.panel(u,y+.216,z+.031,b-.104,h*.741,0x354655,-22)
   A.panel(u,y+h*.54,z+.053,b,.073,m)
   A.panel(u,y+h-.29,z+.034,b-.114,.239,0x42596a,-21)
   A.box(u+(i?-.34:.34)*b,y+.766,z+.082,.034,.455,.126,gray)
 })
}
export function bikeStand(A,x,y,v,count=5){
 A.box(x,y+.041,v,count*.592,.046,.183,gray)
 each(x-.296*count,x+.296*count,count,u=>{
   for(let a of [-.037,.037]){
     const P=t=>[u+a,y+.129+.262*Math.sin(Math.PI*t),v+.297*Math.cos(Math.PI*t)]
     for(let j=0;j<6;j++)A.tube(P(j/6),P((j+1)/6),.015,zinc,4)
   }
   A.box(u,y+.051,v,.087,.081,.652,zinc)
 })
}
export function flowerbed(g,d,F,f,x,z,w,t,m=0xac6342){
 let y=ground(d,F,x,z,g.base)
 F.box(x,y-.243,z,w,.466,t,m)
 F.box(x,y+.164,z,w-.19,.06,t-.197,0x564835)
 if(!f)return
 each(x-w*.443,x+w*.443,Math.ceil(w/.742),(u,i)=>{
   let [X,,Z]=F.P(u,0,z)
   bush(f,X,g.base+y+.204,Z,.903,.46+(i%3)*.131,4,0xa0b67e,i+2)
   if(i%2===0)bush(f,X,g.base+y+.456,Z+.161,.457,.339,7,i%3?0xffbe49:0xea5d66,i+4)
 })
}
export function playground(g,d,F,x,z,detail){
 let y=ground(d,F,x,z,g.base),P=F.compose(x,z)
 for(let s of [-1,1])for(let sign of [-1,1]){
    P.pole(s*.881,y-.401,sign*.877,3.126,.081,.082,sign===s?0xc44031:0x5169a1,6)
    P.poly([[s*1.223,y+2.581,sign*1.222],[s*1.223,y+2.581,0],[0,y+3.638,0]],s===sign?amber:0x8db671)
    P.poly([[s*1.223,y+2.581,sign*1.222],[0,y+2.581,sign*1.222],[0,y+3.638,0]],s===sign?0x8db671:amber)
 }
 P.box(0,y+1.231,0,1.957,.164,1.957,0x6a4940)
 for(let s of [-1,1])P.box(s*.897,y+1.39,0,.056,.778,1.665,s>0?amber:0x5ca699)
 for(let i=0;i<5;i++){
   P.box(0,y+1.209-i*.224,-1.053-i*.312,.912,.143,.312,0xa37e55)
   let p=t=>[y+1.332-1.159*(.5-.5*Math.cos(t*Math.PI)),.879+t*2.559]
   let [a,b]=p(i/5),[c,e]=p((i+1)/5)
   g.quad(P.P(-.337,a,b),P.P(.337,a,b),P.P(.337,c,e),P.P(-.337,c,e),19,0xbfc6bf)
   if(detail)for(let s of [-1,1])P.tube([s*.361,a+.087,b],[s*.361,c+.087,e],.084,amber)
 }
}
export function attachPlay(d,F,x,z){
 line(d,F,x,z-1.473,x,z+2.354,.931,'plac zabaw')
}
