import {clamp,lerp,TAU} from "./util.js"
import {storefront} from "./commercial.js"
const link=0xb3b4af,bead=0x5b6164,anod=0xd2d4d1,metal=0xa9aba8,green=0x2cab53,moss=0x087237
const black=0x272b2c,iron=0x404141,glass=0x3e615b,warm=0xffe6a9,paper=0xfff9ed
// Hand-drawn curved leaf, and two rows of geometric lower-case lettering.
const C=(x,y,r=.41,a=0,b=TAU,l=14)=>Array.from({length:l+1},(_,i)=>[x+r*Math.cos(a+(b-a)*i/l),y+r*Math.sin(a+(b-a)*i/l)])
const glyphs={
 z:[.809,[[.066,.817],[.744,.817],[.052,0],[.794,0]]],
 i:[.197,[[.092,.792],[.092,0]],[[.092,1.14],[.092,1.008]]],
 e:[.901,[[.819,.426],[.068,.426]],C(.468,.406,.404,0,Math.PI*1.76)],
 l:[.187,[[.09,1.177],[.09,0]]],
 o:[.933,C(.46,.408)],
 n:[.827,[[.079,0],[.079,.835]],[[.084,.51],[.153,.671],[.271,.763],[.428,.802],[.565,.773],[.676,.681],[.739,.551],[.739,0]]],
 a:[.942,C(.458,.403),[[.863,0],[.863,.832]]],
 r:[.583,[[.068,.823],[.068,0]],[[.068,.548],[.157,.705],[.287,.787],[.528,.823]]],
 k:[.843,[[.071,1.171],[.071,0]],[[.75,.826],[.111,.376]],[[.317,.535],[.79,0]]],
 d:[.95,C(.462,.407),[[.872,1.168],[.872,0]]],
 y:[.837,[[.048,.818],[.409,-.005]],[[.785,.818],[.257,-.402]]]
}
export function emblem(F,x,y,z,h,detail=true,lit=true){
 let k=h/2.814
 const leaf=[[-3.716,1.675],[-3.552,2.139],[-3.217,2.434],[-2.881,2.527],[-2.44,2.487],[-2.104,2.3],[-1.823,1.961],[-1.663,1.591],[-1.62,1.14],[-1.705,.759],[-1.973,.367],[-2.334,.125],[-2.793,.018],[-3.127,.086],[-2.871,.356],[-2.652,.718],[-2.58,1.002],[-2.64,1.264],[-2.845,1.458],[-3.126,1.608]]
 F.relief(leaf.map(([u,v])=>[x+u*k,y+v*k]),z+.069,z-.086,green,lit?-19:19,moss)
 let t=-1.291
 for(let [word,v] of [['zielone',1.359],['arkady',.203]]){
    const w=Array.from(word).reduce((a,c)=>a+glyphs[c][0]+.087,0)
    let offset=t
    for(let c of word){
       let [width,...paths]=glyphs[c]
       let pt=([u,m])=>[x+(offset+u*5.123/w)*k,y+(v+m*.846)*k,z+.041]
       for(let path of paths){
          for(let j=1;j<path.length;j++){
             let a=pt(path[j-1]),b=pt(path[j])
             F.tube(a,b,.055*k,paper,detail?6:4)
             if(detail){
                F.tube([a[0],a[1],z-.057],[b[0],b[1],z-.057],.061*k,iron,4)
                if(j===1||j===path.length-1)F.box(b[0],b[1]-.039*k,z,.075*k,.08*k,.13,paper)
             }
          }
       }
       offset+=(width+.087)*5.123/w
    }
 }
}
function concourse(g,F,detail){
 const {pole,box,tube}=F
 // Three floors arranged around a void with two visible escalator flights.
 box(0,.082,-13.968,27.719,.43,18.994,0xa69b85,53)
 box(0,.391,-2.628,10.66,.102,5.839,0xb7b4ab)
 box(0,.286,-20.806,43.789,22.047,2.051,0x806956)
 for(let i=0;i<3;i++){
    let Y=.438+i*5.991
    box(0,Y,-15.217,27.212,.412,10.387,0x97795c)
    box(0,Y+.204,-10.193,27.609,.43,.577,cream)
    box(0,Y+.581,-9.957,22.617,.087,.199,warm,-20)
    if(!detail)continue
    for(let s of [-1,1]){
       let x=s*8.15
       pole(x,Y+.415,-9.591,6.016,.251,.251,cream,12)
       box(s*8.607,Y-.081,-7.971,5.444,.394,4.556,0xc0ad8e)
       box(s*6.112,Y+.223,-7.991,.163,1.084,4.064,glass,-21)
       box(s*6.112,Y+1.33,-7.991,.084,.093,4.135,link)
    }
    for(let j=-4;j<=4;j++){
       let x=j*2.663
       box(x,Y+.676,-16.216,2.621,4.772,.286,Math.abs(j)%2?0xb28355:0xcaae88)
       box(x,Y+4.282,-15.923,2.068,.291,.135,paper,-20)
       box(x,Y-.352,-8.437,2.091,.058,.228,paper,-20)
       tube([x,Y+.632,-9.969],[x,Y+1.67,-9.969],.039,iron)
    }
    if(i>0){
       box(0,Y+1.667,-9.99,23.447,.066,.071,link)
       storefront(g,F,0,Y+.641,-10.07,21.504,.968,true,{cols:8,rows:1,glass:0x96a6a4,frame:metal})
    }
    if(i>1)continue
    let s=i===0?1:-1,z=-7.322
    for(let j=0;j<35;j++){
       let x=(j/34-.5)*11.566*s
       box(x,Y+.016+j*.176,z,.353,.231,1.291,steel)
    }
    for(let u of [-.778,.778]){
       let l=-5.836*s,r=5.836*s,Z=z+u
       F.poly([[l,Y-.518,Z],[r,Y+5.503,Z],[r,Y+6.348,Z],[l,Y+.345,Z]],0x687075,-25)
       tube([l,Y+1.014,Z],[r,Y+7.128,Z],.046,black,7)
       tube([l,Y+.191,Z],[r,Y+6.302,Z],.028,cream,5)
       for(let j=0;j<=9;j++)pole(lerp(l,r,j/9),Y+.269+j*.667,Z,.821,.027,.027,link,4)
    }
 }
 for(let x of [-5.073,0,5.073]){
    pole(x,17.823,-7.238,6.176,.113,.113,link,8)
    tube([x,19.103,-7.238],[x*.711,24.711,-1.521],.118,anod)
 }
}
const cream=0xe7d8c6,steel=0x8c918d
// The tip is at local (583, 1027, 95.4 m ASL). The slanted planes meet
// in a ridge over a separate glass vestibule, not a texture on the shell.
export function prism(g,P,detail){
 const F=P.compose(-112,27,Math.PI*.5)
 const {P:pt,tube,box}=F
 let edge=y=>Math.max(0,5.091-.2844*y)
 let depth=(x,y)=>5.094+.026*y-Math.max(edge(y),Math.abs(x))
 let roof=x=>29.41-.303*Math.abs(x)
 const V=(x,y,z=0)=>[x,y,depth(x,y)+z]
 const at=(x,y,z=0)=>pt(...V(x,y,z))
 const sheets=detail&&g.panes?g.panes:g
 sheets.base=g.base;sheets.drape=null
 let tile=sheets===g?-21:19
 function beam(x,y,u,v,w,D,M=anod,offset=.13,light=false){
    // Draw the two flanges along the folded plane. Subdivide so a diagonal
    // can wrap from the inclined entrance over the crease at the ridge.
    let len=Math.hypot(u-x,v-y),nx=(v-y)*w*.5/len,ny=(x-u)*w*.5/len
    const C=t=>{
       let a=lerp(x,u,t),b=lerp(y,v,t)
       return [at(a-nx,b-ny,offset),at(a+nx,b+ny,offset),at(a+nx,b+ny,offset-D),at(a-nx,b-ny,offset-D)]
    }
    let n=detail?Math.ceil(len/2.13):2,A=C(0)
    g.quad(...A,19,link)
    for(let j=1;j<=n;j++){
       let B=C(j/n)
       g.quad(A[0],A[1],B[1],B[0],19,M)
       for(let i=1;i<4;i++)g.quad(A[i],A[(i+1)%4],B[(i+1)%4],B[i],19,i===2?black:bead)
       if(detail){
         g.bar(B[0],B[1],.011,steel,4)
         if(light)g.bar(A[0],B[0],.023,0xfffcdd,5)
       }
       A=B
    }
    g.quad(...A,19,link)
 }
 const mid=5.091/.2844
 let levels=[.289,3.588,5.813,8.314,10.641,13.245,15.557,mid,20.321,22.113]
 for(let j=1;j<levels.length;j++){
    const y=levels[j-1],Y=levels[j],w=edge(y),W=edge(Y)
    if(w>.001){
       let a=at(-w,y),b=at(w,y),c=at(W,Y),d=at(-W,Y)
       if(W<.001)sheets.tri(a,b,c,tile,glass)
       else sheets.quad(a,b,c,d,tile,glass)
       tube(V(-w,y),V(w,y),.071,black,6)
       tube(V(0,y),V(0,Y),.067,black,6)
       if(detail&&Y<13)for(let s of [-1,1])tube(V(1.954*s,y),V(Math.min(1.954,W)*s,Y),.045,black,5)
    }
    for(let s of [-1,1]){
       let u=s*w,v=s*W,right=s*24.73
       sheets.quad(at(u,y),at(right,y),at(right,Y),at(v,Y),tile,glass,11,1)
       tube(V(u,y),V(right,y),.059,black,5)
       let cornerV=x=>clamp(17.91-Math.abs(x)*3.517,0,mid)
       if(j===1)for(let i=1;i<=16;i++){
          let x=1.49*i*s
          tube(V(x,Math.max(cornerV(x),y)),V(x,roof(x)),.057,black,5)
       }
       if(j===levels.length-1){
          let A=at(0,Y),B=at(right,Y),C=at(0,roof(0))
          sheets.tri(A,B,C,tile,glass)
          F.poly([V(0,roof(0)),V(right,roof(right)),[right,22.053,-20.048],[0,22.053,-20.048]],0x616767,-25)
          for(let i=0;i<13;i++){
             let x=i*1.88*s
             tube(V(x,roof(x)),[x,22.069,-20.019],.079,link,5)
          }
       }
    }
 }
 for(let s of [-1,1]){
    let rail=(u,y,v,t,w=.605,r=.522,c=anod,z=.475,sill=false)=>beam(s*u,y,s*v,t,w,r,c,z,sill)
    rail(5.193,.083,0,mid,.554,.528,paper,.466,true)
    rail(.073,mid,.048,29.442,.45,.464,anod,.474)
    rail(.043,29.432,24.527,22.067,.652,.492,anod,.52)
    for(let [a,b,y] of [[6.985,0,22.351],[9.323,0,26.497],[11.643,.302,29.16],[16.745,3.623,28.343],[21.866,7.197,27.323],[24.369,11.86,25.844]]){
       rail(a,.173,b,y,.703,.55,black,.223)
       rail(a+.18,.276,b+.101,y+.176,.472,.597,paper,.692,true)
    }
    for(let [a,b,y] of [[9.127,3.077,9.288],[13.521,6.815,13.509],[19.65,11.31,9.704]]){
       rail(a,y,b,roof(b)+.083,.632,.44,link,.855)
    }
    rail(19.711,10.847,24.773,21.698,.773,.726,metal,.685)
    rail(10.169,11.137,16.321,24.737,.482,.499,anod,.851)
    rail(15.183,8.209,19.741,19.176,.551,.621,anod,.848)
    rail(16.964,14.861,12.832,25.683,.522,.568,metal,.849)
    rail(12.605,12.445,24.677,12.474,.416,.581,link,.501)
    if(detail){
       for(let i=1;i<=16;i++){
          let x=1.513*i*s
          let top=roof(x)
          tube(V(x,top-.189),[x,21.729,-20.391],.086,iron,5)
          tube(V(x,top-1.397),[x,21.738,-20.361],.065,link,4)
          if(i%2===0)tube(V(x,top-.127),V(x-2.92*s,top-.761),.072,iron)
       }
       for(let i=0;i<7;i++){
          let h=i*2.992
          F.poly([V(23.932*s,h,-.094),V(23.932*s,h+3.095,-.094),[s*23.932,h+3.095,-22],[s*23.932,h,-22]],bead)
       }
    }
 }
 concourse(g,F,detail)
 // Deep sliding doors, a lit vestibule, and the illuminated double-line name.
 box(0,3.168,.375,8.423,.49,2.424,black)
 box(0,3.672,.787,7.553,1.787,1.276,0x253332)
 box(0,.126,.722,9.757,.237,1.591,steel)
 for(let s of [-1,1]){
    box(s*4.169,.067,.412,.287,3.241,2.123,black)
    box(s*2.017,.222,-1.465,.162,3.557,4.192,iron)
    storefront(g,F,s*2.033,.339,1.109,3.951,2.826,detail,{frame:black,glass:0x31534a,rows:1,cols:4})
    for(let u of [1.029,2.944])box(u*s,1.31,1.156,1.841,.08,.04,cream)
    if(detail){
       box(s*2.023,3.179,1.692,3.871,.094,.069,warm,-20)
       box(s*2.029,3.159,1.218,.277,.122,.311,iron)
       let [x,y,z]=F.P(s*3.825,5.169,2.567)
       ;(g.bulbs??=[]).push({x,y:y+g.base,z,radius:7.121,strength:.761,old:true})
    }
 }
 emblem(F,0,3.626,1.474,1.641,detail)
}
