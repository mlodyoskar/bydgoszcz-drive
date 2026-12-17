import {face} from './shell.js'
import {white,zinc,steel,metal,graphite} from './arenaParts.js'

// Separate aluminium cassettes on the folded ice-rink envelope.
// Clip each seam to its own 3D triangle so it stays on the right plane.
const light=0x8c9195,mid=0x6a6e71,charcoal=0x3e4246,dark=0x34383c,edge=0xf2f1e9
const high=14.415,low=5.564
const mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t)
function fold(g,F,detail){
 const {P,tube}=F
 function skin(a,b,c,m,horizontal=true,panels=false){
  g.tri(P(...a),P(...b),P(...c),-25,m)
  if(!detail)return
  function divisions(k,pitch,anchor){
   let u=Math.min(a[k],b[k],c[k]),v=Math.max(a[k],b[k],c[k])
   for(let j=Math.ceil((u-anchor)/pitch);anchor+j*pitch<v-.034;j++){
    const t=anchor+j*pitch,cut=[]
    for(let [p,q] of [[a,b],[b,c],[c,a]]){
     if((p[k]>t)===(q[k]>t))continue
     cut.push(mix(p,q,(t-p[k])/(q[k]-p[k])))
    }
    if(cut.length!==2)continue
    let [p,q]=cut
    if(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<.13)continue
    tube(p,q,k===1?.011:.009,0x535658,4)
   }
  }
  if(horizontal)divisions(1,1.392,low+1.392)
  if(panels){
   const axis=Math.max(a[0],b[0],c[0])-Math.min(a[0],b[0],c[0])>Math.max(a[2],b[2],c[2])-Math.min(a[2],b[2],c[2])?0:2
   divisions(axis,3.911,.417)
  }
 }
 function strip(a,b,c=edge,r=.051){
  if(detail)tube(a,b,r,c,5)
 }
 return {skin,strip}
}
function wordmark(g,F,a,b,c){
 // Chamfered, sloping forms, drawn as solid letters on standoffs.
 // The mark sits on the main triangular cassette, not the wall below it.
 const glyphs=[
  [[[.07,1],[.96,1],[.887,.791],[.572,.791],[.426,.032],[.247,.18],[.343,.791],[.025,.791]]],
  [[[.671,.674],[1.268,.674],[1.328,.534],[1.224,.073],[.775,.073],[.561,.262],[.593,.431],[.817,.231],[1.055,.231],[1.1,.501],[.822,.501]]],
  [[[1.487,.676],[1.902,.676],[2.055,.513],[1.648,.513],[1.556,.082],[1.369,.082]]],
  [[[2.193,1.01],[2.375,.851],[2.34,.677],[2.688,.677],[2.778,.525],[2.686,.066],[2.241,.066],[2.056,.26],[2.102,.425],[2.308,.219],[2.507,.219],[2.56,.506],[2.309,.506],[2.146,.686]]],
  [[[2.958,.677],[3.139,.677],[3.071,.299],[3.278,.299],[3.342,.676],[3.527,.676],[3.365,-.233],[3.213,-.069],[3.239,.112],[2.942,.112],[2.847,.236]]],
  [[[4.202,1.019],[4.368,.857],[4.232,.066],[3.711,.066],[3.572,.219],[3.662,.674],[3.945,.674],[4.082,.521],[3.819,.521],[3.763,.239],[4.061,.239]]]
 ]
 const ab=b.map((v,i)=>v-a[i]),ac=c.map((v,i)=>v-a[i]),den=ab[0]*ac[1]-ac[0]*ab[1]
 const depth=(x,y)=>a[2]+((x-a[0])*ac[1]-(y-a[1])*ac[0])/den*ab[2]+((y-a[1])*ab[0]-(x-a[0])*ab[1])/den*ac[2]
 const at=([u,v],d)=>{
  const x=-17.41+1.985*u,y=7.956+1.934*v
  return F.P(x,y,depth(x,y)+d)
 }
 for(let glyph of glyphs){
  const front=glyph.map(path=>path.map(p=>at(p,.191)))
  face(g,front,-19,0xf4f8fa)
  for(let i=0;i<front.length;i++){
   const loop=front[i],rear=glyph[i].map(p=>at(p,.032))
   for(let j=0,k=loop.length-1;j<loop.length;k=j++)g.quad(loop[k],loop[j],rear[j],rear[k],19,0x63676a)
  }
 }
}
export function facets(g,F,detail,s){
 const {skin,strip}=fold(g,F,detail)
 const p=(x,y,z)=>[s*x,y,z]
 // A projecting crease extends from each shoulder to a low point
 // beside the glazed entrance. The two metal skins set back above it.
 const A=p(36.241,low,16.906),B=p(10.488,low,18.313),C=p(35.776,11.438,18.174)
 const D=p(35.894,high,16.269),E=p(3.168,high,16.269),T=p(4.702,low,16.989)
 const G=p(38.946,low,14.38),H=p(39.837,11.527,13.858),I=p(37.834,high,14.388)
 skin(A,B,C,charcoal,false)
 skin(B,C,E,light,true,true)
 skin(C,D,E,mid,false)
 skin(B,E,T,dark)
 skin(A,G,C,mid,false)
 skin(G,H,C,mid)
 skin(C,H,D,light,false)
 skin(D,H,I,steel,false)
 for(let [x,y] of [[A,B],[B,C],[B,E],[C,E],[A,C],[C,H],[G,H],[D,E],[D,I],[B,T]])strip(x,y)
 strip(E,T,graphite,.099)
 if(detail&&s<0)wordmark(g,F,B,C,E)
 // Narrow lower wall and the triangular soffits at the entrance.
 const m=p(10.488,low,16.789),b=p(4.705,low,16.762),t=p(4.705,2.994,16.762)
 skin(A,m,B,dark,false)
 skin(B,m,T,dark,false)
 skin(m,b,T,dark,false)
 skin(t,m,T,0x414448,false)
 strip(B,t,graphite,.041)
 // Folded side between the two chamfers. There is a second pinnacle
 // at each upstream corner and a regular curtain wall to the river.
 const J=p(37.755,high,-25.112),K=p(39.664,11.77,-25.537),L=p(38.673,low,-25.367)
 const M=p(39.937,low,-5.762)
 const R=p(32.243,low,-34.267),S=p(32.256,high,-33.738),V=p(32.883,11.559,-35.28)
 skin(G,H,M,charcoal,false)
 skin(H,I,J,light)
 skin(H,J,K,mid)
 skin(H,K,M,0x767c81,true,true)
 skin(M,K,L,dark)
 skin(K,J,S,light)
 skin(K,S,V,mid,false)
 skin(K,L,V,mid,true,true)
 skin(L,R,V,dark)
 const U=p(38.761,low,-5.722)
 skin(G,M,U,dark,false);skin(M,U,L,dark,false)
 for(let [a,b] of [[H,M],[G,M],[M,K],[M,L],[H,K],[I,J],[J,S],[K,V],[L,V],[L,R],[K,L],[R,V]])strip(a,b)
 // A raised lip steps down to the actual shallow roof pitch.
 const A1=p(35.894,12.027,16.269),A2=p(37.834,12.027,14.388)
 const A3=p(37.755,12.309,-25.112),A4=p(32.256,12.381,-33.738)
 const A5=p(3.168,12.027,16.269)
 for(let [a,b,c,d] of [[E,D,A1,A5],[D,I,A2,A1],[I,J,A3,A2],[J,S,A4,A3]]){
  g.quad(F.P(...a),F.P(...b),F.P(...c),F.P(...d),19,0x9ca5aa)
 }
 // Chamfered rear has a full-height glazed band visible from the path.
 const e=p(31.941,11.633,-34.318),u=p(32.259,low,-34.253)
 skin(R,V,e,metal,false)
 skin(e,S,V,mid,false)
 strip(e,V,zinc)
 strip(R,u,steel)
 return {A,B,C,D,E,G,H,I,J,K,L,M,R,S,T,V}
}
