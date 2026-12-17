import plan from "./airways.json" with {type:"json"}
import {runway} from "./flightField.js"
import {near,contains} from "./util.js"
const {taxi,parking,pads,grass}=plan

const limits=new WeakMap()
for(let list of [taxi.map(r=>r[2]),parking,pads,grass.map(r=>r[2])])for(const coords of list){
 let l=Infinity,b=Infinity,r=-Infinity,t=-Infinity
 for(let k=0;k<coords.length;k+=2){
  l=Math.min(l,coords[k]);r=Math.max(r,coords[k]);b=Math.min(b,coords[k+1]);t=Math.max(t,coords[k+1])
 }
 limits.set(coords,[l,b,r,t])
}
function trace(ctx,p){
 ctx.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])
}
export function paintLanes(ctx,x,z){
 if(x<-3750||z<1540||x>340||z>4150)return
 function nearby(path){
  const [l,b,r,t]=limits.get(path)
  return x+199>=l&&z+199>=b&&r+39>=x&&t+39>=z
 }
 ctx.save()
 ctx.lineCap="round";ctx.lineJoin="round"
 ctx.fillStyle="#00ff00"
 ctx.beginPath()
 for(let p of pads)if(nearby(p)){
  trace(ctx,p);ctx.closePath()
 }
 ctx.fill()
 ctx.strokeStyle="#ff0000"
 for(let [ref,w,p] of taxi)if(nearby(p)){
  ctx.lineWidth=w
  ctx.beginPath();trace(ctx,p);ctx.stroke()
 }
 ctx.restore()
}
export function stripHeight(d,x,z){
 if(x< -2740||z<2930||x> -249||z>3347)return
 const {u,v}=runway.local(x,z)
 if(u>=0&&u<=runway.length&&Math.abs(v)<30.31)return d.drawY(x,z)+.074
}
export function onTaxiway(x,z){
 if(x< -3550||z<1550||x>340||z>4150)return false
 for(let p of pads){
  const [l,b,r,t]=limits.get(p)
  if(x>=l&&x<=r&&z>=b&&z<=t&&contains(x,z,p))return true
 }
 for(let [,w,p] of taxi){
  const [l,b,r,t]=limits.get(p)
  if(x<l-w||x>r+w||z<b-w||z>t+w)continue
  for(let n=2;n<p.length;n+=2)if(near(x,z,p[n-2],p[n-1],p[n],p[n+1]).d<w*w*.25)return true
 }
 return false
}
export function displayAirfield(ctx,l,b,r,t,scale){
 if(l>320||b>4140||r< -3540||t<1510)return
 ctx.save();ctx.lineJoin="round"
 ctx.lineCap="butt"
 ctx.strokeStyle="#395449"
 for(let [,w,p] of grass){
  ctx.beginPath();trace(ctx,p);ctx.lineWidth=w;ctx.stroke()
 }
 ctx.fillStyle="#394b59"
 for(let p of pads){ctx.beginPath();trace(ctx,p);ctx.fill()}
 ctx.strokeStyle="#42596e"
 for(let [,w,p] of taxi){ctx.beginPath();trace(ctx,p);ctx.lineWidth=Math.max(.65/scale,w);ctx.stroke()}
 const {x,z,X,Z}=runway
 const line=()=>{ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(X,Z);ctx.stroke()}
 ctx.lineWidth=Math.max(2.6/scale,64);ctx.strokeStyle="#6a859e";line()
 ctx.lineWidth=Math.max(1/scale,42);ctx.strokeStyle="#354358";line()
 ctx.setLineDash([Math.max(28,5/scale),Math.max(23,4/scale)])
 ctx.lineWidth=Math.max(.75/scale,1.08);ctx.strokeStyle="#c1e3ff";line();ctx.setLineDash([])
 if(scale>.037)for(let [u,caption] of [[0,"08"],[runway.length,"26"]]){
   let p=runway.position(u,-39-7/scale)
   ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font='700 '+(11/scale)+'px system-ui';ctx.fillStyle="#d3eaff";ctx.fillText(caption,p.x,p.z)
 }
 ctx.restore()
}

