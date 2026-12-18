import {fittedFence} from './fittedFence.js'
// The Roman Catholic and municipal cemeteries have different orientations,
// path grids and entrance types. The Kcyńska chapel retains its paired
// timber doors, white recessed plaster and brick latticework in the gable.
import {frame} from './masonry.js'
import {openwork,each} from './gdanska-stone.js'
import {ground,line,paving,mass} from './gorzHistoryLot.js'
import {churchFrame,keeper} from './gorzHistoryChurch.js'
import {rows,attachRows} from './gorzHistoryStones.js'
import {bush} from './wood.js'
const brick=0xffdbbd,plaster=0xf1eddd,zinc=0x5a5c5b,iron=0x424746,cinder=0x524536,
 red=0x8e4737,brown=0x40302c,white=0xece7df,stone=0xaaa79c
const chapelFrame=g=>frame(g,-1953.5,1114.9,2.711)
const city=[
 [-96.533,84.066,-3.871,85.661],[5.071,85.581,98.474,84.357],
 [-98.233,-55.76,-1.884,-56.888],[2.619,-56.997,96.872,-57.943],
 [96.872,-57.943,98.474,84.357]]
const parish=[
 [-17.572,-84.493,64.731,-85.338],[72.611,-85.617,169.338,-86.439],
 [169.338,-86.439,240.566,-85.44],[240.566,-85.44,240.964,30.064],
 [240.964,30.064,156.857,30.284],[151.806,30.371,23.431,30.251],
 [-17.572,-84.493,-19.455,-24.606]]
