// Components for the post-2000 sports halls. Dimensions are in metres.
import {lettering} from './villaText.js'
export const white=0xefece7,steel=0xa9b0b4,zinc=0xd4d8da,metal=0x737d80,
 graphite=0x383e44,glass=0x344c5e,pale=0xe6e5df,concrete=0xc4c2b9
export function curtain(F,x,y,z,w,h,cols,rows,detail,m=glass,c=metal,bottom=false,lit=false){
 const u=w/cols,v=h/rows
 if(m!==null)F.panel(x,y,z,w,h,m,lit?-21:-22,cols,rows)
 if(!detail)return
 for(let i=0;i<=cols;i++){
  const t=x-w*.5+u*i
  if(i===0||i===cols||bottom&&i%3===0)F.box(t,y,z+.036,.076,h,.138,c)
  else F.panel(t,y,z+.041,.055,h,c)
 }
 for(let i=0;i<=rows;i++){
  const k=y+v*i
  if(!i||i===rows||i===Math.floor(rows*.5))F.box(x,k-.041,z+.047,w,.082,.113,c)
  else F.panel(x,k-.033,z+.056,w,.066,c)
  if(i!==rows)F.panel(x,k+.052,z+.004,w,.034,graphite)
 }
}
export function doors(F,x,y,z,n,w=1.114,h=2.422,m=graphite){
 const {box,panel,tube}=F
 panel(x,y,z,w*n,h,0x40525e,-21,n,1)
 for(let i=0;i<=n;i++)box(x+(i-n*.5)*w,y,z+.07,.084,h,.146,m)
 for(let i=0;i<n;i++){
  const a=x+(i+.5-n*.5)*w,b=a+(i%2?-1:1)*(.5*w-.179)
  tube([b,y+.701,z+.157],[b,y+1.462,z+.157],.026,steel,5)
  for(let k of [.78,1.376])tube([b,y+k,z+.157],[b,y+k,z+.015],.027,steel,5)
  panel(a,y+1.481,z+.014,w*.936,.052,pale)
 }
 for(let k of [.024,h-.097])box(x,y+k,z+.058,w*n,.118,.128,m)
}
export function stairs(F,x,y,z,w,h,t,n,detail,rails=[0],c=concrete){
 const {box,tube}=F
 const rise=h/n,tread=t/n
 if(detail){
  for(let i=0;i<n;i++){
   const k=y-i*rise
   box(x,y-h-.481,z+tread*(i+.5),w,h-i*rise+.481,tread,c,53)
   box(x,k-.046,z+tread*(i+1)-.022,w+.041,.052,.098,pale)
  }
  for(let u of rails){
   const a=x+u,m=Math.ceil(t/1.211)
   for(let j=0;j<=m;j++){
    const f=j/m,k=y-f*h,d=z+f*t
    tube([a,k-.104,d],[a,k+.981,d],.037,metal,6)
   }
   for(let k of [.541,.973]){
    tube([a,y+k+.036,z-.064],[a,y-h+k-.018,z+t+.034],.039,steel,6)
    tube([a,y+k+.036,z-.487],[a,y+k+.036,z-.064],.039,steel,6)
    tube([a,y-h+k-.018,z+t+.034],[a,y-h+k-.018,z+t+.449],.039,steel,6)
   }
  }
 }else{
  F.poly([[x-w*.5,y,z],[x+w*.5,y,z],[x+w*.5,y-h,z+t],[x-w*.5,y-h,z+t]],c,53)
  for(let s of [-1,1])F.poly([[x+s*w*.5,y,z],[x+s*w*.5,y-h,z+t],[x+s*w*.5,y-h,z]],c,53)
 }
}
export function title(g,F,text,x,y,z,h,w,m=white,n=-19){
 lettering(g,F,text,x,y,z,h,m,.074,metal,n,w)
}
