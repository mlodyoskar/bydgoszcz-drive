import {model} from "./models.js"
import * as T from "three"
import {clamp,lerp,canvas,TAU} from "./util.js"
// Instrument cluster and the dash copy of the active street map.
function screen(w,h){
 let tex=canvas(w,h,()=>{})
 tex.generateMipmaps=false
 tex.minFilter=T.LinearFilter;tex.anisotropy=2
 let mat=new T.MeshBasicMaterial({map:tex,color:new T.Color(1.38,1.39,1.44),side:T.DoubleSide})
 return {tex,mat,c:tex.image.getContext("2d")}
}
function glow(c,x,y,r){
 let g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,"#29343c");g.addColorStop(1,"#080b12")
 c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
function counter(c,x,label,value,max,n){
 glow(c,x,146,132)
 c.lineCap="round"
 const angle=a=>2.272+4.878*a
 let ring=(r,k,w,i=0,t=1)=>{
  c.beginPath();c.arc(x,146,r,angle(i),angle(t))
  c.strokeStyle=k;c.lineWidth=w;c.stroke()
 }
 ring(119,"#6e7c89",4);ring(121,"#a3b8c5",2)
 ring(97,"#101a23",9)
 if(max<10)ring(115,"#ff472d",9,.827)
 ring(97,max<10?"#ff7945":"#46e0da",8,0,clamp(value/max,.0,1))
 c.textAlign="center";c.textBaseline="middle"
 for(let j=0;j<=n*5;j++){
   let t=j/(n*5),a=angle(t)
   let r=j%5?106:99
   c.beginPath();c.moveTo(x+r*Math.cos(a),146+r*Math.sin(a))
   c.lineTo(x+115*Math.cos(a),146+115*Math.sin(a))
   c.strokeStyle=(!j||j%5===0)?"#f1f1f7":"#9faebb";c.lineWidth=j%5?2:4;c.stroke()
   if(j%5===0){
    c.fillStyle="#ecf1f7";c.font='bold 17px sans-serif'
    c.fillText(String(Math.round(t*max)),x+81*Math.cos(a),146+81*Math.sin(a))
   }
 }
 c.font='bold 16px sans-serif';c.fillStyle="#e1e8eb";c.fillText(label,x,208)
 let a=angle(clamp(value/max,0,1))
 c.beginPath();c.moveTo(x-15*Math.cos(a),146-15*Math.sin(a))
 c.lineTo(x+104*Math.cos(a),146+104*Math.sin(a));c.strokeStyle="#ff4436";c.lineWidth=5;c.stroke()
 c.beginPath();c.arc(x,146,15,0,TAU);c.fillStyle="#8e99a7";c.fill()
 c.beginPath();c.arc(x,146,12,0,TAU);c.fillStyle="#141824";c.fill()
}
export function instruments(){
 const cluster=screen(768,267),map=screen(640,314)
 let last=-2,prior=-1e3
 function paint(p,t){
    if(t-last<.041)return
    last=t
    let speed=Math.round(Math.abs(p.v)*3.6),rpm=p.rpm||875
    let c=cluster.c
    c.fillStyle="#090d12";c.fillRect(0,0,768,267)
    counter(c,153,"×1000",rpm*.001,8,8)
    const spec=model(p)
    counter(c,615,"km/h",speed,spec.id===2?560:spec.id===1?245:280,7)
    c.save();c.textAlign="center";c.textBaseline="middle"
    c.font="italic bold 96px Arial";c.fillStyle="#f8ffff";c.fillText(speed,379,102,192)
    c.font="600 24px sans-serif";c.fillStyle="#93a6b0";c.fillText("km/h",380,156)
    c.font="bold 37px Arial";c.fillStyle=p.brake?"#ff6643":"#7ef4ca"
    c.fillText(p.v<-.1?"R":speed?"D"+(p.gear||1):"N",386,208)
    c.fillStyle=p.hand?"#fc6447":"#2d3740";c.font="bold 22px Arial";c.fillText("Ⓟ",313,210)
    c.fillStyle=p.damage>.07?"#ff6231":"#2d3740";c.fillText("⚠",452,210)
    c.fillStyle=p.injecting?"#6deaff":"#9dbac9";c.font="bold 17px Arial";c.fillText(p.injecting?"N I T R O":"B  R  D  A",384,26)
    c.fillStyle=p.injecting?"#8afaff":"#6cbdff"
    c.font="bold 34px Arial";c.fillText("∞",384,241)
    for(let i=0;i<5;i++){
      c.fillRect(313+i*11,238,8,5)
      c.fillRect(403+i*11,238,8,5)
    }
    c.restore();cluster.tex.needsUpdate=true
    if(t-prior<.095)return
    prior=t
    let mini=document.querySelector('#minimap'),u=map.c
    u.fillStyle="#111923";u.fillRect(0,0,640,314)
    if(mini?.width)u.drawImage(mini,0,0,436,314)
    u.fillStyle="#111b25e3";u.fillRect(0,240,436,74)
    u.fillStyle="#6de5c5";u.font="bold 16px Arial";u.fillText(document.querySelector("#city").textContent.toUpperCase(),24,265,366)
    u.fillStyle="#fff";u.font="bold 26px Arial";u.fillText(document.querySelector("#road").textContent,24,297,395)
    u.fillStyle="#1d2934";u.fillRect(445,8,187,298)
    let wet=p.wet||0
    u.fillStyle="#73efc3";u.font="bold 20px Arial";u.fillText(spec.name.toUpperCase(),470,49,144)
    u.fillStyle="#b6c3cc";u.font="bold 17px Arial";u.fillText("POŚLIZG",470,97)
    u.fillText("PRZYCZEPNOŚĆ",470,207,147)
    u.font="bold 45px Arial";u.fillStyle="#fff";u.fillText(Math.round(Math.abs(p.slip)*57.296)+"°",470,148)
    u.fillStyle=wet?"#74b9fe":"#73efc3";u.fillRect(471,230,138*Math.min(1,p.grip),8)
    u.font="bold 17px Arial";u.fillText(wet?"MOKRO":"SUCHO",471,272)
    map.tex.needsUpdate=true
 }
 return {cluster:cluster.mat,map:map.mat,paint}
}
