// Two telescoping sections on each side sit in the dorsal turbine's
// frame. The gimbals stay aligned with thrust as their supports swing.
export const outriggerRig=[-1,1].flatMap(h=>
 ["spar","carriage","inner","outer"].map(key=>[key+h,"booster",0,1.31,.445]))
const tau=2*Math.PI

function nacelle(k,h,outer){
 const {part,shell,slab,box,label,disk,low}=k
 part((outer?"outer":"inner")+h)
 const n=low?11:18
 shell("graphite",[[-.116,.074,.074],[-.081,.089,.089],[.118,.083,.086],[.17,.071,.071]],0,tau,n,.877)
 shell("white",[[-.074,.095,.094],[.096,.098,.097],[.157,.081,.081]],0,tau,n,.824)
 shell("orange",[[.109,.098,.098],[.13,.09,.09]],0,tau,n,.824)
 shell("stainless",[[.148,.09,.09],[.165,.083,.083],[.173,.073,.073],[.161,.066,.066]],0,tau,n)
 disk("black",0,.149,0,.071,.009)
 disk("pearl",0,.159,0,.026,.008)
 if(!low)for(let i=0;i<9;i++){
   const a=tau*i/9
   box("graphite",.043*Math.sin(a),.156,.043*Math.cos(a),.009,.013,.043,0,.036,a+.285)
 }
 box("graphite",0,.02,.095,.073,.133,.017,.004,-.046)
 box("glow",0,.018,.105,.043,.088,.006,.003,-.046)
 label(7,"graphite",0,.019,.109,.043,.018,-.046)
 label(5,"white",h*.089,.045,.054,.072,.036,-.018,h*1.03,0,.725)
 shell("glow",[[-.083,.095,.095],[-.064,.097,.097]],0,tau,n)
 shell("black",[[-.193,.079,.079],[-.141,.07,.07],[-.088,.084,.084]],0,tau,n)
 shell("stainless",[[-.191,.087,.087],[-.172,.087,.087],[-.114,.083,.083]],0,tau,n)
 if(!low)for(let j=0;j<10;j++){
   const a=tau*j/10
   shell(j%2?"graphite":"dark",[[-.174,.088,.088],[-.102,.091,.091]],a,.543,2)
   box("gold",Math.sin(a)*.09,-.119,Math.cos(a)*.09,.016,.034,.007,0,0,a)
 }
 disk("hot",0,-.17,0,.067,.009)
 if(outer){
   const blade=(m,points,d)=>slab(m,points.map(([x,y,z])=>[h*x,y,z]),d)
   blade("graphite",[[.027,.073,.027],[.145,-.057,.167],[.139,-.159,.176],[.017,-.072,.053]],.023)
   blade("orange",[[.092,.014,.113],[.145,-.057,.177],[.139,-.159,.187],[.091,-.118,.13]],.009)
   box(h<0?"red":"glow",h*.14,-.111,.182,.016,.096,.014,.003,-.047,0,-h*.052)
 }
}
export function boosterHardware(k){
 const {part,slab,box,label,disk,low}=k
 for(const h of [-1,1]){
  const blade=(m,points,d)=>slab(m,points.map(([x,y,z])=>[h*x,y,z]),d)
  part("spar"+h)
  blade("graphite",[[0,.106,.006],[.382,.002,.071],[.395,-.191,.061],[.016,-.126,-.012]],.061)
  blade("pearl",[[.009,.097,.041],[.361,.007,.103],[.393,-.061,.103],[.018,.021,.044]],.015)
  blade("white",[[.042,.009,.045],[.376,-.073,.103],[.376,-.162,.094],[.047,-.098,.039]],.014)
  blade("orange",[[.157,.063,.078],[.198,.05,.083],[.199,-.141,.08],[.16,-.134,.071]],.013)
  label(1,"white",h*.264,-.099,.089,.093,.041,0,-h*.162,-h*.19)
  box("glow",h*.192,-.155,.036,.304,.011,.029,.003,-.004,-h*.172,-h*.174)
  part("carriage"+h)
  blade("dark",[[-.027,.067,0],[.472,-.042,.109],[.473,-.174,.111],[-.031,-.072,0]],.045)
  blade("white",[[.036,.051,.035],[.45,-.032,.13],[.45,-.113,.13],[.04,-.029,.035]],.018)
  blade("orange",[[.287,.008,.102],[.352,-.011,.124],[.355,-.134,.124],[.294,-.126,.106]],.012)
  box("glow",h*.249,-.134,.074,.363,.009,.022,.002,0,-h*.217,-h*.189)
  if(!low){
   label(2,"dark",h*.18,-.019,.08,.137,.052,.025,-h*.209,-h*.202)
   for(let j=0;j<3;j++){
    box("graphite",h*(.241+j*.015),-.03,.091+j*.004,.007,.073,.011,.001,0,-h*.212,-h*.249)
   }
   for(const y of [-.028,.051])disk("stainless",h*.105,y,.059,.009,.012,tau/4)
  }
  nacelle(k,h,false);nacelle(k,h,true)
 }
 return k.finishMesh()
}

function ramp(x){
 x=Math.min(1,Math.max(0,x))
 return x*x*(3-2*x)
}
export function openBooms(bones,hyper,bank){
 const first=ramp(hyper/.466),second=ramp((hyper-.198)/.478)
 const lock=ramp((hyper-.559)/.417)
 for(const h of [-1,1]){
  const spar=bones["spar"+h],track=bones["carriage"+h]
  const inner=bones["inner"+h],outer=bones["outer"+h]
  spar.position.set(h*(.054+.065*first),.049,.021)
  spar.rotation.set(-.05+.048*h*bank,-h*.124,-h*(1-first)*.67)
  spar.scale.set(.05+.95*first,.31+.69*first,.31+.69*first)
  inner.position.set(h*.383,-.092,.071).multiply(spar.scale)
    .applyQuaternion(spar.quaternion).add(spar.position)
  inner.rotation.set(.016+.026*bank*h,0,h*(.041+.33*(1-first)))
  inner.scale.setScalar(.092+.912*first)
  track.position.copy(inner.position)
  track.rotation.set(.067*bank*h,-h*.107,-h*(1-second)*1.096)
  track.scale.set(.033+.967*second,.218+.782*second,.218+.782*second)
  outer.position.set(h*.444,-.092,.116).multiply(track.scale)
    .applyQuaternion(track.quaternion).add(track.position)
  outer.rotation.set(.035-.038*bank*h,0,h*(.138+.47*(1-second)-.068*lock))
  outer.scale.setScalar(.023+.865*second)
 }
}
