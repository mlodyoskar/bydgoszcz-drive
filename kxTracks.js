import * as T from "three"
import {group,tools,batch} from "./coach.js"
import {TAU,clamp} from "./util.js"

// A continuous shoe chain, driven by arc length around two tumblers.
export function makeTracks(root,m){
 const span=1.387,R=.368,Y=.415,path=4*span+TAU*R,links=48
 const steel=m.sky(0x42413e,.49,.59,.79)
 const edge=m.sky(0x716c61,.61,.494,.89)
 const dark=m.mat(0x252321,.17,.77)
 const hub=m.sky(0x574e3b,.39,.61)
 const frame=group(root)
 const {box,disc}=tools(frame)
 box(dark,0,.526,0,1.72,.473,2.218,.108)
 disc(steel,0,.801,0,.807,.168,frame,"y")
 disc(m.black,0,.913,0,.763,.112,frame,"y")
 disc(hub,0,.939,0,.746,.028,frame,"y")
 for(let j=0;j<20;j++){
  const a=j*TAU/20
  disc(edge,.66*Math.sin(a),.894,.66*Math.cos(a),.027,.058,frame,"y",6)
 }
 for(let z of [-1,1]){
  box(steel,0,.568,z*1.022,1.593,.314,.298,.05)
  for(let i of [-1,1])box(hub,.663*i,.496,z*1.216,.061,.335,.483,.01).rotation.x=.204*z
 }
 batch(frame)
 const mold=new T.Group(),a=tools(mold)
 a.box(steel,0,0,0,.529,.053,path/links-.007)
 a.box(edge,0,.037,.041,.521,.02,.026)
 a.box(dark,0,-.038,-.012,.133,.06,.113)
 for(let sign of [-1,1]){
  a.box(dark,sign*.172,.028,-.027,.119,.009,.057)
  a.disc(edge,sign*.105,.031,-.025,.016,.018,mold,'y',6)
  a.disc(dark,sign*.172,-.017,.07,.031,.138,mold,'x',8)
 }
 batch(mold)
 const dummy=new T.Object3D()
 const updates=[]
 for(let side of [-1,1]){
  const runner=group(root,side*.917,0,0)
  const {box,disc,ring}=tools(runner)
  box(steel,0,Y,0,.351,.371,2.67,.072)
  box(dark,0,.516,0,.366,.173,2.49,.045)
  box(edge,side*.19,.488,0,.022,.051,2.31)
  for(let i=-3;i<=3;i++){
   let z=i*.337
   disc(dark,0,.241,z,.132,.384,runner,'x',18)
   disc(hub,side*.194,.241,z,.095,.044,runner,'x',16)
   disc(steel,side*.218,.241,z,.059,.022,runner,'x',10)
   disc(edge,side*.228,.241,z,.026,.008,runner,'x',6)
   if(i%2!==0){
    disc(dark,0,.601,z,.093,.267,runner,'x',14)
    disc(edge,side*.137,.601,z,.034,.02,runner,'x',8)
   }
  }
  for(let j of [-1,0,1])for(let sign of [-1,1])disc(dark,side*.18,.541,.754*j+.09*sign,.029,.031,runner,"x",6)
  const wheels=[]
  for(let sign of [-1,1]){
   const w=group(runner,0,Y,sign*span),b=tools(w)
   b.disc(dark,0,0,0,R-.059,.374,w,'x',32)
   b.ring(edge,side*.177,0,0,.295,.018,w,"x",32,5)
   b.disc(steel,side*.179,0,0,.25,.043,w,'x',30)
   b.disc(hub,side*.214,0,0,sign===1?.193:.137,.055,w,'x',22)
   b.disc(dark,side*.243,0,0,.093,.025,w,'x',22)
   for(let j=0;j<16;j++){
     let t=j*TAU/16,c=Math.cos(t),s=Math.sin(t)
     if(sign>0)b.box(steel,0,c*.309,s*.309,.241,.069,.045).rotation.x=t
     if(j%2===0)b.disc(edge,side*.24,.115*c,.115*s,.014,.02,w,'x',6)
     if(sign<0)b.box(dark,side*.21,.19*c,.19*s,.019,.073,.043).rotation.x=t
   }
   batch(w);wheels.push(w)
  }
  batch(runner)
  const shoes=mold.children.map(mesh=>{
   const batch=new T.InstancedMesh(mesh.geometry,mesh.material,links)
   batch.castShadow=batch.receiveShadow=true
   batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
   batch.boundingSphere=new T.Sphere(new T.Vector3(0,Y,0),2)
   runner.add(batch);return batch
  })
  let offset=0
  function loop(dt,speed,turn,fold){
   const advance=(speed-.917*side*turn)*dt
   offset=(offset+advance)%path
   for(const w of wheels)w.rotation.x=-offset/R
   runner.position.x=side*(.917-.216*fold)
   runner.position.y=.274*fold
   runner.rotation.z=side*fold*.267
   for(let j=0;j<links;j++){
    const s=(path+j*path/links+offset)%path
    let theta,z
    if(s<2*span){theta=0;z=span-s}
    else if(s<2*span+Math.PI*R){
     theta=-(s-2*span)/R;z=-span+R*Math.sin(theta)
    }else if(s<4*span+Math.PI*R){
     theta=-Math.PI;z=-span+s-2*span-Math.PI*R
    }else{
     theta=-Math.PI-(s-4*span-Math.PI*R)/R;z=span+R*Math.sin(theta)
    }
    const sag=theta===0?.016*clamp(1-(z/span)**2,0,1):0
    dummy.position.set(0,Y+R*Math.cos(theta)-sag,z)
    dummy.rotation.set(theta,0,0);dummy.updateMatrix()
    for(const shoe of shoes)shoe.setMatrixAt(j,dummy.matrix)
   }
   for(const shoe of shoes)shoe.instanceMatrix.needsUpdate=true
  }
  loop(0,0,0,0)
  updates.push(loop)
 }
 return (dt,speed,turn,fold)=>{for(const update of updates)update(dt,speed,turn,fold)}
}
