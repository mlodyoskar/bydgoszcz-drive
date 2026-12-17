import * as T from "three"
import {TAU,lerp,clamp,vec,canvas,rng} from "./util.js"
import {span,group,batch,tools,profile} from "./coach.js"
// The two shoulders and the tread live on one unrolled tyre. The normal
// variation is attached to the rotating mesh, independent of steering.
function mould(){
 const rand=rng(78425)
 return canvas(2048,512,(c,w,h)=>{
   c.fillStyle="#33353a";c.fillRect(0,0,w,h)
   function line(points,k,s){
    c.strokeStyle=k;c.lineWidth=s
    c.beginPath();for(let [x,y] of points)c.lineTo(x,y);c.stroke()
   }
   for(let j=0;j<=4;j++){
    const y=166+j*45
    line([[0,y],[w,y]],'#111214',9);line([[0,y-6],[w,y-6]],'#43444a',2)
   }
   for(let i=-1;i<=64;i++){
      let x=i*32
      for(let j of [-1,1]){
        let y=256+j*90
        line([[x,y],[x+5,y+j*17],[x+9,y+j*34],[x+22,y+j*52],[x+21,y+j*71]],'#121318',5.7)
        line([[x+19,y+6*j],[x+26,y+19*j],[x+30,y+j*37]],'#1e2025',2.4)
        line([[x,256+j*8],[x+8,256+j*29],[x+15,256+j*42]],'#1b1b1c',3)
        line([[x+16,256+j*50],[x+20,256+j*66],[x+28,256+j*86]],'#202225',4)
      }
   }
   for(let i=0;i<16400;i++){
     c.fillStyle=rand()<.5?'#77797720':'#191a1d36'
     c.fillRect(rand()*w,rand()*h,rand()*2.9+1,rand()*2.3+1)
   }
   for(let side of [-1,1]){
     c.save()
     if(side<0){c.translate(w,h);c.rotate(Math.PI)}
     for(let [y,col,t] of [[22,'#171819',3],[27,'#464749',1],[94,'#242529',3],[102,'#4e4e53',1.8]]){
       line([[0,y],[w,y]],col,t)
     }
     c.font="900 italic 42px Arial";c.textAlign="center";c.textBaseline="middle"
     for(let [x,txt,width] of [[236,'BRDA   S P O R T',374],[701,'TRACTION AA',211],[1196,'255 / 35  R20',376],[1714,'ZR   99Y',173]]){
       c.fillStyle='#151618';c.fillText(txt,x+2,61,width)
       c.fillStyle='#53555b';c.fillText(txt,x,59,width)
     }
     for(let i=0;i<18;i++)line([[458+i*5,78],[475+i*5,43]],'#494b50',2.7)
     c.restore()
   }
 },true)
}
const contour=profile([
 [0,-.106,.227],[.057,-.122,.257],[.13,-.129,.305],[.214,-.115,.34],
 [.26,-.097,.352],[.31,-.078,.356],[.5,0,.358],[.69,.078,.356],
 [.74,.097,.352],[.786,.115,.34],[.87,.129,.305],[.943,.122,.257],[1,.106,.227]
])
export function undercarriage(root,m,sport=false){
 const tread=mould()
 const tire=m.mat(0x9ca0a4,.025,.864,{map:tread,bumpMap:tread,bumpScale:.00195})
 const rotor=m.sky(0x6f7276,.72,.414,.61)
 const caliper=m.sky(sport?0xf9aa29:0xed2818,.37,.31,.72)
 const hub=m.sky(0x3f454e,.75,.317,.896)
 const diamond=m.sky(sport?0x4c535d:0xcbcfd2,.758,.218,1.115)
 let wheels=[]
 for(let s of [-1,1])for(let z of [-1.405,1.405]){
   const wheel=group(root,s*(z>0?.852:.831),.359,z)
   const rot=group(wheel)
   let {tube,disc,box,mesh,shell,ring}=tools(rot)
   wheels.push({wheel,rot,z,s})
   const polar=(x,r,theta)=>[s*x,r*Math.cos(theta),r*Math.sin(theta)]
   shell(tire,60,15,(u,v)=>{
     let [x,r]=contour(v)
     return [...polar(x,r,u*TAU),s===1?1-u:u,1-v]
   })
   // Rim barrel, recessed flange, turned lip and brake disc.
   disc(hub,0,0,0,.251,.231,rot,'x',56,true)
   disc(m.black,-s*.098,0,0,.249,.012,rot,'x',38)
   disc(rotor,s*.072,0,0,.193,.018,rot,'x',43)
   disc(hub,s*.084,0,0,.094,.017,rot,'x',30)
   ring(m.alloy,s*.116,0,0,.248,.007,rot,'x',48,6)
   ring(m.trim,s*.108,0,0,.239,.009,rot,'x',48,5)
   for(let r of [.132,.162,.183])ring(hub,s*.081,0,0,r,.00119,rot,'x',36,4)
   for(let k=0;k<36;k++){
     const a=TAU*k/36,r=k%2?.171:.144
     const x=.0818
     let y=r*Math.cos(a),q=r*Math.sin(a)
     let circle=mesh(m.black,new T.CircleGeometry(.0046,6),s*x,y,q)
     circle.rotation.y=s*Math.PI/2
   }
   let side=z<0?1:-1
   box(caliper,s*.092,0,side*.174,.046,.179,.077,.022,wheel)
   box(caliper,s*.097,0,side*.145,.047,.118,.053,.015,wheel)
   for(let k=-1;k<=1;k++)box(m.black,s*.119,k*.026,side*.175,.003,.009,.038,.001,wheel)
   // Five bifurcated, milled spokes. The cast web and polished front
   // faces use different roughness while sharing a common concavity.
   const count=sport?7:5
   for(let k=0;k<count;k++){
    const a=TAU*k/count
    for(let arm of [-1,1]){
     const blade=(u,v,d=0)=>{
       let r=.041+.204*v
       let w=(1-v)*.0196+v*.0109
       let theta=a+arm*(.074+(sport?.146:.225)*v*v)+(sport?.276:.069)*v+(2*u-1)*w/r
       let x=.112+.028*Math.sin((.08+v*.89)*Math.PI)-.011*Math.pow(u*2-1,2)
       return polar(x+d,r,theta)
     }
     shell(diamond,3,6,(u,v)=>blade(u,v))
     for(let i of [0,1])shell(hub,1,6,(u,v)=>blade(i,v,-.033*u))
     shell(hub,1,6,(u,v)=>blade(u,v,-.033))
    }
    const p=polar(.139,.052,a+.48)
    disc(m.black,...p,.012,.007,rot,'x',11)
    disc(m.brushed,p[0]+s*.005,p[1],p[2],.0078,.009,rot,'x',6)
   }
   disc(hub,s*.117,0,0,.066,.042,rot,'x',25)
   disc(m.black,s*.139,0,0,.031,.011,rot,'x',26)
   ring(diamond,s*.144,0,0,.031,.0019,rot,'x',26,5)
   box(diamond,s*.146,0,0,.005,.024,.024,.001).rotation.x=.782
   batch(rot,false);batch(wheel,false)
   // The tyre and rim have the same silhouette. Only the rubber needs
   // to cast a moving directional shadow.
   rot.children.forEach(o=>o.castShadow=o.material===tire)
 }
 return wheels
}
