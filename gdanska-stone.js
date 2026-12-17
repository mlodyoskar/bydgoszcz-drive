// Surveyed historic frontages on Gdańska. All offsets are in metres.
// Window apertures and the walls share a cut line. A second loop behind
// the face defines the reveal, including the soffit of a round head.
import {face} from "./shell.js"
import {crown} from "./classic.js"
import {along} from "./masonry.js"
export const trim=0xf5e8ce, buff=0xccb695, ochre=0xb08857, bronze=0x49392d, iron=0x372f2e
export const tile=19
const glass=[0x495465,0x263346,0x414044,0x584841,0x677178,0x404a50]
export const each=(l,r,n,fn)=>{const u=(r-l)/n;for(let i=0;i<n;i++)fn(l+(i+.5)*u,i,u)}
export function footprint(g,b,height,skip,wall,k=-37,roof=0x978e87,t=55,decorate){
 const p=b[3],top=[],L=p.length
 for(let i=0;i<L;i+=2){
    let x=p[i],z=p[i+1],X=p[(i+2)%L],Z=p[(i+3)%L],w=Math.hypot(X-x,Z-z)
    top.push([x,height,z])
    if(skip.includes(i/2))continue
    g.wall(x,z,X,Z,-3,height,k,wall,w/3.5,(height+3)/3.5)
    if(decorate&&w>2)decorate(along(g,x,z,X,Z),w,i/2)
 }
 face(g,[top],t,roof,3.8)
}
// A continuous cast stone moulding, including the underside seen from a car.
// profile is an alternating list of height above datum and outward projection.
export function mould(g,F,x,y,z,w,profile,m=trim,k=19){
 let l=x-w*.5,r=x+w*.5
 const P=(u,i)=>F.P(u,y+profile[i],z+profile[i+1])
 let max=profile.length-2
 g.quad(P(l,0),P(r,0),P(r,max),P(l,max),k,m,w/3,.1)
 for(let i=2;i<=max;i+=2){
    g.quad(P(l,i-2),P(r,i-2),P(r,i),P(l,i),k,m,w/3,.1)
    if(i>2){
      g.tri(P(l,0),P(l,i-2),P(l,i),k,m)
      g.tri(P(r,0),P(r,i-2),P(r,i),k,m)
    }
 }
}
export function ogee(g,F,x,y,z,w,height=.25,extension=.3,m=trim){
 let t=height,r=extension
 mould(g,F,x,y,z,w,[0,-.045,0,r*.44,t*.54,r*.85,t*.57,r,t,r,t,-.045],m)
}
function path(x,y,w,h,b,n){
 let r=w*.5,Y=y+h-b
 let cap=b>=r-1e-7?Array.from({length:n+1},(_,i)=>[x-r*Math.cos(Math.PI*i/n),Y+b*Math.sin(Math.PI*i/n)]):crown(x,Y,w,b,n)
 return [[x-r,y],...cap,[x+r,y]]
}
export function openwork(g,F,detail){
 let cuts=[]
 function recess(x,y,w,h,o={}){
   let {b=0,depth=.204,shadow=0xb8a894,rim=trim,edge=.08,frame=0xf1eddf,columns=2,trans=.72,
     sill=0,style=0,back=-21,bar=.067,arches=b>.62?10:6}=o
   let seed=Math.floor(Math.abs(301.97*x+27.137*y+85.33*w)),shade=o.glass||glass[seed%glass.length]
   let z=-depth,Y=y+h-b
   let opening=path(x,y,w,h,b,detail?arches:4)
   if(!detail){
     F.panel(x,y,.017,w,h-b*.2,shade,typeof back==="number"&&back?back:-22)
     return
   }
   cuts.push({opening,x,y,w,h,b})
   let slit=opening.map(p=>F.P(...p,0))
   let inner=opening.map(p=>F.P(...p,z))
   let outer=edge?path(x,y-edge,w+2*edge,h+2*edge,b?b+edge:0,arches):null
   // Distinct joins at the jamb, spring line, arch and bottom sill.
   for(let j=0,i=opening.length-1;j<opening.length;i=j++){
      g.quad(slit[i],slit[j],inner[j],inner[i],19,shadow)
      if(!edge)continue
      let p=F.P(...outer[i],.036),q=F.P(...outer[j],.036)
      g.quad(slit[i],slit[j],q,p,19,rim)
   }
   if(sill)F.box(x,y-.11,.037,w+.29,.115,sill,rim)
   if(!back)return
   // Split the fanlight from the glazing below. UV seams follow the lights.
   if(back==="clear"&&g.panes){
      const U=x-w*.5,V=x+w*.5
      for(let j=0;j<columns;j++){
        let a=U+j*w/columns,b=U+(j+1)*w/columns
        g.panes.quad(F.P(a,y,z),F.P(b,y,z),F.P(b,Y,z),F.P(a,Y,z),19,shade)
      }
      if(b)face(g.panes,[opening.slice(1,-1).map(p=>F.P(...p,z))],19,shade,w)
   }else{
      let tint=back==="clear"?-22:back
      F.panel(x,y,z,w,h-b,shade,tint,columns,1)
      if(b)F.poly(opening.slice(1,-1).map(p=>[...p,z]),shade,tint,2)
   }
   if(!frame)return
   const zf=z+.031,v=b?Y:y+h*trans
   for(let i=0;i<=columns;i++){
     let u=x+w*(i/columns-.5)
     let t=i===0||i===columns?bar:bar*.53
     F.panel(u,y,zf,2*t,h-b,frame)
   }
   F.panel(x,y,zf+.005,w,bar,frame)
   if(!b)F.panel(x,Y-bar,zf+.005,w,bar,frame)
   if(trans||b)F.panel(x,v-bar*.62,zf+.01,w,bar*1.24,frame)
   if(style&&Y-y>1.8){
     let H=b?h-b:h*trans
     let top=(seed%3)*.06
     // Fabric drapes sit on the inside of each opening.
     for(let s of [-1,1]){
       let p=x+s*(w*.5-.062),q=p-s*w*(.125+top)
       F.poly([[p,y+.07,z+.008],[p,y+H-.036,z+.008],[q,y+H-.036,z+.008],[p-s*.05,y+H*.34,z+.009],[q+s*.03,y+.07,z+.008]],seed%2?0xb3ada1:0x706967)
     }
   }
 }
 // Walls with real holes. A course joint follows the individual arches.
 function wall(l,r,L,H,m,k=-37,joints=0,shadow=0x9b8067,scale=3.5){
   if(cuts.length&&joints&&detail){
    for(let v=L+joints;v<H-.04;v+=joints){
      let last=l
      const line=(u)=>{if(u>last+.03)F.panel((u+last)*.5,v,.008,u-last,.029,shadow)}
      for(let {x,y,w,h,b} of cuts.sort((a,b)=>a.x-b.x)){
       if(v<=y||v+.025>y+h)continue
       let dh=Math.max(0,v-y-h+b),e=w*.5
       if(dh&&b)e=Math.sqrt(Math.max(0,e*e-dh*(dh+(e*e-b*b)/b)))
       line(x-e);last=x+e
      }
      line(r)
    }
   }
   let loops=[[[l,L],[r,L],[r,H],[l,H]],...cuts.map(a=>a.opening)]
   face(g,loops.map(points=>points.map(p=>F.P(...p))),k,m,scale)
   cuts=[]
 }
 return {recess,wall}
}
// Turned stone, terracotta and metal fittings. A stack of elliptical sections
// allows the axis of the object to move between tiers.
export function turn(g,F,x,y,z,rings,n=8){
 let prev
 for(let [dy,r,t,c,dx=0,dz=0] of rings){
   let loop=[]
   for(let j=0;j<n;j++){
     let a=Math.PI*2*j/n
     loop.push(F.P(x+dx+r*Math.cos(a),y+dy,z+dz+t*Math.sin(a)))
   }
   if(prev)for(let i=0,j=n-1;i<n;j=i++){
     if(r+t===0)g.tri(prev[j],prev[i],loop[i],19,c)
     else g.quad(prev[j],prev[i],loop[i],loop[j],19,c)
   }
   prev=loop
 }
}
// Cast iron balcony panel with diamond diagonals, small gold bosses and
// backed planting trough. Real projecting side returns follow the slab.
export function gallery(g,F,x,y,z,w,depth=.78,flowers=false,m=iron){
 let left=x-w*.5,right=x+w*.5,front=z+depth-.065
 F.box(x,y+.046,front,w,.043,.049,m)
 F.box(x,y+.831,front,w+.067,.051,.058,m)
 for(let side of [-1,1]){
   let u=x+side*w*.5
   F.box(u,y+.82,z+depth*.5,.047,.07,depth,m)
   for(let j=0;j<4;j++)F.box(u,y,z+depth*j*.25,.026,.833,.026,m)
 }
 each(left,right,Math.ceil(w/.46),(u,i,b)=>{
   let r=b*.5
   F.panel(u-r,y,front+.018,.031,.84,m)
   let pts=[[u-r,y+.424],[u,y+.767],[u+r,y+.424],[u,y+.099]]
   for(let j=0,k=3;j<4;k=j++){
     let [a,b]=pts[k],[c,d]=pts[j],R=.016
     g.quad(F.P(a-R,b,front),F.P(c-R,d,front),F.P(c+R,d,front+.022),F.P(a+R,b,front+.022),19,m)
   }
   if(!(i%2))F.disk(u,y+.434,front+.014,.049,0xb3894f,6)
 })
 F.box(right,y,front,.039,.873,.04,m)
 if(!flowers)return
 let len=w*.76
 F.box(x,y+.596,front-.118,len,.233,.247,0x7d4631)
 F.box(x,y+.795,front-.111,len+.072,.043,.269,0x4c372b)
 each(x-len*.5,x+len*.5,Math.ceil(len/.147),(u,i)=>{
   let a=Math.cos(i*1.84),b=Math.sin(i*2.7),v=y+.866+b*.037,f=front+.034*a
   F.pole(u,v-.095,f,.124,.087,.111,i%3?0x4f662b:0x243b20,4)
   F.disk(u,v+.071,f+.106,.091+b*.015,[0xac1c28,0xcc253b,0x855228,0x9e271d,0xc62838][i%5],5)
 })
}
