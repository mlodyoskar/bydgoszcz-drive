import {ironCover} from "./ironwork.js"
import {frame} from "./masonry.js"
import {vehicle,vehicleBounds} from "./motors.js"
import {hash} from "./util.js"
import {markPart} from "./fittings.js"
const a=-.443,c=Math.cos(a),s=Math.sin(a)
const local=g=>frame(g,-1373,1355,a)
export const lotKerb=(X,Z)=>{
  let x=(X+1373)*c+(Z-1355)*s,z=-(X+1373)*s+(Z-1355)*c
  if(z<9.456||z>11.296)return 1
  const side=Math.min(x+42.49,33.607-x)
  return Math.min(1,.17+Math.max(0,1.52-side)*.588)
}
const cars=[
 [-38.65,16.253,.049,1],[-23.16,16.179,-.407,2],[-18.4,16.105,2.77,0],
 [-7.84,16.001,.642,1],[-4.59,16.023,.631+Math.PI,5],[4.55,16.21,.354,1],
 [7.77,16.152,.559,0],[14.78,16.13,.731,4],[30.13,16.066,.467+Math.PI,0],[32.977,16.332,.389,1],
 [-8.916,-2.163,3.124,1]
]
const P=-36.91,V=11.383
export function attachKossaka(d){
  const cell=d.at(-1373,1355),F=local(null)
  cell.kossaka=[]
  for(let [u,v,angle,type] of cars){
    let [x,,z]=F.P(u,0,v),A=angle+a,ux=Math.sin(A),uz=-Math.cos(A)
    const car={x,z,ux,uz,y:d.ground(x,z),type,...vehicleBounds(type),stall:true}
    cell.kossaka.push(car)
    d.cover(x-4,z-4,x+4,z+4,c=>c.cars.push(car))
  }
  let [x,,z]=F.P(P,0,V)
  d.obstacle({x,z,r:.052,kind:'znak',height:2.94})
}
function channel(F,x,z){
  const G=F.compose(x,z,-.006)
  G.box(0,.01,0,.733,.024,.424,0x64615c)
  G.box(0,.035,0,.629,.008,.348,0x24211b)
  for(let i=-5;i<=5;i++)G.box(i*.054,.044,0,.027,.009,.343,0x635e54)
  G.box(0,.047,0,.678,.006,.029,0x4d483e)
}
export function kossakaStreet(g,d,cell,shade,detail){
 const {base,drape}=g
 const F=local(g)
 if(detail){
   g.drape=d.drawY
   for(let x of [-35.77,-11.88,11.44,31.521,58.136,82.943,109.96]){
    let z=x>38.56?7.021+(x-38.56)*.00268:x<-31.78?7.41:7.242-x*.005686
    channel(F,x,z-2.744)
    channel(F,x+2.748,z+2.733)
   }
   for(let u of [-41.1,-13.1,18.3,46.6,73.4,103.3]){
    const [x,,z]=F.P(u,0,6.544)
    ironCover(g,x,z,a+.138,true)
   }
   // Rear kerb bounds the parking apron; three gentle sidewalk returns.
   for(let i=0;i<64;i++){
      let x=-42.14+i*1.186
      F.box(x,.018,18.919,1.163,.09,.207,0xb7b2a1,53)
   }
   for(let k=0;k<9;k++){
     let x=-40.45+k*8.81
     F.box(x,.026,18.513,.039,.037,.644,0x9f9e96,53)
   }
   g.drape=d.ground
   for(let {x,z,ux,uz,type} of cell.kossaka){
     let p=(u,v)=>[x+ux*u-uz*v,.042,z+uz*u+ux*v]
     shade.quad(p(-3,-1.62),p(3,-1.62),p(3,1.62),p(-3,1.62))
     vehicle(g,x,z,ux,uz,hash(x,z),false,type)
   }
 }
 const Q=F.compose(P,V,Math.PI-.51),[X,,Z]=F.P(P,0,V),k=g.count
 g.base=d.ground(X,Z);g.drape=null
 Q.pole(0,-.106,0,2.888,.039,.031,0x7d807b,7)
 Q.box(0,2.151,0,.715,.768,.047,0xcecec7)
 Q.panel(0,2.164,.029,.681,.735,0x104887)
 Q.box(-.127,2.286,.046,.09,.48,.032,0xfaf8f1)
 Q.box(.011,2.693,.046,.261,.079,.031,0xfaf8f1)
 Q.box(.011,2.471,.046,.261,.081,.031,0xfaf8f1)
 Q.box(.135,2.509,.046,.077,.217,.032,0xfaf8f1)
 Q.box(0,1.883,0,.686,.249,.042,0xddd9c8)
 Q.box(-.048,1.975,.031,.462,.037,.019,0x353639)
 Q.relief([[.15,1.914],[.153,2.081],[.281,1.998]],.033,.06,0x353639)
 markPart(g,k,F,P,V,'sign',null,g.base)
 g.base=base;g.drape=drape
}
export const kerbMaterials=`
 if(p.x>-1497.&&p.x<-816.&&p.y>1099.&&p.y<1459.){
    vec2 k=mat2(.903467,.428659,-.428659,.903467)*(p-vec2(-1373.,1355.));
    float X=k.x,Z=k.y;
    float median=X>38.56?7.021+(X-38.56)*.00268:X< -31.78?7.41:7.242-X*.005686;
    float band=abs(Z-median);
    bool shop=X> -29.18&&X<15.68&&Z<2.97&&Z> -12.73&&!(X>3.1&&X<7.61&&Z< -1.78);
    bool bays=X> -42.57&&X<33.89&&Z>=median+3.03&&Z<18.98;
    bool road=X> -49.3&&X<118.542&&band<3.05&&white<.087;
    bool path=X> -30.9&&X<34.76&&Z> -1.04&&Z<median-3.007;
    if(shop||bays||road||path){
       float scale=bays?.231:shop?.238:road?.194:.261;
       vec2 grid=(road?k.yx:k)/vec2(scale,scale*.542);
       grid.x+=mod(floor(grid.y),2.)*.5;
       vec2 t=min(fract(grid),1.-fract(grid))*vec2(scale,scale*.542);
       float px=max(.00154,.415*max(fwidth(X),fwidth(Z)));
       float detail=1.-smoothstep(.028,.171,px);
       float cuts=smoothstep(.0022-px,.005+px,min(t.x,t.y));
       float tint=mix(.82,1.115,hash2(floor(grid)));
       float joints=mix(.917,tint*(.597+.403*cuts),detail);
       vec3 under=concrete*.58+pavingSlabs*.157+vec3(.11,.104,.083);
       if(road){
          if(bricks){
            // The scanned 11 x 22 bond already has indented joints.
            // Retain the surveyed cuts at the kerb, not a second grid.
            under=mix(under,blockPavers*vec3(1.53,1.52,1.49),clarity);
            joints=mix(joints,1.,clarity);
          }
          float tracks=exp(-pow(abs(band-1.42)*2.1,2.));
          float edge=1.-smoothstep(.02,.39,abs(band-2.76));
          under*=vec3(.665,.684,.714)*(1.-.197*tracks-.245*edge);
          if(band>2.91)under*=.737;
       }else if(bays){
          under*=vec3(.626,.627,.619);
          float seam=abs(Z-18.21);
          if(X< -40.05||X>31.754||seam<.123)under*=vec3(1.05,.647,.598);
       }else if(!shop&&Z>1.3)under*=vec3(.765,.761,.744);
       if(shop&&Z< -4.7)under*=.89;
       diffuseColor.rgb=under*joints*wear*(.813+.201*splotch+.163*patchNoise);
       soil=0.;rgb=vec3(.0,.68,.31);
    }
 }
`

