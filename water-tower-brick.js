// The shaft is developed onto an arc-length grid. Every opening cuts
// the masonry and returns into a second, smaller cylinder. Both dimensions
// of the brick UV remain in metres around the entire circumference.
import {TAU} from "./util.js"
import {arch,archPanel,reveal} from "./gothic.js"
import {each} from "./gdanska-stone.js"
import {crown as segment} from "./classic.js"
const brick=0xffe6d9, brick2=0xf5caba, joint=0x6a2b1d, deep=0x632820, trim=0xac5135,
      ridge=0xc76642,cap=0xdb7450,dark=0x303131,glaze=0x1b574f,green=0x2b685c,
      blue=0x4c8381,chalk=0xfffaeb,iron=0x28322f,cream=0xebe4d4
const dim=2.284
// R is the radius at a given elevation. z increases outward.
function cyl(F,t,y,r){return F.P(-Math.sin(t)*r,y,Math.cos(t)*r)}
export function band(g,F,y,Y,r,R,c=brick,k=-31,n=80,phase=0){
 let w=Math.max(1,Math.round((r+R)*Math.PI/dim)),v=Math.hypot(Y-y,R-r)/dim
 for(let j=0;j<n;j++){
    let t=phase-TAU*j/n,T=phase-TAU*(j+1)/n
    g.quad(cyl(F,t,y,r),cyl(F,T,y,r),cyl(F,T,Y,R),cyl(F,t,Y,R),k,c,w/n,v,y/dim,w*j/n)
 }
}
function molding(g,F,rows,n){
 for(let j=1;j<rows.length;j++){
    let [y,r]=rows[j-1],[Y,R,c,k]=rows[j]
    band(g,F,y,Y,r,R,c,k,n)
 }
}
function arcade(g,F,N,r,R,y,Y,layout,detail){
 let length=TAU*(r+R)*.5,w=length/N,B=(r+R)*.5
 const P=(u,h,z=0)=>cyl(F,-u/B,h,r+(R-r)*(h-y)/(Y-y)+z)
 if(!detail){
    band(g,F,y,Y,r,R,brick,-31,48)
    for(let i=0;i<N;i++)for(let [off,sill,width,height,head,type] of layout(i)){
       let A=F.compose(0,0,-(i*w+off)/B)
       let v=r+(R-r)*(sill-y)/(Y-y)+.029
       let Z=r+(R-r)*(sill+height-y)/(Y-y)+.029
       let p=width*.5,q=sill+height-Math.min(head*.33,.163)
       g.quad(A.P(-p,sill,v),A.P(p,sill,v),A.P(p,q,Z+.018),A.P(-p,q,Z+.018),type===2?-21:19,type===1?cream:0x263336)
    }
    return
 }
 const stripe=(a,b,l,h)=>{
    let n=Math.max(1,Math.ceil((b-a)/(detail?.845:1.393)))
    for(let i=0;i<n;i++){
       let l0=a+(b-a)*i/n,l1=a+(b-a)*(i+1)/n
       g.quad(P(l0,l),P(l1,l),P(l1,h),P(l0,h),-31,brick,(l1-l0)/dim,(h-l)/dim,l/dim,l0/dim)
    }
 }
 for(let j=0;j<N;j++){
    let list=layout(j),u=j*w,left=u-.5*w
    for(let [offset,sill,width,height,head,type,levels=1] of list){
       let x=u+offset,a=x-width*.5,b=x+width*.5,h=sill+height-head
       stripe(left,a,y,Y)
       stripe(a,b,y,sill)
       let n=detail?(width>.39?5:3):2,top=arch(x,h,width*.5,head,n)
       // The over-window panel is radial, down to each individual voussoir.
       for(let v=1;v<top.length;v++){
          let [l,t]=top[v-1],[q,e]=top[v]
          g.quad(P(l,t),P(q,e),P(q,Y),P(l,Y),-31,brick,(q-l)/dim,(Y-Math.min(t,e))/dim,Math.min(t,e)/dim,l/dim)
       }
       let depth=detail?(type===1?.121:type===3?.194:.274):.044
       let path=[[a,sill],...top,[b,sill]]
       let glass=type===1?chalk:type===3?0x292c2b:type===2?0x33424a:0x273c39
       let k=type===1?19:type===3?19:type===2?-21:-22
       let M=P(x,sill+height*.47,-depth)
       for(let i=0,q=path.length-1;i<path.length;q=i++){
          let p=P(...path[q],-depth),P1=P(...path[i],-depth)
          if(detail)g.quad(P(...path[q]),P(...path[i]),P1,p,19,q===path.length-1?trim:joint)
          g.tri(M,p,P1,k,glass)
       }
       if(detail){
          let lip=levels>1?.079:.059
          for(let q=0;q<levels;q++){
             let aa=width*.5+q*lip,bb=head+q*lip,near=.018+.044*q,far=near+.038
             let A=arch(x,h,aa,bb,n),D=arch(x,h,aa+lip,bb+lip,n)
             for(let i=1;i<A.length;i++){
                g.quad(P(...A[i-1],near),P(...A[i],near),P(...D[i],far),P(...D[i-1],far),19,(i+q)%2?ridge:trim)
             }
             for(let s of [-1,1]){
                let f=x+s*aa,l=x+s*(aa+lip)
                g.quad(P(f,sill,near),P(l,sill,far),P(l,h,far),P(f,h,near),19,q===0?trim:ridge)
             }
          }
          if(type===2||type===0){
             let A=F.compose(0,0,-x/B)
             let local=t=>r+(R-r)*(t-y)/(Y-y)
             A.box(0,sill-.067,local(sill)-.028,width+.178,.075,.366,glaze,-25)
             for(let t=sill+.63;t<h;t+=.66)A.panel(0,t,local(t)-depth+.036,width,.036,iron)
             if(type===0){
                let Z=local(sill)-depth*.27
                let h0=h-sill
                for(let dir of [-1,1])for(let q=-.736;q<h0;q+=.218){
                    let t=Math.max(0,-q/width),T=Math.min(1,(h0-q)/width)
                    if(T-t<.01)continue
                    A.tube([dir*width*(t-.5),sill+q+t*width,Z],[dir*width*(T-.5),sill+q+T*width,Z],.015,green,4)
                }
             }
          }
       }
       left=b
    }
    stripe(left,u+.5*w,y,Y)
 }
}
// Fired green glazed tiles arranged as diamonds and a stepped drip mould.
function diamond(g,F,y,r,h,detail,n){
 band(g,F,y,y+h,r,r+.012,glaze,-25,detail?110:52)
 if(!detail)return
 for(let i=0;i<n;i++){
    let W=F.compose(0,0,TAU*i/n),w=TAU*r/n
    let x=w*.361,t=h*.361,z=r+.028
    g.quad(W.P(0,y+h*.5-t,z),W.P(x,y+h*.5,z),W.P(0,y+h*.5+t,z),W.P(-x,y+h*.5,z),19,cream)
    if(y>18){
       // The soffit of the upper belt projects in paired scallops over
       // the pointed windows of the tank.
       let R=W.compose(0,0,Math.PI/n)
       g.tri(R.P(-w*.54,y+.047,z+.017),R.P(0,y-.136,z+.017),R.P(w*.54,y+.047,z+.017),-25,glaze)
       R.box(0,y-.131,z-.011,.107,.081,.131,glaze,-25)
    }
 }
}
function teeth(F,y,r,n,w,h,z,c){
 for(let j=0;j<n;j++)F.compose(0,0,TAU*j/n).box(0,y,r,w,h,z,c)
}
function glazedBelt(g,F,base,r,R,h,detail){
 band(g,F,base,base+h,r,R,glaze,-25,detail?83:45)
 if(!detail)return
 for(let j=0;j<4;j++){
    let f=j/4,a=base+h*f,v=r+(R-r)*f
    band(g,F,a,a+.041,v+.037,v+.033,j%2?green:blue,-25,83)
 }
}
function widening(g,F,detail){
 // The bearing shelf under the tank follows a quarter-circle. Brick ribs
 // and their narrow band of glazed green tiles turn upwards with the soffit.
 const section=[[11.187,8.489],[11.501,8.563],[12.058,8.745],[12.673,9.026],
    [13.211,9.399],[13.615,9.802],[13.924,10.392]]
 const n=44
 for(let i=1;i<section.length;i++){
   let [y,r]=section[i-1],[Y,R]=section[i]
   band(g,F,y,Y,r,R,cream,-37,detail?n*2:n)
   if(!detail)continue
   for(let j=0;j<n;j++){
      let A=F.compose(0,0,(j-.5)*TAU/n)
      for(let [l,b,c] of [[-.153,-.049,trim],[-.049,.049,glaze],[.049,.153,trim]]){
         let z=r+.062,Z=R+.062
         g.quad(A.P(l,y,z),A.P(b,y,z),A.P(b,Y,Z),A.P(l,Y,Z),c===glaze?-25:19,c)
      }
   }
 }
 if(!detail)return
 for(let j=0;j<n;j++){
    let A=F.compose(0,0,j*TAU/n)
    g.quad(A.P(0,12.049,8.819),A.P(.181,12.426,8.998),A.P(0,12.815,9.178),A.P(-.181,12.426,8.998),19,trim)
 }
}
function crown(g,F,A,detail){
 let R=A.compose(0,10.662)
 let w=1.936
 // Stepped neo-Gothic attic, oversailing twin windows and offset finials.
 let shape=[[-w,14.438],[w,14.438],[w,20.106],[1.574,20.106],[1.574,20.588],[1.196,20.588],[1.196,21.173],[.837,21.173],[.837,21.736],[.459,21.736],[.459,22.675],[0,23.045],[-.459,22.675],[-.459,21.736],[-.837,21.736],[-.837,21.173],[-1.196,21.173],[-1.196,20.588],[-1.574,20.588],[-1.574,20.106],[-w,20.106]]
 R.relief(shape,0,-.856,brick,-31,brick,-31,dim)
 for(let s of [-1,1]){
    let x=s*.511
    archPanel(R,x,15.232,.026,.713,2.218,.542,0x293d4b,-22)
    if(detail){
       reveal(R,x,15.226,.042,.746,2.221,.553,.116,trim,ridge,false)
       R.box(x,16.963,.078,.68,.069,.132,green,-25)
       R.box(x,15.212,.077,.834,.092,.146,glaze,-25)
       let u=1.411*s
       R.relief([[u-.163,15.086],[u+.163,15.086],[u+.163,18.96],[u-.163,18.96]],.175,-.073,0xf5cabb,-31,brick,-31,dim)
       R.box(1.406*s,18.918,.128,.368,.171,.293,cap)
       R.box(1.411*s,19.079,.078,.089,.428,.121,trim)
    }
    let p=[[-.344,20.583],[.318,20.583],[.318,22.781],[-.344,21.849]]
    R.relief(p.map(([u,y])=>[(.928+u)*s,y]),-.056,-.713,brick,-31,brick,-31,dim)
    R.tube([.581*s,21.869,.04],[1.248*s,22.815,.04],.057,glaze,4)
    if(detail){
       R.panel(.908*s,21.07,.041,.092,.654,cream)
       R.panel(.374*s,21.509,.041,.081,.467,cream)
       R.tube([.449*s,22.671,.044],[0,23.041,.044],.056,glaze,4)
       // Sheet copper dormer returns die into the conical roof.
       let u=1.369*s
       g.quad(R.P(0,22.911,-.287),R.P(u,21.279,-.291),R.P(u,21.279,-2.62),R.P(0,22.911,-3.085),19,0x829e89)
       g.quad(R.P(u,21.279,-.291),R.P(u,20.812,-.291),R.P(u,20.812,-2.62),R.P(u,21.279,-2.62),19,0x586f60)
       for(let j=1;j<=4;j++){
          let x=u*j/5,y=22.935-1.639*j/5
          R.tube([x,y,-.294],[x,y,-2.802],.016,0x536e61,4)
       }
    }
 }
 R.disk(0,18.631,.044,.674,trim,16)
 R.disk(0,18.634,.073,.556,chalk,16)
 R.relief([[0,21.046],[-.497,20.246],[-.254,20.069],[.254,20.069],[.497,20.246]],.047,-.036,trim)
 R.relief([[0,20.956],[-.431,20.253],[-.221,20.114],[.199,20.114],[.418,20.251]],.067,.046,cream)
 if(!detail)return
 R.box(0,14.506,.082,3.997,.188,.271,trim)
 R.box(0,15.021,.096,3.966,.109,.264,green,-25)
 each(-1.822,1.822,5,(u,i,w)=>{
    archPanel(R,u,14.649,.038,w-.363,.081,.192,chalk)
 })
 let D=segment(0,19.106,2.648,.517,10)
 for(let j=1;j<D.length;j++)R.tube([...D[j-1],.154],[...D[j],.154],.122,trim,4)
 R.box(0,19.922,.047,2.281,.083,.162,ridge)
 for(let s of [-1,1]){
    R.tube([0,21.054,.103],[.473*s,20.201,.103],.057,trim,4)
    for(let j=0;j<3;j++){
       let x=s*(.466+j*.357),y=21.739-j*.571
       R.box(x,y,.031,.416,.059,.172,glaze)
    }
 }
}
export function towerBody(g,F,detail){
 let n=detail?96:48
 molding(g,F,[[-1.151,9.444],[.642,9.444,brick], [.687,9.534,trim,19],[.751,9.547,cap,19],[.906,9.592,brick]],n)
 if(detail)teeth(F,.634,9.505,142,.193,.193,.203,trim)
 glazedBelt(g,F,.882,9.593,9.071,.473,detail)
 arcade(g,F,8,9.073,8.918,1.327,4.369,j=>j===4?[]:[[0,1.641,.993,1.976,.711,0,2]],detail)
 molding(g,F,[[4.331,8.912],[4.406,9.014,ridge,19],[4.487,9.039,brick]],n)
 glazedBelt(g,F,4.473,9.042,8.769,.313,detail)
 arcade(g,F,16,8.787,8.528,4.75,9.173,j=>j===8?[]:[-1,1].map(s=>[s*.423,j%2?5.951:5.513,.492,j%2?1.993:2.43,.389,j%2?1:2,2]),detail)
 molding(g,F,[[9.129,8.528],[9.208,8.718,trim,19],[9.302,8.739,cap,19],[9.396,8.452,glaze,-25]],n)
 arcade(g,F,40,8.493,8.458,9.363,10.762,j=>[[0,9.462,.768,.621,.513,1,2]],detail)
 molding(g,F,[[10.715,8.44],[10.911,8.566,trim,19],[11.076,8.691,brick],[11.241,8.702,ridge,19],[11.284,8.463,joint,19]],n)
 if(detail){
    teeth(F,9.057,8.528,144,.127,.148,.158,ridge)
    teeth(F,10.581,8.482,152,.134,.238,.243,trim)
    teeth(F,10.825,8.539,76,.243,.211,.287,cap)
    for(let j=0;j<40;j++){
       let R=F.compose(0,0,(j+.5)*TAU/40)
       R.box(0,10.326,8.504,.239,.366,.244,ridge)
       R.box(0,10.467,8.531,.392,.218,.323,trim)
    }
 }
 widening(g,F,detail)
 molding(g,F,[[13.924,10.392],[13.999,10.511,trim,19],[14.163,10.488,ridge,19],[14.234,10.318,cap,19],[14.488,10.274,brick]],n)
 diamond(g,F,14.46,10.282,.404,detail,129)
 molding(g,F,[[14.836,10.291],[14.935,10.372,trim,19],[15.049,10.371,cap,19],[15.131,10.183,green,-25]],n)
 // Four gables break up the ring of alternating blind and glazed lights.
 let tank=F.compose(0,0,Math.PI*.25)
 arcade(g,tank,4,10.192,10.192,15.087,18.573,j=>{
    let slots=[]
    for(let i=-6;i<=6;i++){
       let odd=i%2!==0
       slots.push([i*.938,odd?15.688:15.215,odd?.262:.542,odd?2.301:2.927,odd?.161:.458,odd||i%4!==0?1:2,odd?1:2])
    }
    return slots
 },detail)
 diamond(g,F,18.535,10.216,.369,detail,133)
 arcade(g,tank,4,10.192,10.192,18.88,20.681,()=>{
   let slots=[]
   for(let i=-5;i<=5;i++)slots.push([i*1.07,18.963,.274,.83,.139,3,1])
   return slots
 },detail)
 molding(g,F,[[20.498,10.074],[20.67,10.299,brick],[20.746,10.366,glaze,-25],[20.834,10.376,green,-25]],n)
 if(detail){
    teeth(F,14.938,10.225,148,.112,.104,.164,trim)
    for(let j=0;j<4;j++)for(let i=-6;i<=6;i+=2){
       let A=tank.compose(0,0,-(j*Math.PI*.5+i*.938/10.192))
       let inner=arch(0,17.684,.451,.631,5),outer=arch(0,17.684,.562,.734,5)
       for(let z=1;z<inner.length;z++){
          g.quad(A.P(...inner[z-1],10.221),A.P(...inner[z],10.221),A.P(...outer[z],10.289),A.P(...outer[z-1],10.289),19,z%2?ridge:trim)
       }
       for(let s of [-1,1]){
          A.box(s*.52,17.576,10.228,.162,.116,.179,trim)
          A.box(s*.519,17.663,10.238,.197,.064,.24,ridge)
       }
       if(!(i%4))A.box(0,17.305,10.027,.511,.093,.047,glaze,-25)
    }
    for(let j=0;j<4;j++)for(let i=-6;i<=5;i++){
       let A=tank.compose(0,0,-(j*Math.PI*.5+(i+.5)*1.071/10.192))
       A.panel(0,18.939,10.215,.35,.27,cream)
       A.box(0,19.233,10.239,.389,.072,.131,trim)
       A.box(0,19.876,10.217,.294,.614,.201,trim)
       A.box(0,19.821,10.251,.239,.112,.189,glaze)
    }
 }
 for(let i=0;i<4;i++)crown(g,F,F.compose(0,0,i*TAU/4),detail)
}
