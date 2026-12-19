import {rng} from './util.js'

// Grodzka 7, 9 and 11. The river-facing timber grids differ. In the tall
// centre bay the two pairs of windows flank a single cargo opening below a
// full-width header. The white infill reduces to small panels at the ridge.
const coal=0x291e1a,wood=0x42322c,bronze=0x685952,shadow=0x1d1b1c
export function gabledStore(g,A,id,width,eave,peak,profile,detail){
 const central=id===37420,round=id===64448
 const random=rng(id)
 const oak=()=>[0x33231f,0x342824,0x352623,0x2d211f,0x3c2d26][Math.floor(random()*5)]
 // All widths are physical even where the eave lines are out of square.
 function timber(u,y,U,Y,b=.164,z=.136,m=oak()){
  const dx=(U-u)*width,dy=Y-y,length=Math.hypot(dx,dy)
  if(length<.012)return
  const du=-dy*b/(2*length*width),dh=dx*b/(2*length)
  const l=A(u-du,y-dh,z),r=A(u+du,y+dh,z),L=A(U-du,Y-dh,z),R=A(U+du,Y+dh,z)
  g.quad(l,L,R,r,19,m)
  if(!detail)return
  g.quad(A(u-du,y-dh,.012),A(U-du,Y-dh,.012),L,l,19,shadow)
  g.quad(r,R,A(U+du,Y+dh,.012),A(u+du,y+dh,.012),19,wood)
 }
 function opening(u,v,h,H,style=0){
  const inset=(detail?.082:0)/width,sill=h+.085,head=H-.09
  const m=style===2?0x493a31:style===1?0x98b1be:0x677e8b
  const quad=(x,y,X,Y,z,c,k=19)=>g.quad(A(x,y,z),A(X,y,z),A(X,Y,z),A(x,Y,z),k,c,.995,.995)
  quad(u,h,v,H,.022,shadow)
  quad(u+inset,sill,v-inset,head,.036,m,style===2?19:-21)
  if(!detail)return
  const t=(v-u)
  if(style===2){
    for(let i=1;i<6;i++)timber(u+i*t/6,h,u+i*t/6,H,.018,.056,coal)
    for(let f of [.229,.766])timber(u,h+(H-h)*f,u+t*.71,h+(H-h)*f,.081,.082,shadow)
  }else{
    for(let x of [u,v])timber(x,h,x,H,.134,.137)
    if(H-h>1.41){
     const y=h+(H-h)*.51
     timber(u,y,v,y,.046,.069,coal)
     if(!style)quad(u+inset,y+.033,v-inset,head,.051,0x8ba7bc,-21)
    }
  }
  timber(u-.005,h,v+.005,h,.107,.166,bronze)
  timber(u-.005,H,v+.005,H,.114,.169)
 }
 const levels=central?[2.606,5.598,8.514,11.38,14.33,16.911]:round?[2.61,5.589,8.445,11.086]:[2.603,5.51,8.343,11.142,13.832]
 const lines=central?[0,.144,.264,.344,.451,.548,.657,.739,.855,1]:round?[0,.154,.249,.402,.521,.636,.775,.869,1]:[0,.122,.224,.34,.437,.561,.683,.796,.899,1]
 const limit=y=>round?.5-.5*Math.sqrt(Math.max(0,1-Math.pow((y-eave)/(peak-eave),1/.619))):.5*(y-eave)/(peak-eave)
 for(let j=0;j<lines.length;j++){
    let u=lines[j]
    timber(u,2.565,u,profile(u),u===0||u===1?.222:.166,.116)
 }
 for(let i=0;i<levels.length;i++){
    const y=levels[i],Y=levels[i+1]||peak-.365,H=Y-y
    for(let t of [0,.48]){
     const at=y+H*t
     let l=at<=eave?0:limit(at)
     if(l<.494)timber(l,at,1-l,at,t===0?.211:.137,t===0?.142:.104)
    }
    const lift=(a,b,h,H,k)=>{if(Math.min(profile(a),profile(b))>=H-.114)opening(a,b,h,H,k)}
    if(central){
     if(i===0)lift(.451,.548,y+.118,Y-.118,2)
     else if(i<4)lift(.452,.548,y+.167,Y-.124,1)
     else if(i===4)for(let [a,b] of [[.344,.451],[.452,.548],[.549,.657]])lift(a,b,y+.136,Y-.18,1)
     if(i<4)for(let [a,b] of [[.144,.264],[.739,.855]])lift(a,b,y+.296,Y-.227,i===2?1:0)
    }else if(round){
     if(i<3)for(let [a,b] of [[.249,.402],[.636,.775]])lift(a,b,y+.279,y+H*.604,i===1?2:0)
     if(i===3)lift(.403,.52,y+.186,y+.874,1)
     if(i===0)lift(.401,.522,y+.092,Y-.211,2)
    }else{
     if(i<4)lift(.431,.561,y+.107,Y-.127,i===0||i===2?2:1)
     if(i<3)for(let [a,b] of [[.122,.224],[.796,.899]])lift(a,b,y+.19,Y-.217,i===0?2:0)
    }
 }
 for(const i of [0,1]){
  const dir=i? -1:1
  timber(i+dir*(central?.207:.158),2.591,i,eave-.066,.216,.187,coal)
  if(!round)timber(i,eave-.033,.5,peak,.246,.197,coal)
 }
 timber(0,2.583,1,2.583,.279,.194,coal)
 if(!detail)return
 // Square-ended rafter tails, iron straps and a preserved hoisting hook.
 for(let i=0;i<lines.length;i++){
  const u=lines[i],m=(i%2)?.018:-.019
  timber(u+m,2.514,u+m,2.697,.147,.253,0x4c3b33)
  const top=profile(u)
  for(const y of levels)if(y<top-.251){
    const R=.046
    g.bar(A(u,y,.164),A(u,y,.196),R,random()<.58?bronze:coal,5)
  }
 }
 if(!round){
   g.bar(A(.5,peak-2.155,.127),A(.5,peak-2.155,.796),.088,coal,4)
   g.bar(A(.5,peak-2.557,.081),A(.5,peak-2.155,.617),.035,wood,4)
   g.bar(A(.5,peak-2.17,.77),A(.5,peak-2.904,.77),.022,bronze,4)
 }
 const [x,,z]=A(.494,0,.341)
 ;(g.bulbs??=[]).push({x,z,y:g.base+eave*.785,old:true,radius:width*.86,strength:.726})
}

