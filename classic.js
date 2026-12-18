// Historic joinery, masonry profiles and hipped roofs, in building coordinates.
// The spring line is independent of the height of the arch.
import {joinery} from "./fenestraDistant.js"
import {lerp, TAU, hash} from "./util.js"
export const trim=0xf3eddf
export const stone=0xc9c2b5
export const black=0x343032
export function crown(x,y,w,b,n=10){
 let r=w*.5,h=Math.min(b,r)
 if(h<=0)return [[x-r,y],[x+r,y]]
 let R=(r*r+h*h)/(2*h),theta=Math.asin(Math.min(1,r/R))
 return Array.from({length:n+1},(_,i)=>{let a=(i*2/n-1)*theta;return [x+R*Math.sin(a),y+h+R*(Math.cos(a)-1)]})
}
export function arched(F,x,y,z,w,h,b,m,k=19,n=10){
 F.panel(x,y,z,w,h,m,k)
 if(b>0)F.poly(crown(x,y+h,w,b,n).map(([X,Y])=>[X,Y,z]),m,k,2)
}
export function casing(F,x,y,z,w,h,b,r,m,n=10){
 let inner=crown(x,y+h,w,b,n),outer=crown(x,y+h,w+2*r,b>0?b+r:0,n)
 for(let s of [-1,1])F.panel(x+s*(w+r)*.5,y,z,r,h,m)
 if(!b){F.panel(x,y+h,z,w+2*r,r,m);return}
 for(let i=1;i<inner.length;i++)F.poly([[...inner[i-1],z],[...inner[i],z],[...outer[i],z],[...outer[i-1],z]],m)
}
// Carry one room and one reflection across the straight sash and the fanlight.
// Using the same UV basis on every arch triangle also keeps the lamp stable
// while moving along the square.
function fanlight(F,x,y,z,w,H,b,detail,office,profile){
 const {g,P}=F
 const [px,,pz]=P(x,y,z),seed=hash(81*px+36*y,57*pz)
 const u=256+profile+(office?128:0)+(seed&127)+.002,v=((seed>>>8)&255)+.002
 const h=H+Math.min(b,w*.5),high=H/h*.996
 const tint=office?0x536069:[0x515e69,0x434d52,0x455158,0x4e5053][(seed>>>3)&3]
 const left=x-w*.5,right=x+w*.5
 const glass=(a,t)=>P(a,t,z)
 g.quad(glass(left,y),glass(right,y),glass(right,y+H),glass(left,y+H),-21,tint,.996,high,v,u)
 const arc=crown(x,y+H,w,b,detail?9:5)
 if(b>0){
   const emit=([a,t])=>g.v(glass(a,t),u+(a-left)/w*.996,v+(t-y)/h*.996,tint,-21)
   for(let j=2;j<arc.length;j++){
     emit(arc[0]);emit(arc[j-1]);emit(arc[j])
   }
 }
 if(!detail)return
 // Splayed jambs and the underside of the curved head connect the outer
 // limestone moulding to the inset timber frame.
 const back=z+.015,face=z+.121
 const outer=crown(x,y+H+.054,w+.109,b>0?b+.066:0,9)
 for(const a of [-1,1]){
   const u=x+a*(w*.5-.011),r=x+a*(w*.5+.0545)
   g.quad(P(u,y,back),P(r,y,face),P(r,y+H+.054,face),P(u,y+H,back),19,0xbfb5a4)
 }
 for(let j=1;j<arc.length;j++){
   g.quad(P(...arc[j-1],back),P(...arc[j],back),P(...outer[j],face),P(...outer[j-1],face),19,0xa69b8a)
 }
}
export function sash(F,x,y,z,w,h,b,detail,m=0x473732,casement=trim,divisions=2,lights=2,office=false){
 const {panel,box}=F
 const H=h-b,T=b>0?b+.066:0
 arched(F,x,y-.06,z,w+.254,H+.13,T,0x948878,19,detail?9:5)
 fanlight(F,x,y,z+.016,w,H,b,detail,office,detail?0:joinery(Math.min(3,divisions),lights>0,m))
 if(!detail)return
 casing(F,x,y-.027,z+.137,w+.109,H+.081,T,.108,casement,9)
 casing(F,x,y,z+.049,w-.112,H,b,.067,m,9)
 box(x,y-.106,z+.055,w+.427,.107,.416,casement)
 box(x,y-.151,z+.009,w+.28,.048,.207,stone)
 panel(x,y,z+.055,w,.061,m)
 const z0=z+.068
 for(let j=1;j<divisions;j++){
    const t=j/divisions-.5
    panel(x+w*t,y,z0,.071,H+Math.min(b,w*.5)*Math.sqrt(1-t*t*4),m)
 }
 for(let j=1;j<=lights;j++){
    const u=office&&lights===1?(b>.4?.56:.677):j/(lights+1)
    panel(x,y+H*u,z0+.009,w,j===lights?.069:.031,m)
 }
 if(b)panel(x,y+H-.022,z0+.01,w,.063,m)
}
export function classicalColumn(F,x,y,z,w,h,detail,m=trim){
 let t=w*.41
 F.box(x,y,z,w,h,t,m,-37)
 F.box(x,y,z,w*1.23,.316,t+.16,stone)
 F.box(x,y+.28,z,w*1.147,.125,t+.11,m)
 F.box(x,y+h-.396,z,w*1.19,.175,t+.144,m)
 F.box(x,y+h-.239,z,w*1.342,.243,t+.266,m)
 if(!detail)return
 for(let k of [-1,1]){
    let u=x+k*w*.432,Y=y+h-.279
    F.disk(u,Y,z+t*.5+.197,w*.17,stone,9)
    F.disk(u,Y,z+t*.5+.204,w*.125,m,8)
    F.disk(u,Y,z+t*.5+.211,w*.06,stone,7)
 }
 for(let i=-1;i<2;i++)F.panel(x+i*w*.236,y+.48,z+t*.5+.005,w*.048,h-.943,0xe3d8c6)
}
export function pediment(F,x,y,z,w,h,m=trim,fill=0xe6dccd){
 let r=w*.5
 F.relief([[x-r,y],[x+r,y],[x,y+h]],z,z-.245,fill,-37)
 F.box(x,y-.113,z-.075,w+.15,.125,.344,m)
 for(let s of [-1,1]){
  let u=x+s*(r+.09)
  F.tube([u,y+.05,z],[x,y+h+.072,z],Math.min(.143,.04+w*.011),m,4)
  F.tube([u-s*.22,y-.01,z+.033],[x,y+h-.105,z+.033],Math.min(.074,.042+w*.003),stone,5)
 }
}
export function hip(F,x,z,w,t,y,rise,material,tile=54,scale=3.8,ends=[1,1],metal=0x695c51){
 let a=x-w/2,b=x+w/2,l=z-t/2,r=z+t/2,h=y+rise
 let A=[a,y,l],B=[b,y,l],C=[b,y,r],D=[a,y,r]
 let L=[a+t*.5*ends[0],h,z],R=[b-t*.5*ends[1],h,z]
 if(R[0]<L[0])R[0]=L[0]=(R[0]+L[0])*.5
 let same=L[0]===R[0]
 for(let p of [[A,B,R,...(same?[]:[L])],[B,C,R],[C,D,L,...(same?[]:[R])],[D,A,L]]){
    F.poly(p,material,tile,scale)
 }
 for(let [p,q] of [[A,B],[B,C],[C,D],[D,A],[A,L],[D,L],[B,R],[C,R],[L,R]])if(p[0]!==q[0]||p[2]!==q[2])F.tube(p,q,.076,metal,4)
}
export function copings(F,x,z,y,w,detail,m=trim){
 F.box(x,y-.297,z,w+.16,.215,.639,m)
 F.box(x,y-.096,z,w+.305,.097,.778,0xd7d0bc)
 F.box(x,y-.014,z,w+.38,.083,.841,0x656467)
 if(detail){
  F.box(x,y-.592,z,w+.113,.101,.371,m)
  let n=Math.round(w/.52)
  for(let i=0;i<n;i++)F.box(x+w*((i+.5)/n-.5),y-.497,z+.16,.177,.211,.211,m)
 }
}
export function ribbing(F,x,z,y,w,h,course,c=0xa2978b){
 for(let i=course;i<h;i+=course)F.panel(x,y+i,z,w,.017,c)
}
// Geometry for a decorative metal lantern. Independent orientation for the arms.
export function lantern(F,x,y,z,height=5.1,double=true,detail=true){
 let H=y+height,c=0x242628
 F.pole(x,y-.09,z,height+.19,.096,.061,c,7)
 F.pole(x,y-.05,z,.26,.219,.153,c,7)
 F.pole(x,y+.2,z,.86,.137,.111,c,7)
 F.pole(x,H-.1,z,.05,.106,.106,c,7)
 F.pole(x,H+.084,z,.19,.085,.014,c,7)
 for(let s of double?[-1,1]:[1]){
   let u=x+s*.849
   F.tube([x,H-.19,z],[u,H-.135,z],.042,c,4)
   if(detail){
    let A
    for(let i=0;i<8;i++){
     let t=i/7,B=[x+s*(.09+.756*t),H-.65+.48*Math.sin(t*1.57),z]
     if(i)F.tube(A,B,.023,c,4);A=B
    }
   }
   F.pole(u,H-.813,z,.481,.132,.224,0xeee7d7,6,-23)
   F.pole(u,H-.334,z,.192,.273,.072,c,6)
   F.pole(u,H-.921,z,.113,.054,.148,c,6)
   if(detail)for(let k=0;k<6;k++){
     let a=k*TAU/6,l=Math.cos(a),r=Math.sin(a)
     F.tube([u+.132*l,H-.822,z+.132*r],[u+.226*l,H-.33,z+.226*r],.013,c,4)
   }
 }
}
