// Browser standard mapping, named for the legends on an Xbox controller.
// Treat index as a slot, not a persistent device ID. macOS can reuse it
// after sleep, or move a reconnected controller to a different slot.
export const A=0,B=1,X=2,Y=3,LB=4,RB=5,LT=6,RT=7,VIEW=8,MENU=9,LS=10,RS=11,
 UP=12,DOWN=13,LEFT=14,RIGHT=15
const clamp=(x,lo,hi)=>x<lo?lo:x>hi?hi:x
const axis=n=>Number.isFinite(n)?clamp(n,-1,1):0
function value(button){
 if(!button)return 0
 if(typeof button==="number")return Math.max(0,axis(button))
 return Number.isFinite(button.value)?clamp(button.value,0,1):+!!button.pressed
}
function trigger(n){return clamp((n-.041)/.936,0,1)}
// A radial dead zone preserves diagonals. The outer ring still gives full
// deflection if a used thumbstick tops out a few percent short of one.
export function stick(x,y,dead=.145){
 x=axis(x);y=axis(y)
 const length=Math.hypot(x,y)
 if(length<=dead)return 0
 return Math.min(1,(length-dead)/(.965-dead))/length
}
export function supported(q){
 return q?.connected!==false&&q?.axes?.length>=4&&q.buttons?.length>=16&&
  (q.mapping==="standard"||(!q.mapping&&/xbox|xinput|045e/i.test(q.id)))
}
const blank=()=>({mask:0,x:0,y:0,u:0,v:0,lt:0,rt:0})
function read(q,out){
 const axes=q.axes,keys=q.buttons
 const x=axis(axes[0]),y=axis(axes[1]),u=axis(axes[2]),v=axis(axes[3])
 const l=stick(x,y),r=stick(u,v,.155)
 out.x=l?l*x:0;out.y=l?l*y:0;out.u=r?r*u:0;out.v=r?r*v:0
 out.lt=trigger(value(keys[LT]));out.rt=trigger(value(keys[RT]))
 let mask=0
 for(let b=0;b<=15;b++)if(keys[b]?.pressed||value(keys[b])>=.55)mask|=1<<b
 out.mask=mask
}
export function inputState(){
 const signals=blank(),idle=blank(),probe=blank()
 let previous=0,rising=0,repeat=0,repeatAt=0,owner=-1,id=""
 let armed=true,previousAxes=false,resetFrame=false
 function clear(lock=false){
  Object.assign(signals,idle)
  previous=rising=repeat=0
  previousAxes=false;resetFrame=false;armed=!lock
 }
 const held=b=>(signals.mask>>b&1)!==0
 const tap=b=>(rising>>b&1)!==0
 const moving=s=>!!(s.mask||s.lt||s.rt||s.x||s.y||s.u||s.v)
 function update(pads,focused=true){
  let active=null,other=null
  for(let i=0;i<pads.length;i++){
   const q=pads[i]
   if(!supported(q))continue
   if(q.index===owner&&q.id===id)active=q
   else{
    read(q,probe)
    if(!other||moving(probe))other=q
   }
  }
  if(active&&other){
   read(active,signals);read(other,probe)
   if(!moving(signals)&&moving(probe))active=other
  }
  const q=active||other
  if(!q){
    const was=owner!==-1
    if(!was)return "none"
    owner=-1;id="";clear();return "lost"
  }
  const changed=owner!==q.index||id!==q.id
  if(changed){
   clear();owner=q.index;id=q.id
  }
  if(!focused){clear(true);return "blur"}
  read(q,signals)
  if(!armed||resetFrame){
    previous=signals.mask
    if(!moving(signals))armed=true
    rising=0;resetFrame=false
    if(!armed)Object.assign(signals,idle)
    return "neutral"
  }
  rising=signals.mask&~previous
  previous=signals.mask
  const displaced=!!(signals.x||signals.y||signals.u||signals.v||signals.rt||signals.lt)
  const fresh=rising||displaced&&!previousAxes
  previousAxes=displaced
  return fresh?"active":changed?"connected":"held"
 }
 function cross(now,stickMode=true){
  const x=+held(RIGHT)-held(LEFT),y=+held(DOWN)-held(UP)
  const a=x||y?x:stickMode?signals.x:0,b=x||y?y:stickMode?signals.y:0
  const dir=Math.max(Math.abs(a),Math.abs(b))<.493?0:Math.abs(a)>Math.abs(b)?a>0?RIGHT:LEFT:b>0?DOWN:UP
  if(!dir){repeat=0;return 0}
  if(repeat===dir&&now<repeatAt)return 0
  repeatAt=now+(repeat===dir?124:355);repeat=dir
  return dir
 }
 return {signals,update,held,tap,cross,clear,
  get index(){return owner},get id(){return id},
  get connected(){return owner!==-1},get pressed(){return rising},get armed(){return armed},
  // Neither A nor the stick used to choose a menu item may drive/jump on
  // the first frame back in the world. The physical key set is independent.
  release(){clear(true)},latch(){resetFrame=true;repeat=0}
 }
}

