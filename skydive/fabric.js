import * as T from 'three'
import {canvas,rng} from '../util.js'

// A single locally painted textile shared by all jumpers. The skirt and
// leading-edge hem follow the actual 18 chambers in the deforming wing.
let pattern=null,users=0
function weave(c,w,h){
 const rand=rng(87079),navy='#102a49',sea='#00629c',coral='#f64b24',cream='#fff4dc'
 c.fillStyle=coral;c.fillRect(0,0,w,h)
 function field(d,color){
  const p=new Path2D(d)
  c.fillStyle=color;c.fill(p)
 }
 // Three river ribbons sweeping around a coral centre. A pale edge helps
 // the silhouette remain readable over both trees and pale concrete.
 for(const s of [-1,1]){
  c.save();c.translate(w/2,0);c.scale(s,1)
  field('M240 0 H920 V720 H94 Q544 508 240 0',navy)
  field('M338 0 H508 Q796 446 321 720 H197 Q662 432 338 0',sea)
  field('M229 0 H340 Q681 472 177 720 H41 Q543 481 229 0',cream)
  field('M402 0 H424 Q738 432 269 720 H241 Q718 427 402 0',cream)
  field('M734 0 H846 V720 H636 Q826 462 734 0',coral)
  field('M794 0 H827 V720 H747 Q850 458 794 0',cream)
  field('M855 0 H910 V720 H822 Q864 358 855 0',cream)
  c.restore()
 }
 // An understated three-vane emblem. No reversed text on the underside.
 c.save();c.translate(w*.5,h*.48);c.transform(1,0,-.29,1,0,0)
 for(let i=0;i<3;i++){
  c.fillStyle=i===0?navy:cream
  c.fillRect(-102+i*70,-105+i*19,46,203-i*19)
 }
 c.restore()
 // Thread shadows, doubled seam tape, tack stitches and a ripstop grid.
 for(let i=0;i<18;i++){
  const x=i*w/18,a=w/18
  const shade=c.createLinearGradient(x,0,x+a,0)
  shade.addColorStop(0,'rgba(0,8,23,.32)')
  shade.addColorStop(.13,'rgba(7,8,17,.025)')
  shade.addColorStop(.47,'rgba(255,255,255,.083)')
  shade.addColorStop(.72,'rgba(236,245,246,.021)')
  shade.addColorStop(1,'rgba(0,6,16,.22)')
  c.fillStyle=shade;c.fillRect(x,0,a,h)
  c.fillStyle=i%2?'#11172344':'#07142b67';c.fillRect(x,0,i%2?1.5:3.1,h)
  c.fillStyle='#fffbec74';c.fillRect(x+3.1,0,1.8,h)
  c.fillStyle='#11172744'
  for(let y=1;y<h;y+=7)c.fillRect(x+5,y,1,3.8)
  for(const y of [63,204,367,518]){
   c.fillStyle='#040b211f';c.fillRect(x,y,a,.98)
   c.fillStyle='#fff9ed28';c.fillRect(x,y+1,a,1.5)
   c.fillStyle='#040b212f';c.fillRect(x-9,y-8,20,16)
   c.fillStyle='#fff4cc48';c.fillRect(x-5,y-7,12,14)
  }
  for(let j=0;j<20;j++){
   const y=rand()*h,delta=(rand()-.5)*47
   c.beginPath();c.moveTo(x,y)
   c.quadraticCurveTo(x+a*.113,y+delta*.37,x+a*.42,y+delta)
   c.lineWidth=.85+rand()*2.68;c.strokeStyle='#11192913';c.stroke()
  }
 }
 c.fillStyle='#0c152634'
 for(let j=0;j<w;j+=8)c.fillRect(j,0,.7,h)
 for(let j=0;j<h;j+=8)c.fillRect(0,j,w,.67)
 for(const y of [0,h-14]){
  c.fillStyle='#15223f91';c.fillRect(0,y,w,14)
  c.fillStyle='#ffedda80';c.fillRect(0,y+3,w,2)
  c.fillStyle='#fff8e961'
  for(let i=0;i<w;i+=8)c.fillRect(i,y+10,5.2,1.4)
 }
}

export function textile(){
 if(!pattern&&typeof document!=='undefined')pattern=canvas(1800,720,weave)
 users++
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,map:pattern})
 // Thin ripstop scatters sunlight through the skin, but does not glow in
 // the dark. Use the existing directional light, including the dusk palette.
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   #if NUM_DIR_LIGHTS > 0
    float forwardScatter=max(0.,-dot(directionalLights[0].direction,normal));
    outgoingLight+=.129*diffuseColor.rgb*directionalLights[0].color*forwardScatter;
   #endif
   #include <opaque_fragment>
  `)
 }
 m.addEventListener('dispose',()=>{
  if(!--users&&pattern){pattern.dispose();pattern=null}
 })
 return m
}
