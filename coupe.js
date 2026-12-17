import * as T from "three"
import {clamp,lerp,vec,TAU,canvas} from "./util.js"
import {ease,profile,span,blend,group,tools,batch} from "./coach.js"
// Vehicle coordinates in metres. -Z is forward. Fair the roof, haunches,
// cant rails and apertures separately. The windows are actual openings.
export const nose=-2.176,tail=2.184
export const station=profile([
 // z, waist half-width, central deck, shoulder at hood seam, shoulder crown, outer belt
 [nose,.806,.688,.693,.68,.608],[-2.116,.876,.717,.731,.719,.636],
 [-2.008,.928,.751,.77,.792,.667],[-1.78,.967,.787,.81,.849,.736],
 [-1.455,.982,.811,.844,.88,.798],[-1.205,.975,.836,.855,.876,.802],
 [-.86,.945,.852,.852,.851,.772],[-.25,.913,.863,.854,.84,.739],
 [.178,.921,.88,.875,.863,.771],[.551,.954,.902,.904,.912,.814],
 [.905,.993,.934,.949,.971,.86],[1.274,1.006,.946,.972,.994,.88],
 [1.579,.998,.958,.985,.99,.879],[1.86,.98,.989,.998,.998,.88],
 [2.023,.962,1.024,1.026,1.009,.879],[2.102,.933,1.036,1.037,1.004,.876],
 [tail,.855,1.016,1.011,.984,.865]
])
const deckFront=-1.165,deckBack=1.664
const arc=profile([
 // z, total height on centreline, width at roof rail, roll at edge
 [deckFront,.846,.745,.003],[-1.06,.886,.737,.017],[-.932,.948,.727,.036],
 [-.642,1.133,.704,.058],[-.34,1.296,.674,.066],[-.258,1.327,.664,.061],
 [-.086,1.363,.659,.058],[.192,1.383,.654,.064],
 [.512,1.362,.641,.059],[.663,1.333,.632,.058],
 [.94,1.253,.619,.049],[1.295,1.107,.608,.034],
 [1.551,1.006,.602,.013],[deckBack,.97,.597,-.009]
])
const outer=(s,z,k)=>{
 const [w,h,a,c,b]=station(z)
 let x=w, y=b
 if(k<=.705){
   const t=k/.705
   x=w*.792*t
   y=lerp(h,a,t*t)+.008*t*(1-t)*4
   if(z<deckFront)y+=.015*Math.exp(-((t-.735)**2)/.0038)*ease(nose,-1.785,z)
 }else if(k<=.92){
   let t=(k-.705)/.215
   x=w*lerp(.792,.946,t)
   y=lerp(a,c,ease(0,1,t))+.003*Math.sin(t*Math.PI)
 }else{
   let t=(k-.92)/.08
   x=w*(.946+.054*Math.sin(t*Math.PI*.5))
   y=lerp(c,b,1-Math.cos(t*Math.PI*.5))
 }
 return [s*x,y,z]
}
const sill=(s,z)=>outer(s,z,.705)
const belt=(s,z,u)=>{
 const [w,h,a,c,b]=station(z)
 let distance=b-u
 const end=Math.abs(z)
 const hip=ease(-.69,.975,z)
 let x=w-.004*Math.sin(13*distance)
   +.006*Math.exp(-((distance-.026)**2)*1800)
   -(.051+.018*hip)*ease(.022,.57,distance)
   -.022*Math.exp(-((distance-.371)**2)*42)*ease(.975,.28,Math.abs(z))
   +.029*ease(.24,.112,u)
   +.017*Math.exp(-((distance-.189)**2)*56)*ease(1.7,2.2,end)
 return [s*x,u,z]
}
function crown(s,z,u){
 let [h,w,r]=arc(z)
 return [s*u*w,h-r*(.387*u*u+.613*u**5),z]
}
function sidepane(s,z,v){
 const A=crown(s,z,1),B=sill(s,z)
 let p=blend(A,B,v)
 p[0]+=s*Math.sin(v*Math.PI)*.0145
 return p
}
const raised=(p,x=0,y=0,z=0)=>[p[0]+x,p[1]+y,p[2]+z]
export function skin(body,glazing,m){
 const {black,paint,trim,seal,rubber,silver,alloy,glass,sideGlass,carbon}=m
 const {tube,shell,mesh,ellipsoid,box}=tools(body)
 let low=z=>{
  const dx=Math.abs(Math.abs(z)-1.405)
  return dx<.397?.346+Math.sqrt(.397**2-dx**2):.149+.036*ease(1.926,2.227,Math.abs(z))
 }
 function upper(x,z){
   return outer(x<0?-1:1,z,.705*Math.abs(x))
 }
 const N=89
 for(let s of [-1,1]){
   const rowZ=z=>lerp(nose,tail,z)
   shell(paint,17,N,(u,t)=>{
     let z=rowZ(t),p=outer(s,z,.705+.295*(u<.53?u*1.3742:.7283+(u-.53)*.57809))
     return p
   },body,s===1)
   let zs=[nose,tail,...span(52,rowZ)]
   for(let z of [-1.405,1.405])zs.push(z-.3971,z+.3971,...span(24,u=>z+.396999*Math.cos(u*Math.PI)))
   zs=[...new Set(zs)].sort((a,b)=>a-b)
   shell(paint,13,zs.length-1,(u,t)=>{
     const z=zs[Math.round(t*(zs.length-1))]
     return belt(s,z,lerp(station(z)[4],low(z),u**1.617))
   },body,s===1)
   // Sill, carbon lip and the two accurate wheel apertures.
   shell(carbon,5,20,(u,t)=>{
      let z=lerp(-1.041,1.041,t),a=belt(s,z,.213)
      return [a[0]+s*(.035-.046*Math.abs(2*u-1)**3),.119+u*.116-.017*Math.sin(Math.PI*t),z]
   },body,s===1)
   shell(paint,5,24,(u,t)=>{
      let z=lerp(-1.059,1.059,t),h=.169+.018*Math.sin(Math.PI*t),a=belt(s,z,h)
      return [a[0]+s*(.026-.033*ease(.67,1,u)),h+u*.053+.017*ease(.517,1,t),z]
   },body,s===1)
   for(let z0 of [-1.405,1.405]){
     function lip(t,r){
       let a=Math.PI*t
       let z=z0+Math.cos(a)*r,y=.346+r*Math.sin(a)
       return belt(s,z,y)
     }
     shell(paint,4,36,(u,v)=>{
       let a=lip(v,.395+.021*u)
       a[0]+=s*(.008+.006*Math.sin(Math.PI*u));return a
     },body,s===-1)
     tube(seal,span(37,t=>lip(t,.393)),.007,body,5,37)
     shell(black,2,34,(u,v)=>{
       let a=lip(v,.396)
       a[0]-=u*s*.237;return a
     })
     for(let q of [-1,1]){
       let z=z0+q*.397
       shell(black,1,1,(u,v)=>[belt(s,z,.345)[0]-s*u*.165,.148+v*.204,z])
     }
   }
   for(let [L,R] of [[nose,deckFront],[deckBack,tail]]){
    let front=L<0
    tube(seal,span(26,t=>raised(outer(s,lerp(L+.047,R-.004,t),front?.613+.075*t:.596),0,.003)),.0043,body,5,27)
   }
   // The glass is recessed into rubber and anodised metal surrounds.
   let tabs=[deckFront,-.925,.287,.36,.778,1.218,deckBack]
   for(let i=1;i<tabs.length;i++){
     let A=tabs[i-1],B=tabs[i]
     let k=i===1||i>=5?paint:i===3?seal:sideGlass
     if(i===5)k=sideGlass
     shell(k,6,12,(u,v)=>sidepane(s,lerp(A,B,v),u),k===sideGlass?glazing:body,s===-1)
   }
   const A=-.939,B=1.198
   // The rear quarterlight ends in a swept C pillar.
   shell(paint,6,21,(u,v)=>{
     let z=lerp(.759,1.231,v),w=ease(.754,1.229,z)
     return raised(sidepane(s,z,lerp(0,w,u)),s*.006)
   },body,s===-1)
   for(let [z,t,w] of [[-.926,paint,.032],[.32,seal,.029]]){
     tube(t,span(8,a=>raised(sidepane(s,z,a),s*.004)),w,body,7,9)
   }
   tube(paint,span(17,u=>raised(sidepane(s,lerp(.775,1.214,u),ease(0,1,u)),s*.014)),.018,body,8,18)
   tube(seal,span(36,v=>raised(sill(s,lerp(A,B,v)),s*.003,.012)),.013,body,6,35)
   tube(alloy,span(36,v=>raised(sill(s,lerp(A,B,v)),s*.01,.018)),.0052,body,6,35)
   tube(paint,span(56,v=>crown(s,lerp(deckFront,deckBack,v),1)),.021,body,8,57)
   tube(seal,span(42,v=>raised(crown(s,lerp(-.89,.81,v),1),s*.012,-.015)),.009,body,6,38)
   const crease=(z,h)=>raised(belt(s,z,h),s*.003)
   // Panel gaps follow the actual outer skins rather than a flat rectangle.
   let gap=[]
   for(let u of span(19,t=>t))gap.push(raised(outer(s,.534+.118*u,.705+.295*u),s*.002,.002))
   for(let u of span(19,t=>t))gap.push(crease(.652+.083*u+.011*Math.sin(u*Math.PI),lerp(station(.652)[4]-.006,.286,u)))
   gap.push(crease(.704,.249),crease(.63,.239))
   for(let u of span(16,t=>t))gap.push(crease(lerp(.616,-.779,u),.236))
   gap.push(crease(-.845,.263))
   for(let u of span(14,t=>t))gap.push(crease(-.854-.037*u,lerp(.287,station(-.89)[4],u)))
   for(let u of span(14,t=>t))gap.push(raised(outer(s,-.891+.019*u,1-.295*u),s*.002,.002))
   tube(seal,gap,.0046,body,5,105)
   const handle=belt(s,.368,.745)
   box(seal,handle[0]+s*.005,.745,.37,.017,.041,.201,.008).rotation.x=.056
   box(alloy,handle[0]+s*.014,.752,.37,.013,.018,.181,.006).rotation.x=-.051
   // A narrow exhaust vent behind each front arch.
   let vent=span(5,t=>crease(-.967+.034*Math.sin(t*Math.PI),.627-t*.244))
   for(let i of [0,1,2])tube(trim,vent.map(([x,y,z])=>[x+s*.003,y-i*.007,z+i*.021]),.0062,body,5,7)
   // Stalks, two-tone mirror housings, indicators and glass.
   tube(trim,[[s*.806,.907,-.768],[s*.897,.927,-.739],[s*.993,.986,-.711]],.024)
   ellipsoid(trim,s*1.018,1.011,-.712,.137,.069,.093)
   ellipsoid(paint,s*1.018,1.04,-.716,.132,.052,.086)
   ellipsoid(m.mirror,s*1.011,1.009,-.65,.112,.049,.021)
   tube(silver,[[s*1.146,1.004,-.755],[s*1.106,1.012,-.78],[s*.998,1.01,-.804]],.0062)
 }
 for(let [l,r] of [[nose,deckFront],[deckBack,tail]]){
   shell(paint,42,30,(u,v)=>upper(u*2-1,lerp(l,r,v)),body,true)
 }
 for(let [l,r,k] of [[deckFront,-.283,glass],[-.283,.683,paint],[.683,deckBack,sideGlass]]){
   shell(k,34,25,(u,v)=>crown(u<.5?-1:1,lerp(l,r,v),Math.abs(u*2-1)),k===paint?body:glazing,true)
 }
 for(let z of [deckFront,-.283,.683,deckBack]){
    tube(seal,span(36,t=>crown(t<.5?-1:1,z,Math.abs(2*t-1))),.011,body,7,36)
 }
 let heat=m.mat(0x887168,.39,.42,{transparent:true,opacity:.38,depthWrite:false})
 for(let z=.765;z<1.53;z+=.075){
   tube(heat,span(20,t=>raised(crown(t<.5?-1:1,z,Math.abs(t*2-1)*.961),0,.0017)),.0011,glazing,4,24)
 }
 shell(seal,21,12,(u,v)=>raised(crown(u<.5?-1:1,lerp(-.277,.676,v),Math.abs(u*2-1)),0,-.013))
 // Rear window wiper seal, centre stop lamp and antenna.
 shell(m.stop,11,2,(u,v)=>raised(crown(u<.5?-1:1,.729+.032*v,Math.abs(2*u-1)*.361),0,.002),glazing,true)
 ellipsoid(paint,0,1.362,.49,.032,.046,.09)
 shell(paint,6,8,(u,v)=>[(u-.5)*.043*(1-v),1.348+v*.092-((u-.5)**2)*.054,.45+.174*v-.042*Math.sin(Math.PI*u)])
 box(black,0,.209,0,1.52,.157,4.27,.064)
}
export function frontAndRear(body,m){
 const {black,paint,trim,seal,rubber,silver,alloy,brushed,carbon,red,led,white,lamp,reverse}=m
 const {tube,shell,mesh,ellipsoid,box,disc,ring}=tools(body)
 const hubMetal=m.sky(0x555453,.72,.37,.79)
 const radiator=m.mat(0xffffff,.37,.584,{map:canvas(512,256,c=>{
    c.fillStyle='#07090b';c.fillRect(0,0,512,256)
    for(let i=0;i<34;i++)for(let j=0;j<20;j++){
     let x=i*16+(j%2)*8,y=j*13
     c.strokeStyle='#363c43';c.lineWidth=1.44
     c.beginPath()
     for(let k=0;k<6;k++)c.lineTo(x+Math.cos(k*TAU/6)*9.1,y+Math.sin(k*TAU/6)*7.6)
     c.closePath();c.stroke()
     c.strokeStyle='#73777a';c.beginPath();c.moveTo(x-3,y+6.84);c.lineTo(x+3,y+6.84);c.stroke()
    }
 })})
 function width(rear,y){
    let z=rear?tail:nose,[w,h,a,c,b]=station(z)
    return y<b?belt(1,z,y)[0]:w
 }
 function P(rear,x,y,extra=0){
   const z=rear?tail:nose
   const s=rear?1:-1
   let ratio=Math.min(1,Math.abs(x)/width(rear,y))
   let bulge=(1-ratio*ratio)
   let h=rear?.091:.106
   let form=rear?.009*Math.sin((y-.21)*16)+.022*ease(.315,.398,y)*(1-ease(.396,.461,y)):.021*ease(.47,.621,y)
   let recess=rear?-.045*ease(.411,.294,Math.abs(x))*ease(.386,.469,y)*ease(.701,.623,y):0
   return [x,y,z+s*(bulge*(h+form)+extra+recess)]
 }
 const rear=(x,y,d)=>P(true,x,y,d),front=(x,y,d)=>P(false,x,y,d)
 for(let end of [-1,1]){
    let z=end>0?tail:nose,[w,h,a,c,b]=station(z),back=end===1
    // Close the lofted section up to the shoulder. The deck follows a
    // separate curved strip with a chamfer at the trunk and hood seams.
    let top=(u,v)=>{
       let s=u<.5?-1:1, k=Math.abs(u*2-1)
       let point=outer(s,z,k),base=P(back,point[0],b)
       return blend(base,point,v)
    }
    shell(paint,88,7,top,body,!back)
    shell(paint,56,28,(u,v)=>{
       let y=lerp(.18,b,v)
       return P(back,(u*2-1)*width(back,y),y)
    },body,!back)
    // Matching ledge, valance and lower intake.
    let lower=back?.307:.247
    shell(carbon,44,9,(u,v)=>{
       let y=lerp(.115+.037*Math.abs(u*2-1),lower,v)
       let w=width(back,y)+.005+(back?.014:.05)*Math.pow(1-v,2)
       return P(back,(u*2-1)*w,y,.018+.022*(1-v))
    },body,!back)
    let wmax=width(back,lower)
    tube(trim,span(41,t=>P(back,(2*t-1)*wmax,lower,.023)),.013,body,8,42)
    for(let s of [-1,1]){
      const x=s*width(back,.19)
      shell(black,5,16,(u,v)=>{
         let zz=z-end*v*.343
         let y=lerp(.133,.214,u)
         let q=belt(s,zz,y)
         return raised(q,s*(.01+.013*(1-u)),0,end*(1-v)*.036)
      })
    }
 }
 // Rear light cluster. Curved smoked surround wrapping into both fenders.
 function path(s,t,y,depth=0){
    let u=Math.min(1,t/.802)
    if(t<=.802)return rear(s*.853*u,y,depth)
    const z=tail-(t-.802)*1.463
    const a=belt(s,z,y)
    return raised(a,s*depth,0,depth*.539*(1-(t-.802)*5.05))
 }
 for(let s of [-1,1]){
    const lampShape=(u,v,d)=>{
      let y=lerp(.78-.063*ease(.41,.686,u),.877+.021*u,v)
      let t=u*(.928+v*.071)-.087*(1-v)*ease(.837,1,u)
      if(t<.793&&y>.865){
         const x=s*1.0636*t
         const q=rear(x,.865,d)
         return raised(q,0,y-.865,-.672*(y-.865))
      }
      return path(s,t,y,d)
    }
    shell(trim,55,7,(u,v)=>lampShape(u,v,.018))
    shell(lamp,55,4,(u,v)=>lampShape(.014+u*.968,.35+.586*v,.024))
    shell(led,56,2,(u,v)=>lampShape(u*.995,.775+v*.089,.032))
    shell(led,34,2,(u,v)=>lampShape(.511+u*.359,.197+.054*v,.029))
    for(let j=0;j<6;j++){
      const left=.488+.0514*j
      shell(led,4,3,(u,v)=>lampShape(left+.026*v+.027*u,.311+.307*v,.032))
    }
    shell(reverse,12,2,(u,v)=>lampShape(.274+.154*u,.338+.149*v,.029))
    // Reflectors and extraction slits in the painted bumper.
    const vent=(u,v,d=.013)=>rear(s*(.718+.059*u+.041*v),.387+v*.256,d)
    shell(radiator,4,7,(u,v)=>vent(u,v))
    tube(trim,span(10,t=>vent(0,t,.016)),.0065)
    for(let i=0;i<5;i++){
       let v=.094+i*.17
       tube(alloy,[vent(.044,v,.019),vent(.964,v+.041,.019)],.003)
    }
    shell(red,10,2,(u,v)=>rear(s*(.54+.231*u),.345+.023*v+.008*u,.023))
    tube(seal,span(22,t=>rear(s*(.0+t*.717),.71+.057*ease(.4,.99,t),.006)),.004)
    tube(seal,span(20,t=>rear(s*(.687-.12*t),.74-.354*t,.006)),.0038)
    tube(seal,span(23,t=>rear(s*.567*t,.384-.014*(1-t*t),.004)),.0038)
    // Rounded chrome exhaust trims with blackened inner walls and baffles.
    for(let j=0;j<2;j++){
      let x=s*(.556+.139*j),z=2.261-j*.018,y=.229
      disc(black,x,y,z-.013,.0669,.091,body,'z',28)
      disc(hubMetal,x,y,z,.063,.12,body,'z',28,true)
      ring(alloy,x,y,z+.061,.0591,.0044,body,'z',27)
      ring(black,x,y,z+.054,.056,.0046,body,'z',27)
      disc(black,x,y,z+.047,.058,.009,body,'z',27)
    }
    // Rear fog and diffuser fins.
    for(let j=0;j<3;j++){
       let x=s*(.077+j*.153)
       let z=rear(x,.194)[2]
       box(trim,x,.178,z-.014,.019,.147,.196,.007).rotation.x=.268
    }
    // Front upper lights: graphite housings, three projectors and light pipe.
    const lens=(u,v,d=0)=>{
       let x=s*(.378+.481*u-.049*(1-v))
       let y=.562+.061*u+.091*v+.021*ease(.5,1,u)
       let z=front(x,.578)[2]+.033*(v-.773)+.056*ease(.567,1,u)
       return [x,y,z-d]
    }
    shell(trim,24,7,(u,v)=>lens(u,v,.015))
    shell(alloy,20,3,(u,v)=>lens(u,.128*v,.021))
    for(let i=0;i<3;i++){
       let [x,y,z]=lens(.238+i*.19,.52,.026)
       disc(black,x,y,z,.043,.039,body,'z',18)
       ring(silver,x,y,z-.023,.036,.005,body,'z',18)
       ellipsoid(m.mirror,x,y,z-.026,.03,.03,.021,body,10)
       ellipsoid(white,x,y,z-.046,.014,.014,.006,body,9)
    }
    tube(white,span(28,t=>lens(t,.88,.033)),.011,body,7,28)
    tube(white,span(7,t=>lens(.024,.87-.574*t,.033)),.011,body,7,8)
    const pocket=(u,v,d=.013)=>front(s*(.529+.191*u+.035*v),.253+.28*v-.041*(1-u)*v,d)
    shell(radiator,6,9,(u,v)=>pocket(u,v))
    for(let i=0;i<3;i++){
       tube(trim,span(5,t=>pocket(t,.204+.22*i,.026)),.009,body,6,6)
    }
    tube(carbon,span(8,t=>pocket(.0,t,.03)),.013)
    tube(white,span(8,t=>pocket(.92,t*.548+.369,.028)),.0056)
 }
 // A bright edge and a very short ducktail, not a detached wing.
 shell(carbon,45,5,(u,v)=>{
    let x=(u*2-1)*.86
    return [x,1.023+.055*v-.031*Math.pow(Math.abs(x)/.86,3),2.044+.152*v-.056*(x*x)]
 },body,true)
 shell(trim,45,4,(u,v)=>{
    let x=(u*2-1)*.86
    return [x,1.078-.061*v-.031*Math.pow(Math.abs(x)/.86,3),2.196-.056*x*x-.018*v]
 })
 tube(carbon,span(36,u=>{let x=(u*2-1)*.86;return [x,1.075-.031*Math.pow(Math.abs(x)/.86,3),2.195-.056*x*x]}),.0075)
 box(red,0,.197,2.313,.195,.041,.016,.006)
 shell(radiator,28,12,(u,v)=>front((u*2-1)*(.496-.073*v),.233+v*.352,.012))
 tube(alloy,span(18,t=>front((t*2-1)*.416,.579,.019)),.0057)
 const plate=canvas(1024,211,c=>{
   c.fillStyle="#10131a";c.fillRect(0,0,1024,211)
   c.fillStyle="#f1f3eb";c.beginPath();c.roundRect(6,6,1012,199,17);c.fill()
   c.fillStyle="#1d3f90";c.beginPath();c.roundRect(6,6,91,199,[17,0,0,17]);c.fill()
   c.fillStyle="#ffdf4f"
   for(let i=0;i<12;i++){
     let a=i*TAU/12;c.beginPath();c.arc(51+27*Math.sin(a),56+27*Math.cos(a),3.7,0,TAU);c.fill()
   }
   c.textAlign="center";c.fillStyle="#fff";c.font="bold 44px sans-serif";c.fillText("PL",50,172)
   c.save();c.scale(.79,1.16)
   c.fillStyle="#161923";c.font="bold 169px Arial";c.fillText("CB",307,151,275);c.fillText("350GT",912,151,681)
   c.restore()
   c.fillStyle="#9facc1";c.fillRect(380,63,29,79)
   for(let x of [126,991]){
    c.fillStyle="#68696b";c.beginPath();c.arc(x,106,7.3,0,TAU);c.fill()
   }
 })
 const metal=m.mat(0xfafafa,.097,.465,{map:plate,emissiveMap:plate,emissive:0x333333})
 for(let s of [-1,1]){
   let z=s>0?2.249:-2.323,y=s>0?.524:.441
   box(seal,0,y,z-s*.028,.577,.152,.067,.017)
   mesh(metal,new T.PlaneGeometry(.535,.111),0,y,z+s*.0076).rotation.y=s<0?Math.PI:0
   for(let side of [-1,1]){
     box(black,.17*side,y+.084,z,.083,.012,.013,.005)
     box(brushed,.17*side,y+.078,z+.006*s,.031,.009,.014,.002)
   }
 }
 // Individually extruded letterforms remain legible on a close rear view.
 const names=[[[0,0],[0,1],[.5,1],[.7,.86],[.7,.632],[.48,.5],[0,.5]],[[0,0],[0,1],[.532,1],[.71,.836],[.71,.627],[.51,.501],[0,.501]],[[0,0],[0,1],[.497,1],[.704,.772],[.704,.22],[.469,0],[0,0]],[[0,0],[.369,1],[.779,0]]]
 for(let i=0;i<4;i++){
   let point=([x,y])=>rear((i-1.5)*.083+(x-.351)*.038,.785+.031*y,.046)
   const stamp=p=>{for(let j=1;j<p.length;j++)tube(brushed,[point(p[j-1]),point(p[j])],.00256,body,5)}
   stamp(names[i])
   if(!i)stamp([[.48,.5],[.743,.373],[.743,.161],[.513,0],[0,0]])
   if(i===1)stamp([[.337,.5],[.743,0]])
   if(i===3)stamp([[.13,.37],[.627,.37]])
 }
 // Bonnet mark.
 let glyph=box(silver,0,.708,-2.116,.069,.009,.069,.004)
 glyph.rotation.y=.785
}
