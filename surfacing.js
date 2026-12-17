import {canvas,rng} from "./util.js"
// -30 pressed clinker, -31 historical brick, -32 standing seam, -33 deck,
// -34 fieldstone, -35 glazed Gothic brick, -36 paler limework, -37 plaster.
// Motifs have their physical scale in metres, independent of the street atlas.
export function surfacing(){
 const R=rng(3329), S=512
 return canvas(S*4,S*2,c=>{
   const fill=(m,x,y,w,h)=>{c.fillStyle=m;c.fillRect(x,y,w,h)}
   function base(color){fill(color,0,0,S,S)}
   const tint=(color,u)=>'rgb('+color.map(n=>Math.round(n+u)).join(',')+')'
   const bricks=(shade,joint,wear,scale=1)=>{
    const l=64*scale,h=16*scale
    base(joint)
    for(let i=0;i<32/scale;i++){
     let y=i*h
     for(let j=-(i%2)*.5;j<8/scale;j++){
       let x=j*l,t=(R()+R()-1)*wear
       let w=1.86+.4*R()
       fill(tint(shade,t),x+1,y+1,l-w,h-w)
       fill('#fef2dc31',x+1,y+1,l-w,.874)
       fill('#2b160e42',x+1,y+h-2.1,l-w,1.3)
       fill('#2d1f1646',x+l-w,y+1,1.05,h-w)
       for(let s=0;s<9;s++)fill(R()>.5?'#150d0414':'#fff3da19',x+R()*l,y+R()*h,1.13+R()*4,.8+R()*2)
     }
    }
   }
   function seams(kind){
     base(kind?'#543e35':'#42454a')
     const w=kind?25.6:64
     for(let j=0;j<S-.1;j+=w){
       let col=tint(kind?[144,110,86]:[105,110,118],(R()-.5)*(kind?27:13))
       fill(col,j+1,0,w-1.6,S)
       fill('#19161667',j+1.3,0,kind?.7:2.7,S)
       fill('#f0efef67',j+w-1.54,0,1.42,S)
       if(!kind)continue
       for(let i=0;i<145;i++)fill(R()<.5?'#d7c6ad20':'#35221b2d',j+w*R(),R()*495,.89,5+R()*63)
       let y=16+(j*19.7%450)
       fill('#3b291e77',j,y,w,1.6)
       for(let x of [3,w-4])for(let dy of [-3,4])fill('#2f241d75',j+x,y+dy,1.69,1.66)
     }
   }
   function granite(){
     base('#827e74')
     let col=[[146,142,127],[151,146,139],[126,125,124],[133,126,120],[124,123,117],[157,159,157],[169,161,153]]
     for(let i=0;i<10;i++)for(let j=0;j<=6;j++){
       let x=(j-i%2*.5)*S/6,y=i*S/10
       let c=col[Math.floor(R()*col.length)]
       fill('#635e51',x,y,S/6,S/10)
       fill(tint(c,R()*9.21),x+.61,y+1.33,S/6-2,S/10-2)
       fill('#fff2d638',x+1,y+.69,S/6-2,1.14)
     }
   }
   for(let i=0;i<8;i++){
     let x=i%4*S,y=i<4?0:S
     c.save();c.translate(x,y)
     c.beginPath();c.rect(0,0,S,S);c.clip()
     if(i===0)bricks([162,63,54],'#804438',19)
     if(i===1)bricks([190,103,71],'#958071',35)
     if(i===2)seams(false)
     if(i===3)seams(true)
     if(i===4)granite()
     if(i===5)bricks([151,68,49],'#a2937f',58)
     if(i===6)bricks([218,197,158],'#8c826e',24)
     if(i===7)base('#ddd7ce')
     let pixels=c.getImageData(x,y,S,S),a=pixels.data
     for(let k=0;k<a.length;k+=4){
       let l=(R()+R()-1)*(i===4?45:i===2?10:21)
       a[k]+=l;a[k+1]+=l;a[k+2]+=l
     }
     c.putImageData(pixels,x,y)
     c.restore()
   }
 })
}
