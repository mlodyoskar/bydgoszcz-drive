import {canvas,rng,TAU} from "./util.js"
// Original tyre moulds, polished faces, chromed headlamp bowls, stamped
// number plates and a perforated grille. No external images or fonts.
export function coachwork(){
 const rand=rng(5920)
 return canvas(2048,2048,c=>{
   function circle(x,y,r,fill,line=0){
     c.beginPath();c.arc(x,y,r,0,TAU)
     if(line){c.lineWidth=line;c.strokeStyle=fill;c.stroke()}
     else{c.fillStyle=fill;c.fill()}
   }
   function fade(x,y,X,Y,...colors){
     let g=c.createLinearGradient(x,y,X,Y)
     colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
     return g
   }
   function box(x,y,w,h,fill){
     c.fillStyle=fill;c.fillRect(x,y,w,h)
   }
   function poly(pts,col){
      c.beginPath()
      for(let [x,y] of pts)c.lineTo(x,y)
      c.closePath();c.fillStyle=col;c.fill()
   }
   function alloy(type){
     c.translate(256,256)
     box(-256,-256,512,512,"#121418")
     let radius=[157,174,184,143][type]
     circle(0,0,245,fade(0,-242,0,221,'#393c3f','#1c1c1e','#19181b'))
     circle(0,0,237,'#131416',5)
     circle(0,0,radius+8,'#121315',7)
     circle(0,0,230,'#616065',1.8)
     c.save()
     for(let i=0;i<94;i++){
       c.rotate(TAU/94)
       poly([[0,252],[0,239],[5,235],[3,243],[7,252]],i%2?'#191a1c':'#111215')
     }
     c.restore()
     let mid=(radius+229)*.5
     c.textAlign="center";c.textBaseline="middle"
     c.font="bold "+Math.floor((228-radius)*.41)+"px sans-serif"
     for(let [label,a] of [['NORD  SPORT',0],['225 / 45  R18',Math.PI],['M+S',1.91],['V • 94',-1.11]]){
       c.save()
       c.rotate(a-.068*(label.length-1))
       for(let ch of label){
         c.fillStyle="#101216";c.fillText(ch,-1,-mid+1)
         c.fillStyle="#414146";c.fillText(ch,1,-mid-1)
         c.rotate(.136)
       }
       c.restore()
     }
     circle(0,0,radius+1,fade(8,-radius,0,radius,'#a4a7a9','#555456','#b4b1a7'))
     circle(0,0,radius-6,'#696a6d',4)
     circle(0,0,radius-10,'#151616')
     let r=radius*.766
     circle(0,0,r,fade(40,-r,-30,r,'#525357','#808183','#3b3d42'))
     for(let i=r-2;i>51;i-=4)circle(0,0,i,'#7f818655',1)
     c.save()
     for(let i=0;i<44;i++){
       c.rotate(TAU/44)
       circle(0,i%2?r-11:r-18,2.4,'#27272a')
     }
     c.restore()
     box(r-32,-51,49,102,type===2?"#b3301e":"#353638")
     let n=[10,5,7,6][type]
     for(let i=0;i<n;i++){
       c.save();c.rotate(TAU*i/n)
       let y=-radius+7
       let w=type===0?8:17
       let chrome=type===2?['#6c6d71','#b7b9b8','#3d4045']:['#7c7d80','#e9e9e7','#f2f1e8','#818589']
       let m=fade(-w,1,w,-1,...chrome)
       if(type===1||type===2){
         poly([[-w,-31],[-w-9,y*.657],[-w-33,y],[-w-14,y],[-w+3,y*.571],[6,-17]],m)
         poly([[w,-31],[w+9,y*.657],[w+33,y],[w+19,y],[w-5,y*.474],[0,-17]],m)
       }else{
         poly([[-w*.92,-23],[-w*.96-6,y],[-w*.5,y-3],[w+3,y],[w,-29]],m)
       }
       c.restore()
     }
     circle(0,0,45,fade(-40,10,40,-10,'#75746f','#d3d5da','#898b8e'))
     for(let i=0;i<5;i++){
       c.rotate(TAU/5);circle(0,-33,6.8,'#373634');circle(1,-34,3.8,'#aeb1b5')
     }
     circle(0,0,21,'#282a2c')
     circle(0,0,18,'#d7dcde',2.2)
     poly([[-11,1],[0,-11],[11,1],[0,11]],'#a7a9ab')
   }
   function plates(k){
      let alpha='ACEFGHJKLMNPRSTUVWXZ'
      const letter=()=>alpha[Math.floor(rand()*alpha.length)]
      let n=(k%3?'CB ':'CBY ')+String(Math.floor(101+rand()*895))+(k%3?letter():'')+letter()
      box(0,0,512,512,"#222226")
      box(6,16,500,480,"#eee9df")
      box(6,16,53,480,"#14377e")
      c.textBaseline='middle';c.textAlign='center'
      c.font='900 114px sans-serif';c.fillStyle='#ffdb63'
      c.save();c.scale(1,3.5)
      for(let i=0;i<12;i++){
       let a=i*TAU/12
       circle(32+16*Math.sin(a),44+16*Math.cos(a),2.3,"#f2df69")
      }
      c.font="bold 21px sans-serif";c.fillStyle="#fff";c.fillText('PL',33,101,43)
      c.scale(1,1.3);c.font='bold 86px sans-serif'
      c.fillStyle='#141718';c.fillText(n,285,60,416)
      c.restore()
      box(k%3?177:211,194,12,164,'#b5bcbd')
   }
   for(let id=0;id<16;id++){
     c.save();c.translate((id%4)*512,Math.floor(id*.25)*512)
     if(id<4)alloy(id)
     else if(id<12)plates(id)
     else if(id===12){
       box(0,0,512,512,"#090b0e")
       for(let i=-1;i<17;i++)for(let j=0;j<20;j++){
         let x=i*32+(j%2)*16,y=j*26
         poly([[x-12,y],[x,y-8],[x+13,y],[x,y+6]],"#36373a")
         poly([[x-10,y],[x,y-4],[x+10,y],[x,y+4]],"#09090b")
       }
     }else{
       let red=id===14
       box(0,0,512,512,red?fade(0,0,0,512,'#260810','#ac1720','#460108','#a71214'):fade(0,0,0,512,'#1c212a','#d2dae0','#303c49','#a0b6c4'))
       if(id===15){
         for(let j=0;j<20;j++)box(0,j*26,512,2,'#30303944')
       }else{
         c.save();c.scale(1,3.55)
         for(let j=0;j<3;j++){
           let x=94+161*j
           circle(x,70,69,red?'#d32528':'#1f272c')
           circle(x,70,58,red?fade(x,46,x,120,'#570311','#cd1b1b','#fb633c'):fade(x,21,x,120,'#181e26','#ebf1fa','#70797e'))
           circle(x,70,38,red?'#ed3127':'#4c6578')
           circle(x,61,24,red?'#f5544c':'#ccdeef')
           circle(x-10,52,15,red?'#ff8b67':'#e9f9ff')
         }
         c.restore()
       }
     }
     c.restore()
   }
 })
}
