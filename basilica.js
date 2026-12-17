import {recordPart} from "./fittings.js"
import {frame,along,lay} from './masonry.js'
import {openwork,ogee,mould} from './gdanska-stone.js'
import {hip,crown,pediment,arched,casing,lantern} from './classic.js'
import {TAU,lerp,clamp} from './util.js'
import {lettering} from './villaText.js'
// St Vincent de Paul, al. Ossolińskich. The two surveyed objects form a
// single ensemble, on an axis 20 degrees east of north. +z faces the porch.
const axis=.349,base=42.64,P=g=>frame(g,1157.7,-226.8,axis)
const stucco=0xfffbea,shade=0xdad7cc,trim=0xfffdf3,shadow=0x9c988e,stone=0x858078,green=0x526460,dark=0x333632,bronze=0x594a41
const seam=0x413730,slate=0x6f655e,marble=0xd4cfc5
function cross(F,x,y,z,h,r,c=dark){
 F.pole(x,y,z,h,r,r*.896,c,8)
 F.box(x,y+h*.663,z,.519*h,r*1.95,r*2,c)
 F.box(x,y+h*.655,z,.17*h,r*2.83,r*2.24,c)
}
function hemisphere(g,F,detail){
 let n=detail?96:48,lat=detail?21:10
 const point=(k,i,offset=0)=>{
    let a=k*TAU/n,b=i/lat*1.401
    let r=19.955*Math.cos(b)+offset,y=23.75+18.684*Math.sin(b)
    return [r*Math.cos(a)-.014,y,r*Math.sin(a)+.261]
 }
 const palette=[0x675349,0x6a544a,0x705952,0x705c50,0x624f49]
 let mark=g.count
 for(let k=0;k<n;k++){
   let c=palette[Math.floor(k*24/n)%5]
   for(let i=0;i<lat;i++){
    let pt=(a,b)=>F.P(...point(a,b))
    g.quad(pt(k,i),pt(k,i+1),pt(k+1,i+1),pt(k+1,i),-25,c)
   }
 }
 ;(g.curves??=[]).push([mark,g.count])
 // Lead-capped seams climb continuously from the drum to the lantern.
 for(let k=0;k<n;k++){
    let wide=k%(n/24)===0
    if(!detail&&!wide)continue
    for(let i=1;i<=lat;i++)F.tube(point(k,i-1,.024),point(k,i,.024),wide?.154:.026,wide?seam:bronze,wide?5:3)
 }
 if(detail)for(let y of [2,6,9,12,15,17,19])for(let i=0;i<n;i++)F.tube(point(i,y,.014),point(i+1,y,.014),.018,seam,3)
 for(let [y,r,R,h,m] of [[22.91,20.18,20.18,1.411,bronze],[24.171,20.224,20.035,.312,seam],[41.795,3.664,3.412,.971,bronze],[42.56,3.68,3.99,.23,seam],[42.799,3.875,3.875,.355,slate],[43.091,3.636,3.506,.376,bronze],[48.291,3.631,3.805,.52,bronze],[48.778,3.875,3.864,.292,seam],[49,3.735,3.151,1.191,bronze],[50.12,3.209,2.164,1.148,slate],[51.23,2.17,.77,.941,bronze],[52.117,.681,.681,.956,green],[52.998,.908,.904,.569,bronze],[53.518,.869,.427,.622,green]]){
    F.pole(0,y,.261,h,r,R,m,detail?48:24,-25)
 }
 // Tall, open-sided lantern. Curved hoods and gallery balustrade.
 for(let i=0;i<8;i++){
   let a=i*TAU/8,part=F.compose(-Math.sin(a)*3.056,.261+Math.cos(a)*3.056,a)
   part.box(0,43.214,0,2.6,5.167,.172,0x535f66,-22)
   for(let s of [-1,1]){
     part.pole(s*1.199,43.212,.064,5.241,.224,.197,bronze,7)
     part.box(s*1.183,47.79,.02,.57,.316,.428,seam)
   }
   if(!detail)continue
   part.box(0,43.529,.111,.094,4.717,.253,iron)
   part.box(0,46.733,.114,2.359,.129,.266,iron)
   let arc=crown(0,46.985,2.24,1.077,8)
   for(let j=1;j<arc.length;j++)part.tube([...arc[j-1],.226],[...arc[j],.226],.131,bronze)
   for(let j=-4;j<=4;j++)part.box(.297*j,43.22,.427,.029,1.151,.031,dark)
   part.box(0,44.302,.427,2.997,.066,.049,dark)
 }
 cross(F,0,53.991,.261,6.712,.136,0x655a3d)
}
const iron=0x363938
function tower(g,F,detail,clock){
 F.box(0,21.2,0,5.332,13.651,5.38,stucco,-37)
 F.box(0,34.586,0,5.54,.337,5.556,shade)
 F.box(0,34.941,0,5.899,.217,5.864,trim)
 F.box(0,35.105,0,6.07,.227,6.043,bronze)
 hip(F,0,0,6.241,6.241,35.327,1.811,green,55,3.754,[1,1],bronze)
 for(let i=0;i<4;i++){
   const H=F.compose(0,0,i*TAU*.25)
   const {box}=H
   for(let s of [-1,1])box(s*2.297,23.357,2.68,.447,11.413,.173,trim)
   arched(H,0,24.241,2.711,1.754,3.33,.876,0x212423)
   casing(H,0,24.242,2.739,1.798,3.34,.885,.136,shade)
   box(0,24.103,2.676,2.1,.202,.43,trim)
   if(detail)for(let j=0;j<10;j++)box(0,24.396+j*.324,2.752,1.79,.072,.126,dark)
   if(clock||i<2){
     H.disk(0,31.76,2.76,1.451,stone,24)
     H.disk(0,31.76,2.798,1.373,0xd7e9db,28,-19)
     for(let j=0;j<12;j++){
       let a=j*TAU/12
       const at=r=>[Math.sin(a)*r,31.76+Math.cos(a)*r,2.844]
       H.tube(at(j%3?1.091:.988),at(1.295),j%3?.039:.06,iron,4)
     }
     let now=new Date(),u=now.getMinutes()/60
     for(let [r,turn] of [[1.016,u],[.811,(now.getHours()+u)/12]])H.tube([0,31.76,2.873],[Math.sin(TAU*turn)*r,31.76+Math.cos(TAU*turn)*r,2.887],.052,iron)
     H.disk(0,31.76,2.921,.138,dark,9)
   }
   if(detail)for(let i=-7;i<=7;i++)box(.367*i,34.481,2.831,.151,.353,.346,shade)
 }
 cross(F,0,36.926,0,1.734,.051)
}
function medallion(F,x,y,z,r,detail){
 F.disk(x,y,z,r+.205,shade,24)
 F.disk(x,y,z+.022,r+.113,trim,24)
 F.disk(x,y,z+.046,r,dark,24)
 F.disk(x,y,z+.054,.927*r,0x535e5e,24,-22)
 if(!detail)return
 for(let k=0;k<8;k++){
   let t=k*TAU/8
   F.tube([x,y,z+.119],[x+r*Math.cos(t),y+r*Math.sin(t),z+.119],.031,shadow,4)
 }
 F.disk(x,y,z+.147,.186*r,stone,10)
}
function drum(g,F,detail){
 // The drum spans a shallow polygon around the nave. Each bay is cut
 // separately for the chapel window, niche and projecting pilasters.
 const n=20,dz=.256
 let nodes=[]
 for(let i=0;i<n;i++){
   let t=(i-.5)*TAU/n
   let x=Math.sin(t)*26.71,z=dz+25.613*Math.cos(t)
   nodes.push([x,z])
 }
 const [X,,Z]=F.P(0,0,dz)
 for(let j=0;j<n;j++){
   let [u,v]=nodes[j],[U,V]=nodes[(j+1)%n]
   let [x,,z]=F.P(u,0,v),[xx,,zz]=F.P(U,0,V)
   const W=Math.hypot(u-U,v-V)
   const H=along(g,x,z,xx,zz),{box,panel}=H
   let o=openwork(g,H,detail)
   if(Math.min(j,n-j,Math.abs(10-j))>=2){
     const large=j%5===0,side=j%5===2||j%5===3
     if(large){
       o.recess(0,4.466,2.7,13.07,{b:1.215,depth:.312,edge:.259,columns:3,rim:trim,frame:stone,bar:.085,back:-22})
       for(let i=0;i<8;i++)box(0,5.123+1.515*i,.057,2.676,.084,.093,stone)
       box(0,4.144,.071,3.664,.347,.654,trim)
       box(0,17.521,.096,3.528,.367,.757,trim)
       pediment(H,0,20.441,.318,W+.12,2.455,trim,stucco)
     }else{
       o.recess(0,2.344,1.596,5.178,{b:.796,depth:.286,columns:2,frame:shadow,edge:.19,back:-21})
       o.recess(0,12.86,1.284,3.509,{b:.641,depth:.194,columns:1,frame:stone,edge:.121,back:-21})
       box(0,2.102,.115,2.231,.261,.442,trim)
       box(0,12.493,.114,1.896,.391,.482,trim)
       if(detail){
          box(0,9.699,.046,2.339,1.676,.201,shade)
          panel(0,9.818,.154,2.057,1.457,stucco)
          H.disk(0,10.521,.186,.406,shade,12)
          for(let k=0;k<4;k++)box(0,2.733+k*1.117,.035,1.617,.071,.11,shadow)
       }
     }
   }
   o.wall(-W/2,W/2,-1.338,20.503,stucco,-37)
   box(-W/2+.088,1.253,.046,.668,18.085,.325,trim)
   box(-W/2+.088,18.953,.052,1.012,.539,.478,shade)
   box(0,-.766,0,W+.32,2.134,.292,stone,53)
   box(0,1.351,.013,W+.316,.244,.458,shade)
   box(0,8.874,.049,W+.246,.245,.391,shade)
   box(0,19.422,.038,W+.304,.441,.387,shade)
   box(0,19.828,.088,W+.358,.621,.513,trim)
   box(0,20.471,.145,W+.491,.186,.779,bronze)
   let a=F.P(u,20.589,v),b=F.P(U,20.589,V)
   let k=20.553/26.71,l=20.553/25.613
   let p=F.P(k*u,23.547,dz+l*(v-dz)),q=F.P(k*U,23.547,dz+l*(V-dz))
   g.quad(a,b,q,p,-32,0xffd5cd,W/5.727,1.808)
   g.bar(a,p,.143,seam)
   if(detail)for(let i=1;i<7;i++){
      let m=i/7
      g.bar(a.map((e,j)=>lerp(e,b[j],m)),p.map((e,j)=>lerp(e,q[j],m)),.043,bronze,4)
   }
 }
}
function wing(g,F,s,detail){
 let H=F.compose(s*31.818,41.915)
 let W=36.637,r=W*.5
 const {box}=H
 const o=openwork(g,H,detail)
 // Eleven bays in each wing. Above the central arch a separate balcony
 // stands on stone consoles, centred on the first-floor doorway.
 for(let i=-5;i<=5;i++){
   let x=i*3.171
   const centre=i===0
   for(let j=0;j<3;j++){
     let y=centre&&j===0?.801:1.969+j*4.44
     if(centre&&j===1)y=6.112
     let w=centre&&j===0?2.945:1.486,h=j===1?2.71:centre&&j===0?4.407:2.432
     const entry=centre&&j===0
     o.recess(x,y,w,h,{b:entry?1.371:.064,depth:.22,rim:trim,frame:entry?dark:trim,edge:.149,bar:.079,columns:entry?3:2,back:entry?-22:-21,glass:entry?0x362b25:0x736e68,sill:.513})
     if(detail){
       if(!entry)box(x,y+h*.68,-.145,w,.078,.115,trim)
       else {
         H.box(x,1.012,-.149,w,2.662,.074,bronze)
         for(let q of [-1,1]){
           H.box(x+q*.695,1.396,-.112,1.021,1.964,.066,0x3e3734)
           H.box(x+q*.099,1.815,-.053,.051,.723,.061,0xb19360)
         }
       }
       if(j===1){
         box(x,y+h+.129,.107,w+.583,.257,.41,trim)
         if(!centre){
          for(let q of [-1,1])box(x+q*.658,y+h-.139,.098,.166,.343,.337,shade)
          box(x,y-.517,.059,w+.089,.311,.117,shade)
         }
       }
     }
   }
   if(!centre){
     o.recess(x,.39,1.126,.842,{edge:.099,depth:.104,columns:2,frame:trim,rim:shade,back:-22})
   }
 }
 o.wall(-r,r,-1.375,15.219,stucco,-37,detail?.463:0,0xb3ada1)
 box(0,.15,.036,W,.179,.231,stone)
 box(0,1.408,.039,W,.204,.365,shade)
 box(0,5.528,.041,W,.167,.352,shadow)
 box(0,5.69,.06,W,.233,.397,trim)
 box(0,14.211,.061,W+.288,.368,.397,trim)
 box(0,14.583,.048,W+.49,.366,.647,shade)
 box(0,14.871,.052,W+.673,.272,.766,trim)
 box(0,15.135,.015,W+.813,.137,.809,slate)
 for(let q of [-1,1]){
   let x=q*(r-.397)
   box(x,.242,.062,.77,14.203,.313,trim)
   if(detail)for(let j=0;j<31;j++)box(x,j*.463+.395,.249,.936,.404,.185,shade)
   box(q*2.049,.839,.103,.621,4.663,.493,trim)
   if(detail)H.pole(q*(r-1.228),.109,.312,14.89,.084,.082,iron,6)
 }
 box(0,5.528,.469,5.265,.547,1.442,shade)
 if(detail){
  for(let k=-13;k<=13;k++)box(k*.186,6.033,1.174,.036,1.122,.05,dark)
  box(0,7.136,1.176,5.113,.081,.082,dark)
  for(let s of [-1,1])box(s*2.486,7.136,.632,.075,.074,1.17,dark)
  for(let s of [-1,1]){
    let x=s*2.176
    H.tube([x,4.951,.189],[x,5.712,1.058],.167,shade,6)
    H.box(x,5.022,.324,.246,.604,.742,trim)
  }
  for(let n=-27;n<=27;n++)box(n*.637,14.302,.299,.228,.31,.361,shade)
 }
 for(let i=0;i<4;i++)box(0,.686-i*.161,1.033+i*.346,5.348+i*.156,.18,2.113,0x9c978f,53)
 let rear=H.compose(0,-11.03,Math.PI)
 let ro=openwork(g,rear,detail)
 for(let j=-5;j<=5;j++)for(let i=0;i<3;i++)ro.recess(j*3.108,1.978+i*4.416,1.354,2.5,{edge:.12,frame:trim,back:-21,depth:.142})
 ro.wall(-r,r,-1.315,15.217,stucco,-37)
 rear.box(0,14.613,0,W+.317,.48,.512,trim)
 rear.box(0,-.926,0,W,2.348,.192,stone,53)
 hip(H,0,-5.398,W+.571,11.774,15.213,1.953,0xc0ad9f,55,4.98,[.516,.532],slate)
 for(let q of [-1,1]){
   let E=H.compose(r*q,-5.512,-q*Math.PI/2)
   let O=openwork(g,E,detail)
   for(let j=-1;j<2;j++)for(let k=0;k<3;k++)O.recess(j*2.69,1.908+k*4.38,1.484,2.484,{depth:.194,columns:2,back:-22,rim:trim,frame:trim,sill:.383})
   O.wall(-5.559,5.555,-1.351,15.219,stucco,-37)
   E.box(0,14.551,0,11.322,.463,.454,trim)
   E.box(0,5.497,0,11.226,.39,.395,trim)
 }
 // Rear stairwell with a rounded closure and narrow vertical lights.
 H.pole(0,-.655,-12.631,15.514,3.517,3.517,shade,12,-37)
 H.pole(0,14.759,-12.631,.414,3.6,3.6,trim,12)
 H.pole(0,15.137,-12.631,1.539,3.684,.113,slate,12)
 for(let k=-2;k<=2;k++){
   let a=Math.PI+k*TAU/12
   let T=H.compose(-Math.sin(a)*3.498,-12.631+Math.cos(a)*3.498,a)
   T.panel(0,2.193,.016,1.021,9.985,0x61757a,-22)
   if(detail)for(let j=1;j<8;j++)T.box(0,2.193+j*1.257,0,1.157,.102,.22,trim)
 }
}
function capital(F,x,z,detail,side){
 const {pole,box,tube}=F
 const mat=0xf9f3de
 box(x,.813,z,2.351,1.805,2.366,0x948e82,53)
 box(x,2.512,z,2.423,.219,2.447,shade)
 pole(x,2.695,z,.237,1.142,1.053,trim,16)
 pole(x,2.899,z,.231,.982,.963,stone,16)
 if(side)box(x,2.937,z,1.908,12.784,1.951,stucco,-37)
 else pole(x,2.94,z,12.856,.924,.779,mat,detail?24:12)
 pole(x,15.46,z,.211,.956,.957,trim,14)
 pole(x,15.648,z,1.314,.861,1.192,mat,13)
 box(x,16.757,z,2.422,.183,2.468,trim)
 box(x,16.989,z,2.691,.268,2.692,trim)
 if(!detail)return
 // Two rows of acanthus leaves surround a flared Corinthian capital.
 for(let i=0;i<12;i++){
   let a=i*TAU/12
   for(let j=0;j<2;j++){
    let t=a+j*TAU/24
    let T=F.compose(x,z,t)
    let w=.193+j*.033,y=15.509+j*.449,z0=.877+j*.134
    T.poly([[-w*.33,y,z0],[w*.3,y,z0],[w,y+.522,z0+.173],[0,y+.826,z0+.252],[-w,y+.522,z0+.173]],i%2?trim:shade)
    T.tube([0,y,z0],[0,y+.775,z0+.273],.041,trim,4)
   }
 }
 for(let d=0;d<4;d++){
   let S=F.compose(x,z,d*Math.PI/2)
   for(let e of [-1,1]){
    let u=e*.956
    S.disk(u,16.714,1.198,.271,trim,12)
    S.disk(u,16.714,1.214,.196,stone,11)
    S.disk(u,16.714,1.235,.154,trim,9)
   }
 }
}
function entrance(g,F,detail){
 const {box}=F
 let O=openwork(g,F,detail)
 for(let k=-2;k<=2;k++){
   let x=k*4.186,w=k===0?2.798:2.023,h=k===0?4.95:4.108
   O.recess(x,.796,w,h,{depth:.366,edge:.162,frame:bronze,columns:2,back:-22})
   box(x,.868,-.199,w,h-.249,.118,bronze)
   if(detail){
     for(let q of [-1,1]){
      let m=x+w*.248*q
      for(let j=0;j<4;j++){
         box(m,.998+j*(h-.479)*.25,-.145,w*.407,(h-.469)*.229,.088,0x3f3934)
         box(m,1.054+j*(h-.479)*.25,-.111,w*.328,(h-.538)*.206,.071,0x514b44)
      }
      box(x+q*.134,2,-.057,.069,1.399,.077,0xb49653)
     }
     box(x,h+.985,.051,w+.681,.389,.363,shade)
   }
 }
 O.wall(-11.791,11.791,-1.162,18.614,stucco,-37)
 medallion(F,0,8.282,.041,1.528,detail)
 for(let s of [-1,1]){
    box(s*3.294,5.319,0,.276,8.72,.348,shade)
    box(s*6.28,5.309,0,.341,10.869,.259,shade)
 }
 box(0,13.964,.082,7.553,.227,.365,trim)
 box(0,13.471,.079,7.091,.555,.313,shade)
 for(let i=-4;i<=4;i++)F.panel(i*.624,11.623,.087,.484,1.643,0x726f61,-22)
 if(detail){
    F.pole(0,5.789,.479,1.043,.263,.117,0xd4cdbc,9)
    F.pole(0,6.775,.479,.241,.124,.091,trim,9)
    F.tube([0,5.98,.494],[-.278,6.43,.68],.082,trim)
    F.tube([0,6.64,.494],[.212,6.556,.68],.081,trim)
    F.box(0,5.593,.323,.896,.239,.803,trim)
 }
 for(let i=0;i<6;i++)capital(F,(i-2.5)*4.193,6.19,detail,i===0||i===5)
 box(0,.633,3.722,23.847,.271,7.92,stone,53)
 box(0,-1.679,3.722,23.819,2.329,7.829,shadow,53)
 for(let i=0;i<6;i++){
   box(0,.721-.134*i,7.891+i*.356,23.882+i*.083,.148,.409,marble,53)
 }
 box(0,17.146,3.628,23.893,1.943,8.31,stucco,-37)
 box(0,17.104,3.661,24.073,.277,8.465,trim)
 box(0,18.718,3.728,24.056,.29,8.478,trim)
 box(0,19.01,3.871,24.68,.489,8.648,shade)
 if(detail){
   lettering(g,F,"BŁOGOSŁAWIENI  MIŁOSIERNI",0,17.819,7.809,.601,0x807467,.049,0xb6ab99,19,15.735)
   for(let j=-28;j<=28;j++)box(j*.432,18.932,8.072,.246,.278,.269,trim)
 }
 // The pediment is set back inside a deep rake cornice with dentils.
 let y=19.358,H=24.684
 F.relief([[-12.331,y],[12.331,y],[0,H]],8.105,7.165,stucco,-37)
 F.relief([[-10.342,y+.213],[10.342,y+.213],[0,H-.729]],8.121,8.105,shade,-37)
 for(let s of [-1,1]){
  let x=12.8*s
  F.tube([x,19.309,8.257],[0,H+.315,8.257],.249,trim,4)
  F.tube([x,19.516,8.386],[0,H+.508,8.386],.116,slate,4)
  F.tube([x*.905,19.315,8.218],[0,H-.328,8.218],.116,trim,4)
  if(detail)for(let k=1;k<31;k++){
    let t=k/31
    F.box(x*t*.962,H-.224-5.199*t,8.17,.169,.274,.296,trim)
  }
  box(11.873*s,.279,3.228,.374,17.63,7.432,stucco,-37)
 }
}
function transept(g,Q,front,detail){
 let F=front?Q:Q.compose(0,0,Math.PI)
 let {box}=F
 for(let s of [-1,1]){
   let E=F.compose(s*11.74,30,-s*Math.PI*.5)
   let o=openwork(g,E,detail)
   for(let j of [-3.798,1.353]){
     o.recess(j,4.114,2.139,9.755,{b:1.021,depth:.245,columns:2,frame:stone,rim:trim,edge:.284,bar:.124,back:-22})
     if(detail)for(let k=0;k<6;k++)E.box(j,4.623+k*1.453,.066,2.111,.087,.11,shadow)
   }
   o.wall(-7.627,front?5.533:11.42,-.869,19.389,stucco,-37)
   E.box(0,18.954,.075,22.498,.391,.64,trim)
   E.box(0,18.851,.076,22.484,.167,.381,shade)
   for(let q of [-1,1])E.box(q*5.453,2.13,.061,.752,16.895,.291,trim)
 }
 let end=front?43.18:41.348
 F.pitch(0,18.417,end,12.137,19.344,5.212,0xc0ad9d,55,4.328,bronze)
 if(front)entrance(g,F.compose(0,35.197),detail)
 else{
   let A=F.compose(0,41.37)
   const {box}=A
   A.relief([[-11.771,19.286],[11.771,19.286],[0,24.618]],0,-3.142,stucco,-37)
   box(0,19.207,-.152,24.461,.362,.829,trim)
   let O=openwork(g,A,detail)
   for(let i=-1;i<=1;i++)O.recess(i*3.813,3.396,1.933,10.272,{depth:.265,columns:2,b:.94,sill:.651,back:-22,edge:.22})
   O.wall(-11.717,11.717,-1.327,19.519,stucco,-37)
   box(0,1.137,-.111,23.316,.621,.42,shade)
   box(0,18.552,-.111,23.712,.473,.721,shade)
   if(detail)for(let s of [-1,1]){
    box(s*8.331,-.141,.249,4.222,19.33,.429,shade)
    A.panel(s*8.331,4.697,.472,2.366,9.336,0x555f60,-22)
    box(s*8.331,2.377,.271,4.665,.429,.594,trim)
    medallion(A,s*8.331,16.79,.477,.984,true)
   }
 }
 tower(g,F.compose(0,front?32.104:36.244),detail,front)
}
function illumination(g,F){
 for(let side of [-1,1])for(let i of [1.029,4.117,7.991,11.712,18.374,23.708,31.71,39.884,45.581,49.208]){
   const [x,y,z]=F.P(side*i,i<12?12.41:10.58,i<12?41.438:42.432)
   ;(g.bulbs??=[]).push({x,z,y:y+base,old:true,strength:i<12?.812:.619,radius:i<12?6.139:5.817})
 }
}
export function attachBasilica(d){
 const H=P(null)
 function register(x,z,u,v,r){
    let [a,,b]=H.P(x,0,z),[c,,e]=H.P(u,0,v)
    d.obstacle({x:a,z:b,X:c,Z:e,r,kind:"bazylika"})
 }
 for(let s of [-1,1]){
    let [x,,z]=H.P(8.42*s,0,49.683)
    d.obstacle({x,z,r:.19,kind:"latarnia"})
 }
 register(-11.451,42.117,11.465,42.117,.821)
 register(-11.584,35.19,-11.584,42.573,.462)
 register(11.614,35.19,11.614,42.573,.461)
}
export function basilica(g,d,detail){
 g.base=base
 let F=P(g)
 hemisphere(g,F,detail)
 drum(g,F,detail)
 for(let s of [-1,1]){
    wing(g,F,s,detail)
    transept(g,F,s===1,detail)
    F.box(s*12.438,-.626,36.211,2.146,15.378,11.259,stucco,-37)
    F.box(s*12.438,14.662,36.211,2.603,.726,11.764,shade)
 }
 if(detail){
   function walk(u,v,U,V,w,t,k,color){
     const [a,,b]=F.P(u,0,v),[x,,z]=F.P(U,0,V)
     lay(g,d,a,b,x,z,w,t,k,color,3.524)
   }
   walk(-.7,42.29,1.907,92.89,5.7,.105,50,0xeee7d9)
   walk(-49.554,47.331,49.423,46.6,4.228,.093,50,0xf5ebdd)
   walk(-12.133,44.845,12.153,44.824,5.968,.123,-34,0xdedbd6)
   for(let s of [-1,1]){
     walk(-.7+2.993*s,47.296,1.906+2.993*s,92.871,.29,.118,-34,0xb7af9f)
     let [x,,z]=F.P(8.42*s,0,49.683)
     let h=d.ground(x,z)
     const startPart=g.count
     lantern(F,8.42*s,h-base,49.683,4.868,true,true)
     ;(g.bulbs??=[]).push({x,z,y:h+4.213,old:true,radius:5.412,strength:.929})
     recordPart(g,startPart,x,z,"lamp",g.bulbs.at(-1),h)
   }
 }
 illumination(g,F)
}
