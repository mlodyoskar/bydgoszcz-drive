import {fittedFence} from './fittedFence.js'
// Inowrocławska 11, 85-153 Bydgoszcz. Main block, single-storey
// dispatch wing, masonry gatehouse and two separate bus gate canopies.
import {mass,underside,paving,line,ground,steps,open} from './gorzHistoryLot.js'
import {door} from './gorzHistorySchools.js'
import {markPart} from './fittings.js'
import {coping,elevation,plant,vent} from './hospitals-fabric.js'
import {lettering} from './hospitals-type.js'
import {attachHall,hall} from './gorzHistoryMzkHall.js'
import {attachYard,yard,depot,overhead} from './gorzHistoryMzkYard.js'
const PI=Math.PI,R=PI/2
const azure=0x1b5286,green=0x54866a,cream=0xe6e1d3,sand=0xdfc79e,
 white=0xe5e5dd,zinc=0xb3b4b1,iron=0x4d5659,lead=0x353a3d,red=0xc0312a
const fuel=F=>F.compose(77.796,-56.686,-.02374)
const pumpLanes=[-9.219,-3.073,3.073,9.219]
const front=F=>F.compose(177.44,-116.861,PI-.021)
const east=F=>F.compose(199.163,-111.286,-R-.021)
const gates=[[207.135,5.044],[225.478,5.387]]
const posts=[[212.124,-127.684],[212.371,-130.21],[213.433,-132.534],[215.498,-134.337],[218.081,-135.185]]
function post(g,d,F,x,z){
 if(!g)return line(d,F,x,z,x,z,.066,'słupek')
 let first=g.count,y=ground(d,F,x,z,g.base)
 F.pole(x,y-.025,z,1.121,.053,.049,white,7)
 for(let j=0;j<3;j++)F.pole(x,y+.094+j*.383,z,.164,.057,.057,red,7)
 F.pole(x,y+1.079,z,.037,.057,.011,white,7)
 F.pole(x,y-.021,z,.068,.134,.122,zinc,6)
 markPart(g,first,F,x,z,'post',null,g.base+y)
}
function barrierFence(g,d,F,detail){
 // Chain-link guard fence between the two vehicle lanes.
 let gate=F.compose(216.4,-126.151,-.008)
 fittedFence(g,d,gate,-6.301,0,6.299,0,5,2.097,j=>{
    let u=-6.301+j*2.52,y=ground(d,gate,u,0,g.base)
    gate.box(u,y-.176,0,.084,2.273,.093,zinc)
    if(j===4)gate.box(u+2.52,y-.176,0,.084,2.273,.093,zinc)
    for(let H of [.164,1.017,1.937])gate.box(u+1.26,y+H,0,2.521,.045,.054,iron)
    if(!detail)return
    for(let i=0;i<31;i++){
       let x=.132*i-1.621
       let lo=Math.max(0,-x),hi=Math.min(1.603,2.52-x)
       if(lo>=hi)continue
       for(let s of [-1,1]){
          let U=u+(s===1?x:2.52-x)
          gate.poly([[U+lo*s,y+.211+lo,.032],[U+hi*s,y+.211+hi,.032],[U+hi*s+.011,y+.211+hi,.032],[U+lo*s+.011,y+.211+lo,.032]],0x818b8c)
       }
    }
 },{radius:.063,strength:.64})
}
export function attachMzk(d){
 let F=depot(null),A=fuel(F),b=d.buildings[5748]
 // Conform the simplified height records to the detailed roof elevations.
 for(let [id,h,y] of [[5748,49,69.781],[5749,39,69.788],[5751,47,69.617],[5752,18,69.695],[4764,59,69.815]]){
    d.buildings[id][1]=h
    d.buildings[id].origin=y
 }
 overhead(d,front(F),-21.555,-12.067,21.555,0,69.815,5.9,12.535,-13.513)
 const [x,,z]=F.P(187.953,0,-111.227)
 d.obstacle({x,z,r:.935,y:69.815+12.47,height:13.044,kind:'maszt'})
 b.pass=4.271
 b.supports=[]
 for(let z of pumpLanes){
    let ring=[]
    for(let [u,v] of [[-5.342,-.538],[5.342,-.538],[5.342,.538],[-5.342,.538]]){
       let [X,,Z]=A.P(u,0,z+v)
       ring.push(X,Z)
    }
    b.supports.push([ring])
 }
 for(let [cx,w] of gates){
    overhead(d,F,cx-w,-119.626,cx+w,-107.374,69.788,4.607,5.426)
    for(let x of [cx-w+.343,cx+w-.343]){
       for(let z of [-118.671,-113.5,-108.33])line(d,F,x,z,x,z,.122,'filar')
    }
    let x=cx<216?211.279:221.156
    const [u,,v]=F.P(x,0,-121.37)
    d.obstacle({x:u,z:v,r:.244,kind:'szlaban',height:6.811,fragile:'post',resistance:1.12})
 }
 line(d,front(F),-2.536,1.445,2.536,1.445,1.456,'schody')
 line(d,east(F),-1.397,1.354,1.21,1.354,1.348,'schody')
 open(d,F,273,(x,z)=>x>210&&x<223&&z>-126.551&&z< -125.825)
 barrierFence(null,d,F,false)
 for(let [x,z] of posts)post(null,d,F,x,z)
 attachHall(d)
 attachYard(d)
}
function mast(F,x,y,z,detail){
 // Triangular communication mast at the high point measured in NMPT.
 const A=F.compose(x,z)
 for(let i=0;i<3;i++){
    let B=A.compose(0,0,i*PI*2/3)
    B.pole(0,y,-.883,10.711,.094,.069,iron,7)
    if(!detail)continue
    for(let j=0;j<8;j++){
       let Y=y+1.321*j
       B.tube([0,Y,-.883],[.764,Y,.4415],.036,zinc,4)
       B.tube([0,Y+(j%2?1.321:0),-.883],[.764,Y+(j%2?0:1.321),.4415],.043,zinc,4)
    }
    B.box(0,y+7.343,-1.057,.365,2.43,.217,0xe3e1d6)
    for(let h of [7.634,9.488])B.box(0,y+h,-.945,.193,.094,.442,zinc)
    B.tube([0,y+.024,-4.366],[0,y+6.027,-.883],.021,zinc,4)
 }
 A.pole(0,y+9.482,0,3.456,.061,.03,zinc,6)
 A.pole(0,y+12.917,0,.065,.088,.021,red,6,-28)
}
function stairCanopy(g,A,x,y,w,t){
 A.box(x,y,t*.5,w,.148,t,zinc)
 underside(g,A,x,y,t*.5,w,t,0xa6a7a4)
 A.box(x,y-.034,t,w+.114,.258,.137,green)
 for(let s of [-1,1]){
    let u=x+s*(w*.5-.212)
    A.box(u,.53,t-.17,.13,y-.52,.129,iron)
    A.tube([u,y-.573,t-.17],[u,y,t-.851],.037,iron,4)
 }
}
function office(g,d,F,detail){
 let N=front(F),S=F.compose(177.726,-104.05,-.021),E=east(F),W=F.compose(156.053,-109.724,R-.021)
 let rows=[[1.374,1.746,14,2.204,{head:0}],[5.383,1.74,14,2.204,{head:0}],[9.235,1.74,14,2.204,{head:0}]]
 for(let A of [N,S]){
    elevation(g,A,-21.555,21.555,-.748,12.531,rows,cream,detail)
    for(let i=0;i<4;i++)A.panel(0,-.394+i*.353,.038,43.109,.364,[0x417456,0x528564,0x629173,0x7d9e7f][i])
    for(let u of [-21.437,-14.924,14.924,21.437]){
       A.panel(u,1.011,.029,.22,11.458,sand)
       if(detail)A.pole(u,.193,.146,12.316,.063,.063,zinc,6)
    }
    if(detail)for(let i=0;i<13;i++){
       let x=(i-6)*3.006
       if(i%4===0)A.panel(x,1.153,.024,.423,10.828,sand)
    }
 }
 for(let [A,w] of [[E,12.009],[W,13.473]]){
    elevation(g,A,-w*.5,w*.5,-.781,12.531,[],cream,detail)
    for(let i=0;i<8;i++){
       let band=[0x3c7253,0x578765,0x769975,0x679875,0x78a180,0x86ab8b,0x99b597,0x95bca2][i]
       A.panel(0,-.722+i*.634,.03,w,.636,band,-37,w/5.33,.128)
    }
    let u=A===E?-2.684:2.989
    A.panel(u,4.35,.043,2.152,8.059,sand)
    for(let y of [5.389,9.261]){
       A.box(u,y,.049,1.038,1.721,.155,white)
       A.panel(u,y+.085,.137,.887,1.549,0x3c5159,-21)
       A.box(u,y-.031,.139,1.143,.061,.229,zinc)
    }
 }
 // The broad roof follows the two different end depths of the office.
 N.poly([[-21.548,12.535,0],[21.548,12.535,0],[21.548,12.535,-13.513],[-21.548,12.535,-12.067]],0x818586,53,4.461)
 for(let [A,w] of [[E,12.009],[W,13.473],[N,43.111],[S,43.111]])A.box(0,12.434,0,w+.159,.209,.198,iron)
 mast(F,187.953,12.534,-111.227,detail)
 for(let u of [-17.517,-10.346,-7.378,-2.841,4.413,9.65,14.666,18.126])vent(N,u,12.502,u<0?-3.446:-9.342,.296)
 // Vestibule and stair. The east entrance is raised above the bus lane.
 N.box(0,.271,.194,5.286,3.498,.593,green)
 N.panel(0,.658,.505,4.849,2.811,0x414f58,-22,5)
 door(N,0,.617,.536,2.103,2.659,white)
 steps(g,N,0,.197,5.543,.633,3,1.82)
 stairCanopy(g,N,0,3.676,5.938,2.17)
 N.panel(0,3.706,2.247,5.862,.427,0xffffff,d.gorzLabels.mzk)
 N.panel(-3.199,2.124,.197,.736,.529,0xffffff,d.gorzLabels.no11)
 N.panel(3.128,1.639,.21,.842,.417,0xffffff,d.gorzLabels.adm)
 door(E,0,1.046,.072,1.069,2.148,white)
 steps(g,E,0,.105,2.792,1.052,5,1.002)
 E.pole(-2.082,-.103,.234,11.786,.079,.079,zinc,7)
 E.tube([-2.082,11.676,.234],[-3.344,11.676,.234],.093,zinc,7)
 if(detail)for(let y of [1.343,5.887,9.094])E.tube([-2.08,y,.112],[-2.08,y,.289],.087,iron,5)
 lettering(g,'MZK',u=>[W.compose(u-1.841,0),6.393,.231],5.237,1.847,azure,detail,.089,28)
 W.panel(-1.841,5.341,.143,5.851,.73,0xffffff,d.gorzLabels.depotFull)
 // Dispatch block behind the main office and the lower link between them.
 for(let [x,z,w,t,h,link] of [[169.14,-86.978,50.333,13.865,5.931,false],[171.594,-98.338,6.854,12.395,5.793,true]]){
    let A=F.compose(x,z,-.022)
    for(let [B,q] of [[A.compose(0,t*.5),w],[A.compose(0,-t*.5,PI),w],[A.compose(-w*.5,0,R),t],[A.compose(w*.5,0,-R),t]]){
       let n=Math.max(2,Math.floor(q/3.215))
       elevation(g,B,-q*.5,q*.5,-.774,h,[[1.411,2.118,n,2.207,{head:0}]],cream,detail)
       B.panel(0,-.736,.027,q,1.64,0x81a184)
       if(detail)B.pole(q*.5-.228,-.212,.163,h+.22,.066,.066,zinc,6)
    }
    coping(g,A,0,h,0,w,t,iron)
    if(link)continue
    let B=A.compose(-10.941,t*.5)
    B.box(0,.172,.18,4.116,3.886,.436,0x99ad8f)
    door(B,0,.291,.428,2.148,2.622,white)
    B.panel(0,3.18,.442,2.958,.537,0xffffff,d.gorzLabels.dispatch)
    B.box(0,3.924,.871,4.167,.165,1.716,green)
    if(detail){
       for(let u of [-21.536,-18.484,-6.715,11.721,16.284,19.315])vent(A,u,h,-1.738,.33)
       plant(A,-11.912,h,-1.125,2,true)
    }
 }
 if(!detail)return
 for(let x of [154.3,178.55,199.956])paving(g,d,F,x,-125.776,177.337,-125.738,1.882,50,0xddd9cb,.031)
 paving(g,d,F,177.344,-126.327,177.535,-117.286,3.586,50,0xc5c4ba,.041)
 for(let x of [93.652,96.391,99.13,101.869,104.608,107.347,110.086,112.825,115.564,118.303,121.042,123.781,126.52])paving(g,d,F,x,-112.127,x,-106.771,.105,19,0xe0dccf,.035)
}
function guard(g,d,F,detail){
 let A=F.compose(216.261,-120.314,PI-.006)
 mass(g,A,0,-.61,-1.716,8.919,4.396,3.482,0xe1b499,-30,0x636661,3.414)
 mass(g,A,0,-.623,-10.149,6.072,3.944,17.356,0xd79c86,-30,0x6f7473)
 coping(g,A,0,3.832,-1.716,8.919,3.516,lead)
 A.panel(0,-.277,.044,8.951,1.333,0xcf9185,-30,2.525,.417)
 for(let [B,w,n] of [[A,8.916,2],[A.compose(3.047,-10.642,-R),12.873,4],[A.compose(-3.047,-10.642,R),12.873,4],[A.compose(0,-18.849,PI),6.094,2]]){
    for(let i=0;i<n;i++){
       let x=(i-(n-1)*.5)*(B===A?5.425:w/n),y=B===A?1.881:1.169
       let H=B===A?1.271:1.516
       B.box(x,y,.045,2.192,H,.083,white)
       B.panel(x,y+.066,.102,2.025,H-.124,0x415869,-21,2,2)
       if(detail){
          B.box(x,y+.033,.131,.086,H-.069,.066,white)
          B.box(x,y+.444,.135,2.127,.081,.063,white)
          B.box(x,y-.065,.148,2.304,.083,.176,zinc)
       }
    }
 }
 A.panel(-.45,2.872,.068,1.357,.289,0xffffff,d.gorzLabels.gate)
 A.box(1.002,2.681,.255,.965,.736,.442,white)
 A.disk(1.127,3.029,.489,.288,iron,12)
 if(detail)for(let i=0;i<6;i++)A.panel(1.127,2.807+i*.086,.498,.515,.027,white)
 for(let u of [-3.982,3.982])A.pole(u,.71,.13,3.061,.051,.051,zinc,7)
 barrierFence(g,d,F,detail)
 for(let [x,z] of posts)post(g,d,F,x,z)
 for(let [cx,w] of gates){
    let B=F.compose(cx,-113.5),T=6.126
    for(let s of [-1,1]){
       let x=w*s
       B.poly([[0,5.426,-T],[x,4.754,-T],[x,4.754,T],[0,5.426,T]],0x74484d,-32,4.35)
       B.box(x,4.607,0,.097,.18,T*2+.138,lead)
       for(let z of [-5.171,0,5.17]){
          B.box(s*(w-.343),-.439,z,.14,5.176,.148,lead)
          B.tube([0,5.297,z],[x,4.661,z],.085,lead,4)
          if(detail)B.tube([s*(w-.343),4.063,z],[s*(w-1.256),4.81,z],.06,lead,4)
       }
       if(detail){
          for(let z of [-T,T])B.tube([0,5.401,z],[x,4.734,z],.071,lead,4)
          for(let i=1;i<4;i++)B.box(x*i*.25,5.293-.171*i,0,.081,.112,2*T,iron)
       }
    }
    B.box(0,5.333,0,.111,.14,T*2+.173,lead)
    const first=g.count,X=cx<216?211.279:221.156
    let y=ground(d,F,X,-121.37,g.base)
    F.box(X,y-.141,-121.37,.336,1.281,.451,0xc76228)
    F.box(X,y+.979,-121.37,.429,.229,.441,lead)
    F.pole(X,y+1.115,-121.37,5.696,.046,.043,white,6)
    for(let i=0;i<7;i++)F.pole(X,y+1.254+i*.78,-121.37,.267,.048,.048,red,6)
    if(detail){
       F.box(X,y+1.192,-121.344,.141,.129,.153,0xee9833,-19)
    }
    markPart(g,first,F,X,-121.37,'post',null,g.base+y)
    if(detail){
       for(let i=0;i<9;i++){
          let x=cx+(i-4)*.891
          paving(g,d,F,x,-106.803,x,-104.936,.47,19,0xd1ccbd,.046)
       }
    }
 }
 if(detail){
    let [x,,z]=A.P(.5,0,.351)
    ;(g.bulbs??=[]).push({x,z,y:g.base+3.546,old:false,radius:8.331,strength:.753})
 }
}
function pumpStation(g,d,F,detail){
 let A=fuel(F)
 A.box(0,4.326,0,13.761,.538,24.535,zinc)
 underside(g,A,0,4.326,0,13.761,24.535,0xd0cec7)
 for(let s of [-1,1]){
    A.box(0,4.311,s*12.265,13.868,.602,.119,azure)
    A.box(0,4.288,s*12.331,13.854,.105,.116,red)
    A.box(s*6.885,4.291,0,.131,.598,24.595,azure)
    A.box(s*6.963,4.275,0,.056,.104,24.641,red)
    let B=A.compose(s*6.958,0,-s*R)
    B.panel(0,4.412,.041,6.577,.373,0xffffff,d.gorzLabels.pumps)
 }
 for(let z of pumpLanes){
    A.box(0,-.417,z,10.681,.611,1.072,0x989d9a)
    for(let s of [-1,1]){
       A.box(4.644*s,.13,z,.347,4.27,.47,iron)
       A.box(4.644*s,.115,z,.411,.917,.545,0xf0c838)
       A.box(4.644*s,.411,z,.423,.172,.554,lead)
       let B=A.compose(s*2.187,z,s>0?-R:R)
       B.box(0,.184,0,.851,1.674,1.414,white)
       B.box(0,1.784,0,.941,.266,1.476,azure)
       if(!detail)continue
       for(let i of [-1,1]){
          let C=B.compose(i*.438,0,-i*R)
          C.panel(0,1.074,.042,.838,.496,0x374852,-22)
          C.panel(0,1.184,.053,.566,.227,0x63ac8b,-26)
          for(let j=0;j<4;j++)C.panel(-.227+j*.149,.91,.041,.093,.092,j===3?red:zinc)
          let hose=[[-.447,1.704,.08],[-.551,1.113,.124],[-.683,.604,.193],[-.501,.288,.169],[-.325,.391,.099],[-.28,.914,.099]]
          for(let k=1;k<hose.length;k++)C.tube(hose[k-1],hose[k],.032,lead,6)
       }
    }
 }
 if(detail)for(let x of [-4.33,0,4.33])for(let z of [-6.146,0,6.146]){
    A.box(x,4.19,z,.349,.148,1.816,iron)
    A.box(x,4.164,z,.277,.072,1.733,white,-19)
 }
}
function auxiliary(g,d,F,b,detail){
 if(b.index===5751){
    let A=F.compose(101.692,-86.445,-.022)
    for(let [B,w] of [[A.compose(0,6.281),13.573],[A.compose(0,-6.281,PI),13.573],[A.compose(-6.786,0,R),12.562],[A.compose(6.786,0,-R),12.562]]){
       elevation(g,B,-w/2,w/2,-.626,4.649,[[1.067,1.888,3,3.157,{head:.729}]],cream,detail)
       B.panel(0,-.501,.029,w,1.256,azure)
       B.box(0,3.604,.156,w+.097,.391,.327,azure)
    }
    coping(g,A,0,4.713,0,13.677,12.623,zinc)
    door(A,0,.172,6.354,1.821,2.418,azure)
    if(detail){
       plant(A,1.06,4.705,2.19,1,true)
       A.panel(0,3.648,6.631,6.168,.315,0xffffff,d.gorzLabels.pumps)
    }
 }else if(b.index===5752){
    let A=F.compose(-11.49,-52.168,-.022)
    mass(g,A,0,-.719,0,9.43,2.341,17.76,0xa4a8a2,53,0x4e5659)
    A.box(0,1.62,0,.149,.27,17.78,zinc)
    for(let s of [-1,1])A.box(4.723*s,1.61,0,.197,.193,17.86,zinc)
    if(detail)for(let j=0;j<7;j++)A.box(0,1.62,-8.428+j*2.813,9.46,.083,.107,iron)
 }else{
    let small=b.index===5753,A=small?F.compose(-15.101,-80.366,.429):F.compose(-141.436,108.372,-.028)
    let w=small?4.987:13.008,h=small?3.116:5.174,t=small?6.582:6.314
    mass(g,A,0,-.754,0,w,h+.754,t,small?0xbb8665:0x9ca6aa,small?-30:-32)
    coping(g,A,0,h,0,w,t,iron)
    let B=A.compose(0,-t/2,PI)
    for(let i=0,n=small?1:3;i<n;i++){
       let u=(i-(n-1)*.5)*w/n
       B.panel(u,.133,.038,w/n-.458,h-.414,iron)
       if(detail)for(let j=0;j<7;j++)B.panel(u,.54+j*.221,.059,w/n-.816,.132,zinc)
    }
 }
}
export function mzk(g,d,b,detail){
 let F=depot(g)
 if(b.index===4733||b.index===5750)hall(g,d,b,detail)
 else if(b.index===4764)office(g,d,F,detail)
 else if(b.index===5749)guard(g,d,F,detail)
 else if(b.index===5748)pumpStation(g,d,F,detail)
 else auxiliary(g,d,F,b,detail)
 yard(g,d,b,detail)
}
