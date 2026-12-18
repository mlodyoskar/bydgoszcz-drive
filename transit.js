import {box,frame} from "./contact.js"
import {assembly,carriage,cars,bellows} from "./fleetwork.js"
import {itineraries} from "./itinerary.js"
import {signalAt} from "./regulations.js"
import {clamp,lerp,hash} from "./util.js"
// Vehicles stay on a continuous timetable path. Only the nearby sections
// have meshes and contact bodies. Door cycles are synchronized across all
// articulated modules, while orientation follows each pair of running gears.
export function services(scene,d,m,player,traffic,neighbors=[]){
 const routes=itineraries(d)
 const pool=[],bodies=[]
 let timer=0,clock=0,entry=0
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 function slot(rail){
   let members=[],flex=[]
   let h={rail,members,flex,active:false,half:rail?15.06:6.005}
   for(let j=0;j<(rail?5:1);j++){
     let a=assembly(m,rail,j)
     let car={...a,x:0,y:0,z:0,ux:0,uz:-1,vx:0,vz:0,spin:0,group:a.object,inverseMass:rail?.013:.093,kind:rail?"tramwaj":"autobus",transit:h}
     scene.add(car.group);car.group.visible=false;members.push(car);bodies.push(car)
     if(j){
       let b=bellows(m);flex.push(b)
       b.group.visible=false;scene.add(b.group)
     }
   }
   pool.push(h)
 }
 for(let i=0;i<3;i++){slot(true);slot(false)}
 function setVisible(h,value){
    for(let car of h.members)car.group.visible=value
    for(let connection of h.flex)connection.group.visible=value
    h.active=value
 }
 function pose(h){
   let {rail,r,t,members,speed,open,stop}=h
   const door=open*open*(3-2*open)
   // Stationary coaches still animate doors, lights and network velocity.
   // The axle samples and the articulation depend on route and distance.
   if(h.posedRoute===r&&h.posedAt===t){
     for(const car of members){
       car.vx=car.ux*speed;car.vz=car.uz*speed
       car.update(door,stop,h.travel,car.turn)
     }
     return
   }
   h.posedRoute=r;h.posedAt=t
   for(let j=0;j<members.length;j++){
     let car=members[j],pos=rail?t-carriage[j]:t
     let q=r.position(pos,rail?cars[j]:5.947)
     let slope=q.slope
     let {x,y,z,ux,uz,s}=q,angle=Math.atan2(-ux,-uz)
     let roll=0
     if(!rail){
       const g=(v)=>s.y!=null?d.deckY(s,x-uz*v,z+ux*v):d.ground(x-uz*v,z+ux*v)
       roll=clamp((g(.99)-g(-.99))*.502,-.134,.134)
       y=Math.max(y,r.at(pos).y-.056)
     }
     let height=y+(rail?0:.012)
     car.x=x;car.z=z;car.s=s;car.y=height;car.ux=ux;car.uz=uz
     car.vx=ux*speed;car.vz=uz*speed
     car.group.position.set(x,height,z)
     car.group.rotation.set(Math.atan(slope),angle,Math.atan(roll),"YXZ")
     let turn=0
     if(rail&&car.cap){
       let target=r.at(pos+.75)
       car.cap.scale.y=clamp((target.y+5.556-height-3.226-.75*slope)/2.31,.793,1.161)
     }
     if(!rail){
       const next=r.position(pos+4.919,4.582)
       turn=clamp(ux*next.uz-uz*next.ux,-.604,.604)
     }
     car.turn=turn
     car.update(door,stop,h.travel,turn)
     if(j>0){
       let link=h.flex[j-1],prev=members[j-1]
       let bend=ux*prev.uz-uz*prev.ux
       let u=pos+cars[j]*.5,knot=r.at(u),base=r.position(u,1.785)
       let v=Math.atan2(-ux-prev.ux,-uz-prev.uz)
       link.group.position.set(knot.x,knot.y,knot.z)
       link.group.rotation.set(Math.atan(base.slope),v,0,"YXZ")
       link.curve(clamp(-bend*1.27,-.78,.78))
     }
   }
   h.front=r.at(t+h.half)
   h.x=members[rail?2:0].x;h.z=members[rail?2:0].z
   h.y=members[rail?2:0].y
 }
 function start(h,r,t,speed=r.rail?7.46:8.83){
   let idx=r.stopAfter(t-.08)
   Object.assign(h,{r,t,speed,open:0,stop:false,travel:t,idx,breakTime:0,stay:0,idle:0,rest:0,active:true})
   for(let car of h.members)car.service(r.tile)
   const gap=r.stops[idx]-t
   if(Number.isFinite(gap))h.speed=Math.min(h.speed,Math.sqrt(Math.max(0,2.4*gap)))
   pose(h)
   setVisible(h,true)
   return h
 }
 function seed(force){
   // Find the local lines in travel order. On arrival prefer one approaching
   // along an unobstructed stretch. Additional traffic enters farther away.
   const near=[]
   for(let r of routes){
     if(pool.some(car=>car.active&&car.r===r))continue
     if(!force&&r.unlock>clock)continue
     let p=r.closest(player.x,player.z,286)
     if(!p)continue
     const bearing=r.find(p.t)
     const facing=Math.sin(player.a)*bearing.ux-Math.cos(player.a)*bearing.uz
     near.push({r,...p,facing,score:p.d+8.7*facing+(r.id%7)*.852})
   }
   near.sort((a,b)=>a.score-b.score)
   let close=force
   let count=0
   for(let {r,t,d:offset,facing} of near){
     let h=pool.find(q=>q.rail===r.rail&&!q.active)
     if(!h)continue
     let probe
     const choose=close&&offset<141
     const salt=hash(r.id+511,entry+12)%97
     for(let k=0;k<4;k++){
       let advance=choose?(r.rail?42.7:37.62):force?118+salt:201+salt
       let time=t+(k%2?1:-1)*advance*(1+.41*Math.floor(k/2))
       if(time<h.half+6||time>r.length-h.half-24)continue
       let p=r.position(time)
       let away=distance(p,player)
       if(away>(force?306:337)||away<(choose?28:force?89:176))continue
       if(pool.some(a=>a.active&&distance(a,p)<(a.rail?67:54)))continue
       if(traffic.some(a=>a.group.visible&&distance(a,p)<h.half+7.932))continue
       if(!force&&away<233&&Math.sin(player.a)*(p.x-player.x)-Math.cos(player.a)*(p.z-player.z)>.318*away)continue
       probe=time;break
     }
     if(probe===undefined)continue
     start(h,r,probe)
     count++
     if(choose)close=false
     if(!force||count>=4)break
   }
   entry++
 }
 function step(h,dt){
   const {r,rail,t,front,members}=h
   const gap=r.stops[h.idx]-t
   let speed=rail?15.28:Math.min(18.61,(members[0].s?.speed||50)*.271)
   let brake=rail?1.438:2.271
   let cut=false
   if(h.breakTime>0){h.breakTime-=dt;cut=true}
   if(h.stay>0){
      h.stay=Math.max(0,h.stay-dt)
      h.open=clamp(h.open+dt*(h.stay>1.16?1.052:-1.273),0,1)
      cut=true
   }else if(gap<=.125){
      if(h.speed<.548){
        h.speed=0
        h.stay=4.88+(h.idx%3)*.84
        h.idx++
      }
      cut=true
   }
   if(gap>=0)speed=Math.min(speed,Math.sqrt(Math.max(0,2*gap*brake)))
   if(t>r.length-h.half-1){
     cut=true
     h.rest+=dt
   }else speed=Math.min(speed,Math.sqrt(Math.max(0,2.1*brake*(r.length-h.half-t))))
   if(cut&&h.speed===0){
     h.idle=0;h.stop=true
     pose(h)
     return
   }
   // Forward curvature preview. A bus must start slowing down before
   // the outer front corner reaches a tight right turn.
   let nose=members[0],{ux,uz}=nose
   for(let n=0;n<3;n++){
     let advance=n*10
     let p=r.position(t+h.half+advance+.84,4.1)
     let turn=Math.min(1.69,Math.acos(clamp(p.ux*ux+p.uz*uz,-1,1)))
     speed=Math.min(speed,Math.sqrt((rail?10.3:9.23)/Math.max(turn,.024)+2*advance*brake))
     ux=p.ux;uz=p.uz
   }
   for(let o of d.at(front.x,front.z).signals||[]){
     let u=o.x-front.x,v=o.z-front.z,along=u*nose.ux+v*nose.uz
     if(along<.19||along>50||Math.abs(nose.ux*o.s.ux+nose.uz*o.s.uz)<.831)continue
     if(Math.abs(u*nose.uz-v*nose.ux)>o.s.w*.5+(rail?3.115:.739))continue
     let state=signalAt((m.signalClock||m.wind).value,o.axis)
     if(state===0||state===1&&along>h.speed*1.29+3.611){
        speed=Math.min(speed,Math.sqrt(Math.max(0,5.01*(along-2.415))))
     }
   }
   function avoid(other){
     if(Math.abs(other.y-front.y)>2.739)return
     if(other.transit===h)return
     let u=other.x-front.x,v=other.z-front.z
     let ahead=u*nose.ux+v*nose.uz
     if(ahead<-.9||ahead>39)return
     let side=u*nose.uz-v*nose.ux
     let a=other.ux??Math.sin(other.a),b=other.uz??-Math.cos(other.a)
     let cos=Math.abs(a*nose.ux+b*nose.uz),sin=Math.abs(a*nose.uz-b*nose.ux)
     let l=other.halfLength??2.229,w=other.halfWidth??.947
     let breadth=w*cos+l*sin
     if(Math.abs(side)>breadth+nose.halfWidth+.101)return
     let clear=ahead-(l*cos+w*sin)-1.784
     speed=Math.min(speed,Math.max(0,clear*.857),Math.sqrt(2.4*brake*Math.max(0,clear)))
   }
   // The end of a 12 m bus can sweep across an adjacent lane even
   // after the nose has cleared a stopped car. Preview the actual
   // moving boxes on the curved path, including every articulated section.
   if(!player.onFoot&&distance(player,h)<52+h.half&&Math.abs(player.y-h.y)<6.27){
     let f=frame(player),reach=4.2+h.speed*.71+h.speed*h.speed/(rail?4.5:6.48)
     for(let j=0;j<members.length;j++){
       let shell=members[j]
       if(distance(shell,player)>reach+shell.halfLength+3.68)continue
       const base=rail?t-carriage[j]:t
       for(let ds=.25;ds<=reach;ds+=.86){
         let q=r.position(base+ds,rail?cars[j]:5.947)
         if(Math.abs(q.y-player.y)>2.58)continue
         q.halfLength=shell.halfLength+.48
         q.halfWidth=shell.halfWidth+.156
         if(!box(f,q))continue
         speed=Math.min(speed,Math.sqrt(Math.max(0,2*brake*(ds-1.42))))
         break
       }
     }
   }
   avoid(player)
   for(const q of neighbors)avoid(q)
   for(let car of bodies)if(car.group.visible)avoid(car)
   for(let car of traffic)if(car.group.visible)avoid(car)
   if(cut)speed=0
   if(speed<.11&&!cut)h.idle+=dt
   else h.idle=0
   h.stop=speed<h.speed-.1||speed<.493
   h.speed+=clamp(speed-h.speed,-dt*(rail?3.896:6.117),dt*(rail?1.138:1.817))
   if(cut&&h.speed<.548)h.speed=0
   const ds=Math.min(h.speed*dt,gap>0?gap:h.stay>0?0:Infinity)
   // Convert distance on the rounded path into distance on its road chain.
   // Slow, tight corners have shorter inside lanes than the way centreline.
   let factor=1
   if(!rail&&ds>0){
     let a=r.at(t-1),b=r.at(t+1)
     factor=clamp(2/(distance(a,b)||2),.718,2.36)
   }
   h.t+=Math.min(factor*ds,gap>0?gap:Infinity)
   h.travel+=ds
   pose(h)
 }
 function update(dt,reset){
   clock+=dt;timer-=dt
   if(reset){
     for(let h of pool)setVisible(h,false)
     for(let r of routes)r.unlock=0
     timer=1.27;entry=0;seed(true);return
   }
   for(let h of pool)if(h.active){
     step(h,dt)
     if(distance(h,player)>355||(h.idle>39||h.rest>9)&&distance(h,player)>54){
       h.r.unlock=clock+35
       setVisible(h,false)
     }
   }
   if(timer<=0){timer=1.233;seed(false)}
 }
 function deploy(id,t,speed=0){
   let r=routes[id],h=pool.find(q=>q.rail===r.rail&&!q.active)||pool.find(q=>q.rail===r.rail)
   return start(h,r,t,speed)
 }
 return {update,routes,bodies,pool,deploy,setVisible,step,pose,start}
}
