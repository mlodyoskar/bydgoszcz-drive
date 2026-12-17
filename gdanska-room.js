// Rooms are sealed six-sided spaces behind the shopfront. Their opaque
// furniture is part of the room batch and sorted before the exterior glass.
import {each,turn} from "./gdanska-stone.js"
const walnut=0x613a29, honey=0xba8a4d, ash=0xc09871, silk=0xf5ebd6
function disc(F,x,y,z,r,m,n=10){
 F.poly(Array.from({length:n},(_,j)=>[x+r*Math.cos(j*Math.PI*2/n),y,z+r*Math.sin(j*Math.PI*2/n)]),m)
}
export function room(F,l,r,y,h=4.52,t=5.81,wall=0xcbb091,floor=0xd6ac75){
 let zz=-.152,z=-t
 F.poly([[l,y,zz],[r,y,zz],[r,y,z],[l,y,z]],floor,-33,1.971)
 F.poly([[l,y+h,zz],[r,y+h,zz],[r,y+h,z],[l,y+h,z]],0xdbcab5)
 for(let x of [l,r])F.poly([[x,y,zz],[x,y,z],[x,y+h,z],[x,y+h,zz]],wall,-37)
 F.panel((l+r)*.5,y,z,r-l,h,wall,-37,3,1)
 F.box((l+r)*.5,y,z+.035,r-l,1.257,.13,walnut)
 F.box((l+r)*.5,y+1.174,z+.089,r-l,.078,.147,honey)
}
function candle(F,x,y,z){
 F.pole(x,y,z,.189,.032,.039,0xb89c6f,6)
 F.pole(x,y+.168,z,.177,.084,.071,0xffd69a,7,-19)
}
export function dining(g,F,l,r,y){
 let W=r-l,u=(l+r)*.5
 room(F,l,r,y,4.451,6.419,0xf5dfbe)
 for(let x of [l+.58,r-.58]){
   for(let z of [-2.839,-5.684]){
     F.box(x,y,z,.491,4.429,.491,silk)
     F.box(x,y,z,.559,1.155,.562,walnut)
     F.box(x,y+1.153,z,.591,.128,.597,honey)
     F.box(x,y+3.872,z,.581,.536,.591,honey)
     for(let j=0;j<3;j++)candle(F,x+(j-1)*.172,y+1.966+(j%2)*.214,z+.338)
   }
 }
 for(let x of [l+2.17,u,r-2.17]){
   F.disk(x,y+2.372,-6.306,.832,honey,14)
   F.disk(x,y+2.372,-6.269,.763,0x927969,14,-22)
   F.pole(x,y+3.344,-2.614,1.108,.019,.016,walnut,4)
   turn(g,F,x,y+3.031,-2.614,[[0,.03,.03],[.156,.309,.309,0xffdc9d],[.315,.264,.264,honey],[.38,.04,.04,honey]],8)
   F.pole(x,y+3.169,-2.614,.086,.323,.301,0xffce81,8,-19)
 }
 F.box(u,y,-4.821,W-1.42,.854,.821,0x643a2d)
 F.box(u,y+.854,-4.821,W-1.42,.374,.857,0x353934)
 for(let i=0;i<5;i++){
   let x=l+1.652+(W-3.304)*i/4,z=i%2?-3.118:-1.417
   F.pole(x,y,z,.745,.114,.068,0x241d19,6)
   F.pole(x,y+.711,z,.083,.526,.526,ash,10)
   disc(F,x,y+.793,z,.53,ash)
   candle(F,x,y+.8,z)
   for(let s of [-1,1]){
     disc(F,x+.313*s,y+.806,z,.122,silk,7)
     let X=x+s*.674
     F.box(X,y+.14,z,.338,.287,.347,walnut)
     F.box(X,y+.391,z,.471,.131,.48,0xb39f81)
     F.box(X+.211*s,y+.517,z,.061,.428,.431,0xd7c3a2)
   }
 }
 // Roman shades and the cords along the arch springing.
 for(let x of [l+2.48,r-2.48]){
    let z=-.373
    F.box(x,2.437,z,3.575,.536,.063,0xd6b584)
    for(let i=0;i<4;i++)F.box(x,2.439+i*.144,z+.031,3.607,.034,.048,0xe1c598)
    for(let s of [-1,1])F.box(x+1.64*s,y+1.945,z,.009,.921,.011,walnut)
 }
}
