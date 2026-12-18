import * as T from "three"

// The backup turbine nests inside the spine. On extension the side
// engines move apart, front doors split, then the hot bell slides aft.
export const addRig=[
 ["booster","chest",0,1.31,.445],
 ["bell","booster",0,1.31,.445],
 ["inducer","booster",0,1.31,.445],
 ...[-1,1].flatMap(h=>[
  ["hood"+h,"booster",0,1.31,.445],
  ["glove"+h,"hand"+h,h*.232,.852,.011],
  ["sole"+h,"boot"+h,h*.107,.102,.018]
 ])
]
const tau=Math.PI*2
export function afterburner(k){
 const {part,shell,box,disk,low,label}=k
 part("booster")
 // The axial flow compressor and heat shield sit on a telescopic
 // graphite rail. Keep the section ellipsoidal behind the cockpit.
 box("graphite",0,.014,-.169,.138,.316,.171,.014)
 for(const h of [-1,1]){
  box("stainless",h*.076,.037,-.183,.025,.27,.12)
  box("orange",h*.074,-.068,-.168,.041,.046,.138)
 }
 shell("graphite",[[-.171,.115,.118],[-.103,.147,.147],[.094,.147,.138],[.17,.134,.119],[.214,.111,.104]],0,tau,22)
 shell("pearl",[[-.081,.143,.138],[-.057,.154,.147],[.116,.153,.143],[.162,.138,.125]],0,tau,23,.9)
 shell("orange",[[.149,.148,.135],[.171,.141,.129],[.18,.134,.123]],0,tau,24,.94)
 shell("white",[[.17,.14,.127],[.226,.115,.109],[.232,.101,.091],[.202,.096,.088]],0,tau,25)
 shell("black",[[.184,.094,.087],[.223,.101,.093]],0,tau,22)
 disk("black",0,.185,0,.099,.009)
 shell("stainless",[[-.119,.141,.136],[-.111,.153,.149],[-.08,.152,.148]],0,tau,24)
 shell("glow",[[-.077,.152,.147],[-.058,.155,.149]],0,tau,22)
 box("dark",0,.033,.146,.114,.204,.023,.009)
 label(2,"dark",0,.082,.16,.098,.052)
 if(!low)for(let i=0;i<5;i++){
  box(i===4?"glow":"graphite",0,.028-i*.02,.16,.078,.01,.015,0,.225)
 }
 part("inducer")
 if(!low)for(let i=0;i<14;i++){
   const a=tau*i/14
   box("graphite",.056*Math.sin(a),.204,.056*Math.cos(a),.011,.023,.075,0,-.041,a+.208,.38)
 }
 shell("stainless",[[.201,.039,.039],[.21,.04,.04],[.241,.009,.009],[.241,.0001,.0001]],0,tau,18)
 for(const h of [-1,1]){
  part("hood"+h)
  const a=Math.PI+h*.995
  shell("white",[[-.073,.143,.148],[-.046,.164,.163],[.067,.164,.16],[.159,.148,.147],[.177,.142,.126]],
    a,1.248,11)
  shell("orange",[[-.042,.169,.166],[-.023,.169,.166]],a,1.269,11)
  box("graphite",h*.144,.054,.096,.012,.123,.062,.003,.05,-h*.602)
  box("glow",h*.151,.05,.101,.009,.084,.013,.002,.05,-h*.602)
  label(5,"white",h*.103,.097,.12,.064,.03,-.126,h*.668,0,.393)
 }
 part("bell")
 // Nozzle petals over a dark, recessed flame holder.
 shell("black",[[-.244,.129,.129],[-.209,.125,.125],[-.161,.113,.113],[-.101,.139,.139]],0,tau,24)
 shell("graphite",[[-.235,.134,.134],[-.165,.129,.129],[-.102,.145,.145]],0,tau,21)
 shell("stainless",[[-.26,.14,.14],[-.242,.142,.142],[-.2,.131,.131]],0,tau,26)
 shell("gold",[[-.257,.13,.13],[-.25,.126,.126],[-.236,.123,.123]],0,tau,23)
 shell("red",[[-.218,.135,.135],[-.206,.135,.135]],0,tau,23)
 disk("dark",0,-.185,0,.123,.016)
 disk("hot",0,-.201,0,.088,.015)
 if(!low){
  for(let i=0;i<16;i++){
   const a=tau*i/16
   shell(i%2?"graphite":"dark",[[-.237,.142,.142],[-.198,.138,.138],[-.133,.144,.144]],a,.319,3)
   box("gold",Math.sin(a)*.14,-.146,Math.cos(a)*.14,.017,.041,.011,0,.051,a)
  }
  for(const h of [-1,1])label(3,"graphite",h*.083,-.165,.117,.103,.024,.044,h*.62,0,.762)
 }
 for(const h of [-1,1])for(const slot of ["glove","sole"]){
  part(slot+h)
  shell("graphite",[[-.078,.036,.036],[-.045,.04,.04],[.029,.041,.041],[.043,.034,.034]],0,tau,13)
  shell("orange",[[-.034,.042,.042],[-.012,.042,.042]],0,tau,13)
  shell("stainless",[[-.084,.038,.038],[-.07,.041,.041],[-.047,.039,.039]],0,tau,13)
  disk("hot",0,-.072,0,.031,.009)
  if(!low)for(let j=0;j<6;j++){
   const a=tau*j/6
   box("graphite",.041*Math.sin(a),-.064,.041*Math.cos(a),.01,.028,.007,0,0,a)
  }
 }
}

