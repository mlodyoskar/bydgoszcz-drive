import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// One vertex-coloured draw. The reserve, closing flaps and the distal end of
// the webbing are modelled on the pack. The shoulder belts move on the avatar.
export function makePack(lightweight=false){
 const pieces=[]
 const tint=new T.Color()
 const black=0x171f2b,navy=0x253951,sail=0x2d5872,thread=0x677582
 const orange=0xf05423,ivory=0xf3eddb,metal=0xa9afb5
 function put(g,c,x,y,z,angle=0){
  const rgb=new Float32Array(g.attributes.position.count*3)
  tint.set(c)
  for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i)
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  g.rotateZ(angle);g.translate(x,y,z)
  pieces.push(g.index?g.toNonIndexed():g)
 }
 function box(c,x,y,z,w,h,d,r=0,a=0){
  put(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z,a)
 }
 box(black,0,0,-.021,.354,.527,.149,.046)
 box(navy,0,.142,.03,.337,.216,.114,.044)
 box(sail,0,-.092,.031,.346,.285,.126,.041)
 box(black,0,.033,.09,.289,.019,.012,.004)
 for(const sign of [-1,1]){
  const both=(c,x,y,z,w,h,d,r=0,a=0)=>box(c,sign*x,y,z,w,h,d,r,a*sign)
  both(black,.156,-.023,.053,.041,.401,.086,.016,.018)
  both(black,.094,-.08,.099,.184,.039,.014,0,.493)
  both(orange,.094,-.08,.107,.166,.013,.008,0,.493)
  both(black,.076,.157,.088,.155,.029,.012,0,.406)
  both(orange,.076,.157,.095,.152,.013,.004,0,.406)
  both(black,.148,.213,-.056,.044,.135,.049,.01,-.222)
  if(lightweight)continue
  both(thread,.151,-.016,.098,.005,.258,.003)
  both(black,.088,-.151,.095,.116,.016,.016,0,.36)
  both(metal,.147,.061,.099,.042,.032,.011,.003)
  both(black,.147,.061,.105,.031,.021,.005)
  both(ivory,.147,.048,.109,.029,.006,.003)
  both(thread,.099,.141,.095,.09,.004,.004,0,.41)
 }
 if(!lightweight){
  box(black,0,-.084,.108,.045,.112,.017,.007)
  box(metal,0,-.103,.118,.025,.023,.005,.003)
  box(black,0,-.101,.122,.018,.012,.004)
  box(orange,0,-.132,.119,.022,.021,.004)
  box(orange,-.164,-.171,.085,.037,.075,.037,.012,-.141)
  box(black,0,.098,.09,.091,.042,.008,.003)
  for(let j=0;j<3;j++)box(j===0?orange:ivory,.022-j*.022,.1,.095,.016,.024,.004,0,-.39)
 }
 const pack=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.74}))
 pack.name='Zasobnik · Brda Aero'
 pack.castShadow=!lightweight;pack.receiveShadow=true
 return pack
}