const fronts=[[.669,85.652,0,4.421],[.471,-56.938,Math.PI,2.306]]
const backs=[[68.808,-85.495,Math.PI,3.988],[154.348,30.287,0,2.551]]
export function attachCemeteries(d){
 for(let remote of [false,true]){
    let F=remote?churchFrame(null):chapelFrame(null)
    for(let edge of remote?parish:city)ivyFence(null,d,F,...edge,false)
    for(let args of remote?backs:fronts)gate(null,d,F,...args,remote,false)
    if(remote)line(d,F,109.711,-55.303,109.711,-55.303,.193,'krzyż')
    attachRows(d,F,remote)
 }
}
function ivyFence(g,d,F,l,z,r,Z,detail){
 let a=Math.atan2(Z-z,r-l),w=Math.hypot(r-l,Z-z),Q=F.compose(l,z,a),n=Math.ceil(w/2.786)
 fittedFence(g,d,F,l,z,r,Z,n,1.66,(i,a,b)=>{
   let x=w*a,X=w*b,y=ground(d,Q,x,0,g.base),Y=ground(d,Q,X,0,g.base)
   if(detail||i%3===0)Q.box(x,y-.171,0,.077,1.839,.077,iron)
   for(let h of [.264,1.352]){
      g.quad(Q.P(x,y+h,0),Q.P(X,Y+h,0),Q.P(X,Y+h+.054,0),Q.P(x,y+h+.054,0),19,iron)
   }
   if(!detail)return
   each(x,X,13,(u,j)=>{
       let h=y+(Y-y)*(u-x)/(X-x)
       Q.panel(u,h+.17,.021,.029,1.376+(j%2)*.105,iron)
   })
 },{radius:.066,strength:.86})
 // The shallow edging stays in place. Only the metalwork detaches.
 if(detail)for(let i=0;i<n;i++){
   const x=w*i/n,X=w*(i+1)/n,y=ground(d,Q,x,0,g.base),Y=ground(d,Q,X,0,g.base)
   g.quad(Q.P(x,y-.199,.021),Q.P(X,Y-.199,.021),Q.P(X,Y+.178,.021),Q.P(x,y+.178,.021),19,0x959084)
 }
}
function gate(g,d,F,x,z,a,w,remote,detail){
 let Q=F.compose(x,z,a),y=g?ground(d,Q,0,0,g.base):0
 let h=w<3?2.104:2.748,p=w<3?.379:.627
 for(let s of [-1,1]){
    for(let u of w<3?[w]:[w,w-1.742]){
       let H=h-(u===w&&w>3?.418:0)
       if(!g){
          const [X,,Z]=Q.P(s*u,0,0)
          d.obstacle({x:X,z:Z,r:p*.53,height:H+.33,kind:'filar'})
          continue
       }
       mass(g,Q,s*u,y-.196,0,p,H+.196,p,brick,-31,red,2.631)
       Q.box(s*u,y+H-.252,0,p+.107,.175,p+.107,red)
       Q.box(s*u,y+H-.073,0,p+.173,.129,p+.173,0x855140)
       for(let j=0;j<4;j++){
          let A=Q.compose(s*u,0,Math.PI*j*.5),r=p*.5+.092
          g.tri(A.P(-r,y+H+.046,r),A.P(r,y+H+.046,r),A.P(0,y+H+.354,0),19,zinc)
       }
    }
 }
 // A strike can remove one leaf. Every brick pier retains its own
 // collider and keeps the masonry and plate attached after a breach.
 for(let [l,r] of w<3?[[-w,0],[0,w]]:[[-w,-w+1.742],[-w+1.742,0],[0,w-1.742],[w-1.742,w]]){
   fittedFence(g,d,Q,l,0,r,0,1,2.18,()=>{
   for(let h of [.231,.478,1.674])Q.box((l+r)*.5,y+h,0,r-l,.063,.071,iron)
   let n=Math.ceil((r-l)/.155)
   each(l,r,n,(u,j)=>{
      let H=1.758+.267*Math.cos(Math.PI*.5*(u/w))
      Q.box(u,y+.073,0,.026,H,.026,iron)
      if(detail&&!(j%2))Q.pole(u,y+H+.062,0,.108,.041,0,iron,4)
   })
   for(let sign of [0,1])Q.tube([l,y+.507+sign*1.168,.041],[r,y+1.669-sign*1.168,.041],.028,iron,4)
   if(r===0&&detail){
     Q.box(-.034,y+1.094,.052,.054,.531,.067,iron)
     Q.box(-.118,y+1.467,.062,.217,.038,.057,iron)
   }
   },{kind:'brama',radius:.082,strength:1.26})
 }
 if(w>3&&detail){
    Q.panel(-w+1.742,y+1.425,p*.5+.032,p*.924,.269,0xffffff,d.gorzLabels.cemetery)
    if(!remote)Q.box(w-1.742,y+1.164,p*.5+.023,.391,.417,.047,stone)
 }
}
function monumentCross(g,d,F){
 let u=109.711,v=-55.303,h=ground(d,F,u,v,g.base)
 F.box(u,h-.148,v,1.415,.459,1.403,0x4d4d4d)
 F.box(u,h+.239,v,.968,.228,.927,0x908f87)
 F.box(u,h+.406,v,.267,7.284,.257,brown)
 F.box(u,h+5.503,v,3.651,.227,.259,brown)
}
function grounds(g,d,F,detail,f,remote){
 for(let seg of remote?parish:city)ivyFence(g,d,F,...seg,detail)
 for(let args of remote?backs:fronts)gate(g,d,F,...args,remote,detail)
 if(remote)monumentCross(g,d,F)
 rows(g,d,F,remote,detail,f)
 if(!detail)return
 if(remote){
   paving(g,d,F,68.649,-88.366,68.681,-80.269,4.273,50)
   paving(g,d,F,154.243,32.611,154.228,19.718,3.946,50)
 }else{
   paving(g,d,F,.571,86.722,.618,60.444,3.691,50)
   paving(g,d,F,.514,12.473,.067,3.404,7.659,50)
 }
 if(!f)return
 for(let [x,z,X,Z] of remote?[[27.222,17.386,27.817,-75.018],[40.136,22.386,215.314,22.593],[50.982,-82.329,199.874,-83.018]]:[[-3.741,77.113,-3.602,15.863],[4.443,78.288,4.499,15.955],[-88.443,58.951,86.531,58.662]]){
   let n=Math.floor(Math.hypot(X-x,Z-z)/7.961)
   for(let i=0;i<=n;i++){
      let u=x+(X-x)*i/n,v=z+(Z-z)*i/n
      if((!remote&&Math.abs(u)<2.737)||(remote&&Math.abs(u-154.228)<2.568))continue
      let [a,,b]=F.P(u,0,v)
      bush(f,a,d.ground(a,b)-.274,b,2.688,4.919+(i%6)*.665,6,0xb4bd92,i+1)
   }
 }
}
function door(S,A,x,detail){
 S.recess(x,.153,1.228,2.314,{b:.226,columns:2,back:detail?0:-22,depth:.192,rim:plaster,edge:.19})
 if(!detail)return
 A.panel(x,.171,-.146,1.243,2.304,brown)
 each(x-.572,x+.572,8,(u,i,w)=>A.panel(u,.216,-.124,w-.012,2.128,i%2?0x49332b:0x412c26))
 for(let i of [.322,1.069,2.006])A.box(x,i,-.102,1.18,.071,.032,0x322624)
 A.box(x-.221,1.181,-.076,.164,.023,.067,0x957957)
}
function lights(S,A,x,y,w,h,detail){
 S.recess(x,y,w,h,{b:.231,columns:2,bar:.039,depth:.187,rim:plaster,edge:.151,back:-22,glass:0x334353})
 if(!detail)return
 for(let j=1;j<6;j++){
    A.panel(x-w*.5+j*w/6,y,-.101,.021,h-.144,zinc)
    A.panel(x,y+j*(h-.096)/6,-.099,w,.021,zinc)
 }
 A.box(x,y-.069,.026,w+.139,.071,.199,red)
}
function chapelEnd(g,F,detail,entrance){
 let A=F.compose(.011,entrance?3.551:-3.611,entrance?0:Math.PI),S=openwork(g,A,detail)
 for(let s of [-1,1]){
    if(entrance)door(S,A,2.234*s,detail)
    else lights(S,A,2.077*s,1.011,.928,1.353,detail)
 }
 S.wall(-3.371,3.371,-.655,3.396,brick,-31,0,0,2.324)
 if(entrance){
    let Q=A.compose(0,.468),H=openwork(g,Q,detail)
    lights(H,Q,0,1.343,.878,1.081,detail)
    H.wall(-1.417,1.417,-.491,3.102,brick,-31,0,0,2.324)
    Q.relief([[-1.445,2.421],[-.512,3.812],[.512,3.812],[1.445,2.421]],-.462,0,brick,-31)
    for(let s of [-1,1])Q.box(s*1.268,.038,-.271,.279,2.506,.539,0x934032)
    Q.panel(0,2.833,.048,.215,.286,plaster)
    for(let s of [-1,1])A.panel(2.237*s,2.706,.034,1.813,.388,plaster,-37)
 }
 A.poly([[-3.374,3.385,.004],[3.374,3.385,.004],[0,6.918,.004]],brick,-31,2.34)
 for(let s of [-1,1]){
    A.poly([[s*1.342,3.601,.041],[s*2.881,3.601,.041],[s*1.342,5.296,.041]],plaster,-37)
    A.panel(.793*s,3.607,.042,.599,1.671,plaster,-37)
    A.tube([s*3.393,3.353,.043],[0,6.927,.043],.09,red,4)
 }
 A.panel(0,4.202,.042,.431,.594,0x263244,-22)
 A.disk(0,4.794,.042,.211,0x263244,10,-22,0,Math.PI)
 if(!detail)return
 for(let i of [-1,0,1])A.panel(.112*i,4.209,.057,.024,.678,steel)
 for(let y of [4.358,4.546,4.732])A.panel(0,y,.057,.422,.024,steel)
 A.box(0,4.142,.038,.636,.089,.207,red)
 for(let i=0;i<4;i++)for(let j=0;j<4-i;j++){
    let x=(j-(3-i)*.5)*.454,y=5.543+i*.247
    A.poly([[x-.171,y,.041],[x,y+.164,.041],[x+.171,y,.041],[x,y-.164,.041]],plaster)
 }
}
const steel=0x989d9a
export function chapel(g,d,b,detail,f){
 let F=chapelFrame(g)
 for(let s of [-1,1]){
    let A=F.compose(3.352*s,-.024,-s*Math.PI/2),S=openwork(g,A,detail)
    for(let x of [-1.797,1.797])lights(S,A,x,1.124,.901,1.462,detail)
    S.wall(-3.599,3.599,-.549,3.432,brick,-31,0,0,2.344)
    A.box(0,3.176,.076,7.397,.182,.238,red)
    A.box(0,.02,.061,7.283,.397,.138,0x884234)
    for(let x of [-3.27,3.27])A.pole(x,.141,.174,3.358,.063,.056,zinc,6)
 }
 for(let front of [true,false])chapelEnd(g,F,detail,front)
 F.pitch(.014,-3.815,3.841,3.586,3.279,3.789,0xe29d77,54,3.318,red)
 F.box(0,6.993,3.688,.163,.327,.232,red)
 if(f&&detail)for(let [x,z] of [[-.921,4.298],[.862,4.247],[-3.116,3.982],[3.224,4.163]]){
    let [u,,v]=F.P(x,0,z),y=d.ground(u,v)
    F.pole(x,y-g.base+.026,z,.342,.212,.274,0x715140,8)
    bush(f,u,y+.288,v,.839,1.089,4,0xa6c186)
    bush(f,u,y+.399,v,.852,.597,7,0xb83252)
 }
 grounds(g,d,F,detail,f,false)
}
export function parishCemetery(g,d,b,detail,f){
 keeper(g,d,b,detail)
 grounds(g,d,churchFrame(g),detail,f,true)
}
