import {lettering} from './villaText.js'
// Aluminium or enamel house plaques. All numerals use local stroke
// geometry. A missing number is deliberately left unmarked.
const paths=[
 '2,0 1,0 0,1 0,4 1,5 2,5 3,4 3,1 2,0',
 '.45,3.6 1.8,5 1.8,0 .6,0 3,0',
 '0,3.94 .73,4.87 1.95,5 2.98,4.11 2.98,3.18 .08,.09 3.05,.09',
 '.06,4.9 2.04,4.95 2.89,4.15 2.89,3.32 2,2.62 1,2.62 2,2.62 2.99,1.94 2.99,.88 2,.07 .91,.07 0,.79',
 '2.34,0 2.34,4.98 .11,1.58 3,1.58',
 '2.97,4.91 .36,4.91 .14,2.68 2,2.83 2.95,2 2.95,.96 2,.08 .8,.08 0,.82',
 '2.77,4.64 1.81,5 1.12,4.93 .04,3.21 .04,.89 .88,.07 2.1,.07 2.93,.89 2.93,2.18 2.02,2.93 .93,2.93 .04,2.18',
 '0,4.91 2.92,4.91 .55,.09',
 '.95,2.61 .11,3.28 .11,4.24 .95,4.96 2.02,4.96 2.89,4.24 2.89,3.28 2.02,2.61 .95,2.61 .03,1.89 .03,.84 .91,.08 2.1,.08 2.96,.84 2.96,1.89 2.02,2.61',
 '.1,.38 1.04,.02 1.86,.07 2.96,1.75 2.96,4.17 2.1,4.96 .93,4.96 .08,4.17 .08,3.02 .95,2.26 2.1,2.26 2.96,3.02'
].map(p=>p.split(' ').map(a=>a.split(',').map(Number)))
paths['/']=[[.16,-.15],[2.84,5.15]]
export function plaque(ctx,F,x,y,z,wide=false,cast=false){
 if(!ctx.no||ctx.tagged)return
 let {g,no,contemporary}=ctx
 let v=String(no),h=wide?.212:.165,d=h*.2,w=d*(v.length*4.77+1.54)
 const ink=cast?0x442f26:0xf8f7eb
 let back=contemporary?0x333837:ctx.urban?0x1e385b:0x274571
 if(!cast)F.box(x,y-h*.26,z+.019,w,h*1.516,.044,back)
 if(!cast&&!contemporary)F.panel(x,y-h*.223,z+.043,w-.023,.019,0xb84439)
 for(let i=0;i<v.length;i++){
  const t=x+(i-(v.length-1)*.5)*d*4.77,s=paths[v[i]]
  if(s){
   for(let j=1;j<s.length;j++){
    const [u,a]=s[j-1],[U,A]=s[j]
    const du=U-u,dv=A-a,len=Math.hypot(du,dv),tx=du/len,ty=dv/len
    const p=(u,a,j,k)=>F.P(t+d*(u-1.5+.396*j*ty+.237*k*tx),y+d*(a-.396*j*tx+.237*k*ty),z+.045)
    const pts=[p(u,a,-1,-1),p(U,A,-1,1),p(U,A,1,1),p(u,a,1,-1)]
    g.quad(...pts,19,ink)
    if(cast){
     const rear=pts.map(([x,y,z])=>[x+Math.sin(F.a)*.061,y,z-Math.cos(F.a)*.061])
     for(let i=0;i<4;i++){let k=(i+1)%4;g.quad(pts[i],pts[k],rear[k],rear[i],19,ink)}
    }
   }
  }else lettering(g,F,v[i],t,y+.003,z+(cast?0:.044),h*(cast?.713:.94),ink,cast?.046:0,ink)
 }
 ctx.tagged=true
}
