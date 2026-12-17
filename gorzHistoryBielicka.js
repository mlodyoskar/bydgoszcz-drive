// Stokrotka. The side service entrance faces the small hardstand on the
// north. The lower main door, curved canopy and path all face Bielicka.
import {frame} from './masonry.js'
import {openwork,each} from './gdanska-stone.js'
import {elevation} from './hospitals-fabric.js'
import {bush} from './wood.js'
import {line,open,paving,mass,underside} from './gorzHistoryLot.js'
import {overhead,surfacePatch} from './gorzHistoryMzkYard.js'
import {pipe,bars} from './gorzHistoryOutdoors.js'
import {schoolFence,door} from './gorzHistorySchools.js'
import {borderPath,planter,net,slide,chalk} from './gorzHistoryKids.js'
const school=g=>frame(g,-550,1565,1.54460)
const L=-11.313,U=11.571,V=5.978,Z=-4.781,base=70.245,H=9.431,R=Math.PI*.5
const shell=0xe0ded6,rose=0xb06a5d,wine=0x90554c,zinc=0x9ea0a0,white=0xe9e5e2,coal=0x46443d,green=0x4b6246
const fences=[
 [-26,13,-19.836,12.974],[-14.471,12.939,-.789,12.888],[1.047,12.848,23.707,12.632],
 [-25.822,-7.698,-.7,-7.107],[-.7,-7.107,24.402,-6.69]
]
const garden=g=>g.compose(17.588,2.214,-.951)
export function attachBielicka(d){
 const F=school(null),b=d.buildings[4557]
 b.origin=base;b[1]=H*10
 overhead(d,F,-1.291,V,1.557,7.939,base,2.635,3.027)
 overhead(d,F,-1.386,-6.73,1.869,-4.51,base,2.351,8.243)
 open(d,F,43,(u,v)=>u>-26.25&&u<24.528&&(Math.abs(v-12.883)<.372||Math.abs(v+7.128)<.818))
 for(let a of fences)line(d,F,...a,.062)
 line(d,F,-1.063,6.617,1.154,6.617,.537,'stopień')
 line(d,F,-1.249,-5.627,1.783,-5.627,.72,'schody')
 line(d,F,-1.773,7.055,-1.773,7.055,.221,'donica')
 line(d,F,3.238,7.791,3.238,7.791,.235,'donica')
 line(d,F,24.386,-6.671,23.707,12.632,.066)
 slide(null,d,garden(F),0,0)
 net(null,d,F,20.155,-4.083)
 surfacePatch(d,F,[-19.972,13.553,-19.739,1.544,-11.241,.727,-11.135,12.921,-14.359,13.276,-14.438,15.791,-19.894,15.803],'#00ff00')
}
function canopy(g,A,detail){
 if(!detail){A.box(.14,2.77,.948,2.92,.109,1.899,zinc);return}
 let p=(x,z)=>[x+.133,3.058-.141*x*x-.018*z,z]
 for(let j=0;j<10;j++){
    let a=(j-5)*.291,b=a+.291
    let q=[p(a,.058),p(b,.058),p(b,2.034),p(a,2.034)]
    if(detail&&g.panes)g.panes.quad(...q.map(t=>A.P(...t)),19,0xc0caca)
    else A.poly(q,0xb7bdbe)
    for(let v of [.059,2.047])A.tube(p(a,v),p(b,v),.036,zinc,5)
 }
 for(let s of [-1,1]){
    let u=.139+s*1.436
    A.tube([u,2.773,.061],[u,2.748,2.051],.047,coal,7)
    A.tube([u,2.063,.118],[u,2.712,1.361],.039,coal,6)
    A.box(u,1.951,.057,.127,.301,.148,wine)
 }
}
function face(g,d,F,detail){
 const A=F.compose(0,V),W=openwork(g,A,detail)
 const windows=[[-9.221,1.617],[-6.018,1.617],[-3.319,1.596],[-1.438,.55],[1.667,.561],[3.723,1.513],[6.951,1.593],[9.932,1.527]]
 for(let [i,[x,w]] of windows.entries()){
    for(let j=0;j<3;j++){
       let y=.898+2.982*j,h=j===0?1.509:1.55
       W.recess(x,y,w,h,{depth:.204,columns:w<1?1:2,trans:0,edge:0,rim:wine,frame:!j?0x794f46:white,shadow:0xa8a299,bar:.055})
       if(detail){
          A.box(x,y-.07,.035,w+.159,.068,.181,wine)
          if(!j&&[4,5,7].includes(i))bars(A,x,y,-.066,w,h,0x563e32)
          if(!j&&[1,2,6].includes(i))chalk(A,x,y,-.121,w,i)
          if(j===1&&i===5)A.panel(x,y+.885,-.141,w-.118,.569,0xc5c0b9)
       }
    }
 }
 W.recess(.121,.126,1.334,2.357,{depth:.369,columns:1,trans:.82,frame:white,rim:shell,shadow:0xc2b7af,edge:0,bar:.117})
 W.wall(L,U,-.903,H,shell)
 for(let [l,r] of [[L,-.611],[.858,U]])A.panel((l+r)*.5,-.854,.028,r-l,1.319,rose,-37,(r-l)/3.432,.338)
 A.box(.13,.01,.606,2.14,.161,1.453,0xa69b8c)
 for(let s of [-1,1]){
   A.box(.138+s*.914,-.154,.072,.237,3.34,.218,wine)
   A.tube([.138+s*1.022,3.158,.048],[.138,3.471,.113],.134,rose,4)
 }
 A.panel(.122,.196,-.298,1.169,.745,white)
 A.panel(.118,1.212,-.268,.912,.088,white)
 A.panel(.113,2.617,.044,1.452,.454,0xffffff,d.gorzLabels.daisy)
 canopy(g,A,detail)
 if(!detail)return
 A.box(.289,.153,.391,1.227,.034,.66,0x59504c)
 A.box(.651,1.082,-.231,.029,.352,.141,coal)
 A.box(-1.378,2.55,.069,1.08,.347,.082,rose)
 A.panel(-1.378,2.56,.126,1.049,.318,0xffffff,d.gorzLabels.p70)
 A.box(-.794,2.133,.176,.346,.432,.184,white)
 A.panel(-.794,2.142,.278,.324,.344,0xffffff,d.gorzLabels.fortyone)
 A.pole(-.803,2.419,.235,.127,.054,.091,coal,7)
 A.pole(-.803,2.545,.235,.177,.092,.121,0xffdb94,8,-19)
 A.pole(-.803,2.714,.235,.099,.156,.016,coal,8)
 A.panel(-1.322,1.872,.129,.143,.276,0x393e3d)
 for(let x of [-10.853,4.994])pipe(A,x,H,.243,.12,0xcac6b9)
 for(let y of [2.95,6.047])A.box(.122,y,-.044,.57,.147,.089,shell)
}
function wings(g,F,detail){
 for(let sign of [-1,1]){
    let A=F.compose(sign<0?L:U,sign<0?Z:V,-sign*R)
    const W=openwork(g,A,detail)
    for(let u of [2.156,5.431,8.668])for(let n=0;n<3;n++){
       if(sign<0&&u===8.668&&n===0)continue
       let y=.898+n*2.982
       W.recess(u,y,1.566,1.525,{frame:!n?wine:white,trans:0,edge:0,depth:.195,shadow:0xb1a79a})
       if(detail)A.box(u,y-.074,.058,1.703,.074,.177,wine)
    }
    W.wall(0,V-Z,-1.03,H-.172,shell)
    A.poly([[0,H-.182,0],[V-Z,H-.182,0],[sign<0?V-Z:0,H,.0]],shell,-37)
    A.panel((V-Z)*.5,-.894,.026,V-Z,1.353,rose,-37,3,.472)
    if(sign<0){
       door(A,8.664,.197,.082,1.45,2.267,wine)
       A.box(8.669,2.431,.561,1.955,.109,1.259,0xa9a59e)
       underside(g,A,8.669,2.426,.561,1.955,1.261)
    }
 }
 let A=F.compose(0,Z,Math.PI)
 elevation(g,A,-U,-1.255,-1.061,H-.188,[0,1,2].map(j=>[.89+2.982*j,1.571,3,1.814,{head:0}]),shell,detail)
 elevation(g,A,1.164,-L,-1.061,H-.188,[0,1,2].map(j=>[.89+2.982*j,1.571,3,1.814,{head:0}]),shell,detail)
 A.panel(0,-.967,0,2.541,H+.806,shell,-37,.669,2.51)
 A.panel(.082,-.887,.029,U-L,1.34,rose,-37,4.761,.446)
 if(!detail){A.box(-.16,.031,.886,2.627,7.743,1.74,0x959893);return}
 for(let j=0;j<3;j++){
    let y=.249+j*2.923
    door(A,-.127,y,.089,1.541,2.201,j?0xb7b6ab:0xe1dfd0)
    A.box(-.16,y-.149,.902,2.606,.157,1.944,zinc)
    if(!detail)continue
    for(let k=0;k<4;k++)A.box(-.131,y+.338+.216*k,1.827,2.587,.034,.034,coal)
    for(let k of [-1,0,1])A.pole(-.131+1.273*k,y-.132,1.821,1.217,.028,.028,coal,5)
    if(j<2){
       let s=j===0?1:-1
       for(let i=0;i<13;i++)A.box(-.131+s*(i/6-1),y+.168+i*.218,1.289,.225,.082,.939,zinc)
       A.tube([-.131-s,y+1.012,.817],[-.131+s,y+3.838,.817],.028,coal,5)
    }
 }
 if(detail)for(let s of [-1,1])A.pole(-.131+1.277*s,-.388,1.811,8.137,.085,.085,steelColor)
}
const steelColor=0x75797c
function crown(g,F,detail){
 let h=v=>H-.021-(V-v)*.0196
 let q=[[L-.106,V+.143],[U+.113,V+.143],[U+.113,Z-.151],[L-.106,Z-.151]]
 g.quad(...q.map(([u,v])=>F.P(u,h(v),v)),53,0x777878,5.434,2.631)
 for(let j=0;j<4;j++){
    let [x,z]=q[j],[X,S]=q[(j+1)%4]
    g.quad(F.P(x,h(z)-.182,z),F.P(X,h(S)-.182,S),F.P(X,h(S)+.031,S),F.P(x,h(z)+.031,z),19,0x7d7a75)
 }
 if(!detail)return
 for(let [u,v,w] of [[-2.441,-1.736,1.629],[-2.441,2.38,1.612],[2.464,-1.713,1.614],[2.457,2.417,1.602],[-5.525,.329,.701],[6.251,.394,.805]]){
    mass(g,F,u,h(v)-.126,v,w,.582,.728,0xc1bdb3,-37,0x75777a)
    F.box(u,h(v)+.405,v,w+.178,.117,.923,0xdedbcf)
    for(let s of [-1,1])F.box(u,h(v)+.18,v+s*.373,w*.742,.132,.029,0x494744)
 }
}
export function stEmblem(A,x,y,z){
 for(let i=0;i<9;i++){
    let a=Math.PI*2*i/9
    A.disk(x+.207*Math.cos(a),y+.207*Math.sin(a),z,.095,white,7)
 }
 A.disk(x,y,z+.012,.135,0xf6c244,12)
}
export function bielicka(g,d,b,detail,f){
 const F=school(g)
 face(g,d,F,detail)
 wings(g,F,detail)
 crown(g,F,detail)
 for(let a of fences)schoolFence(g,d,F,...a,detail,green,1.359)
 schoolFence(g,d,F,24.386,-6.671,23.707,12.632,detail,green,1.38)
 let A=F.compose(.137,12.87)
 for(let s of [-1,1])A.box(.917*s,-.211,.04,.173,1.963,.163,green)
 A.panel(-2.797,.723,.062,2.284,.639,0xffffff,d.gorzLabels.daisy)
 stEmblem(A,-4.31,1.061,.071)
 slide(g,d,garden(F),0,0,detail)
 if(!detail)return
 borderPath(g,d,F,-15.771,10.655,16.217,9.742,1.77)
 borderPath(g,d,F,.158,7.106,.198,14.572,1.672)
 planter(g,d,F,f,-1.773,7.055,.723,0x579ab5)
 planter(g,d,F,f,3.238,7.791,.733)
 net(g,d,F,20.155,-4.083)
 paving(g,d,F,2.022,6.779,10.965,6.779,1.236,19,0x88755e,.071)
 if(f)each(3.307,10.771,4,(u,i)=>{
    let [x,,z]=F.P(u,0,6.697)
    bush(f,x,d.ground(x,z)+.086,z,.776,.95+.197*(i%2),4,0x7e985c,i)
 })
}
