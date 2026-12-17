// Filarecka lookout. The outer bell is round, the balcony is a
// sixteen-sided cast-iron assembly and the lantern is hexagonal.
import {TAU} from "./util.js"
import {band} from "./water-tower-brick.js"
import {turn} from "./gdanska-stone.js"
const copper=0x8eaa8e, seam=0x556e61, dark=0x344c46, trim=0x455356,
      iron=0x303636, lead=0x505054, deck=0x666360, timber=0x463830
const patina=[0x86a78a,0x89ab8f,0x83a489,0x8dad92,0x89a88a,0x91aa89,0x80a186]

function sheets(g,F,section,n,detail){
 const P=(i,y,r)=>F.P(-Math.sin(i*TAU/n)*r,y,Math.cos(i*TAU/n)*r)
 for(let j=1;j<section.length;j++){
    let [y,r]=section[j-1],[Y,R,c]=section[j]
    for(let i=0;i<n;i++){
       let m=c||patina[(113+i*(i+23)+Math.floor(i*.383))%patina.length]
       let p=P(i,y,r),q=P(i,Y,R)
       g.quad(p,P(i+1,y,r),P(i+1,Y,R),q,19,m)
       if(!detail)continue
       // Raised standing seam along the folds of both the bell and the steeple.
       let t=i*TAU/n,k=.023
       let a=[p[0]-k*Math.sin(t+F.a),p[1]+k*.94,p[2]+k*Math.cos(t+F.a)]
       let b=[q[0]-k*Math.sin(t+F.a),q[1]+k*.94,q[2]+k*Math.cos(t+F.a)]
       g.quad(p,q,b,a,19,seam)
       for(let v of [a,b]){v[0]+=Math.cos(t+F.a)*k;v[2]+=Math.sin(t+F.a)*k}
       g.quad(p,q,b,a,19,0xa7c3a2)
    }
 }
}
function dome(g,F,detail){
 const section=[[20.772,10.33],[20.819,10.589,dark],[20.939,10.602,seam],
    [21.139,9.744],[21.411,9.231],[22.438,8.209],[23.782,7.154],
    [26.363,5.046],[27.43,4.117],[29.532,2.739]]
 sheets(g,F,section,detail?88:32,detail)
 if(!detail)return
 band(g,F,21.338,21.387,9.441,9.363,seam,19,88)
 band(g,F,22.276,22.301,8.405,8.38,seam,19,88)
 for(let j=0;j<14;j++){
    let A=F.compose(0,0,(j+.5)*TAU/14)
    // Rooflights conform to the pitch of the surrounding metal.
    let panel=(w,h,z,c,k=19)=>{
       let v=.87*h
       g.quad(A.P(-w,26.779-h,z+v),A.P(w,26.779-h,z+v),A.P(w,26.779+h,z-v),A.P(-w,26.779+h,z-v),k,c)
    }
    panel(.39,.349,4.758,seam)
    panel(.361,.326,4.784,0x9ca887)
    panel(.307,.27,4.81,0x293f4c,-22)
 }
}
function gallery(g,F,detail){
 let n=16,r=3.478,w=2*r*Math.tan(Math.PI/n),R=r/Math.cos(Math.PI/n)
 band(g,F,29.338,29.339,2.583,R,trim,19,n,Math.PI/n)
 band(g,F,29.338,29.471,R,R,iron,19,n,Math.PI/n)
 band(g,F,29.471,29.472,R,.15,deck,19,n,Math.PI/n)
 band(g,F,30.571,30.642,R,R,iron,19,n,Math.PI/n)
 for(let j=0;j<n;j++){
    let B=F.compose(0,0,j*TAU/n),x=w*.5
    B.pole(x,29.32,r,1.34,.042,.041,iron,detail?6:4)
    if(!detail)continue
    B.pole(x,30.658,r,.088,.064,.035,trim,6)
    B.tube([x,29.304,r],[x*.74,28.526,r-.17],.049,trim,5)
    B.tube([x,29.295,r],[x*.74,29.118,r-.76],.049,trim,5)
    B.tube([-x,29.621,r],[x,29.621,r],.037,iron,5)
    B.tube([-x,30.594,r],[x,30.594,r],.038,iron,5)
    for(let s of [-1,1]){
       B.tube([-x,30.106,r],[0,30.106+s*.461,r],.024,iron,4)
       B.tube([0,30.106+s*.461,r],[x,30.106,r],.023,iron,4)
    }
    B.disk(0,30.111,r,.215,trim,8)
    for(let s of [-1,1])B.box(s*.053,30.084,r+.018,.519,.058,.061,iron)
    if(j===5||j===13){
       B.pole(-.143,29.447,r-.493,1.098,.089,.056,trim,8)
       B.pole(-.143,29.445,r-.493,.107,.194,.169,iron,8)
       for(let s of [-1,1]){
          let u=-.144+s*.093
          B.tube([u,30.609,r-.73],[u,30.481,r-.186],.091,0xababab,8)
          B.disk(u,30.477,r-.156,.081,iron,9)
       }
    }
 }
}
function lantern(g,F,detail){
 const n=6,r=1.909,w=2*r*Math.tan(Math.PI/n),R=r/Math.cos(Math.PI/n),phase=Math.PI/n
 band(g,F,29.2,32.481,R,R,timber,19,n,phase)
 band(g,F,32.113,32.444,R,3.073,timber,19,n,phase)
 band(g,F,32.435,32.563,3.091,3.091,iron,19,n,phase)
 if(detail)for(let j=0;j<n;j++){
    let A=F.compose(0,0,j*TAU/n)
    A.box(0,29.472,r+.021,w,.23,.112,0x39383a)
    A.box(0,31.753,r+.066,w,.131,.148,lead)
    A.box(0,32.046,r+.122,w+.217,.13,.253,timber)
    for(let q=0;q<7;q++)A.box(0,31.858+q*.079,r+.05*q,w+q*.052,.045,.112,timber)
    if(j===5){
       A.box(.141,29.471,r+.033,.911,2.243,.125,0x292425)
       A.panel(.141,29.577,r+.116,.774,2.087,lead)
       A.panel(.141,30.387,r+.132,.608,1.132,0x323d49,-21)
       A.pole(.423,30.269,r+.161,.188,.021,.022,0xd1bb93,6)
    }else{
       for(let s of [-1,1]){
          let u=w*.218*s
          A.box(u,30.513,r+.036,.78,.97,.113,iron)
          A.panel(u,30.598,r+.111,.672,.797,0x2e3946,-21)
          A.box(u,30.928,r+.124,.723,.062,.034,timber)
          A.box(u,30.495,r+.126,.881,.057,.168,trim)
       }
       A.tube([.091,30.431,r],[.25,30.562,r+.253],.034,trim,5)
       A.box(.243,30.534,r+.267,.272,.146,.133,0xadada7)
    }
 }
 const spire=F.compose(0,0,phase)
 let section=[[32.558,3.094],[32.927,2.693],[33.657,2.109],[34.638,1.661],
    [35.641,1.338],[38.132,.804],[40.163,.358],[41.339,.108]]
 sheets(g,spire,section,6,detail)
 if(!detail)return
 for(let j=0;j<n;j++){
    let A=F.compose(0,0,TAU*j/n),u=.46
    A.box(0,33.442,1.655,.93,.928,.829,0x343632)
    A.panel(0,33.486,2.077,.734,.741,0x292c31,-22)
    A.box(0,34.239,1.716,1.063,.138,1.024,dark)
    let apex=A.P(0,35.764,1.78)
    let q=[A.P(-.567,34.337,2.268),A.P(.567,34.337,2.268),A.P(.567,34.337,1.162),A.P(-.567,34.337,1.162)]
    for(let i=0;i<4;i++)g.tri(q[i],q[(i+1)%4],apex,19,i%2?0x78987e:copper)
    A.pole(0,35.64,1.781,.351,.061,.014,dark,6)
    A.pole(0,35.811,1.781,.09,.112,.063,seam,6)
 }
}
function finial(g,F,detail){
 turn(g,F,0,0,0,[[40.984,.199,.199,seam],[41.203,.282,.282,seam],[41.383,.417,.417,copper],[41.625,.466,.466,copper],[41.847,.394,.394,copper],[41.961,.278,.278,copper],[42.018,.117,.117,dark],[42.104,.038,.038,iron]],detail?14:7)
 F.pole(0,41.972,0,3.019,.044,.026,iron,6)
 if(!detail)return
 for(let i=0;i<3;i++)F.pole(0,42.036+i*.133,0,.068,.361-.055*i,.36-i*.055,iron,8)
 // Hand-forged leaf scrolls surround the central spindle.
 for(let i=0;i<4;i++){
    let W=F.compose(0,0,i*TAU/4)
    for(let curve of [
       [[0,42.097],[.229,42.254],[.279,42.48],[.234,42.617],[.097,42.635],[.122,42.511]],
       [[0,42.134],[.269,42.313],[.468,42.278],[.513,42.435],[.391,42.427]],
       [[.032,42.385],[.263,42.653],[.272,42.777],[.037,42.979]]
    ])for(let j=1;j<curve.length;j++)W.tube([...curve[j-1],0],[...curve[j],0],.024,iron,4)
    W.relief([[0,42.864],[.12,43.014],[0,43.244]],-.044,.044,iron)
 }
 F.pole(0,43.101,0,.087,.164,.136,iron,8)
 F.pole(0,43.295,0,.182,.194,.07,iron,8)
 let W=F.compose(0,0,-.851)
 W.tube([-.76,44.175,0],[.924,44.175,0],.031,iron,5)
 W.relief([[.449,44.042],[.778,44.167],[.449,44.305],[.532,44.174]],-.041,.041,iron)
 W.relief([[-.748,44.411],[-.231,44.298],[-.231,44.074],[-.748,43.987],[-.625,44.169]],-.034,.034,iron)
 F.pole(0,44.547,0,.092,.098,.084,iron,7)
 F.pole(0,44.617,0,.305,.093,.009,iron,7)
}
export function spire(g,F,detail){
 dome(g,F,detail)
 gallery(g,F,detail)
 lantern(g,F,detail)
 finial(g,F,detail)
}
