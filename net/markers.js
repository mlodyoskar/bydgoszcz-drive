import {COLORS} from "./wire.js"

export function mapMarkers(net,pois,onClick){
 let hits=[]
 function mapDraw(c,u,v,w,h,small,occupied,ax,az){
  if(!small)hits=[]
  if(!net.sharing)return
  const mx=w*.5,mz=h*.5,placed=[]
  c.save()
  function draw(p,color,name,id){
   let x=u(p.x),z=v(p.z),r=small?8:12
   const fx=x-mx,fz=z-mz
   let edge=false,heading=p.a
   if(small){
    const scale=Math.max(1,Math.abs(fx)/(mx-16),Math.abs(fz)/(mz-15))
    edge=scale>1
    x=mx+fx/scale;z=mz+fz/scale
    if(edge)heading=Math.atan2(fx,-fz)
    if(z>h-36&&x<93)z=h-43
    if(z<33&&x>w-39)z=42
   }else if(x<0||x>w||z<0||z>h)return
   // If a group is parked together, fan the icons out and connect
   // them to the true position. Keep the driver's own arrow readable.
   const tx=x,tz=z,angle=Math.atan2(z-az,x-ax)
   let score=Infinity,bx=x,bz=z
   for(const radius of (small?[0,18,27,40,52]:[0,25,36,49,66,84,108])){
    const n=radius?16:1
    for(let i=0;i<n;i++){
     const a=angle+i*Math.PI/8,xx=tx+radius*Math.cos(a),zz=tz+radius*Math.sin(a)
     if(xx<r+2||xx>w-r-2||zz<r+2||zz>h-r-2)continue
     if(small&&((zz>h-33&&xx<82)||(zz<29&&xx>w-33)))continue
     if(Math.hypot(xx-ax,zz-az)<r+18||placed.some(p=>Math.hypot(xx-p.x,zz-p.z)<r*2+3))continue
     let weight=radius+6*(1-Math.cos(a-angle))
     if(!small){
      if(placed.some(p=>Math.abs(p.cx-xx)<p.size+r&&Math.abs(p.cy-zz)<r+11))continue
      if(occupied.some(o=>Math.abs(xx-o.x)<o.r+r&&Math.abs(zz-o.z)<o.h+r))weight+=34
     }
     if(weight<score){score=weight;bx=xx;bz=zz}
    }
    if(score<=radius)break
   }
   x=bx;z=bz
   if(!edge&&Math.hypot(tx-x,tz-z)>r+1){
    c.globalAlpha=.85;c.lineWidth=1.6;c.strokeStyle=color
    c.beginPath();c.moveTo(tx,tz);c.lineTo(x,z);c.stroke()
    c.fillStyle=color;c.beginPath();c.arc(tx,tz,2.4,0,Math.PI*2);c.fill();c.globalAlpha=1
   }
   if(small)placed.push({x,z})
   c.save();c.translate(x,z)
   c.strokeStyle=color;c.lineWidth=1.6;c.fillStyle="#091722"
   c.shadowColor="#05101988";c.shadowBlur=6
   c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.stroke()
   c.shadowBlur=0
   c.fillStyle=color
   if(id||edge){
    c.rotate(heading)
    c.beginPath();c.moveTo(0,-r*.78);c.lineTo(r*.59,r*.57);c.lineTo(0,r*.31);c.lineTo(-r*.59,r*.57);c.closePath();c.fill()
   }else{
    c.beginPath();c.arc(0,0,.49*r,0,Math.PI*2);c.fill()
   }
   c.restore()
   if(!small){
    c.font="bold 12px -apple-system,Arial,sans-serif"
    const size=c.measureText(name).width*.5+9
    occupied.push({x,z,r:r+2,h:r+2})
    let cx=x,cy=z-26,best=Infinity
    for(const step of [0,24,48,72,96]){
     for(const [xx,zz] of [[x,z-26-step],[x,z+26+step],[x-size-16,z-step],[x+size+16,z-step],[x-size-16,z+step],[x+size+16,z+step]]){
      const X=Math.max(size+4,Math.min(w-size-4,xx))
      if(zz<12||zz>h-15)continue
      if(Math.abs(X-x)<size+14&&Math.abs(zz-z)<24)continue
      if(Math.abs(X-ax)<size+18&&Math.abs(zz-az)<31)continue
      const overlaps=occupied.some(o=>Math.abs(X-o.x)<o.r+size+1&&Math.abs(zz-o.z)<o.h+11)
      const conflict=placed.some(o=>Math.abs(X-o.cx)<o.size+size+2&&Math.abs(zz-o.cy)<24||Math.abs(X-o.x)<size+14&&Math.abs(zz-o.z)<24)
      const cost=step+(conflict?450:0)+(overlaps?42:0)
      if(cost<best){best=cost;cx=X;cy=zz}
     }
     if(best<=step)break
    }
    c.fillStyle="#08141cef"
    c.beginPath();c.roundRect(cx-size,cy-10,size*2,21,6);c.fill()
    c.fillStyle=color;c.textAlign="center";c.textBaseline="middle"
    c.fillText(name,cx,cy+1)
    occupied.push({x:cx,z:cy,r:size,h:12})
    const marker={x,z,cx,cy,size,id}
    hits.push(marker);placed.push(marker)
   }
  }
  if(net.target)draw(pois[net.target.index],"#ffce67","Zbiórka",0)
  for(const p of net.peers.values()){
   if(p.id!==net.id&&p.track.last)draw(p.track.last,COLORS[p.id-1],p.name,p.id)
  }
  c.restore()
 }
 function mapClick(x,z){
  if(!net.active)return false
  const hit=hits.find(p=>Math.hypot(x-p.x,z-p.z)<15||Math.abs(x-p.cx)<p.size&&Math.abs(z-p.cy)<11)
  if(hit){onClick(hit.id);return true}
  return false
 }
 return {mapClick,mapDraw}
}
