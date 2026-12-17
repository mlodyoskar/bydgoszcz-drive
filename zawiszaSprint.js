import {grade} from './parkSite.js'
import {TAU,lerp} from './util.js'

// A short curved blue running track laid into the paved main forecourt.
// Both the white lines and the figures use the same local track coordinates.
const centre=s=>{
 let x=135.075+s
 let z=-2.16+.189*s-.718*Math.log1p(Math.exp((s-14.578)*.41))/.41
 let a=Math.atan(.189-.718/(1+Math.exp(-(s-14.578)*.41)))
 return [x,z,a]
}
function align(s,v){
 let [x,z,a]=centre(s)
 return [x-v*Math.sin(a),z+v*Math.cos(a),a]
}
// Each runner is an original faceless, cast-metal representation. In
// addition to the poses, the plinth locations and the finishes vary.
const figures=[
 [22.637,2.185,0xc78448,0xb67d48,0xa56737,1],
 [16.625,3.126,0xbc7544,0xe29d32,0xc78929,-1],
 [13.749,.291,0x855939,0xdaa13f,0x5e4433,1],
 [9.623,1.614,0x8c8170,0x7596b0,0x556a83,-1],
 [7.892,-2.631,0xcfab76,0xe4cc9f,0xb3875c,1]
]
export function runnerStops(stop){
 for(let q of figures){
  let [x,z]=align(...q)
  stop(x,z,x,z,.446,'rzeźba')
 }
}
function athlete(g,d,F,index){
 const [s,v,bronze,shirt,shorts,side]=figures[index]
 const [x,z,a]=align(s,v),W=F.compose(x,z,-Math.PI/2+a+.067*(index-2))
 const {pole,P}=W
 const y=grade(g,d,F,x,z)+.107
 pole(0,y-.089,0,.112,.438,.431,0x886b4d,15)
 pole(0,y+.016,0,.027,.41,.398,bronze,15,-25)
 let [u,,w]=P(0,0,0)
 g.circle(u,w,y+.043,.398,-25,0xad8151,2.1,15)
 const pt=(x,h,d)=>P(x,y+.043+h,d)
 const scale=1+.026*Math.cos(index*1.617)
 // Contour rings rather than straight cylinders. A moving normal frame
 // follows each calf, thigh and arm from joint to joint.
 function skin(rows,m,n=8){
  let ring=null
  for(let i=0;i<rows.length;i++){
   let [x,h,d,w,r,col]=rows[i],prev=rows[Math.max(i-1,0)],next=rows[Math.min(i+1,rows.length-1)]
   let a=Math.atan2(next[2]-prev[2],next[1]-prev[1]),u=Math.cos(a),v=Math.sin(a)
   const R=[]
   for(let j=0;j<n;j++){
    const t=j*TAU/n,b=r*Math.sin(t)
    R.push(pt((x+Math.cos(t)*w)*scale,(h-v*b)*scale,(d+u*b)*scale))
   }
   if(ring){
    for(let j=0;j<n;j++){
     let k=(j+1)%n
     g.quad(ring[j],ring[k],R[k],R[j],-25,col??m)
    }
   }
   ring=R
  }
 }
 const lean=.216+.052*Math.sin(index*1.874)
 skin([[0,.831,.001,.076,.067],[0,.905,0,.144,.123,shorts],[0,1.03,-.045,.154,.118,shorts],
  [0,1.102,-.076,.125,.095],[0,1.291,-lean*.721,.157,.118],[0,1.396,-lean,.193,.134],
  [0,1.443,-lean-.012,.191,.103],[0,1.473,-lean-.019,.084,.064]],shirt,10)
 skin([[0,1.414,-lean,.07,.07],[0,1.484,-lean-.054,.069,.061],[0,1.524,-lean-.094,.082,.09],
       [0,1.614,-lean-.106,.102,.107],[0,1.684,-lean-.102,.087,.095],[0,1.722,-lean-.102,.034,.044],
       [0,1.727,-lean-.102,.006,.007]],bronze,10)
 for(let j of [-1,1]){
  const t=side*j,hip=.081*j
  const raised=t===1
  const knee=raised?[j*.133,.73,-.359]:[j*.093,.533,.094]
  const foot=raised?[j*.109,.357,-.196]:[j*.082,.118,.218]
  const step=(p,q,u,w,r,c)=>[lerp(p[0],q[0],u),lerp(p[1],q[1],u),lerp(p[2],q[2],u),w,r,c]
  const thigh=[hip,.971,0]
  skin([[...thigh,.083,.093],step(thigh,knee,.313,.092,.114,shorts),step(thigh,knee,.475,.082,.096,shorts),
        step(thigh,knee,.821,.061,.071),[...knee,.058,.068],step(knee,foot,.214,.057,.063),
        step(knee,foot,.418,.061,.072),step(knee,foot,.837,.031,.038),[...foot,.033,.037]],bronze)
  let [u,h,w]=foot
  skin([[u,h+.014,w+.055,.014,.026],[u,h-.021,w+.021,.052,.054],[u,h-.045,w-.072,.057,.04],
        [u,h-.071,w-.136,.047,.041],[u,h-.078,w-.181,.008,.019]],bronze)
  let shoulder=[.166*j,1.388,-lean+.038*t]
  let elbow=t>0?[.282*j,1.217,.073]:[.246*j,1.132,-.347]
  let wrist=t>0?[.241*j,1.038,-.079]:[.122*j,1.329,-.519]
  skin([step(shoulder,elbow,-.16,.031,.037),[...shoulder,.072,.077],step(shoulder,elbow,.397,.067,.067),
        [...elbow,.044,.043],step(elbow,wrist,.298,.047,.053),[...wrist,.031,.026],
        step(elbow,wrist,1.181,.044,.043),step(elbow,wrist,1.324,.03,.028),step(elbow,wrist,1.401,.004,.004)],bronze)
 }
 if(index===2){
  // Raised decorative strips on the back of the central singlet.
  for(let k of [-.095,0,.095])W.tube([k,y+1.151,.029],[k*1.444,y+1.433,.103-lean],.012,0x684939,4)
 }
}
export function approach(g,d,F,detail){
 const {P}=F
 let n=detail?39:19
 const points=(s,v,h)=>{
  let [x,z]=align(s,v)
  return P(x,grade(g,d,F,x,z)+h,z)
 }
 for(let i=0;i<n;i++){
  const a=44.06*i/n,b=44.06*(i+1)/n
  for(let j=-4;j<=4;j++){
   let v=j*1.026
   if(j<4)g.quad(points(a,v,.087),points(b,v,.087),points(b,v+1.026,.087),points(a,v+1.026,.087),53,j%2?0xa9d6ff:0x9dcffb,(b-a)/2.63,.39,.39*j,a/2.63)
   if(detail)g.quad(points(a,v-.04,.103),points(b,v-.04,.103),points(b,v+.04,.103),points(a,v+.04,.103),19,0xf5f2e7)
  }
 }
 if(detail)for(let i=0;i<figures.length;i++)athlete(g,d,F,i)
}
