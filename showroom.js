import {canvas,rng,TAU} from "./util.js"
import {art} from "./assets.js"
// Original tyre moulds, polished faces, chromed headlamp bowls, stamped
// number plates and a perforated grille. The last row holds cast street fittings.
export function coachwork(){
 const rand=rng(5920)
 return canvas(2048,2560,c=>{
   c.drawImage(art.osprzet,0,2048,2048,512)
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
   // A single housing wraps from the grille to the wing. Lamps use
   // the whole width of the atlas cell, including the side reflector.
   function headlamps(red,blade){
     box(0,0,512,512,red?fade(0,0,0,512,'#20070a','#a51216','#570214','#26060c'):
       fade(0,0,0,512,'#16212e','#566374','#141c24','#405163','#101922'))
     box(0,0,512,31,'#15141c')
     box(0,469,512,43,red?'#35090c':'#18232b')
     if(red){
       for(let j=0;j<20;j++){
         const x=8+j*25,h=j%2?184:176
         box(x,73,23,h,fade(x,70,x,320,'#651217','#f12d23','#8b0e12'))
         box(x+1,79,20,19,'#ffb29c')
         box(x,274,21,111,fade(x,274,x,399,'#53040a','#ae0e19','#f94d4c'))
       }
       poly([[0,119],[371,119],[512,63],[512,121],[371,181],[0,181]],'#ff776a')
       box(35,283,150,81,fade(0,280,0,377,'#832f30','#ffdbc3','#ad6761','#310d18'))
       for(let k=0;k<8;k++)box(37+k*19,285,4,79,'#51131799')
     }else{
       c.save();c.scale(1,3.54)
       function projector(x,y,r){
        circle(x,y,r,'#0e1118')
        circle(x,y,r-3,fade(x,18,x,113,'#425160','#bcc6d4','#243543','#d5d9de'))
        circle(x,y,r*.78,'#0b1720')
        const glass=c.createRadialGradient(x+5,y+5,3,x,y,r*.76)
        ;['#89acc8','#546477','#2c4354','#101d26','#6a8197'].forEach((col,i)=>glass.addColorStop(i*.25,col))
        circle(x,y,r*.65,glass)
        circle(x-r*.2,y-r*.22,r*.28,'#e1f3ffd1')
        circle(x+r*.26,y+r*.08,r*.116,'#e0f6ffaf')
        circle(x,y,r*.704,'#b2c7d4',1.33)
       }
       if(!blade){projector(80,76,45);projector(203,73,48)}
       else for(let j=0;j<6;j++){
        const x=26+j*43
        poly([[x,36],[x+40,32],[x+34,99],[x+4,102]],fade(x,29,x,112,'#999da1','#39454c','#0b141d','#b2c3cf'))
        box(x+5,44,31,9,'#d7e9f5')
        box(x+8,56,22,22,'#1f3849')
        box(x+9,69,18,3,'#c7eafa')
       }
       c.restore()
       for(let k=0;k<31;k++){
        let x=272+k*7
        box(x,94,5,316,fade(x,95,x,399,'#435769','#a6b0bd','#4d5964','#212733'))
       }
       poly([[12,64],[307,44],[492,120],[481,157],[312,103],[15,114]],'#e4f2ff')
       poly([[30,382],[288,368],[479,206],[456,270],[285,426],[35,423]],'#b2ccda')
       poly([[389,161],[472,168],[468,264],[412,251]],'#c68131')
     }
     poly([[0,40],[502,21],[406,110],[230,117],[76,272]],'#ffffff25')
     box(0,18,512,10,'#c1cad688')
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
     }else headlamps(id===14,id===15)
     c.restore()
   }
 })
}
