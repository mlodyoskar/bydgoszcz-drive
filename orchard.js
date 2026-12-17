import {rng,hash,TAU} from "./util.js"
import {tuft} from "./wood.js"
// Pollarded avenue tree. Each primary branch forks before it reaches the
// envelope. Leaf clusters at the forks are scattered in three dimensions.
export function crownTree(g,f,F,x,y,z,h,w,detail,species=0,tone=0xf5ebcf){
 const {pole,tube,P}=F
 let old=f.base
 f.base=g.base
 const r=rng(hash(Math.floor(x*25.4),Math.floor(z*37.3)))
 let a=r()*TAU,radius=Math.max(.067,h*.0166),bark=0x5b4634
 let main=h*.467
 pole(x,y-.121,z,main+.134,radius*1.13,radius*.57,0xa08273,detail?9:5,30)
 if(detail){
    pole(x,y-.098,z,.369,radius*1.61,radius*1.057,0x927966,7,30)
    for(let i=0;i<5;i++){
       let t=i*1.229+1.342
       tube([x,y+.312,z],[x+.352*Math.sin(t),y-.063,z+.352*Math.cos(t)],radius*.464,bark,5)
    }
 }
 let n=detail?17:8
 for(let j=0;j<n;j++){
   let t=a+j*2.399, k=(j+.5)/n
   let u=Math.cos(t),v=Math.sin(t)
   let len=w*(.234+.116*r())*Math.sqrt(1-k*.965)
   let low=h*(.257+.136*k+r()*.094),high=h*(.354+k*.473+r()*.081)
   let reach=[x+u*len*.544,y+high*.821,z+v*len*.544]
   let top=[x+u*len,y+high,z+v*len]
   let thick=radius*(.415-k*.093)
   if(detail){
      tube([x,y+low,z],reach,thick,bark,5)
      tube(reach,top,thick*.6,bark,4)
   }
   for(let q=0;q<(detail?3:1);q++){
     let angle=t+2.013*q
     let xx=top[0]+Math.cos(angle)*len*.27,zz=top[2]+Math.sin(angle)*len*.27,yy=top[1]+h*(.083*r()-.041)
     if(detail&&q)tube(reach,[xx,yy,zz],thick*.48,bark,4)
     let [X,Y,Z]=P(xx,yy,zz)
     let W=(detail?.335:.662)*w*(.844+.34*r()),H=h*(detail?.247+.161*r():.494),m=k<.216?0xada88d:tone
     tuft(f,X,Y-H*.278,Z,W,H,species,angle+.46,m,.148,.207)
     tuft(f,X,Y-H*.327,Z,W*1.27,H*.964,species,angle-1.101,m,-.148,-.422)
     if(detail)tuft(f,X,Y+.266*H,Z,W*1.132,H*.54,species,angle+.858,m,-.346,-1.061)
   }
 }
 f.base=old
}