export function grainDormers(g,side,length,half,eave,peak,profile,round,detail){
 // Shallow, paired shed roofs on the warehouse and a second tier on the
 // lower barrel vault. The sill follows the actual roof profile at its foot.
 const at=t=>profile(.5*t)
 const rows=round?[[.023,.166,1.08],[.317,.418,1.18]]:[[.135,.49,1.154],[.553,.823,.877]]
 const centers=round?[.19,.47,.77]:[.227,.692]
 for(let j=0;j<rows.length;j++){
  const [base,rear,height]=rows[j],front=at(base)
  const center=front+height,top=at(rear)+.043
  for(const v of centers){
   const hw=(round?.442:j?.34:.438)/length
   const frame=(u,t=base,h=center)=>side(v+u*hw,h,-half*t)
   const A=frame(-1,base,front-.082),B=frame(1,base,front-.082)
   g.quad(A,B,frame(1),frame(-1),19,wood)
   for(let s of [-1,1])g.tri(frame(s,base,front-.072),frame(s),frame(s,rear,top),19,coal)
   const lower=front+.094,head=center-.103
   g.quad(frame(-.79,base-.009,lower),frame(.79,base-.009,lower),frame(.79,base-.009,head),frame(-.79,base-.009,head),-21,0x8293a1)
   const edge=u=>frame(u,base-.047,center+.033)
   const ridge=u=>frame(u,rear,top)
   g.quad(edge(-1.32),edge(1.32),ridge(1.32),ridge(-1.32),54,0xffe6da,.387,.63)
   if(detail){
    g.bar(edge(-1.32),edge(1.32),.077,coal,4)
    for(let t of [-1.32,1.32])g.bar(edge(t),ridge(t),.047,wood,4)
    g.bar(frame(-1,base-.012,lower-.051),frame(1,base-.012,lower-.051),.043,bronze,4)
   }
  }
 }
}

