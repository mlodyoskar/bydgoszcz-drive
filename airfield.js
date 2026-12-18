import {cafePart} from './cafeFurniture.js'
import {recordPart,markPart} from "./fittings.js"
import {aircraftParking,attachAircraft} from "./apron.js"
import {frame,lay} from './masonry.js'
import {TAU,lerp,clamp} from './util.js'
import {lettering} from './villaText.js'
import {storefront,illuminated,climateRack} from './commercial.js'
import {bench} from './outdoors.js'
import {sprays} from './wood.js'
// Paderewski passenger terminal. Local +z is the kerb, -z the apron.
// The two bows are concentric but cover unequal spans. A ruled barrel
// roof flares out from the 30 m apron front to the 49 m landside façade.
const axis=-.12,level=71.217,hub=g=>frame(g,-170.6,3452,axis)
const cladding=0xe0dcc5,rib=0xbcbeb6,silver=0xd4dcdd,alloy=0x9ca5ae
const frameM=0x44494c,lead=0x677076,pale=0xe7e8e2,blue=0x142f5f,glass=0x477386,coal=0x252c2c
const warm=0xfff5df,port=0x788079
const A=.24255,rad=102.21,rear=57.959,X=1.05,Z=-79.102
const xy=(a,r)=>[X+Math.sin(a)*r,Z+Math.cos(a)*r]
const Q=(a,r,y)=>[X+Math.sin(a)*r,y,Z+Math.cos(a)*r]
const curve=(P,a,r)=>P.compose(...xy(a,r),-a)
function light(g,F,u,y,v,r=4.8,strength=.746){
 const [x,,z]=F.P(u,0,v)
 ;(g.bulbs??=[]).push({x,z,y:y+level,old:false,radius:r,strength})
}
function frameAt(P,x,z,X,Z){
 let S=P.compose((x+X)*.5,(z+Z)*.5,Math.atan2(Z-z,X-x))
 S.w=Math.hypot(X-x,Z-z)
 return S
}
// Section knots approximate the measured top surface with a
// continuously changing radius, a rolled outer edge and a folded soffit.
const section=[
 [56.94,10.43],[56.83,10.607],[56.87,10.99],[57.21,11.548],[57.978,12.121],
 [59.442,12.734],[61.781,13.167],[64.446,13.577],[68.347,14.064],[73.04,14.713],
 [78.041,15.419],[82.669,16.023],[86.864,16.58],[89.42,16.89],
 [91.459,16.95],[93.046,16.808],[94.815,16.454],[96.3,15.984],
 [97.684,15.318],[98.942,14.471],[100.182,13.476],[101.292,12.309],
 [102.414,10.859],[103.182,9.685],[103.323,9.147],[103.274,8.802],[103.115,8.488],[102.968,8.399]
]
function roof(g,P,detail){
 let N=detail?72:22
 const T=P.tube, edge=P.poly
 for(let j=0;j<N;j++){
   let a=(2*j/N-1)*A,b=(2*(j+1)/N-1)*A
   for(let i=1;i<section.length;i++){
     let [r,y]=section[i-1],[R,Y]=section[i]
     let p=Q(a,r,y),q=Q(b,r,y),u=Q(b,R,Y),v=Q(a,R,Y)
     let m=i<3||i>23?alloy:j%5===1?silver:j%7===0?0xc1ccce:0xc9d2d6
     g.quad(P.P(...p),P.P(...q),P.P(...u),P.P(...v),-25,m,.405,Math.hypot(Y-y,R-r)/3)
     if(detail){
       if(i>=3&&i<=23)T(p,v,.027,lead,4)
       if(i===4||i===15||i===21||i===24)T(p,q,.053,alloy,4)
       if(i%4===0){
         T(Q(a,r,y-.281),Q(b,r,y-.281),.094,lead,4)
         if(j%6===0)T(Q(a,r,y-.228),Q(a,R,Y-.901),.048,lead,4)
       }
     }
   }
   for(let end of [0,section.length-1]){
      const [r,y]=section[end],rou=end?r-2.216:r+2.329
      edge([Q(a,r,y),Q(b,r,y),Q(b,rou,y-.093),Q(a,rou,y-.093)],silver)
   }
 }
 for(let s of [-1,1]){
    let a=A*s
    for(let i=1;i<section.length;i++){
       let [r,y]=section[i-1],[R,Y]=section[i]
       const L=(a,r,y)=>P.P(...Q(a,r,y))
       g.quad(L(a,r,y),L(a,R,Y),L(a,R,Y-.416),L(a,r,y-.416),19,pale)
       if(R>r+.001&&r>57.3)g.quad(L(a,r,y-.418),L(a,R,Y-.418),L(a,R,8.07),L(a,r,8.07),-22,glass,(R-r)/1.8,2)
       T(Q(a,r,y),Q(a,R,Y),.047,pale,4)
       if(detail&&i>4&&i<23){
          T(Q(a,r,8.755),Q(a,r,y-.311),.076,lead,5)
          T(Q(a,r,9.501),Q(a,R,Y-.413),.069,alloy,5)
       }
    }
 }
 // Seven saw-tooth roof lights over the ticket hall.
 for(let j=-3;j<=3;j++){
   let x=1.081+j*2.636,y=16.78,z=11.94
   P.relief([[x-1.339,y-.444],[x+1.339,y-.444],[x+1.31,y+.12],[x,y+1.087],[x-1.31,y+.12]],z+2.483,z-3.984,0x899eaa,-21)
   for(let s of [-1,1])P.poly([[x,y+1.101,z+2.528],[x+1.39*s,y+.078,z+2.528],[x+1.39*s,y+.078,z-4.183],[x,y+1.101,z-4.183]],0xbcc4c6,-25)
   if(detail)for(let k=0;k<8;k++)T([x,y+1.122,z+2.461-k*.934],[x+1.32,y+.119,z+2.461-k*.934],.032,lead,4)
 }
}
function checkin(g,P,detail){
 let {box}=P
 box(1.233,-.375,-2.682,28.165,14.039,6.182,0x857a63,-37)
 box(.621,-.124,10.277,34.016,.226,21.687,0xa59b8c,53)
 box(.621,-.108,-10.606,27.671,.517,20.874,0x9b988e,53)
 for(let s of [-1,1]){
   let z=s>0?14.331:-13.213
   box(1.091,4.538,z,29.073,.367,9.848,lead)
   box(1.091,4.901,z,29.042,.059,9.798,0x948170)
   if(!detail)continue
   box(1.091,6.146,z+s*4.723,28.889,.077,.066,alloy)
   for(let i=-9;i<=9;i++)box(1.091+1.59*i,4.959,z+s*4.723,.048,1.173,.049,lead)
   for(let i=-4;i<=4;i++){
      let x=1.119+i*3.073
      box(x,.133,z-1.722*s,2.788,1.157,1.248,0x8e8d88)
      box(x,.166,z-.956*s,2.638,.81,.389,i%2?blue:frameM)
      box(x,1.252,z-1.443*s,2.731,.133,1.644,0xd3cdbf)
      box(x,2.805,z-1.384*s,1.995,.887,.111,blue)
      box(x,3.368,z-1.312*s,1.522,.078,.099,0xbbd8ff,-20)
      for(let j=0;j<3;j++)box(x+.081,2.941+j*.121,z-1.31*s,1.529-.11*j,.021,.106,pale)
      box(x,3.614,z-1.383*s,.053,1,.053,lead)
      box(x,4.349,z+1.39*s,2.291,.07,.217,warm,-20)
      box(x,8.228,z+1.386*s,2.244,.093,.438,warm,-20)
      P.pole(x,.21,z-3.934*s,8.367,.172,.181,cladding,7)
   }
 }
 if(!detail)return
 for(let x of [-16.871,-13.125,14.153,17.672])bench(P.compose(x,19.293),true,2.817,lead)
 for(let x of [-10.063,10.614]){
   for(let k=0;k<5;k++)for(let q=0;q<2;q++){
     let u=x+q*1.633,z=13.684+k*1.178
     P.pole(u,.17,z,.904,.027,.027,alloy,5)
     P.pole(u,.121,z,.067,.153,.127,lead,7)
     if(k)box(u,.869,z-.588,.039,.096,1.154,blue)
   }
 }
}
function visor(g,P,detail){
 const {box,tube}=P
 // Suspended translucent entrance canopy follows the face. Its steel
 // joists and diagonal ties are separate from the roof and the glazing.
 const r0=101.29,r1=107.571,y=4.676,B=.1423,N=20
 for(let k=0;k<N;k++){
    let a=.009+B*(2*k/N-1),b=.009+B*(2*(k+1)/N-1)
    let L=Q(a,r0,y),R=Q(b,r0,y),A=Q(a,r1,y+.036),C=Q(b,r1,y+.036)
    if(detail&&g.panes){
       const sheets=g.panes
       sheets.base=level;sheets.drape=null
       sheets.quad(P.P(...L),P.P(...R),P.P(...C),P.P(...A),19,0xa1b7c5)
    }else P.poly([L,R,C,A],0xe2e1da,53)
    let E=frameAt(P,...xy(a,r1),...xy(b,r1))
    E.box(0,y-.024,0,E.w+.018,.349,.19,alloy,-25)
    E.box(0,y+.283,.088,E.w+.007,.052,.04,pale)
    for(let t of [a,b])tube(Q(t,r0,y-.029),Q(t,r1,y-.033),.085,frameM,4)
    if(!detail)continue
    for(let j=1;j<=4;j++)tube(Q(a,r0+j*1.281,y),Q(b,r0+j*1.281,y),.038,lead,4)
    if(k%2===0)tube(Q(a,r0+.87,y-.114),Q(a,r0+2.907,y-.102),.039,whiteLamp,5)
 }
 for(let a of [-.107,-.048,.068,.126]){
   let E=curve(P,a,102.143),H=12.719-Math.abs(a)*12.81
   E.box(0,-.418,.162,1.707,H,1.738,cladding)
   E.box(0,H-.418,.162,1.864,.152,1.861,pale)
   for(let s of [-1,1]){
     E.box(s*.799,.012,1.018,.133,H-.357,.181,silver,-25)
     E.box(s*.641,.16,1.061,.042,H-.648,.138,lead)
   }
   if(detail){
     for(let v=.826;v<H-.526;v+=.763)E.box(0,v,1.043,1.596,.021,.012,0x71706e)
     for(let s of [-1,1])E.tube([.628*s,8.186,1.09],[s*.593,y+.271,5.171],.037,alloy)
     light(g,E,.141,4.347,1.725,5.653,.681)
   }
 }
 const letters=curve(P,.009,104.022)
 for(let v of [8.463,10.139])letters.box(0,v,-.247,18.897,.112,.233,lead)
 lettering(g,letters,"BYDGOSZCZ",0,8.368,-.106,1.874,0xd9d8d1,.227,0x393c43,-25,19.683)
 if(detail)for(let x of [-8,-4,0,4,8]){
   letters.box(x,8.228,-.72,.094,2.1,1.013,lead)
   letters.box(x,4.463,2.694,1.821,.066,.094,warm,-20)
 }
}
const whiteLamp=0xfff2d5
function glazing(g,P,detail){
 // Mullions lie on the surveyed arcs, while automatic gates sit in their own 
 // frames with a vestibule between two rows of sliding doors.
 for(let s of [-1,1]){
    let n=s>0?32:20,r=s>0?rad:rear,y=s>0?8.966:10.736
    for(let i=0;i<n;i++){
       let a=A*(2*i/n-1)*s,b=A*(2*(i+1)/n-1)*s
       let E=frameAt(P,...xy(a,r),...xy(b,r))
       E.box(0,-.685,-.043,E.w+.028,.823,.31,lead)
       storefront(g,E,0,.135,0,E.w+.007,y-.135,detail,{frame:frameM,glass:s>0?0x2d595f:0x507578,cols:1,rows:s>0?4:5})
       if(detail){
          E.box(0,4.433,-.848,E.w+.028,.263,1.574,lead)
          E.box(0,4.723,-.85,E.w+.03,.129,1.584,0x93938a)
          E.box(0,8.314,-.739,E.w+.03,.288,1.337,frameM)
          if(s>0)for(let k=0;k<6;k++)E.box((k-2.5)*.216,1.285,.056,.075,.092,.012,pale)
       }
       if(s<0&&!(i%4)){
          const L=curve(P,a,r)
          L.pole(0,-.23,-.711,10.994,.19,.19,lead,9)
          L.pole(0,-.23,-.711,1,.229,.211,silver,8)
          L.tube([0,8.995,-.717],[0,10.522,-1.38],.101,frameM,5)
          if(detail)for(let t of [-1,1])L.tube([0,8.981,-.612],[1.317*t,10.49,-.844],.069,lead,4)
       }
    }
 }
 for(let s of [-1,1]){
    let a=s>0?.097:-.077
    const E=curve(P,a,rad+.162),{box}=E
    box(0,.034,-1.58,4.447,.127,3.737,alloy)
    box(0,2.644,-1.087,4.614,.271,3.195,lead)
    box(0,2.918,.128,4.271,.056,.496,silver)
    for(let k of [-1.987,-1.091,1.091,1.987])box(k,.12,.031,.087,2.523,.218,lead)
    box(0,.14,.006,.062,2.473,.151,frameM)
    illuminated(g,E,s>0?"PRZYLOTY":"ODLOTY",0,3.071,.184,3.581,.702,pale,blue,detail,.028)
    if(!detail)continue
    for(let k of [-2.025,2.025])box(k,.073,-1.642,.104,2.739,3.312,glass,-22)
    storefront(g,E,0,.146,-3.067,4.008,2.66,true,{cols:4,rows:1})
    for(let j of [-1,1]){
       box(j*.56,.908,.098,.997,.068,.018,warm,-19)
       box(j*1.892,.145,.154,.086,2.484,.149,alloy,-25)
    }
    E.pole(0,2.551,.392,.179,.119,.078,coal,7)
    for(let q=0;q<2;q++){
       let F=curve(P,(.121+s*.007)*(q?1:-1),103.485)
       F.pole(0,.08,0,.159,.299,.309,coal)
       F.pole(0,.191,0,.719,.313,.309,lead,13,-25)
       F.pole(0,.91,0,.04,.241,.266,coal,9)
    }
 }
 // Name in reverse orientation on the apron side.
 const W=P.compose(1.047,-23.249,Math.PI)
 W.box(0,10.532,-.988,20.53,.189,1.786,frameM)
 W.box(0,12.049,-1.136,20.53,.129,2.171,lead)
 lettering(g,W,"BYDGOSZCZ",0,10.383,.046,1.824,silver,.23,lead,-25,19.594)
}
function cladded(F,x,y,w,h,detail,m=cladding,z=.033,sub=1.332){
 const {box}=F
 box(x,y,z-.111,w+.014,h,.264,m)
 if(!detail)return
 let cols=Math.ceil(w/sub),rows=Math.ceil(h/.875)
 for(let i=1;i<cols;i++)box(x+(i/cols-.5)*w,y,z+.03,.016,h,.016,0x777b76)
 for(let j=1;j<rows;j++)box(x,y+h*j/rows,z+.031,w,.014,.017,0x727770)
}
function wing(g,P,outline,detail,h,short=false){
 let body=outline.map(([x,z])=>[x,h-.197,z])
 P.poly(body,0x989d99,53,4.26)
 for(let j=0;j<outline.length;j++){
    const [x,z]=outline[j],[X,Z]=outline[(j+1)%outline.length]
    const F=frameAt(P,x,z,X,Z),{w,box,panel}=F
    box(0,-.896,0,w+.047,1.396,.327,lead)
    box(0,h-.245,0,w+.17,.257,.368,silver,-25)
    box(0,h-.291,0,w+.041,.055,.285,lead)
    if(w<4.948){
       cladded(F,0,.50,w,h-.766,detail,j%2?silver:cladding)
       continue
    }
    if(!short&&j===0){
       // Full height end atrium, with return walls, projecting columns and 
       // three-quarter cylinders at the hinge points between the halls.
       const sign=Math.sign(x+X)
       let corner=w*.5,wx=7.31,gw=10.36,ix=sign*(wx-corner+gw*.5)
       let l=sign*(wx+gw-corner),W=w-wx-gw
       cladded(F,sign*(wx*.5-corner),-.289,wx,h+.017,detail)
       box(ix,-.305,-3.207,gw+.469,h-.017,.216,port)
       for(let sx of [-1,1]){
          box(ix+(gw*.5-.033)*sx,.087,-1.741,.177,h-.09,3.629,0x839090)
          box(ix,4.37,-1.517,gw,.186,3.519,0x7d7a72)
       }
       if(detail)for(let k=-2;k<=2;k++){
           box(ix+k*1.954,8.084,-1.409,1.586,.097,.192,warm,-19)
           box(ix+k*1.954,4.147,-1.409,1.586,.064,.209,warm,-19)
           for(let y of [0,4.63])box(ix+k*1.954,y+.68,-2.131,1.201,1.955,.26,k%2?0xa88152:0x4e5e5e)
       }
       storefront(g,F,ix,.29,0,gw,h-.551,detail,{frame:frameM,glass:0x346168,cols:7,rows:5})
       const xi=l+sign*W*.5
       for(let [b,t] of [[.43,.852],[3.214,5.627],[7.887,h-.223]])cladded(F,xi,b,W,t-b,detail)
       for(let [b,t] of [[.849,3.216],[5.614,7.89]]){
          panel(xi,b,-.042,W,t-b,0x3a565a,-21,Math.floor(W/1.39),1)
          for(let n=0,N=Math.ceil(W/1.46);n<=N;n++)box(xi+W*(n/N-.5),b,-.021,.067,t-b,.132,lead)
       }
       for(let u of [-corner,corner,ix-sign*gw*.5]){
          F.pole(u,-.319,0,h+.591,.467,.467,silver,detail?17:8,-25)
          F.pole(u,h+.248,0,.076,.492,.492,lead,detail?16:7)
       }
       continue
    }
    let num=Math.max(2,Math.round(w/1.53))
    for(let [y,t] of (short?[[.382,1.056],[3.114,h-.279]]:[[.407,.872],[3.177,5.693],[7.87,h-.262]]))cladded(F,0,y,w,t-y,detail)
    for(let [y,t] of (short?[[1.039,3.116]]:[[.866,3.198],[5.677,7.884]])){
       panel(0,y,-.023,w,t-y,0x344c51,-21,num,1)
       for(let i=0;i<=num;i++){
          let x=w*(i/num-.5)
          if(i<num&&i%7===0&&w>10.23)box(x+w/(num*2),y,.042,w/num,t-y,.163,cladding)
          box(x,y,-.015,.057,t-y,.177,frameM)
       }
       box(0,t-.039,.041,w,.076,.236,alloy)
    }
    if(detail&&short&&w>9.2){
       box(.215,-.097,.099,3.05,3.278,.08,coal)
       for(let s of [-1,1])box(.214+.758*s,.065,.148,1.411,2.707,.178,0x374242,-21)
       box(.227,3.042,.668,3.456,.162,1.829,lead)
       for(let x of [-.78,1.187])box(x,2.933,.723,1.046,.058,.075,warm,-20)
    }
 }
}
function wings(g,P,detail){
  wing(g,P,[[-55.698,-6.703],[-32.741,16.01],[-29.644,17.92],[-23.05,17.544],[-15.432,-11.72],[-33.11,-11.8],[-36.39,-15.256],[-41.184,-19.83]],detail,9.938)
  wing(g,P,[[34.501,16.006],[57.255,-6.786],[43.86,-20.47],[34.506,-11.563],[18.532,-11.537],[24.362,18.49],[30.929,18.079]],detail,9.942)
  wing(g,P,[[-40.872,-19.6],[-33,-11.707],[-15.77,-11.73],[-13.733,-21.197],[-21.064,-25.378],[-35.31,-25.656]],detail,4.684,true)
  wing(g,P,[[15.017,-21.744],[18.604,-11.557],[34.576,-11.451],[42.598,-19.57],[38.426,-24.239],[20.842,-24.399],[18.826,-25.872]],detail,4.892,true)
  for(let s of [-1,1]){
     let H=s<0?10.968:11.264,x=s<0?-29.551:31.387
     let E=P.compose(x,17.337,-s*.792)
     E.box(0,-.509,-.528,6.077,H+.44,6.84,cladding)
     E.box(0,H-.166,-.53,6.196,.29,6.978,alloy)
     E.box(0,H+.123,-.53,5.716,.029,6.562,port)
     for(let q=0;q<4;q++){
       let F=E.compose(0,-.528,q*Math.PI*.5)
       cladded(F,0,-.223,q%2?6.772:6.115,H+.126,detail,cladding,q%2?3.104:3.458)
       F.pole(q%2?3.177:2.923,-.351,q%2?2.797:3.232,H+.63,.462,.462,silver,detail?16:7,-25)
     }
     let L=curve(P,s*.24274,101.978)
     L.pole(0,-.18,0,11.284,.717,.717,silver,detail?22:8,-25)
     L.pole(0,11.06,0,.071,.755,.755,lead,12)
     if(detail){
       for(let i=0;i<20;i++)L.pole(Math.sin(i*.314)*.701,-.031,Math.cos(i*.314)*.706,11.001,.032,.032,alloy,4)
       let F=E.compose(-s*.257,2.99)
       illuminated(g,F,s<0?"LOTY":"WYNAJEM",0,4.258,.584,4.219,1.603,0xffd758,blue,true)
       for(let j=0;j<4;j++)F.box(0,3.964-j*.183,.603,4.147-.218*j,.077,.231,j===1?blue:alloy)
       for(let i=-1;i<=1;i++)climateRack(P,1+s*30,9.85,i*3.707+.161,detail,.735)
     }
  }
}
function control(g,P,detail){
 const L=P.compose(-46.676,-13.528,-Math.PI*.25)
 const {box,pole,tube}=L,h=14.796,top=19.527
 box(0,-.478,0,7.596,h+.459,7.59,port)
 for(let i=0;i<4;i++){
    const F=L.compose(0,0,i*Math.PI*.5)
    cladded(F,0,-.186,7.671,h+.179,detail,cladding,3.813,1.083)
    F.pole(-3.678,-.329,3.717,h+.638,.353,.353,silver,detail?14:7,-25)
    for(let j=0;j<3;j++){
       if(!j&&i!==1)continue
       const y=2.451+j*4.615,u=i===1?.573:-.771
       F.box(u,y,3.881,3.116,1.817,.123,lead)
       F.panel(u,y+.08,3.949,2.966,1.665,0x32565d,-21,3,1)
       for(let s of [-1,1])F.box(u+s*.486,y+.041,3.957,.056,1.699,.062,frameM)
       F.box(u,y-.028,3.914,3.199,.113,.342,alloy)
    }
 }
 const arc=[]
 for(let i=0;i<4;i++){
    let x=i===0||i===3?-3.457:3.457,z=i<2?3.457:-3.457
    for(let j=0;j<=4;j++){
      let a=(-1+i+j*.25)*Math.PI*.5
      arc.push([x+.862*Math.sin(a),z+.862*Math.cos(a)])
    }
 }
 for(let i=0;i<arc.length;i++){
    let S=frameAt(L,...arc[i],...arc[(i+1)%arc.length])
    S.box(0,h-.177,-.141,S.w+.036,.272,.449,frameM)
    S.box(0,top-.074,-.134,S.w+.046,.162,.443,lead)
    if(S.w>1)storefront(g,S,0,h+.067,0,S.w,top-h-.123,detail,{frame:frameM,glass:0x275659,cols:6,rows:2})
    else S.panel(0,h+.031,.023,S.w+.016,top-h-.074,0x3a6067,-21)
    S.box(0,h+.89,0,S.w+.023,.074,.107,frameM)
    S.box(0,h+3.89,0,S.w+.023,.055,.107,frameM)
 }
 for(let [y,m] of [[h-.14,lead],[h+.082,port],[top,0x858d87]])L.poly(arc.map(([x,z])=>[x,y,z]),m)
 box(0,h+.058,0,4.364,4.693,4.202,frameM)
 if(detail){
    for(let i=0;i<4;i++){
       let S=L.compose(0,0,i*Math.PI*.5)
       S.box(0,h+.181,3.648,5.984,.897,.832,lead)
       for(let j=-2;j<=2;j++){
          S.box(j*1.127,h+1.388,3.739,.812,.551,.15,coal)
          S.box(j*1.127,h+1.397,3.822,.72,.489,.073,0x447081,-19)
          S.box(j*1.127,h+1.029,3.745,.106,.406,.118,port)
       }
       S.box(0,h+4.627,3.011,4.682,.047,.271,0xffdb9c,-20)
    }
 }
 for(let [x,z,rise] of [[-2.394,-1.543,4.927],[2.539,.466,4.082],[-.937,2.842,1.659]]){
    pole(x,top,z,.316,.376,.326,lead,8)
    pole(x,top+.141,z,rise,.093,.027,frameM,7)
    pole(x,top+rise,z,.182,.087,.067,0xee4433,6,-20)
    if(!detail)continue
    for(let j of [-1,1]){
       tube([x,top+rise*.655,z],[x+j*1.592,top,z+j],.021,alloy,4)
       tube([x,top+rise*.736,z],[x+j*.49,top+rise*.736,z],.024,frameM,5)
       pole(x+j*.486,top+rise*.647,z,.637,.032,.025,alloy,5)
    }
 }
}
const posts=[-13.462,-11.598,-9.821,-5.015,-3.22,-1.429,.349,2.138,3.918,5.71,7.498,9.276,13.191,14.971]
const forecourtSeats=[-18.881,19.689]
const baggageTrucks=Array.from({length:5},(_,i)=>4.426+i*.573)
function court(g,P,detail,d,f){
 // Passenger drop-off apron, wheels on luggage trolleys and bollards.
 const p=(u,v)=>{let [x,,z]=P.P(u,0,v);return [x,z]}
 const above=(x,z)=>d.drawY(...p(x,z))-level
 const rake=(x,z,X,Z,w,h=.042,t=50,m=0xd7d3c7)=>lay(g,d,...p(x,z),...p(X,Z),w,h,t,m,3.448,detail?1.13:2.144)
 rake(-22.8,24.235,23.919,24.229,6.811)
 rake(-53.581,-1.303,-31.068,21.138,4.057)
 rake(33.377,20.216,58.471,-4.615,4.237)
 rake(-24.299,21.361,-31.507,19.676,4.846)
 rake(24.172,21.151,33.983,19.781,4.728)
 for(let x of posts){
    const first=g.count
    const z=25.898-.00363*(x-1.11)**2,Y=above(x,z)
    P.pole(x,Y,z,.863,.081,.082,lead,8,-25)
    if(detail){
       P.pole(x,Y+.704,z,.059,.085,.085,silver,8)
       P.pole(x,Y+.855,z,.034,.081,.043,pale,8)
       P.pole(x,Y,z,.123,.119,.105,frameM,8)
    }
    markPart(g,first,P,x,z,"post",null,g.base+Y)
 }
 for(const x of forecourtSeats){
   const z=23.321,L=P.compose(x,z,-x*.009),first=g.count
   g.base=level+above(x,z)+.041
   bench(L,detail,3.412,lead)
   markPart(g,first,L,0,0,"bench")
   const pot=g.count,[X,,Z]=L.P(2.621,0,0)
   g.base=d.drawY(X,Z)+.041
   L.box(2.621,0,0,1.281,.683,1.262,0x988b7e,-34)
   L.box(2.621,.679,0,1.169,.048,1.171,0x504537)
   markPart(g,pot,L,2.621,0,"planter")
   if(f&&detail){
     const leaves=f.count
     sprays(f,X,g.base+.629,Z,1.48,1.394,4,0xabbe7e)
     markPart(f,leaves,L,2.621,0,"planter",null,g.base)
   }
   g.base=level
 }
 if(!detail)return
 for(const x of baggageTrucks){
    const first=g.count,z=23.714,y=above(x,z)+.086
    let F=P.compose(x,z,-.087)
    F.box(0,y+.112,0,.936,.063,.583,alloy,-25)
    F.box(0,y+.682,0,.83,.051,.568,alloy,-25)
    for(let s of [-1,1]){
      F.tube([-.396,y+.098,s*.251],[.392,y+.897,s*.251],.032,lead)
      F.tube([.423,y+.088,s*.25],[.114,y+.677,s*.25],.025,lead)
      for(let u of [-.358,.382])F.tube([u,y,s*.181],[u,y,s*.263],.079,coal,7)
    }
    F.box(.348,y+.844,0,.072,.089,.571,blue)
    markPart(g,first,F,0,0,"rack",null,g.base+y)
 }
}
const ids=new Set([1855,1856,32,37474,37475,37476])
export function terminal(g,shade,d,b,detail,f){
 if(!ids.has(b.index))return false
 if(b.index!==1855)return true
 const P=hub(g)
 g.base=level
 roof(g,P,detail)
 glazing(g,P,detail)
 checkin(g,P,detail)
 visor(g,P,detail)
 wings(g,P,detail)
 control(g,P,detail)
 court(g,P,detail,d,f)
 aircraftParking(g,P,d,detail)
 return true
}
export function attachAirfield(d){
 const P=hub(null)
 attachAircraft(d,P)
 for(const x of forecourtSeats){
   const L=P.compose(x,23.321,-x*.009)
   cafePart(d,L,"bench",.264,.914,1.459,"ławka")
   cafePart(d,L.compose(2.621,0),"planter",.642,2.038,0,"donica",1.17)
 }
 for(const x of baggageTrucks)cafePart(d,P.compose(x,23.714,-.087),"rack",.278,.976,.177,"wózek",.21)
 for(let u of posts){
   let [x,,z]=P.P(u,0,25.898-.00363*(u-1.11)**2)
   d.obstacle({x,z,r:.089,kind:"słupek"})
 }
}
