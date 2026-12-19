import {cafePart} from './cafeFurniture.js'
import {recordPart,markPart} from "./fittings.js"
import {frame,lay} from './masonry.js'
import {prism,emblem} from './arkadyPrism.js'
import {lobby} from './portals.js'
import {storefront,illuminated,climateRack,roofLantern} from './commercial.js'
import {bench} from './outdoors.js'
import {bush} from './wood.js'
import {rng,hash,lerp,clamp,TAU} from './util.js'
import {lettering} from './villaText.js'
// Two very different entrances on opposite sides of a five metre slope.
const datum=66,arcade=g=>frame(g,700,1000)
const stone=0xefe9dc,grey=0x95978e,clinker=0x635444,iron=0x252928,join=0x726f68,platinum=0xc9cfcb
const liner=0x9c9b95,warm=0xffe6af,ivory=0xfffdf3,coal=0x363537,asphalt=0x555551,glass=0x405964
const walnut=[0x8b5135,0xa96a47,0x6a3922,0x512d25,0xbb7848,0x9d522d,0x61341e,0xcca175,0x5c3923,0x99624a]
const painted=[0xd3cdbf,0xe2dfd8,0xc0bcb2,0xe1d7c7,0xbfb9af,0xe9e4dc,0xd4d3cb,0xe7ddd0,0xcccbbe]
const teal=0x1e8690,blue=0x00588d,night=0x1e2b34
const fig=[0xa6673d,0x252b31,0x526554,0xcebba8,0x733c30,0x473842,0x5a7078]
function facing(P,x,z,X,Z){
 let F=P.compose((x+X)*.5,(z+Z)*.5,Math.atan2(Z-z,X-x))
 F.w=Math.hypot(X-x,Z-z)
 return F
}
function bounce(g,F,x,y,z,r=5.1,strength=.772){
 const [X,,Z]=F.P(x,y,z)
 ;(g.bulbs??=[]).push({x:X,z:Z,y:g.base+y,radius:r,strength,old:true})
}
// The folds of the ceramic screen are individual planes. Shared coordinates
// close the seams when the corner turns, while channels stay visibly inset.
function facets(g,F,w,detail,b=-1.24,h=21.927,seed=141){
 const {box,tube}=F
 let random=rng(seed),n=Math.max(1,Math.round(w/8.754)),m=h-b>13.65?3:2
 const strips=[]
 for(let i=0;i<=m;i++){
    let row=[]
    for(let j=0;j<=n;j++){
       let x=w*((j+(j===0||j===n?0:random()*.647-.328))/n-.5)
       let y=lerp(b,h,(i+(i===0||i===m?0:random()*.665-.33))/m)
       let z=i===0||i===m||j===0||j===n?.033:.44*random()-.16
       row.push([x,y,z])
    }
    strips.push(row)
 }
 const flat=(a,b,c,color)=>{
   const shrink=p=>F.P(p[0]*.986+(a[0]+b[0]+c[0])*.00466667,p[1]*.986+(a[1]+b[1]+c[1])*.00466667,p[2]+.064)
   g.tri(F.P(...a),F.P(...b),F.P(...c),19,join)
   g.tri(shrink(a),shrink(b),shrink(c),19,color,1,1)
 }
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){
    let [a,b]=strips[i].slice(j,j+2),[c,d]=strips[i+1].slice(j,j+2)
    if(random()<.5)[a,b,c,d]=[b,a,d,c]
    let m0=painted[Math.floor(random()*9)],m1=random()<.55?m0:painted[Math.floor(random()*9)]
    flat(a,b,c,m0);flat(b,d,c,m1)
    if(detail){
       tube(a,c,.052,iron,4)
       tube(c,b,.046,iron,4)
       tube(c,d,.047,iron,4)
    }
 }
 box(0,h-.136,0,w+.094,.201,.488,coal)
 box(0,h-.275,.192,w+.037,.139,.041,ivory,-20)
 box(0,h+.016,-.073,w+.18,.115,.475,platinum)
}
function outfit(F,x,y,z,m,s=1){
 const {pole,tube}=F
 for(let q of [-1,1]){
    tube([x+q*.079*s,y+1.184*s,z],[x+q*.167*s,y+.233*s,z-.038*s],.064*s,coal)
    tube([x+q*.16*s,y+1.389*s,z],[x+q*.268*s,y+.905*s,z-.108*s],.055*s,m,7)
 }
 pole(x,y+.821*s,z,.588*s,.173*s,.226*s,m,9)
 pole(x,y+1.403*s,z,.107*s,.208*s,.076*s,m,8)
 pole(x,y+1.454*s,z,.153*s,.066*s,.056*s,stone,7)
 pole(x,y+1.561*s,z,.174*s,.119*s,.104*s,stone,9)
 pole(x,y+1.731*s,z,.074*s,.106*s,.038*s,stone,8)
 pole(x,y+.18*s,z,.053*s,.336*s,.336*s,liner,9)
}
// Framed glass boxes taper at different angles and project from both storeys.
function showcase(g,F,x,y,w,h,lean,detail,depth=1.69,skew=.72){
 const A=x-w*.5,B=x+w*.5,L=A+lean-skew,R=B+lean+skew
 let outer=[[A,y,depth],[B,y,depth],[R,y+h,depth],[L,y+h,depth]]
 let back=outer.map(([u,t])=>[u,t,.26])
 F.poly(back,0x85694d,-37)
 for(let i=0;i<4;i++){
    let j=(i+1)%4
    F.poly([outer[i],outer[j],back[j],back[i]],i%2?0xa9afb1:0x858280,-25)
    F.tube(outer[i],outer[j],.111,iron,5)
 }
 if(detail){
    let u=x+lean*.198
    for(let i=-1;i<=1;i++)outfit(F,u+i*w*.236,y+.069,depth*.679,fig[(Math.abs(Math.floor(x+y))+i+7)%7],1.28)
    F.box(x+lean,y+h-.311,depth*.688,w*.772,.044,.241,warm,-20)
    if(h>4.5){
       let W=w+skew*1.418,u=x+lean*.712
       F.box(u,y+h*.722,depth*.461,W*.772,.936,.322,coal)
       F.box(u,y+h*.722+.352,depth*.461+.183,W*.538,.173,.086,paper,-20)
    }
 }
 if(detail&&g.panes){
    const G=g.panes
    G.base=g.base;G.drape=null
    G.quad(...outer.map(v=>F.P(...v)),19,0x68828a)
 }else F.poly(outer,glass,-21)
}
const paper=0xeed6aa
function bronze(g,F,detail){
 let random=rng(6184)
 const {box,tube}=F
 // Rainscreen in warm narrow slats rolls around both curved corners.
 let L=3.639,r=3.774,y=6.328,h=23.935
 const cladding=(W,w,n,transparent,j=-1)=>{
     let width=w/n
     W.box(0,y,-.101,w+.078,h-y,.145,0x573521)
     for(let i=0;i<n;i++){
        let x=(i+.5)*width-w*.5
        let Y=y
        while(Y<h-.012){
           let top=Math.min(h,Y+1.86+random()*5.277)
           let mat=walnut[Math.floor(random()*walnut.length)]
           W.box(x,Y,.068,width*(detail?.945:1.034),top-Y,.169,mat)
           Y=top+.016
        }
     }
     W.box(0,h-.033,.033,w+.043,.117,.367,coal)
     if(!transparent)return
     for(let [b,t] of [[6.817,11.115],[11.731,16.187],[17.107,18.332],[19.087,20.207]]){
       if(j>=0&&t<17&&!(j>=2&&j<=7))continue
       if(j===0||j===9)continue
       W.panel(0,b,.172,w+.011,t-b,0x434e51,-21,1,1)
       W.box(0,b,.195,w+.019,.168,.184,black)
       W.box(0,t-.097,.212,w+.019,.115,.177,black)
       W.box(w*.49,b,.184,.078,t-b,.148,black)
       if(detail&&j%3===0)W.box(-.101,t-.563,.178,.427,.046,.048,warm,-19)
     }
 }
 const black=0x323132
 for(let s of [-1,1]){
    const xy=a=>[(L+Math.sin(a)*r)*s,Math.cos(a)*r-3.661]
    for(let j=0;j<10;j++){
       let a=s===1?j:10-j
       let E=facing(F,...xy(a*Math.PI*.05),...xy((a+s)*Math.PI*.05))
       cladding(E,E.w,2,true,j)
    }
    let side=F.compose(s*(L+r),-4.187,-s*Math.PI*.5)
    cladding(side,1.63,6,false)
 }
 const center=F.compose(0,.132)
 center.box(0,16.116,-.053,7.359,7.878,.222,0x6a3d26)
 for(let j=-13;j<=13;j++){
    let Y=16.247
    while(Y<23.915){
       let h=Math.min(23.917-Y,1.245+2.887*random())
       if(h>.007)center.box(j*.269,Y,.069,.254,h,.161,walnut[Math.floor(random()*10)])
       Y+=h+.017
    }
 }
 center.box(0,18.381,.159,5.653,2.218,.241,0x292a2a)
 center.panel(0,18.512,.294,5.351,1.958,0x737b77,-21,3,1)
 center.box(0,23.901,.032,7.321,.143,.352,coal)
 center.box(0,6.105,-4.903,14.784,17.724,1.338,0x805242)
 center.box(0,6.15,-3.024,14.822,.331,6.334,grey,53)
 center.box(0,23.663,-2.899,8.885,.194,5.799,grey)
 center.box(0,23.59,-4.168,13.947,.28,2.906,grey)
 for(let j=-1;j<=1;j++){
    let y=11.586+3.515*j
    center.box(0,y,-3.079,6.749,.171,2.123,clinker)
    center.box(0,y-.146,-2.389,6.529,.111,.201,warm,-20)
    if(detail)for(let k=-2;k<=2;k++)outfit(center,k*1.18,y+.183,-2.681,fig[k+3+j],.917)
 }
 storefront(g,center,0,6.413,.119,7.143,9.981,detail,{frame:black,cols:4,rows:5,glass:0x394e52})
 center.box(0,16.281,.165,7.23,.312,.286,iron)
 center.box(0,9.415,.213,7.489,1.846,.452,night)
 emblem(center,0,9.487,.48,1.723,detail)
 for(let s of [-1,1]){
    let x=s*1.834
    center.box(x,9.168,.425,3.546,.257,1.536,iron)
    center.box(x,9.12,1.209,3.513,.071,.061,warm,-20)
    storefront(g,center,x,6.427,.317,3.511,2.881,detail,{frame:join,cols:4,rows:1})
    if(detail){
       center.box(x,7.575,.403,3.495,.056,.03,stone)
       bounce(g,center,x,10,1.494,6.72,.782)
       center.box(s*3.646,6.311,-2,1.352,9.865,3.653,0x6c4a31)
    }
 }
}
function south(g,P,detail){
 let F=P.compose(10.846,80.572)
 bronze(g,F,detail)
 for(let s of [-1,1]){
    let wing=F.compose(s*13.985,-.119)
    wing.box(0,-.728,-3.951,13.28,22.83,6.792,0x716356)
    wing.box(0,5.712,-2.836,13.158,.587,6.39,stone)
    wing.box(0,18.957,-.264,13.287,3.065,.498,stone)
    wing.box(0,21.735,.017,13.6,.139,.107,warm,-20)
    wing.box(0,21.912,-.311,13.547,.167,.86,coal)
    if(detail){
       for(let j=0;j<2;j++){
          let y=6.332+j*6.264
          wing.box(0,y,-2.081,12.987,.276,3.912,0xc3ac88)
          wing.box(0,y+5.734,-2.146,11.733,.182,.199,warm,-20)
          for(let k=-3;k<=3;k++)outfit(wing,k*1.427,y+.279,-1.89,fig[(k+j+4)%7],1.4)
       }
    }
    storefront(g,wing,0,6.217,-.494,13.282,12.971,detail,{frame:iron,glass:0x434a4d,cols:6,rows:4})
    wing.relief([[s*-6.728,20.041],[s*-4.364,19.254],[s*-6.731,6.092]],.182,-.787,stone)
    wing.relief([[s*3.684,19.733],[s*6.852,19.943],[s*6.832,6.16],[s*1.48,6.164]],.22,-.737,stone)
    illuminated(g,wing,s>0?"DOM":"MODA",s*-.808,15.137,-.352,6.231,2.219,ivory,s>0?0x755151:0x645c54,detail)
    showcase(g,wing,4.995*s,6.72,3.946,5.824,s*1.174,detail,1.303,.083)
    showcase(g,wing,6.263*s,13.31,4.572,5.477,s*.826,detail,1.319,.338)
 }
 // Broad stairs with stone cheeks and paired central hand rails.
 for(let j=0;j<7;j++){
    let z=13.843-j*.542,y=5.651+j*.117
    F.box(0,4.551,z,7.473,y-4.458,.559,0xada99d,-34)
    if(detail)F.box(0,y+.092,z+.24,7.397,.017,.079,ivory)
 }
 F.box(0,4.57,5.188,7.532,1.884,10.407,0xc5c0b4,-34)
 for(let x of [-3.633,-.184,.184,3.633]){
   F.tube([x,6.667,14.012],[x,7.381,10.398],.043,platinum,7)
   F.tube([x,7.381,10.398],[x,7.409,7.421],.044,platinum,7)
   for(let j=0;j<=3;j++)F.pole(x,5.631+j*.227,13.933-1.189*j,1.016,.031,.034,grey,6)
   F.pole(x,6.394,7.456,1.017,.042,.044,grey,7)
 }
}
function elevations(g,P,detail){
 const panels=[
    [-92.985,3.911,-93.601,-32.915],[-93.601,-32.915,73.64,-32.974],
    [73.64,-32.974,73.535,-40.076],[73.535,-40.076,122.986,-40.066],
    [122.986,-40.066,123.28,27.353],[123.28,27.353,114.822,27.5],
    [114.822,27.5,114.947,77.547],[114.947,77.547,78.237,80.572],
    [78.237,80.572,31.25,80.321],[-9.561,80.307,-35.326,80.399],
    [-35.326,80.399,-35.3,87.215],[-35.3,87.215,-57.7,89.937],
    [-57.7,89.937,-87.194,60.518],[-87.194,60.518,-93.049,51.57]
 ]
 // The survey ring runs clockwise. Reverse the planes so their normal
 // and their projected shop windows point out into the public space.
 panels.forEach(([x,z,X,Z],i)=>{
    let F=facing(P,X,Z,x,z),W=F.w
    if(i===1){
       F.box(0,0,-.153,W,22.128,.311,0xbfb8ab,53)
       for(let j=0;j<20;j++)F.box(W*(j/20-.5),11.97,.016,.161,10.063,.227,grey)
       F.box(0,21.834,.022,W,.317,.291,coal)
       return
    }
    let h=i===3||i===8?21.81:i===6?17.781:22.176
    if(i===0){
       F.box(0,-1.119,-.564,W,19.388,.438,0x444749,-32)
       F.box(0,17.988,-.22,W,4.27,.484,0x535756,-32)
       for(let j=0;j<5;j++){
          let x=W*(j/5-.401)
          F.panel(x,7.128,.008,6.664,5.846,0x465964,-21,4,3)
          for(let k=0;k<4;k++)F.box(x+(k-1.5)*1.715,7.535,.058,.081,5.08,.14,join)
       }
       F.box(0,12.784,.031,W,5.281,.329,0xe6e1d7)
       F.box(0,18.085,.134,W,.137,.321,ivory,-20)
       F.box(0,12.772,.124,W,.231,.391,coal)
       F.box(0,6.961,.134,W,.174,.431,iron)
       for(let j=0;j<6;j++){
          let a=W*(j/6-.425)
          if(detail)illuminated(g,F,["KAWA","DOM","SPORT","APTEKA","MODA","BUTY"][j],a,14.793,.314,5.158,1.237,j%2?0xa63928:0x326447,0xdedbcf,true)
       }
       for(let q of [-1,1])F.box(15.181*q,.665,.371,5.393,6.341,.494,0x928571,-34)
       facets(g,F,W,detail,-1.531,7.113,i+155)
       return
    }
    facets(g,F,W,detail,-1.282,h,i+896)
    if(i===12||i===8||i===7||i===11){
       let u=i===8?8.451:i===7?4.6:i===12?-8.041:1.101
       emblem(F,u,11.947,.621,4.121,detail)
       if(detail)bounce(g,F,u,12.998,.941,8.2,.322)
    }
    if(i===8||i===9||i===12||i===7){
       let x=i===8?-14.174:i===9?8.434:i===12?10.519:-10.487
       showcase(g,F,x,7.132,5.941,5.796,i===9?-.662:.51,detail,1.641,.53)
       showcase(g,F,x+(i===9?-1.039:.411),13.432,6.714,5.373,i===9?-.58:.568,detail,1.689,.26)
    }
    if(i===4||i===6){
       for(let n=0;n<3;n++){
          let x=W*(n-1)*.297,w=6.131
          F.box(x,4.663,.461,w,5.332,.188,coal)
          F.box(x,4.95,.602,w-.332,4.416,.165,liner)
          F.box(x,9.797,.958,w+.346,.21,1.64,coal)
          if(detail){
             for(let j=0;j<16;j++)F.box(x,5.348+j*.243,.696,w-.275,.039,.049,join)
             for(let s of [-1,1])F.box(x+s*2.813,5.321,.74,.211,1.51,.224,0x453e31)
          }
       }
    }
 })
}
function roof(g,P,detail){
 const {poly,box}=P
 // Raised parapets and skylights follow the stepped DSM with service
 // wells set into the lower, continuous central deck.
 const mask=[[-93.464,-32.913],[73.695,-32.914],[73.638,-39.861],[122.89,-39.914],[122.97,27.231],[114.526,27.419],[114.732,77.482],[78.363,80.41],[-35.55,80.322],[-35.589,87.144],[-57.548,89.756],[-93.07,51.33]]
 poly(mask.map(([x,z])=>[x,17.621,z]),0x92968d,53,5.421)
 for(let j=0;j<mask.length;j++){
    const L=facing(P,...mask[j],...mask[(j+1)%mask.length])
    let h=j===6||j===5?17.829:22.051
    if(j===mask.length-1)continue
    let width=Math.min(9.249,L.w*.394)
    L.box(0,17.282,width*.493,L.w+.021,h-17.434,width,0x898c88,53)
    L.box(0,h-.136,width*.48,L.w+.124,.129,width,0x666d6b,-32)
    L.box(0,h-.075,width,.137+L.w,.215,.194,link)
    if(detail&&L.w>19){
       let x=L.w*.5-6
       for(let i=0;i<Math.floor(L.w/9.992);i++){
          let u=i*10.057-x
          L.box(u,h-.05,width*.57,6.35,.271,3.969,0x707777,53)
          L.box(u,h+.223,width*.57,6.113,.086,3.728,0x595e5c,-32)
       }
    }
 }
 box(-76.953,17.145,3.221,30.688,4.978,71.073,0x828883,53)
 box(-73.671,17.136,43.054,17.842,4.988,18.659,liner,53)
 for(let [x,z,r,a] of [[-33.415,34,41.573,.021],[26,47.211,69.483,-1.558],[78.566,32,49.637,-.003],[5.399,10.275,119.7,1.542]]){
    let F=P.compose(x,z,a)
    roofLantern(g,F,0,17.648,0,8.155,r,detail)
    if(detail)for(let j of [-1,1])F.box(j*4.299,17.653,0,.224,.651,r+.252,link)
 }
 for(let [x,z,a] of [[-71.235,18,0],[-38.61,64,1.571],[88.042,23.545,0],[83,-19,1.571],[-20.458,-24.621,1.571],[42.324,69.693,1.57]]){
    let L=P.compose(x,z,a),y=x<-66||z<=-20?22.095:17.623
    for(let i=0;i<3;i++)climateRack(L,0,y,i*3.59-3.59,detail)
    L.box(1.37,y+.325,0,1.163,.608,13.666,platinum)
 }
}
const link=0xa7ada8
function parkingStoreys(g,P,b,detail,base){
 let y=base-datum+b.pass,W=166.171,D=32.864,x=-8.303,z=-49.272
 let h0=y,h1=16.202,n=3
 const {box}=P
 // The ground floor and its mapped supports are handled by lobby().
 for(let j=0;j<=n;j++){
    let Y=lerp(h0,h1,j/n)
    box(x,Y,z,W,.431,D,0x9a9b93,53)
    box(x,Y+.431,z,W-.244,.06,D-.224,asphalt,48)
    if(j===n)continue
    let Z=lerp(h0,h1,(j+1)/n)
    for(let i=0;i<=19;i++){
       let u=x+W*(i/19-.5)
       for(let s of [-1,1]){
          let v=z+s*15.93
          box(u,Y,v,.486,Z-Y,.842,0xcdc9b9,53)
          if(detail){
             box(u,Y+.992,v,.539,.648,.856,teal)
             if(i!==19)box(u+4.4,Z-.158,v-s*1.632,2.833,.106,.258,warm,-20)
          }
       }
    }
 }
 for(let [a,c,X,Z] of [[-91.518,-32.916,-91.392,-65.309],[-91.372,-65.224,74.423,-65.842],[74.283,-65.826,74.288,-33.16]]){
   let F=facing(P,X,Z,a,c),w=F.w
   for(let j=0;j<=n;j++){
     let y=lerp(h0,h1,j/n)
     F.box(0,y-.136,0,w,.735,.57,0xa59c8c,53)
     F.box(0,y-.081,.288,w,.548,.123,j%2?0xa7967f:0xbdafa2)
     F.box(0,y+.548,.064,w-.127,.626,.148,0x989d9a)
     F.box(0,y+1.314,.091,w,.081,.11,coal)
     if(detail){
       F.box(0,y+1.064,.138,w,.071,.089,platinum)
       for(let i=0,N=Math.ceil(w/2.529);i<=N;i++)F.box(w*(i/N-.5),y+.588,.131,.043,.735,.046,coal)
     }
   }
   let nslot=Math.floor(w/6.216)
   for(let j=0;j<nslot;j++){
      let x=w*((j+.5)/nslot-.5)
      if(j%3!==1)continue
      F.box(x,h0-.021,.222,2.291,h1-h0+1.291,.264,0x686966,-32)
      if(detail)for(let k=-4;k<=4;k++)F.box(x+k*.253,h0-.063,.44,.087,h1-h0+1.46,.344,0x7d7770)
   }
 }
 for(let u of [-88.377,-33.018,14.518,75.412]){
    box(u,h0,-57.047,5.279,18.931-h0,20.515,0x7d7770,-32)
    box(u,18.904,-57.047,5.775,.376,20.895,platinum)
    box(u,19.298,-57.049,5.339,.042,20.399,grey,53)
    for(let j=0;j<4;j++)box(u,7.713+2.626*j,-67.311,4.144,1.609,.329,0x354956,-21)
 }
 let E=P.compose(-91.603,-53.266,Math.PI*.5)
 illuminated(g,E,"PARKING",0,h0+.103,.831,8.37,1.521,ivory,blue,detail)
 if(detail){
   bounce(g,E,-2.337,h0-.56,.465,6,.587)
   for(let j of [-1,1])E.box(j*3.215,h0+.701,.909,.599,.21,.091,j>0?0xc84329:0x47c961,-20)
   for(let i=-21;i<=21;i++){
      let u=-7.287+i*3.485
      for(let z of [-38.917,-48.613,-56.778,-60.433])box(u,h1+.5,z,.093,.028,5.617,0xf6f1dc)
   }
 }
}
function garden(g,P,d,detail,f){
 const line=(u,v,U,V,w,t=.037,tile=50,m=0xdad7d0)=>{
    let [x,,z]=P.P(u,0,v),[X,,Z]=P.P(U,0,V)
    lay(g,d,x,z,X,Z,w,t,tile,m,3.349,detail?1.236:2.992)
 }
 line(-118.701,8.1,-118.573,39.987,13.835)
 line(-112.893,4.182,-111.677,12.137,10.718)
 line(-116.715,34.129,-64.6,86.719,9.832)
 line(-98.567,3.494,-98.671,-31.568,6.141)
 line(-7.413,89.965,29.609,89.609,17.955)
 line(10.361,94.227,10.585,109.156,6.885)
 line(-56.339,93.819,-36.184,91.675,7.23)
 const above=(x,z)=>d.drawY(700+x,1000+z)-datum
 for(let wall of d.arkadyWalls||[]){
    let {x,z,X,Z}=wall
    let ux=X-x,uz=Z-z,len=Math.hypot(ux,uz)
    if(len<.05)continue
    let m=Math.ceil(len/1.53)
    let seed=rng(hash(x*10,z*10))
    for(let i=0;i<m;i++){
       let a=i/m,b=(i+1)/m,u=lerp(x,X,a),v=lerp(z,Z,a),U=lerp(x,X,b),V=lerp(z,Z,b)
       let y=d.drawY(u,v)-datum,Y=d.drawY(U,V)-datum
       let H=Math.max(y,Y)+.587
       let F=facing(P,u-700,v-1000,U-700,V-1000)
       F.box(0,H-1.189,0,F.w+.014,1.151,.321,0xab9f90,-34)
       F.box(0,H-.049,0,F.w+.029,.083,.386,stone)
       if(!detail)continue
       F.box(0,H-.154,.155,F.w,.029,.026,join)
       if(f&&len>2.91&&i%2===0&&Math.abs(u-711)>4.95){
          for(let side of [-.35,.43]){
             let [r,,t]=F.P(side,0,.142)
             bush(f,r,H+datum-.165,t,.884+seed()*.463,.615+seed()*.57,4,0xb0b776)
          }
       }
    }
 }
 for(let [x,z,r] of posts){
    let first=g.count,h=above(x,z)
    P.pole(x,h-.046,z,.93,r,r,iron,detail?9:5)
    if(detail){
       P.pole(x,h+.673,z,.036,r+.009,r+.008,platinum,8)
       P.pole(x,h+.88,z,.029,r,r*.599,join,8)
    }
    markPart(g,first,P,x,z,"post",null,g.base+h)
 }
 if(!detail)return
 for(const [x,z] of racks){
    const first=g.count,y=above(x,z)
    for(let s of [-1,1])P.pole(x+s*.311,y-.074,z,.936,.034,.034,grey,5)
    P.tube([x-.314,y+.829,z],[x+.312,y+.829,z],.033,link)
    markPart(g,first,P,x,z,"rack",null,g.base+y)
 }
 for(const [x,z,a] of seats){
    const first=g.count,F=P.compose(x,z,a),y=above(x,z)
    g.base=datum+y
    bench(F,true,2.967,0x765540)
    markPart(g,first,F,0,0,"bench")
    g.base=datum
 }
 const mark=g.count,west=P.compose(-120.601,14.479,1.57)
 west.box(0,.271,0,1.327,5.388,.317,0x226345)
 west.box(0,4.501,.023,1.462,1.369,.41,blue)
 lettering(g,west,"P",0,4.703,.248,.91,ivory,.043,grey,-20)
 west.relief([[-.175,3.942],[-.555,3.529],[-.178,3.104],[-.178,3.419],[.407,3.419],[.407,3.652],[-.175,3.652]],.176,.199,ivory,-20)
 for(let y of [1.328,2.248]){
    west.box(0,y-.042,.165,1.176,.694,.029,coal)
    west.pole(-.317,y+.254,.197,.133,.071,.071,0x6adb56,8,-20)
    lettering(g,west,y>2?"A":"B",.187,y+.121,.19,.383,ivory,.015,grey,-20)
 }
 markPart(g,mark,west,0,0,"sign")
 for(let [x,z] of [[-121.787,18.127],[-122.868,34.217],[-106.447,51.477],[-72.562,85.846],[-18.441,93.814],[25.426,92.276],[80.875,94.836]]){
   let first=g.count,y=above(x,z)
   P.box(x,y-.07,z,.282,4.019,.282,join)
   P.box(x,y+1.452,z,.212,2.446,.293,0xfffcdd,-20)
   bounce(g,P,x,y+3.121,z,5.438,.593)
   markPart(g,first,P,x,z,"lamp",g.bulbs.at(-1),g.base+y)
 }
}
const seats=[[-119.141,21.382,1.571],[-115.138,38.414,.823],[-16.926,97.679,.001],[28.936,97.73,.049]]
const racks=Array.from({length:5},(_,i)=>[-115.017+i*3.272,11.251-.604*i])
const posts=[]
for(let j of [-7,-5,-3,-1,1,3,5,7,9])posts.push([-124.167-j*.128,26.293+j, .061])
for(let j=0;j<7;j++)posts.push([-120.274+j*1.521,39.944+j*1.673,.063])
export function attachArkady(d){
 const F=arcade(null)
 for(const [x,z,a] of seats)cafePart(d,F.compose(x,z,a),"bench",.258,.91,1.25,"ławka")
 for(const [x,z] of racks)cafePart(d,F.compose(x,z),"rack",.053,.88,.311,"stojak",.587)
 d.arkadyWalls=[]
 d.cover(576,987,828,1103,c=>{
   for(let o of c.edges||[]){
     if(o.kind!=="mur")continue
     let x=(o.x+o.X)*.5-700,z=(o.z+o.Z)*.5-1000
     if(x>=-122&&x<=127&&z>1.17&&z<98.817&&(z>79||x>110||x<-88&&z>31)){
        o.arkady=true;d.arkadyWalls.push(o)
     }
   }
 })
 for(let [u,v,r] of posts)d.obstacle({x:700+u,z:1000+v,r,kind:"słupek"})
 for(let [u,v,r] of [[-120.601,14.479,.493],[-121.787,18.127,.151],[-122.868,34.217,.151],[-106.447,51.477,.151],[-72.562,85.846,.151],[-18.441,93.814,.151],[25.426,92.276,.151],[80.875,94.836,.151]])d.obstacle({x:700+u,z:1000+v,r,kind:u===-120.601?"znak":"latarnia"})
 d.obstacle({x:707.231,z:1094.565,X:714.453,Z:1094.565,r:.179,kind:"schody"})
}
export function arkady(g,shade,d,b,detail,f){
 const i=b.index
 if(i!==23420&&i!==23421)return false
 const P=arcade(g)
 if(i===23420){
    lobby(g,b,{},d,detail)
    let start=g.base
    g.base=datum
    parkingStoreys(g,P,b,detail,start)
 }else{
    g.base=datum
    prism(g,P,detail)
    south(g,P,detail)
    elevations(g,P,detail)
    roof(g,P,detail)
    garden(g,P,d,detail,f)
 }
 return true
}
