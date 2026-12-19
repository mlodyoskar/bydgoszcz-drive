// Short approaches to individual objects. They are searchable without
// extending the numbered collection or changing the room's POI protocol.
const spot=(key,name,hints,x,z,a,run=6.4)=>({
  key,name,hints,type:"przejazd",location:"Bydgoszcz",x,z,
  approach:{x:x-run*Math.sin(a),z:z+run*Math.cos(a),a}
})
const fromRoad=(key,name,hints,location,x,z,a,run,view={})=>({
  key,name,hints,type:"przejazd",location,x:x+run*Math.sin(a),z:z-run*Math.cos(a),approach:{x,z,a,...view}
})
export const drives=[
 spot("bistro","Bistro · Stary Rynek","ogródek kawiarnia cukiernia parasole stoliki krzesła",65.45,337.77,1.8677963268,8.15),
 {...fromRoad("twardowski","Mistrz Twardowski · Rynek 15","pan twardowski okno legenda Stary Rynek 15 pokaz kamienica","Bydgoszcz",52.293073,326.140156,1.8046,26,{orbit:.039,lift:1.87}),type:"pokaz",show:true},
 spot("plot","Drewniany płot · Górzyskowo","sztachety ogrodzenie płot", -1592.0375,1557.075,1.14056246),
 spot("zywoplot","Żywopłot · Górzyskowo","krzaki krzewy zieleń",-1438.32156,1499.55097,2.69568154),
 spot("tuja","Tuja przy parkingu · Górzyskowo","krzak krzew parking",-1369.8,1578.8,2.35619449),
 spot("brama","Brama · Górzyskowo","ogrodzenie furtka",-1839.44136,1448.89642,-.44659265),
 fromRoad("wiata","Wiata · Rutkiewicza","przystanek autobus szkło szyby szklo","Niemcz",2642.09993,-7069.47647,-1.5271,8.2),
 fromRoad("krzyszkowiaka","Przystanek · Krzyszkowiaka","wiata autobus peron szyby rozkład","Niemcz",2676.5516,-7657.97685,3.24259265,10.37),
 fromRoad("molo","Nad jeziorem · Myślęcinek","molo park ogródek parasole kawiarnia","Bydgoszcz",2465.2874,-4238.6355,0.534,9.92),
 fromRoad("kawiarnia","Café Niemczyk · Niemcz","cukiernia kawiarnia cafe ogródek stoliki donice","Niemcz",2243.209,-6392.464,0.121,6.18),
 fromRoad("brda","Ogródek nad Brdą","restauracja kawiarnia parasole nabrzeże stoliki","Bydgoszcz",149.933,245.843,2.365,8.15),
 fromRoad("kebab","Kossaka · Ogródek","żywopłot ogródek kebab stoliki Górzyskowo","Bydgoszcz",-1203.259,1285.743,2.699,8.15),
 spot("hydrant","Hydrant · Górzyskowo","woda hydrant struga",-1903.2,1621.1,Math.PI*.5,7.5),
 spot("latarnia","Latarnia · Gersona","słup światło lampa LED Górzyskowo zmierzch",-1415.39843596,1581.49466885,1.289427,12.5516),
 spot("kosz","Kosz · Górzyskowo","kosz śmieci pojemnik ławka",-1428.9,1662.8,Math.PI*.5,7.5),
 fromRoad("wozki","Wózki przy Żwirki i Wigury","wózki sklep wiata parking Górzyskowo","Bydgoszcz",-2075.281,1164.35375,2.6895,8)
]
export const arrivalMessage=p=>p.show?"Spójrz na okno na poddaszu · Rynek 15":"Cel podróży · "+p.name
export function approach(d,point,vehicle=0){
  if(!point?.approach)return null
  const p={...point.approach,vehicle,approach:true,show:!!point.show}
  const link=d.nearest(p.x,p.z,false,p.a)
  if(!link||!d.clearPose(p,0))return null
  return {...p,s:link.s,t:link.t}
}
// Allow only explicitly listed links from the offline comparisons. No
// arbitrary coordinates, invite token or network command is parsed here.
export function startFromView(d,pois,fragment){
  if(!fragment.startsWith("#jazda-"))return
  const name=fragment.slice(7)
  const views=new Map([["kossaka",51],["rynek",1],["niemcz",29],["gersona",53]])
  const point=drives.find(s=>s.key===name)||(views.has(name)?pois[views.get(name)]:null)
  if(!point)return
  const pose=approach(d,point)||d.destination(point)
  if(pose)return {point,pose}
}