const limit=x=>Math.min(1,Math.max(0,x))
const ease=x=>(x=limit(x),x*x*(3-2*x))
export function actuators(bones){
 const vec=()=>new T.Vector3(),local=new T.Matrix4()
 const ports=["bell","glove-1","glove1","sole-1","sole1"].map((key,i)=>({
  bone:bones[key],tip:vec(),axis:vec(),outlet:i?-.083:-.258
 }))
 const pods=["inner-1","inner1","outer-1","outer1"].map(key=>({
  bone:bones[key],tip:vec(),axis:vec(),outlet:-.19
 }))
 let spin=0
 function extend(power,glide,bank,dt){
  const open=ease(power*2.15),lift=ease((power-.044)*1.91)
  const lock=ease((power-.328)*1.91),dock=.001+.999*lift
  const {booster,bell,inducer}=bones
  booster.position.set(0,.179,.213+.225*lift)
  booster.rotation.x=-.043-.161*glide
  booster.scale.set(.376+.624*lift,.385+.615*lift,.272+.728*lift)
  bell.position.y=.097-.157*lock
  bell.scale.set(.769+.231*lock,1,.769+.231*lock)
  spin=(spin+Math.max(0,Math.min(.1,dt))*(.4+63*power))%tau
  inducer.rotation.y=spin
  for(const h of [-1,1]){
   const jet=bones["jet"+h],door=bones["hood"+h],glove=bones["glove"+h],sole=bones["sole"+h]
   jet.position.x=h*(.148+.061*open)
   door.rotation.z=h*(.273*open-.187*lock)
   door.position.set(h*(.054*open-.031*lock),.059*open-.074*lock,-.014*open)
   glove.position.set(h*(.018+.031*open),-.077-.038*open,.011)
   glove.rotation.set(-.008-.017*h*bank,-h*.034,-h*.056)
   glove.scale.setScalar(.985*dock)
   sole.position.set(0,-.083+.039*glide,-.055-.089*glide)
   sole.rotation.x=1.539*glide+.019
   sole.scale.setScalar(1.234*dock)
  }
 }
 function resolve(inv,units=ports){
  for(const n of units){
   local.multiplyMatrices(inv,n.bone.matrixWorld)
   n.tip.set(0,n.outlet,0).applyMatrix4(local)
   n.axis.set(0,-1,0).transformDirection(local)
  }
 }
 return {extend,resolve,ports,pods}
}
