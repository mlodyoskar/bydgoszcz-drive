import {frame} from "./masonry.js"
import {TAU} from "./util.js"
// Ring, counter-coloured hospital cross and bevelled edge fixtures.
// Standalone pads follow the gridded terrain, the rooftop is part of Jurasz.
export function padPaint(g,d,cell,hi){
 const [old,base]=[g.drape,g.base]
 g.base=0;g.drape=d.drawY
 for(const p of cell.helipads){
  const A=frame(g,p.x,p.z,p.b),w=p.width,h=p.depth
  let R=Math.min(w,h)*.5
  const white=0xe7e6dc,red=0xc03126,yellow=0xe4b646
  const quad=(x,z,X,Z,y,c,k=19)=>{
    let n=Math.ceil((X-x)/1.94),m=Math.ceil((Z-z)/1.94)
    let dx=(X-x)/n,dz=(Z-z)/m
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     let a=x+i*dx,b=z+j*dz
     g.quad(A.P(a,y,b),A.P(a+dx,y,b),A.P(a+dx,y,b+dz),A.P(a,y,b+dz),k,c,dx/3.44,dz/3.44)
    }
  }
  const rect=(x,z,W,H,y,c,k=19)=>quad(x-W*.5,z-H*.5,x+W*.5,z+H*.5,y,c,k)
  let medical=p.id===2||p.id===3||p.id===6||p.id===7
  rect(0,0,w,h,.051,medical?0x939b95:0xa8a99e,53)
  for(let i of [-1,1]){
    rect(i*(w/2-.388),0,.147,h-.63,.071,white)
    rect(0,i*(h/2-.388),w-.639,.147,.072,white)
  }
  if(hi){
    let n=Math.round(w/4.7)
    for(let j=1;j<n;j++){
     rect(w*(j/n-.5),0,.021,h,.059,0x595c5a)
     rect(0,h*(j/n-.5),w,.023,.059,0x595c5a)
    }
  }
  const segments=hi?96:40,r=R*.773
  const Q=(i,off=0)=>A.P((r-off)*Math.cos(TAU*i/segments),.079,(r-off)*Math.sin(TAU*i/segments))
  const trim=Math.min(.382,r*.058)
  for(let i=0;i<segments;i++)g.quad(Q(i),Q(i+1),Q(i+1,trim),Q(i,trim),19,medical?yellow:white)
  const l=Math.min(1.11,R*.134)
  if(medical){
   rect(0,0,l*2.15,l*6.44,.076,white)
   rect(0,0,l*6.44,l*2.15,.079,white)
  }
  const color=medical?red:white
  for(let i of [-1,1])rect(i*l*1.092,0,.435*l,3.55*l,.086,color)
  rect(0,0,2.214*l,.437*l,.088,color)
  if(p.id===8)continue
  let n=Math.round(R*.62)
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
    const B=A.compose(0,0,Math.PI*.5*j)
    let x=(R-.222)*(2*i/n-1),z=R-.222
    B.pole(x,.064,z,.061,.13,.1,0x4e524e,6)
    B.pole(x,.125,z,.065,.089,.056,0x48f8b8,6,-20)
    if(hi&&i===0){
      const [X,,Z]=B.P(x,0,z)
      ;(g.bulbs??=[]).push({x:X,z:Z,y:d.drawY(X,Z)+.235,radius:2.1,old:false,strength:.22})
    }
  }
 }
 g.base=base;g.drape=old
}
