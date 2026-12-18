import * as T from "three"
import {rng, TAU} from "../util.js"

// One small, deterministic atlas for the entire crowd. Facial landmarks
// below are drawn in millimetres, relative to the head joint. Neutral dye
// is 184/255; a lighter texel can still express highlights on dark cloth.
export function textiles(){
 const page=document.createElement("canvas")
 page.width=2048;page.height=1024
 const g=page.getContext("2d",{willReadFrequently:true}),r=rng(8810701)
 g.fillStyle="#b8b8b8";g.fillRect(0,0,page.width,page.height)
 const black="#0e1014",warm="#8b4940"
 function tile(i,draw,grain=0){
  // Four high resolution face tiles on the right, and sixteen smaller
  // textile tiles on the left. Both share the same texture and mipmaps.
  const face=i<4,side=face?512:256
  const x=face?1024+(i%2)*512:(i%4)*256,y=face?(i>>1)*512:((i%16)>>2)*256
  g.save();g.translate(x,y);g.scale(side/256,side/256)
  g.beginPath();g.rect(0,0,256,256);g.clip()
  g.lineJoin=g.lineCap="round"
  draw()
  g.restore()
  if(!grain)return
  const q=g.getImageData(x,y,side,side)
  for(let j=0;j<q.data.length;j+=4){
   const f=(r()+r()-1)*grain
   q.data[j]+=f;q.data[j+1]+=f;q.data[j+2]+=f
  }
  g.putImageData(q,x,y)
 }
 function fill(c,a,x,y,w,h){
  g.fillStyle=c;g.globalAlpha=a;g.fillRect(x,y,w,h)
 }
 function line(c,a,d,points){
  g.strokeStyle=c;g.globalAlpha=a;g.lineWidth=d;g.beginPath();g.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.stroke()
 }
 function path(c,a,d,width=0){
  const p=new Path2D(d)
  g.globalAlpha=a
  if(!width){g.fillStyle=c;g.fill(p)}
  else{g.lineWidth=width;g.strokeStyle=c;g.stroke(p)}
 }
 function spot(c,a,x,y,w,h,soft=true,angle=0){
  g.save();g.globalAlpha=a;g.translate(x,y);g.rotate(angle);g.scale(w,h)
  if(soft){
   const v=g.createRadialGradient(0,0,.03,0,0,1)
   v.addColorStop(0,c);v.addColorStop(1,c+"00");g.fillStyle=v
  }else g.fillStyle=c
  g.beginPath();g.arc(0,0,1,0,TAU);g.fill();g.restore()
 }
 function face(variant){
  g.translate(128,137);g.scale(256/198,1)
  const older=variant===3,fine=variant===1,beard=variant===2
  // Local skin colour. Keep the centre under the eyes clear for the
  // moving lids, cornea and iris, which are shaded in landmark space.
  spot("#e8e1d6",.28,1,-29,52,39)
  spot("#774336",.68,0,115,72,26)
  spot("#ead7c9",.31,0,88,22,17)
  spot("#67433b",.45,0,75,18,6)
  spot("#785049",.54,0,42,19,7)
  spot("#995d59",.26,0,49,4,10)
  spot("#f6eee7",.38,0,18,6,24)
  for(const sign of [-1,1]){
   g.save();g.scale(sign,1)
   spot("#805f55",.37,77,-2,18,74)
   spot("#874b43",.24,52,61,24,44,true,.42)
   spot("#924d42",.18,26,47,19,19)
   spot("#de7e75",fine?.34:.24,44,21,30,22,true,-.16)
   spot("#fbe6d2",.36,46,16,24,8,true,-.22)
   spot("#704339",.34,31,-5,30,19,true,-.18)
   spot("#7b504e",.38,19,1,13,16,true,.34)
   spot("#88594e",.28,32,8,19,7)
   spot("#fce9d8",.39,36,-13,28,5,true,-.1)
   spot("#fff3e4",.41,32,3,14,2)
   path("#604342",older?.28:.091,"M17 33 Q29 43 30 55 T34 67",.96)
   path("#f8ceaf",older?.35:.17,"M19 33 Q31 43 32 55 T36 67",1.24)
   // Fine, slightly asymmetric creases fade into the surrounding skin.
   if(older){
    path("#4c3326",.31,"M44 1 Q50 3 55 2 M43 4 L52 9 M17 6 Q25 13 40 11 M23 10 Q37 16 46 8",.71)
    path("#774b39",.37,"M0 -39 Q22 -34 40 -42 M0 -44 Q18 -40 32 -46 M0 -32 Q22 -29 34 -35",.59)
    path("#f9dccb",.39,"M0 -38 Q22 -33 40 -41 M0 -43 Q18 -39 32 -45",.75)
    path("#854d40",.38,"M5 -16 Q5 -26 10 -32 M8 -19 Q8 -25 12 -29",.65)
    spot("#745447",.41,22,69,2,8,true,.2)
   }
   path("#85584a",.34,"M16 -6 Q27 -16 44 -7 Q50 -4 48 -3",.65)
   path("#f9d5bd",.34,"M18 2 Q27 9 44 2",1)
   path("#69392f",.26,"M20 5 Q28 10 43 5",.55)

   // Sparse hairs at the inner brow and a finer, swept outer tail.
   const brow=older?"#75634e":"#32251e"
   const base=fine?18.8:17.2,high=fine?4.6:3.5
   spot(brow,older?.18:.32,30,-base-1,24,fine?4.7:6.4,true,-.06)
   for(let i=0;i<227;i++){
    const u=r(),y=base+high*Math.sin(u*3.13)-u*2.06+(r()-.53)*(fine?3.9:5.7)*(1-.68*u*u)
    const x=11+u*38,dx=1.27+u*3.4
    const dy=(4.8*u-1.6)+r()-.5
    line(i%4?brow:"#846249",(older?.34:.53)*(.52+r()*.48),.31+.46*r(),
     [x,-y,x+dx*.42,-y+dy*.3-.7,x+dx,-y+dy])
   }

   // Nostrils, reflected light along the alae, and the philtrum.
   spot("#955343",.87,13,36,7.53,7.32)
   spot("#efd4ba",.74,12,32,4,4)
   spot("#301f1b",.89,8.48,37.46,4.46,2.24,true,.18)
   path("#371e18",.73,"M4.6 38 Q9 34.8 12.6 37.2 Q10 39.5 4.6 38")
   path("#7c493d",.42,"M16 31 Q18 35 14 38 Q12 40 9 40",.53)
   spot("#f5d2c3",.39,4,47,2,7)
   g.restore()
  }
  spot("#f2d8ca",.57,0,30,7.4,6.21)
  spot("#784c43",.44,0,39.3,4,4)
  spot("#c47969",.27,0,33,13,7)
  for(let i=0;i<(older?870:310);i++){
   const x=r()*138-69,y=r()*136-49
   if(Math.abs(x)<13||y>-13&&y<8||Math.abs(x)<30&&y>46)continue
   const ageSpot=older&&r()<.043
   spot(ageSpot?"#885039":"#a26752",ageSpot?.48:.12+r()*.17,x,y,
    ageSpot?2.45:.43+r()*.68,ageSpot?1.64:.34+r()*.51)
  }
  for(let i=0;i<26;i++){
   const x=r()*105-52,y=r()*31+10
   spot("#7a4432",.17+r()*.26,x,y,r()+.65,.45+r()*.61)
  }
  // Upper and lower lip use distinct hues. Break up both highlights
  // and edges to avoid a single hard line around the mouth.
  spot("#a36d62",.44,0,60,28,13)
  path(fine?"#ac656b":"#aa7b70",.74,"M-24 60 Q-14 58 -6 54 L0 55 Q5 53 9 55 L24 60 Q8 67 0 68 Q-12 68 -24 60")
  path(fine?"#905152":"#875951",.58,"M-22 60 Q-6 55 0 58 Q6 56 22 60 L0 61 Z")
  path("#4d2b24",.77,"M-23 59 Q-15 61 -6 59 Q0 61 5 59 L23 59.7",.88)
  spot("#edcbc3",.48,0,64,15,2)
  for(let i=0;i<70;i++){
   const x=r()*32-16,y=61+r()*2
   line(i%2?"#fde1d0":"#824d44",.12+r()*.17,.26,[x,y,x+.38,y+1.6+r()*1.7])
  }
  for(const sign of [-1,1])spot("#764b40",.5,23*sign,60,3,3)
  if(beard||variant===0){
   const strength=beard?.62:.124
   // The beard wraps around the cheek and blends into sideburns.
   path("#493831",.53*strength,"M-79 -6 Q-55 48 -32 59 L-14 76 Q0 83 14 76 L32 59 Q55 48 79 -6 L77 120 L-77 120 Z")
   path("#493831",.44*strength,"M-29 59 Q-18 46 -9 45 L0 48 L9 45 Q18 46 29 59 Q12 54 0 54 Q-12 54 -29 59 Z")
   for(let j=0;j<(beard?15400:4400);j++){
    const x=r()*158-79,y=r()*120-3,a=Math.abs(x)
    const stache=a<29&&y>45+a*.13&&y<53+a*.17&&a>1
    if(!stache&&y<68-Math.max(0,a-16)*1.12+r()*16)continue
    const d=beard?1:.64
    line(j%7?j%4?"#281d18":"#654e40":"#ae8b63",strength*(.54+.35*r()),.26+r()*.4,
     [x,y,x-(stache?-2:1)*x/31*d+r()-.5,y+d*(1.4+r()*2.9)])
   }
  }
  for(const sign of [-1,1]){
   const edge=g.createLinearGradient(sign*68,0,sign*81,0)
   edge.addColorStop(0,"#b8b8b800");edge.addColorStop(1,"#b8b8b8")
   fill(edge,1,sign*68,-122,sign*31,252)
  }
 }
 for(let i=0;i<4;i++)tile(i,()=>face(i),9)
 function zip(x,y,h,d=1){
  fill("#1c2226",.72,x-1.6*d,y,3.2*d,h)
  fill("#c7caca",.8,x+.35*d,y,.61*d,h)
  for(let j=y;j<y+h-.6;j+=1.8*d)fill("#dbdcca",.63,x-.79*d,j,1.18*d,.64*d)
  fill("#e0dfd6",.93,x-1.07*d,y+1.57*d,2.14*d,5.14*d)
 }
 function seam(points){
  line("#201f24",.56,1.69,points);line("#e9e9ee",.65,.73,points.map((v,i)=>v+(i%2?.91:0)))
 }
 function cloth(k){
  // Folds change direction around the waist and armpits.
  for(const s of [-1,1]){
   g.save();g.translate(128,0);g.scale(s,1)
   spot("#222022",.59,66,103,34,91)
   spot("#524f4e",.58,20,19,56,31)
   spot("#e2e4e6",.51,29,79,22,52)
   for(let j=0;j<11;j++){
    const u=j<6?42:16+r()*24,y=j<6?42+r()*86:181+r()*63
    const a=j<6?.26+r()*.66:r()*.47-.39
    spot("#343339",.32,u,y,16+r()*17,3.1+r()*3,true,a)
    spot("#fafafa",.26,u,y+4,18,3,true,a)
   }
   seam([56,29,49,47,46,77,51,110,65,136,68,226])
   if(k===0){
    seam([8,66,39,67,38,109,23,117,9,108,8,66])
    fill("#4b4d54",.21,9,68,29,15);seam([8,80,24,86,39,81])
    spot("#e5d6b7",.8,24,81,1.15,2.19,false)
   }
   if(k===1){
    // Wool overcoat lapels and top-stitched welt pockets.
    path("#dadde1",.33,"M0 65 L11 8 L30 37 L20 37 L29 46 L0 105 Z")
    seam([9,15,29,37,18,37,28,46,0,105])
    line(black,.36,2,[0,81,12,30])
    line(black,.58,5.4,[17,180,35,169])
    seam([17,181,35,170])
    for(const y of [111,143,175]){
     spot(black,.43,9,y+2,3.8,4.7)
     spot("#302925",.92,9,y,2,3,false)
     spot("#d7c8b9",.71,8.5,y-1.6,1.3,1)
    }
   }
   if(k===2){
    for(let y=52;y<243;y+=29){
     spot("#58525a",.64,41,y,57,9)
     spot("#e3e3ed",.52,32,y+9,52,9)
     seam([0,y,33,y+1,60,y,98,y+1,128,y])
    }
   }
   if(k===3){
    seam([0,154,18,154,33,197,36,225,0,225])
    line(black,.39,3,[19,158,32,196])
    line("#e6ddd0",.91,1.27,[11,34,9,67,10,89])
    spot("#383639",.7,10,90,1.04,2,false)
   }else if(k!==1){
    line("#323038",.55,3.5,[30,165,21,205]);seam([30,165,21,205])
   }
   g.restore()
  }
  seam([0,56,38,59,61,31]);seam([256,56,218,59,195,31])
  if(k===1){
   seam([128,102,128,255]);seam([0,244,256,244])
  }else{
   if(k<3)zip(128,27,210)
   fill("#2d2925",.31,0,236,256,18);seam([0,236,256,236])
  }
  if(k===2||k===3)for(let i=0;i<256;i+=3)line("#ece9e2",.25,.84,[i,236,i,255])
 }
 for(let i=0;i<4;i++)tile(i+4,()=>cloth(i),i===2?9:15)
 tile(8,()=>{
  for(const side of [28,93,163,228]){
   seam([side,0,side+3,171,side,256])
  }
  for(let i=0;i<29;i++){
   const x=r()*256,y=i%2?184+61*r():26+68*r(),angle=(r()-.5)*.81
   spot(black,.36,x,y,40,9,true,angle)
   spot("#eeeeee",.37,x,y-6,29,6,true,angle)
  }
  spot("#e4e5e6",.26,128,120,40,90)
  for(const sign of [-1,1]){
   g.save();g.translate(128,0);g.scale(sign,1)
   line("#655543",.77,1.5,[60,14,59,111,63,180,61,249])
   line("#d9c3aa",.87,.96,[62,14,61,111,65,180,63,249])
   for(let y=21;y<250;y+=3){
    fill("#f2e7cb",.53,64,y,1.5,1.32)
   }
   for(const y of [125,132,142,213,218,226]){
    const a=sign*(y%2?-.22:.17)
    spot("#292a2c",.39,46,y,37,2.3,true,a)
    spot("#e0dcd1",.52,46,y-2.7,36,2.3,true,a)
   }
   g.restore()
  }
  fill("#363536",.31,0,239,256,17)
  seam([0,235,256,235])
 },17)
 tile(9,()=>{
  // Ribbed knit with alternating stitches and a folded cloth label.
  for(let x=0;x<256;x+=5){
   line("#191a1d",.35,1.35,[x,0,x,256])
   line("#fff1d2",.33,.81,[x+1,0,x+1,256])
   for(let y=-4;y<256;y+=9){
    const dx=((x/5)%2?1:-1)*1.1
    line("#302928",.36,.98,[x+2,y,x+2+dx,y+4,x+2,y+8])
    line("#f6f1e7",.38,1.26,[x+3,y,x+3+dx,y+4,x+3,y+8])
   }
  }
  seam([0,174,256,174])
  fill("#1c1c23",.84,89,187,19,49)
  path("#f3efdf",.82,"M91 221 L97 201 L100 210 L102 205 L106 221 M95 225 L103 225",1.3)
 },15)
 tile(10,()=>{
  for(let i=0;i<21;i++){
   const x=r()*256,y=33+202*r(),angle=(r()-.5)*.94
   spot("#393842",.32,x,y,48,8,true,angle)
   spot("#e9edee",.31,x,y-7,37,5,true,angle)
  }
  seam([44,0,46,259])
  seam([0,230,256,230]);fill("#282628",.24,0,231,256,25)
 },16)
 tile(11,()=>{
  // Finer strands follow larger curved locks. Split the highlight across
  // several short arcs so the scalp never looks like a glossy hemisphere.
  for(let k=-2;k<20;k++){
   let x=k*15,h=82+r()*71,tilt=(r()-.5)*8
   spot("#352521",.25,x+6,115,8,194,true,.057)
   spot("#f7efe0",.34,x,h,10,38+r()*30,true,.113)
   for(let j=0;j<93;j++){
    const u=x+r()*17-8,y=-7+r()*43,a=tilt+(r()-.5)*4
    g.lineWidth=.21+r()*.54;g.globalAlpha=.13+r()*.34
    g.strokeStyle=j%3?"#473731":"#faf0dd"
    g.beginPath();g.moveTo(u+3,y-59)
    g.bezierCurveTo(u+4,41,u-5+a,74,u+a,116)
    g.bezierCurveTo(u+7+a,181,u-12+a,218,u+a-5,273);g.stroke()
   }
  }
 },8)
 tile(12,()=>{
  fill(black,.24,0,0,256,26);zip(173,44,136,1.44)
  seam([72,210,91,188,128,185,158,188,185,210])
  seam([0,151,35,147,59,111]);seam([256,151,221,147,197,111])
  fill("#323032",.29,0,153,256,75)
 },17)
 tile(13,()=>{
  // The channels of the sneaker tile carry a neutral leather grain
  // and two dye masks for quarter panels and heel tabs.
  fill("#525252",.59,0,0,256,31)
  fill("#282828",.54,0,209,256,16)
  for(const sign of [-1,1]){
   g.save();g.translate(128,0);g.scale(sign,1)
   spot("#353535",.62,13,38,53,92)
   spot("#f6f6f6",.39,77,102,36,53)
   path("#f69c9c",.92,"M26 78 L72 113 L102 63 L121 84 L91 151 L68 159 L26 107 Z")
   path("#8383f4",.88,"M93 48 L130 53 L130 97 L106 88 Q86 144 89 206 L64 206 Z")
   path("#9393e1",.81,"M0 181 L40 156 L47 209 L0 209 Z")
   seam([21,72,48,96,72,110,104,59,128,63])
   seam([25,110,67,161,88,149])
   seam([64,207,69,150,95,67,111,52,129,53])
   seam([0,179,20,174,39,155,47,210])
   seam([0,24,49,32,89,20,128,24])
   for(let k=0;k<4;k++){
    const y=25+23*k
    spot("#111111",.81,15,y,4.7,7,false)
    spot("#d7d7d7",.92,16,y,3.8,5,false)
    spot("#2a2a2a",.85,16,y+1,2.1,3.15,false)
   }
   for(let i=0;i<5;i++)for(let j=0;j<3;j++)
    spot("#3d3d3d",.75,2+i*4,146+j*9-1.6*i,1.3,2.4)
   for(let i=0;i<36;i++)fill("#fffdf8",.78,1+i*3.6,197,1.8,2.7)
   g.restore()
  }
  // Moulded tread on the outsole, with a second, inset rim.
  fill("#a6a6a6",1,0,225,256,31)
  fill("#353535",.79,0,226,256,4.2)
  fill("#f8f8f8",.87,0,232,256,2)
  fill("#262626",.86,0,246,256,12)
  for(let i=-1;i<256;i+=4)line("#363636",.71,1.15,[i,249,i+1.6,243])
 },16)
 tile(14,()=>{
  for(let y=11;y<256;y+=31){
   fill("#211e20",.31,0,y,256,12);fill("#e5dfd9",.31,0,y+12,256,4)
  }
  for(let x=0;x<256;x+=34)fill("#242021",.23,x,0,13,256)
 },22)
 // The four vacated low-resolution face tiles hold new clothing cuts.
 tile(16,()=>{
  // Technical shell, with a continuous yoke, side gussets, and piping.
  for(const s of [-1,1]){
   g.save();g.translate(128,0);g.scale(s,1)
   spot("#241f21",.53,54,119,23,126)
   spot("#fff9f8",.31,23,97,26,64)
   seam([0,95,34,81,62,52,94,77,128,85])
   line("#f3efdd",.7,1.2,[0,100,34,86,62,57,94,82,128,90])
   seam([36,19,41,38,53,61,65,112,68,227])
   line("#16191c",.7,4.2,[34,150,22,209])
   line("#e7e4dc",.7,.98,[35,151,23,209])
   fill("#efece4",.9,32,151,1.2,9)
   for(let k=0;k<8;k++){
    const y=92+155*r()
    spot("#3b373d",.32,27,y,31,5,true,r()*.54)
    spot("#f1f0eb",.34,26,y+4,25,4,true,r()*.54)
   }
   g.restore()
  }
  seam([0,233,256,233]);zip(128,19,219)
  path("#ece4cf",.91,"M95 76 L100 69 L102 73 L104 69 L108 76",1.36)
 },12)
 tile(17,()=>{
  // Cable-knit sweater. The coloured band is selected by the outfit.
  for(let x=0;x<256;x+=4){
   fill("#342c2f",.17,x,0,1.24,256)
   for(let y=0;y<256;y+=5){
    line("#f2efdc",.3,.75,[x,y,x+1.6,y+3,x+3,y])
   }
  }
  for(const y of [59,68,91,101,115,219,232]){
   fill("#3a3840",.42,0,y,256,2.4)
   fill("#efeadc",.62,0,y+3,256,1.5)
  }
  for(let x=0;x<256;x+=16){
   line("#f1eddf",.9,2.2,[x,80,x+8,69,x+16,80,x+8,91,x,80])
   line("#ece2cc",.87,1.7,[x+8,73,x+8,88]);line("#ece2cc",.87,1.7,[x+4,80,x+12,80])
   line("#333840",.52,2,[x,113,x+8,103,x+16,113])
  }
  for(const x of [30,64,192,226])spot("#352c29",.39,x,129,32,99)
  for(let i=0;i<12;i++){
   const x=r()*256,y=146+r()*78
   spot(black,.24,x,y,44,5,true,(r()-.5)*.57)
  }
 },15)
 tile(18,()=>{
  // Waxed cotton parka with pocket flaps, snaps and storm fly.
  for(const s of [-1,1]){
   g.save();g.translate(128,0);g.scale(s,1)
   seam([34,16,56,48,62,91,58,139,65,226])
   seam([0,71,26,70,53,59,114,64,128,65])
   line("#16181b",.73,2.7,[20,84,21,126])
   line("#e9e9df",.62,.92,[21,84,22,126]);fill("#eee7da",.9,19,85,1.3,6)
   seam([10,163,39,156,40,208,15,212,10,163])
   fill("#484548",.39,11,164,29,14);seam([11,176,26,180,40,173])
   spot("#1a1b1b",.79,26,174,1.7,2.4,false);spot("#ece1bd",.92,26,173,1,1.5,false)
   spot("#262324",.47,54,121,29,127)
   spot("#f3e7d8",.32,20,114,21,49)
   g.restore()
  }
  seam([0,142,256,142]);seam([0,147,256,147])
  fill("#373634",.37,124,20,9,218);seam([133,27,133,236])
  for(let y=41;y<236;y+=27){
   spot("#212322",.91,129,y,1.58,2.21,false)
   spot("#f4e3ba",.78,128.8,y-.8,1,1.2)
  }
  seam([0,237,256,237])
 },16)
 tile(19,()=>{
  // Six-panel baseball cap, embroidered badge and eyelets.
  seam([0,225,256,225]);seam([0,238,256,238])
  for(let x=0;x<256;x+=42.67){
   line("#281e1b",.52,1.5,[x,0,x,222])
   line("#e8e1de",.51,.91,[x+1,0,x+1,222])
   spot("#1c1919",.82,x+20,91,2.7,8,false)
   spot("#efe0ce",.36,x+20,88,1.4,4,false)
  }
  path("#201f24",.75,"M112 132 L144 132 L144 184 L128 206 L112 184 Z")
  path("#e6dfce",.84,"M113 136 L143 136 L143 182 L128 202 L113 182 Z",1)
  path("#e8e3d3",.96,"M116 177 L125 148 L131 166 L134 157 L140 177 M122 182 L134 182",2)
 },15)
 const tex=new T.CanvasTexture(page)
 tex.flipY=false;tex.anisotropy=4
 return tex
}
