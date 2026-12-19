import {TAU} from "./util.js"

// Street cars share a mesh batch with the masonry and a separate, blended
// sheet with the shop windows. Build the actual pieces behind the glass so
// the driver's perspective and the wing mirrors see the right silhouettes.
export function streetCabin(g,p,Q,box,A,form,type,ink,seed,running,ux,uz){
 const [L,W,H,T,v0,v1,v2,v3,B,R,C]=form
 const van=type===4,cloth=[0x3c3938,0x293037,0x434342,0x32353a,0x373231,0x48423b][(seed>>>1)%6]
 const black=0x161b1f,silver=0x969da0,liner=0x272829
 const front=van?.24:-.076
 const shoulder=H+(van?.323:.148),head=Math.min(T-.117,shoulder+(van?.235:.166))
 const seat=(u,v,rear=false)=>{
   const w=rear?.196:.235,r=rear?.111:.131
   const h=shoulder-(rear?.038:0),y=H-.336,t=head-(rear?.068:0)
   const left=p(u-w,y,v+.057),right=p(u+w,y,v+.057)
   const top=p(u-w*.83,h,v-.063),end=p(u+w*.83,h,v-.063)
   const a=p(u-w*.85,h-.004,v-.166),b=p(u+w*.85,h-.004,v-.166)
   Q(left,right,end,top,19,cloth);Q(top,end,b,a,19,liner)
   Q(p(u-w,y,v-.061),p(u+w,y,v-.061),b,a,19,liner)
   if(!rear){
    Q(left,top,a,p(u-w,y,v-.061),19,liner)
    Q(right,end,b,p(u+w,y,v-.061),19,liner)
   }
   // Short headrest post and a rounded upper edge.
   const low=h+.029
   Q(p(u-.056,h-.026,v-.094),p(u+.056,h-.026,v-.094),p(u+.056,low+.031,v-.094),p(u-.056,low+.031,v-.094),19,silver)
   const dh=Math.max(.083,t-low)
   box(u,low,v-.093,r*2,dh,.119,cloth)
 }
 const shade=(u,v,y,col=liner)=>Q(p(-u,y,v),p(u,y,v),p(u,y-.213,v),p(-u,y-.213,v),19,col)
 // Shelf, dashboard, bulkhead and interior door panels.
 if(van){
  // Lined cargo bulkhead behind the two front seats.
  Q(p(-W*.91,H-.32,-.27),p(W*.91,H-.32,-.27),p(C,T-.027,-.27),p(-C,T-.027,-.27),19,0x363a3c)
  for(let i=-2;i<=2;i++){
   const x=i*.28
   Q(p(x-.034,H-.127,-.252),p(x+.034,H-.127,-.252),p(x+.034,T-.14,-.252),p(x-.034,T-.14,-.252),19,0x4a4b4c)
  }
 }
 const shelf=H-.021
 Q(p(-W*.91,shelf,v0),p(W*.91,shelf,v0),p(W*.91,shelf,v1),p(-W*.91,shelf,v1),19,liner)
 Q(p(-W*.913,H-.085,v3-.576),p(W*.913,H-.085,v3-.576),p(W*.831,H+.025,v3),p(-W*.831,H+.025,v3),19,0x242527)
 shade(W*.91,v3-.576,H-.085)
 for(const s of [-1,1]){
  Q(p(s*(W-.127),H-.344,v0),p(s*(W-.127),H-.344,v3),
    p(s*(W-.144),H+.003,v3),p(s*(W-.144),H+.003,v0),19,liner)
  seat(.46*W*s,front)
  if(!van&&type!==5)seat(.449*W*s,Math.max(v1+.11,-1.074),true)
 }
 // Rear-view mirror and steering rim.
 box(0,T-.17,v2+.028,.207,.076,.057,black)
 Q(p(-.024,T-.119,v2),p(.024,T-.119,v2),p(.024,T-.049,v2-.038),p(-.024,T-.049,v2-.038),19,black)
 const wheel=(t,r)=>p(-W*.46+r*Math.sin(t),H-.082+r*Math.cos(t),v3-.658+.34*r*Math.cos(t))
 for(let i=0;i<10;i++){
  const t=i*TAU/10,next=(i+1)*TAU/10
  Q(wheel(t,.157),wheel(t,.188),wheel(next,.188),wheel(next,.157),19,0x121314)
 }
 if(running){
  // Only moving traffic has a driver. The low-detail driver is visible
  // through the windshield and does not occupy a pedestrian slot.
  const skin=[0xb17b60,0xac7b60,0x865640,0xd3a489][(seed>>>2)&3],u=-W*.46,v=front+.146
  const crown=Math.min(T-.096,H+(van?.368:.347))
  box(u,H-.294,v,.381,.443,.225,seed&4?0x343546:0x39463d)
  const [x,,z]=p(u,0,v)
  g.pole(x,z,crown-.211,crown-.053,.076,.102,skin,7)
  g.pole(x,z,crown-.089,crown-.015,.108,.073,0x312820,7)
  g.circle(x,z,crown-.015,.073,19,0x312820,1,7)
 }
 function pane(a,b,c,d,slot,lo=0,hi=1){
  const q=g.panes,base=q.base,drape=q.drape
  q.drape=g.drape;q.base=g.base
  q.quad(a,b,c,d,slot,0x334a54,hi-lo,1,0,lo)
  q.base=base;q.drape=drape
 }
 function wind(left,right,topR,topL,front){
   const f=front?1:-1
   const curve=(u,v,offset=.0)=>{
    const q=A(A(left,right,u),A(topL,topR,u),v)
    const arch=4*u*(1-u),b=(.034*arch+offset)*f
    q[0]+=ux*b;q[1]+=.019*arch+offset*.74;q[2]+=uz*b
    return q
   }
   for(let j=0;j<4;j++){
    const u=j*.25,v=u+.25
    pane(curve(u,0),curve(v,0),curve(v,1),curve(u,1),front?-63:-64,u,v)
   }
   // Wiper strips sit just proud of the laminated surface.
   for(const [a,b] of front?[[.052,.473],[.504,.939]]:[ [.269,.724] ]){
    const y=front?.04:.073
    Q(curve(a,y,.009),curve(b,y+.048,.009),curve(b,y+.068,.012),curve(a,y+.022,.012),19,black)
   }
 }
 function mirror(s){
   const u=W-.039,h=H+.149,v=v3-.408
   const glass=p((u+.102)*s,h,v-.072)
   const ring=(j,rear)=>{
    const t=j*TAU/8,ru=Math.cos(t)*.122,rh=Math.sin(t)*.065
    return p((u+.108+ru*(rear?1:.84))*s,h+rh*(rear?1:.81),v+(rear?-.068:.071)-ru*.27)
   }
   const nose=p((u+.098)*s,h+.003,v+.081)
   for(let i=0;i<8;i++){
    const a=ring(i,true),b=ring(i+1,true),c=ring(i+1,false),d=ring(i,false)
    Q(a,b,c,d,i<4?-25:19,i<4?ink:black)
    g.tri(nose,d,c,i<4?-25:19,i<4?ink:black)
    g.tri(glass,b,a,-22,0x7094a1)
   }
   box(s*(W-.086),h-.042,v,.145,.05,.056,black)
 }
 return {wind,mirror,pane}
}

