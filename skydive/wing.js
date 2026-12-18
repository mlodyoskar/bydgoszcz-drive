import * as T from 'three'
import {clamp,lerp} from '../util.js'
import {textile} from './fabric.js'

export const smooth=(a,b,x)=>{
 const t=clamp((x-a)/(b-a),0,1)
 return t*t*(3-2*t)
}

// Two curved skins, eighteen air intakes, internal ribs and a closed tail.
// Use the same animated positions for the load tabs and all suspension lines.
export function makeWing(remote){
 const material=textile()
 const panel=remote?2:5,columns=18*panel+1
 const sections=remote?[0,.08,.23,.49,.73,.89,1]:
   [0,.013,.04,.088,.15,.22,.284,.358,.435,.51,.59,.65,.72,.79,.86,.92,.966,1]
 const rows=sections.length,face=columns*rows
 const shape=[],indices=[],uv=[],colors=[]
 const stride=10,tint=new T.Color()
 function vertex(i,v,side,shade=1){
  const u=i/(columns-1),s=u*2-1,k=s*s,edge=Math.abs(s)
  const lobe=Math.sin(Math.PI*(i%panel)/panel)**.69
  const billow=Math.sin(Math.PI*v)**.59
  const chord=3.22-k*(.61+.247*k)
  const sweep=.62*k+.15*k*k
  const thickness=(.302+.105*billow)*(1-v**1.57)
  const lip=Math.sqrt(1-(1-Math.min(1,v*7.8))**2)
  const gap=(.166*(1-v)+thickness*(.57+.43*lip))*.5
  const puff=lobe*(.028+.07*billow)*(1-v**6)
  const z=-1.674+sweep+v*chord+(1-v)**8*((side<0?.088:0)-.052*lobe)
  const y=.42*(v-.5)+.202*Math.sin(Math.PI*v)+side*(gap+puff)*(1-.16*k)
  const bend=1.061*k+.165*k*k
  const x=s*(3.92-.158*k)+(puff*side*1.04+side*gap)*s*.36
  const shadeFactor=(shade*(.902+.089*lobe))*(1-.05*k)
  const brake=(.78+.22*edge)*v**3.8
  const r=shape.length/stride
  shape.push(x,y,z,bend,s,edge,brake,v,9.43*s+2.71*v,Math.cos(6.11*s-3*v))
  if(material.map)tint.set(0xffffff)
  else tint.set(edge>.4?0x153650:0xf34923)
  tint.multiplyScalar(shadeFactor)
  colors.push(tint.r,tint.g,tint.b);uv.push(u,1-v)
  return r
 }
 function quad(a,b,c,d,flip=false){
  if(flip)indices.push(a,c,b,a,d,c)
  else indices.push(a,b,c,a,c,d)
 }
 for(const side of [1,-1]){
  for(let j=0;j<rows;j++){
   for(let i=0;i<columns;i++){
    const k=vertex(i,sections[j],side)
    if(i&&j)quad(k-columns-1,k-1,k,k-columns,side<0)
   }
  }
 }
 for(let cell=0;cell<=18;cell++){
  const i=cell*panel
  for(let j=0;j<rows;j++){
   const shade=(cell===0||cell===18)?.74:.29
   const k=vertex(i,sections[j],1,shade)
   vertex(i,sections[j],-1,shade)
   if(j)quad(k-2,k-1,k+1,k,cell===18)
   if(cell>0&&cell<18&&j>=2)break
  }
 }
 // Short reinforced strips wrapping the openings at the leading edge.
 for(let cell=0;cell<=18;cell++){
  const i=cell*panel
  const k=vertex(Math.max(i-.038*panel,0),0,1,.97)
  vertex(Math.max(i-.038*panel,0),0,-1,.9)
  vertex(Math.min(i+.038*panel,columns-1),0,-1,.9)
  vertex(Math.min(i+.038*panel,columns-1),0,1,.97)
  quad(k,k+1,k+2,k+3,true)
 }
 // The front remains open. A recessed strip catches the shadow inside
 // each cell so one never sees daylight through the leading edge.
 for(let i=0;i<columns;i++){
  const k=vertex(i,.107,1,.119)
  vertex(i,.107,-1,.061)
  if(i)quad(k-2,k-1,k+1,k,true)
 }
 const coeff=new Float32Array(shape)
 const geometry=new T.BufferGeometry()
 const positions=new T.BufferAttribute(new Float32Array(shape.length/stride*3),3).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',positions)
 geometry.setAttribute('normal',new T.BufferAttribute(new Float32Array(positions.array.length),3).setUsage(T.DynamicDrawUsage))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices)
 geometry.boundingSphere=new T.Sphere(new T.Vector3(0,4,.65),9)
 const mesh=new T.Mesh(geometry,material)
 mesh.name='Brda Aero · czasza dziewięciokomorowa'
 mesh.castShadow=!remote;mesh.receiveShadow=true

 function update(open,bank,flare,speed,t,pack,land){
  const line=smooth(.12,.441,open)
  const spread=smooth(.312,.932,open)
  const filled=smooth(.26,.86,open)
  const snap=Math.sin(Math.PI*smooth(.643,1,open))
  const cover=smooth(.006,.98,land)
  const relax=1-cover
  const angle=bank*spread*.74*relax+.017*Math.sin(t*1.872)
  const ca=Math.cos(angle),sa=Math.sin(angle)
  const speedTrim=clamp((speed-11)/6,-1,1)*.095
  const steer=clamp(bank/.58,-1,1)
  const collapse=smooth(.6,1,land)
  const forward=(.017*Math.sin(1.39*t)+.18*flare-.14*speedTrim)*spread
  const end=1-smooth(.79,1,land)
  const spanScale=line*(.036+.964*spread+.031*snap)*(1-.68*cover)*end
  const centerY=lerp(pack.y+.065,6.43+.06*snap+Math.sin(t*2.176)*.019,line)
  const y=lerp(centerY,.094,cover)
  // On release the still-moving fabric overflies the landing point,
  // falling off to the side of the final turn, clear of the pedestrian.
  const x=lerp(pack.x,0,line)+(bank<-.08?-2.68:2.68)*cover
  const z=lerp(pack.z,.08+1.79*(1-spread)+forward,line)-2.89*cover
  const lift=.56+filled*.44
  const behind=1-filled
  const wiggle=Math.cos(t*7.32)
  const flex=Math.sin(t*2.18)
  const pts=positions.array
  for(let q=0,k=0;q<coeff.length;q+=stride,k+=3){
   const X=coeff[q],Y=coeff[q+1],Z=coeff[q+2],bend=coeff[q+3]
   const s=coeff[q+4],edge=coeff[q+5],rear=coeff[q+6],v=coeff[q+7]
   const phase=coeff[q+8],pattern=coeff[q+9]
   const pulse=Math.sin(t*11.15+phase)
   const slack=behind*(pulse*.23+pattern*.29)
   const twist=clamp(steer*s*1.4,0,1)
   const brake=flare*.56+twist*.584
   const skew=.022*wiggle*pattern+.052*flex*s+slack
   // Tip cells catch pressure last. The fabric flutters between taut
   // load tabs and the trailing edge curls down under one or both brakes.
   const trim=flare*(.32-.33*v)+speedTrim*(v-.86)
   const flap=rear*(.029*pulse+.034*pattern*wiggle-brake)
   const dy=Y*lift-bend*(1+behind*.72)+skew+flap+trim
   const fold=.327*pulse+pattern*.53+.121*wiggle
   const xx=X*spanScale+(slack*.19+cover*fold*.43)*line*end
   const yy=dy*line*relax
   const zz=(Z*(.083+filled*.917)-.19*brake*rear+
     .041*pattern*steer+.13*skew+.37*behind*edge)*line
   pts[k]=x+xx*ca+(yy+4.8*line)*sa
   pts[k+1]=Math.max(.006,y+yy*ca-xx*sa+4.8*line*(ca-1)+cover*fold*end)
   pts[k+2]=z+(zz*(1-.45*collapse)+cover*fold)*end
  }
  positions.needsUpdate=true
  geometry.computeVertexNormals()
 }
 function at(out,cell,row,top=false){
  const index=(top?0:face)+row*columns+cell*panel
  return out.fromBufferAttribute(positions,index)
 }
 const attach=remote?[1,2,3,4,6]:[3,6,9,12,17]
 return {mesh,update,at,attach}
}
