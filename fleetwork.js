import * as T from "three"
import {clamp,lerp,TAU} from "./util.js"
import {frame} from "./masonry.js"
import {Batch} from "./geo.js"
import {tileChanges} from "./indicators.js"
// All dimensions in metres. The leading end is on the negative Z axis.
// A five-part low-floor tram and a two-axle 12-metre city bus share a
// window section, but differ in underframe, door placement and cab shape.
export const cars=[7.15,5.1,5.62,5.1,7.15]
export const carriage=[-11.485,-5.36,0,5.36,11.485]
const ink=0x141c25,tyre=0x161820,black=0x1c242c,rim=0x8d979f,aluminium=0xb3b4b1,navy=0x173377,azure=0x2652a5,white=0xe6e6e1,scarlet=0xc32237,glass=0x5d7b85,yellow=0xe7be50
const A=Math.PI/2
function glassPanel(target,F,x,y,z,w,h,m=glass){
 target.quad(F.P(x-w/2,y,z),F.P(x+w/2,y,z),F.P(x+w/2,y+h,z),F.P(x-w/2,y+h,z),19,m)
}
function railBogie(F,x,depth){
 F.box(0,.122,x,1.32,.292,depth,black)
 for(let s of [-1,1]){
  const T=F.compose(s*.535,x,-s*A)
  for(let k of [-.88,.88]){
   T.disk(k,.295,0,.295,tyre,14)
   T.disk(k,.295,.016,.234,0x443d36,14)
   T.disk(k,.295,.036,.127,black,8)
  }
 }
}
function busWheel(q,F,x,z){
 let B=new Batch(),w=frame(B,0,0),thick=.276
 const g=new T.Group()
 for(let j=0;j<20;j++){
   let point=(k,r,d)=>[Math.cos(k*TAU/20)*r,Math.sin(k*TAU/20)*r,d]
   const ring=(r,R,t,T,m)=>B.quad(point(j,r,t),point(j+1,r,t),point(j+1,R,T),point(j,R,T),19,m)
   ring(.472,.472,-thick,-.027,0x27292b)
   ring(.472,.426,-.027,.007,tyre)
   ring(.426,.303,.007,.002,0x191b1d)
   ring(.303,.271,.002,.018,aluminium)
   ring(.271,.25,.018,-.015,0x606465)
 }
 w.disk(0,0,-.013,.253,rim,18)
 w.disk(0,0,.015,.118,aluminium,14)
 w.disk(0,0,.021,.082,black,10)
 for(let i=0;i<8;i++){
   let a=i*TAU/8
   w.disk(.21*Math.cos(a),.21*Math.sin(a),.034,.035,0x242931,8)
   w.disk(.14*Math.cos(a),.14*Math.sin(a),.038,.017,white,6)
 }
 B.build(q.material.mat,g,false)
 const a=x<0?-1:1
 g.rotation.order="YXZ";g.rotation.y=a*A;g.position.set(x,.47,z)
 q.wheels.push({g,a,z})
 q.object.add(g)
}
function skirt(F,l,r,rail){
 const {panel,box}=F
 let w=r-l,x=(r+l)/2
 if(w<.02)return
 panel(x,.154,.001,w,.301,navy,-25)
 panel(x,.454,.001,w,rail?.202:.245,scarlet,-25)
 panel(x,rail?.654:.698,.001,w,rail?.221:.216,white,-25)
 if(w>.392){
   box(x,.133,-.049,w,.065,.114,black)
   box(x,.391,.015,w,.031,.023,0x0d2151)
 }
}
function frontWheelOpening(F,x){
 for(let q of [-1,1])F.box(x+.65*q,.153,-.046,.043,.844,.129,ink)
 for(let j=0;j<12;j++){
    const p=(n,r,h)=>[x+r*Math.cos(n*Math.PI/12),.472+r*Math.sin(n*Math.PI/12),h]
    F.poly([p(j,.562,.038),p(j+1,.562,.038),p(j+1,.642,.038),p(j,.642,.038)],azure,-25)
    F.poly([p(j,.546,.034),p(j+1,.546,.034),p(j+1,.566,.034),p(j,.566,.034)],black)
    F.poly([p(j,.633,.021),p(j+1,.633,.021),[p(j+1,.633,.021)[0],1.118,.021],[p(j,.633,.021)[0],1.118,.021]],navy,-25)
 }
}
function lampDisk(F,x,y,z,r,back=false){
 F.disk(x,y,z,r,black,12)
 F.disk(x,y,z+.008,r*.74,back?scarlet:0xbcc4ce,12,back?-28:-27)
 F.disk(x-.017,y+.014,z+.017,r*.34,back?0xdd1c10:white,7,back?-28:-27)
}
function sign(F,x,y,z,w,h){
 F.box(x,y-.04,z-.049,w+.123,h+.08,.098,0x0a0c13)
 F.panel(x,y,z+.014,w,h,0xffffff,-18)
}
function leaf(q,F,u,w,direction,rail){
 let g=q.shell,b=q.panes
 let a=g.count,t=b.count
 let w2=w-.022
 F.box(u,.196,.001,w2,.213,.083,rail?white:ink)
 F.box(u,.414,.021,w2,.193,.094,ink)
 F.box(u,2.073,.003,w2,.432,.082,rail?white:ink)
 F.panel(u,2.054,.051,w2,.286,ink)
 for(let s of [-1,1]){
    F.box(u+s*(w2/2-.039),.232,.026,.076,2.203,.082,rail?white:ink)
    F.box(u+s*(w2/2-.091),.47,.038,.053,1.748,.052,black)
 }
 glassPanel(b,F,u,.58,.033,w2-.17,1.49,0x495954)
 F.box(u,.83,.002,w-.069,.054,.072,ink)
 F.box(u,.56,.052,w-.052,.035,.038,black)
 F.box(u,2.241,.059,w-.044,.047,.034,ink)
 F.panel(u,1.814,.042,.25,.11,0xf5ebca)
 F.box(u-direction*w*.376,.601,-.132,.044,1.228,.065,yellow)
 q.sliding.push({direction,w,g:[a,g.count],b:[t,b.count]})
}
function side(q,signum,w,start,end,doors,axles){
 const F=q.F.compose(signum*w,0,-signum*A),rail=q.rail
 let left=signum>0?-end:start,right=signum>0?-start:end
 const gaps=signum<0?[]:doors.map(([z,w])=>[-z-w/2,-z+w/2]).sort((a,b)=>a[0]-b[0])
 const wheel=rail?[]:axles.map(z=>-signum*z).sort((a,b)=>a-b)
 const {box,panel}=F
 const low=rail?.874:.913,top=rail?2.447:2.488
 function glazing(u,v){
    let x=(u+v)/2,W=v-u
    if(W<.002)return
    let fill=u
    for(let o of wheel){
      if(o<=u||o>=v)continue
      skirt(F,fill,o-.636,false)
      frontWheelOpening(F,o)
      fill=o+.636
    }
    skirt(F,fill,v,rail)
    const n=Math.max(1,Math.round(W/(rail?1.574:1.858)))
    const width=W/n
    panel(x,low,.004,W,1.067-low,rail?azure:ink,-25)
    box(x,1.043,.011,W,.109,.033,black)
    box(x,top-.099,.009,W,.174,.057,black)
    for(let j=0;j<n;j++){
      const centre=u+width*(j+.5)
      if(width<.372){
        box(centre,1.132,0,width,1.274,.135,rail?azure:ink)
        continue
      }
      glassPanel(q.panes,F,centre,1.127,-.02,width-.042,top-1.19,glass)
      box(centre-width*.5+.031,1.133,-.047,.082,top-1.169,.151,black)
      if(j===0||j===n-1)box(centre,2.059,.019,width,.048,.048,black)
      if(j!==0)box(centre-width/2,.196,.008,.017,.899,.018,0x121e41)
    }
    box(v-.026,1.134,-.027,.064,top-1.184,.121,black)
    if(W>.537)box(u+.264,.512,.006,.136,.058,.024,0xf28a2b,-19)
 }
 let p=left
 for(let [lo,hi] of gaps){
   glazing(p,lo)
   for(let u of [lo,hi])box(u,.168,-.072,.061,2.404,.182,black)
   box((lo+hi)/2,.258,-.224,hi-lo+.094,.09,.587,black)
   box((lo+hi)/2,.299,-.013,hi-lo,.077,.081,yellow)
   F.disk(lo-.091,1.061,.043,.073,0xc0ad57,10)
   F.disk(lo-.091,1.061,.053,.041,0x6da841,8,-19)
   p=hi
 }
 glazing(p,right)
 // Pack the moving leaves together so a whole side can be updated by
 // one small GPU upload for the frames and one for the glazing.
 for(const [lo,hi] of gaps){
   const leafWidth=(hi-lo)*.5
   for(const k of [-1,1])leaf(q,F,(lo+hi)*.5+leafWidth*.5*k,leafWidth,k,rail)
 }
 let mid=(left+right)*.5,depth=right-left
 if(rail){
   panel(mid,2.512,.003,depth,.296,azure,-25)
   panel(mid,2.806,.003,depth,.119,white,-25)
   panel(mid,2.924,.003,depth,.13,navy,-25)
 }else panel(mid,2.51,.005,depth,.384,navy,-25)
 box(mid,2.543,-.051,depth,.027,.169,ink)
 if((rail&&q.index===0)||!rail){
   let u=rail?-1.266:-.882
   sign(F,signum>0?u:-u,2.086,.034,1.555,.251)
 }
}
function cab(q,w,z,tip,front){
 const {rail,shell:g}=q
 const depth=Math.abs(z-tip)
 let F=q.F.compose(0,z,front?Math.PI:0)
 const N=16
 const P=(j,h,length)=>{
   const a=(j/N-.5)*Math.PI
   const c=Math.cos(a),s=Math.sin(a)
   // A superellipse leaves a broad, nearly straight windshield in front
   // of the driver's seat while rounding the two windscreen pillars.
   const m=rail?.64:.359
   return F.P(Math.sign(s)*Math.pow(Math.abs(s),m)*w,h,length*Math.pow(Math.max(0,c),m))
 }
 const skin=rail?[
   [.117,.68,navy],[.215,.863,navy],[.463,.936,scarlet],[.625,1,white],[.929,.987,azure],[1.021,.975,ink],[1.131,.965,"wind"],[2.512,.74,ink],[2.935,.586,navy],[3.04,.477,white],[3.215,.334,aluminium]
 ]:[
   [.157,.723,black],[.215,.9,white],[.47,.949,navy],[.842,1,black],[.933,1,"wind"],[2.458,.883,ink],[2.847,.722,navy],[2.934,.358,aluminium]
 ]
 if(!front&&!rail)for(let s of skin)s[1]=Math.min(1,s[1]*1.379)
 for(let r=1;r<skin.length;r++){
   let [h,y,m]=skin[r-1],[H,Y]=skin[r]
   for(let j=0;j<N;j++){
     let wind=m==="wind"
     if(wind&&j>=2&&j<N-2&&front){
       q.panes.quad(P(j,h,y*depth),P(j+1,h,y*depth),P(j+1,H,Y*depth),P(j,H,Y*depth),19,0x435e6c)
     }else{
       let material=wind?-21:m===ink||m===black?19:-25
       g.quad(P(j,h,y*depth),P(j+1,h,y*depth),P(j+1,H,Y*depth),P(j,H,Y*depth),material,wind?0x233d48:m)
     }
   }
 }
 const [high,dz]=skin.at(-1)
 for(let j=0;j<N;j++)g.tri(F.P(0,high,0),P(j,high,depth*dz),P(j+1,high,depth*dz),19,0x747c84)
 if(front){
   const h=rail?1.138:.939
   F.box(0,h-.151,0,w*1.71,.196,depth*.956,black)
   F.box(.444,h+.012,-.072,.793,.172,.31,ink)
   F.tube([.454,h-.011,.114],[.411,h+.284,-.357],.069,ink,7)
   let last
   for(let i=0;i<13;i++){
      let a=i*TAU/12
      let p=[.433+.226*Math.cos(a),h+.292+.137*Math.sin(a),-.325+.135*Math.sin(a)]
      if(last)F.tube(last,p,.027,black)
      last=p
   }
   for(let signum of [-1,1]){
     let x=signum*.47
     let t=rail?.973:1
     F.tube([x,h-.015,depth*t+.054],[x+.271,h+.146,depth*t+.041],.022,ink)
     F.tube([x+.081,h+.074,depth*t+.055],[x+.434,h+.872,depth*(rail?.845:.955)+.036],.026,ink)
     F.tube([signum*(w-.036),2.627,.118],[signum*(w+.279),2.698,.261],.037,black,5)
     F.tube([signum*(w+.279),2.698,.261],[signum*(w+.306),2.398,.239],.036,black)
     F.box(signum*(w+.286),1.983,.244,.167,.469,.154,black)
     F.box(signum*(w+.286),2.046,.164,.144,.372,.03,rim,-21)
   }
 }
 let depthLamp=rail?.948:.933
 let lightY=rail?.724:.384
 for(let s of [-1,1]){
   let x=s*(rail?.706:.856)
   let T=F.compose(x,depth*depthLamp,.174*-s)
   T.relief([[-.249,lightY-.116],[.221,lightY-.106],[.237,lightY+.103],[-.194,lightY+.164]],.072,-.135,rail?navy:ink,-25)
   for(let i of [-1,1])lampDisk(T,i*.089,lightY+.009,.093,.076,!front)
   T.disk(.183*s,lightY+.026,.101,.031,0xd18c33,8,-19)
 }
 F.box(0,rail?.349:.277,depth*.934,rail?1.489:.471,rail?.189:.146,.108,black)
 if(!rail)F.panel(0,.29,depth*.957+.051,.421,.123,0xffffff,-44)
 if(rail)F.box(0,.266,depth*.952,1.574,.171,.118,ink)
 const top=rail?2.54:2.488
 let offset=front?depth*(rail?.743:.913):depth*(rail?.75:1)
 sign(F,0,top,offset,front?1.709:1.524,.275)
 if(!front){
  const cover=F.compose(0,0)
  cover.box(0,1.01,0,2*w-.101,1.924,.136,rim)
  if(!rail)for(let i=0;i<6;i++)F.box(0,.88-.068*i,depth+.022,.916,.029,.057,ink)
 }
}
function seats(q,w,start,end,doors){
 const {F,rail}=q
 let d=end-start,z=(start+end)/2
 F.box(0,.11,z,2*w-.104,.208,d,black)
 F.box(0,.298,z,2*w-.129,.065,d,0x6f6967)
 F.box(0,2.526,z,2*w-.107,.061,d,0x9e9d8f)
 for(let s of [-1,1]){
   F.box(s*(w-.389),2.503,z,.091,.032,d-.149,0xffddb5,-19)
   F.box(s*.508,2.195,z,.034,.038,d-.251,yellow)
   let n=Math.max(2,Math.floor(d/.899))
   for(let i=0;i<n;i++){
     let u=start+(i+.5)*d/n
     if(s>0&&doors.some(([k,W])=>Math.abs(k-u)<W*.5+.416))continue
     if((q.index===0||!rail)&&u<start+.838)continue
     const x=s*(w-.385)
     F.box(x,.674,u,.487,.093,.454,navy)
     F.box(x,.716,u+.245,.452,.638,.093,0x274275)
     F.box(x,1.261,u+.246,.32,.115,.084,0x375681)
     if(i%2===0)F.pole(s*.501,.363,u+.237,2.155,.023,.023,yellow,4)
   }
 }
 if(!rail||q.index===0){
   const x=-.465,z=start+.421
   F.box(x,.374,z,.577,.419,.41,ink)
   F.box(x,.719,z+.183,.541,.997,.14,ink)
   F.box(x,.804,z,.467,.552,.31,navy)
   F.pole(x,1.345,z-.052,.311,.117,.157,0x9f7158,9)
   F.pole(x,1.588,z-.061,.131,.171,.088,0x302622,9)
   for(let s of [-1,1]){
     F.tube([x+.232*s,1.32,z],[x+.249*s,1.079,z-.144],.081,navy)
     F.tube([x+.249*s,1.079,z-.144],[x+.155*s,1.264,z-.466],.059,0xb88563)
   }
   F.pole(.041,.333,z+.492,2.268,.038,.038,yellow,5)
   F.box(-.489,.334,z+.474,1.032,1.017,.06,0x484f56)
 }
}
function ceiling(q,w,start,end){
 const {F,rail}=q,h=rail?3.215:2.934,z=(start+end)*.5,d=end-start
 F.box(0,2.6,z,w*2-.031,h-2.606,d,rail?white:navy,-25)
 for(let s of [-1,1]){
   F.box(s*(w-.094),h-.058,z,.128,.077,d,rim)
   for(let j=0;j<4;j++)F.box(s*(w-.077),h-.159+.036*j,z,.128,.018,d*(rail?.441:.363),black)
 }
 let wide=rail?1.471:1.819,len=rail?1.884:3.72
 let center=rail?z+.311:z+1.106
 if(rail&&q.index===0)center=z+1.771
 F.box(0,h-.011,center,wide,.182,len,aluminium)
 for(let i of [-1,1]){
   F.pole(0,h+.164,center+i*.264*len,.043,.367,.343,ink,14)
   for(let s=-3;s<=3;s++)F.box(.071*s,h+.204,center+i*.264*len,.027,.02,.576,rim)
 }
 if(!rail){
   F.box(0,h-.016,start+1.593,1.557,.139,1.679,aluminium)
   for(let i=0;i<5;i++)F.box(.264*(i-2),h+.115,start+1.616,.124,.038,1.308,ink)
 }
}
function pantograph(q){
 const g=new Batch(),F=frame(g,0,0),cap=new T.Group()
 for(let s of [-1,1]){
   let x=s*.367
   F.box(x,-.047,.286,.093,.122,2.053,black)
   F.tube([x,.07,-.539],[x*.813,1.144,1.006],.054,black)
   F.tube([x,.112,-.69],[x*.813,1.102,.956],.03,rim)
   F.tube([x*.813,1.144,1.006],[x*.532,2.118,-.382],.04,black)
   F.tube([x*.801,1.077,.842],[x*.464,2.119,-.502],.027,black)
   F.tube([x*.521,2.111,-.374],[x*.521,2.277,-.389],.044,black)
   for(let z of [-.566,-.257]){
    F.tube([.616*s,2.285,z],[.849*s,2.193,z],.027,black)
    F.tube([.849*s,2.193,z],[.964*s,2.103,z],.023,black)
   }
 }
 F.tube([-.34,1.14,1.004],[.342,1.14,1.004],.063,rim,7)
 for(let z of [-.566,-.257])F.box(0,2.274,z,1.278,.036,.093,black)
 F.box(0,2.058,-.359,.553,.084,.331,black)
 g.build(q.material.mat,cap)
 cap.position.set(0,3.226,-.32)
 q.object.add(cap);q.cap=cap
}
function moveDoor(mesh,which,sliding){
 if(!sliding.length)return ()=>{}
 const buffer=mesh.geometry.attributes.position.data
 const {array,stride}=buffer
 const start=sliding[0][which][0]*stride
 const count=sliding[sliding.length-1][which][1]*stride-start
 // Only X/Z of a sliding leaf change. Retain the closed coordinates of
 // those vertices alone, and never resend the rest of the vehicle.
 const parts=sliding.map(span=>{
   const [a,b]=span[which],origin=new Float32Array((b-a)*2)
   for(let j=0,k=a*stride;k<b*stride;k+=stride){
     origin[j++]=array[k];origin[j++]=array[k+2]
   }
   return {offset:a*stride,origin,travel:span.direction*span.w*.912}
 })
 return u=>{
   const lift=.108*Math.min(1,u*7.38)
   buffer.clearUpdateRanges()
   for(const {offset,origin,travel} of parts){
     const L=travel*u
     for(let j=0,k=offset;j<origin.length;k+=stride){
       array[k]=origin[j++]+lift
       array[k+2]=origin[j++]-L
     }
   }
   buffer.addUpdateRange(start,count)
   buffer.needsUpdate=true
 }
}
export function assembly(material,rail,index=0){
 let g=new Batch(),pane=new Batch(),F=frame(g,0,0)
 let object=new T.Group()
 const q={shell:g,panes:pane,F,rail,index,material,object,wheels:[],sliding:[]}
 let L=rail?cars[index]:12.01,w=rail?1.175:1.266
 const front=index===0,back=!rail||index===4
 let start=-L/2+(front?rail?1.047:.415:.354),end=L/2-(back?rail?.932:.273:.354)
 let doors=rail?[[[-1.826,1.016]],[[-.991,1.26],[1.04,1.26]],[],[[-1.072,1.26],[.999,1.26]],[[1.746,1.184]]][index]:[[-4.67,1.224],[-.529,1.279],[4.734,1.247]]
 let axles=rail?[]:[-3.117,2.815]
 for(let s of [-1,1])side(q,s,w,start,end,doors,axles)
 if(rail&&index%2===0){
   let u=index===0?.801:index===4?-.801:0
   railBogie(F,u,2.451)
   for(let s of [-1,1]){
     let H=F.compose(s*w,u,-s*A)
     H.relief([[-1.478,.163],[1.478,.163],[1.269,.434],[.906,.662],[-.792,.662],[-1.271,.411]],.091,-.029,azure,-25)
     for(let i=0;i<3;i++)H.box(0,.271+i*.108,.094,1.61,.024,.021,navy)
   }
 }
 if(!rail)for(let s of [-1,1])for(let t of axles)busWheel(q,F,s*1.253,t)
 if(front)cab(q,w,start,-L/2,true)
 else F.box(0,.171,start+.026,2*w-.057,2.936,.071,ink)
 if(back)cab(q,w,end,L/2,false)
 else F.box(0,.171,end-.021,2*w-.057,2.936,.08,ink)
 seats(q,w,start,end,doors)
 ceiling(q,w,start,end)
 if(rail&&index===0)pantograph(q)
 let mesh=g.build(material.mat,object)
 let glass=pane.build(material.glass,object,false,false)
 let shadow=new Batch()
 shadow.quad([-1.796,.037,-L*.579],[1.796,.037,-L*.579],[1.796,.037,L*.579],[-1.796,.037,L*.579])
 shadow.build(material.shadow,object,false,false)
 let panes=moveDoor(glass,"b",q.sliding),frames=moveDoor(mesh,"g",q.sliding)
 let tiles=mesh.geometry.attributes.tile,brakes=[],matrix=[]
 for(let i=0;i<tiles.count;i++){
   let k=tiles.array[i]
   if(k===-28)brakes.push(i)
   if(k===-18)matrix.push(i)
 }
 let oldDoor=0,lit=false
 const upload=tileChanges(tiles,brakes.concat(matrix).sort((a,b)=>a-b))
 return {object,cap:q.cap,length:L,halfLength:L*.5-.043,halfWidth:w-.013,
   service(tile){
     for(let j of matrix)tiles.array[j]=tile??96
     if(matrix.length)upload()
   },
   update(open,stop,distance,turn){
     if(oldDoor!==open){
       frames(open);panes(open);oldDoor=open
     }
     if(stop!==lit){
       for(let j of brakes)tiles.array[j]=stop?-29:-28
       lit=stop;if(brakes.length)upload()
     }
     for(let {g,a,z} of q.wheels){
        g.rotation.z=a*distance/.47;g.rotation.y=a*A-(z<0?turn:0)
     }
   }
 }
}
export function bellows(material){
 const g=new Batch(),root=new T.Group()
 const p=(j,i)=>{
   let r=j%2?.054:0
   return [[-1.08-r,.161],[1.08+r,.161],[1.092+r,2.872],[.954+r,3.114+r],[-.954-r,3.114+r],[-1.092-r,2.872]][i].concat(.81*(j/12-.5))
 }
 for(let i=0;i<6;i++)for(let j=0;j<12;j++){
    let n=(i+1)%6
    g.quad(p(j,i),p(j,n),p(j+1,n),p(j+1,i),19,j%2?0x423e3e:0x151819)
 }
 const mesh=g.build(material.mat,root)
 let attr=mesh.geometry.attributes.position.data
 const src=attr.array.slice()
 let last=Infinity
 return {group:root,curve(slope){
   if(Math.abs(slope-last)<.012)return
   for(let j=0;j<attr.array.length;j+=5){
      attr.array[j+2]=src[j+2]*(1+src[j]*slope)
   }
   attr.needsUpdate=true;last=slope
 }}
}
