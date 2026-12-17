// The suspended Bydgoszcz Główna letters are bent metal channels, with
// a separate luminous face on each stroke. Coordinates describe a one
// metre alphabet in the plane of the sign.
const letters={
 B:[[[0,0],[0,1],[.427,1],[.561,.954],[.63,.843],[.63,.724],[.567,.599],[.427,.517],[0,.517]],[[.427,.517],[.585,.467],[.681,.334],[.671,.153],[.556,.039],[.406,0],[0,0]]],
 Y:[[[0,1],[.341,.55],[.694,1]],[[.341,.55],[.341,0]]],
 D:[[[0,0],[0,1],[.309,1],[.504,.956],[.636,.833],[.701,.602],[.701,.384],[.636,.169],[.492,.042],[.279,0],[0,0]]],
 G:[[[.701,.826],[.573,.956],[.397,1],[.221,.957],[.066,.82],[0,.565],[.013,.337],[.077,.146],[.231,.032],[.394,0],[.603,.039],[.707,.151],[.707,.464],[.406,.464]]],
 O:[Array.from({length:15},(_,j)=>[.36+.36*Math.cos(j*Math.PI/7),.5+.5*Math.sin(j*Math.PI/7)])],
 S:[[[.64,.869],[.526,.967],[.326,1],[.144,.962],[.047,.852],[.017,.709],[.132,.576],[.343,.497],[.52,.451],[.642,.352],[.667,.208],[.598,.087],[.433,.011],[.215,0],[.073,.064],[0,.144]]],
 Z:[[[0,1],[.679,1],[0,0],[.679,0]]],
 C:[[[.69,.874],[.556,.972],[.35,1],[.174,.946],[.049,.772],[0,.564],[.021,.319],[.086,.146],[.229,.029],[.405,0],[.586,.039],[.703,.128]]],
 'Ł':[[[0,1],[0,0],[.634,0]],[[-.133,.347],[.377,.65]]],
 W:[[[0,1],[.172,0],[.408,.746],[.636,0],[.842,1]]],
 N:[[[0,0],[0,1],[.714,0],[.714,1]]],
 A:[[[0,0],[.357,1],[.734,0]],[[.173,.382],[.547,.382]]]
}
letters['Ó']=[...letters.O,[[.322,1.129],[.508,1.337]]]
function stroke(g,F,u,v,U,V,z,w,ink,tile=19,length=.134){
 let n=Math.hypot(U-u,V-v),x=w*(U-u)/n,y=w*(V-v)/n
 let path=[[u-y-x*.31,v+x-y*.31],[u+y-x*.31,v-x-y*.31],[U+y+x*.31,V-x+y*.31],[U-y+x*.31,V+x+y*.31]]
 let p=path.map(t=>F.P(...t,z)),q=path.map(t=>F.P(...t,z-length))
 g.quad(...p,tile,ink)
 if(length<.01)return
 let metal=0x284b80
 for(let k=0,j=3;k<4;j=k++)g.quad(p[j],p[k],q[k],q[j],19,metal)
 g.quad(...q,19,0x263346)
}
export function letters3d(g,F,x,y,z,height,detail){
 let pos=x
 for(let ch of 'BYDGOSZCZ GŁÓWNA'){
   if(ch===' '){pos+=height*.451;continue}
   for(let path of letters[ch]){
      for(let j=1;j<path.length;j++){
        let [a,b]=path[j-1],[u,v]=path[j]
        stroke(g,F,pos+a*height,y+b*height,pos+u*height,y+v*height,z,.044*height,0x72a1fc,-19,detail?.167:0)
      }
   }
   if(detail)F.box(pos+height*.336,y+height-.106,z-.139,.029,.441,.047,0x31456b)
   pos+=height*(ch==='W'?1.074:.925)
 }
}
// Seven-segment clock at the outside corner, set as this cell loads.
const digits=[0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f]
const dateFormat=new Intl.DateTimeFormat("pl-PL",{timeZone:"Europe/Warsaw",hour:"2-digit",minute:"2-digit",hourCycle:"h23"})
export function stationClock(g,F,x,y,z){
 let hhmm=dateFormat.format(new Date()).padStart(5,"0")
 const face=0x0d1521,ink=0xe6f8ff
 F.box(x,y,z,4.611,1.513,.222,face)
 F.panel(x,y+.033,z+.119,4.537,1.414,0x050b13)
 let emit=(a,b,c,d)=>stroke(g,F,x+a,y+b,x+c,y+d,z+.143,.051,ink,-20,0)
 let i=0
 for(let ch of hhmm){
   let u=[-1.947,-1.052,-.015,.423,1.318][i++]
   if(ch===':'){
      for(let v of [.498,.948])F.disk(x,y+v,z+.15,.079,ink,8,-20)
      continue
   }
   let code=digits[Number(ch)]
   let segments=[[0,1,.581,1],[.61,.96,.61,.535],[.61,.465,.61,.037],[0,0,.581,0],[-.027,.466,-.027,.035],[-.027,.96,-.027,.535],[0,.5,.581,.5]]
   for(let j=0;j<7;j++){
      if(!(code&(1<<j)))continue
      let [a,b,c,d]=segments[j]
      emit(u+a,.231+b*1.038,u+c,.231+d*1.038)
   }
 }
}
export function stationLabels(d,rows){
 const data={
    station:["Bydgoszcz Główna","#ffffff","#163b84"],
    ticket:["KASY BILETOWE","#ffffff","#132d6f"],
    info:["InfoDworzec","#ffffff","#18538f"],
    arrival:["Przyjazdy    Arrivals","#e5efff","#182b56"],
    departure:["Odjazdy    Departures","#e5efff","#152755"],
    platform:["↑   Perony   1 – 5","#fff","#162f6d"],
    elevator:["Winda    Lift","#fff","#18426d"],
    parking:["P","#fff","#164792"],
    noSmoking:["Zakaz palenia","#fff","#b03635"],
    tram:["Dworzec Główny","#122e56","#eee8da"],
    coffee:["COFFEE  TO  GO","#fff3d4","#623b29"],
    retail:["RELAY","#fff9f3","#b42328"],
    hebe:["hebe","#e82878","#ffeff4"],
    market:["Żabka","#f4f3e7","#238244"],
    pkp:["PKP","#ffffff","#154880"],
    taxi:["TAXI","#242021","#f2bb34"],
    tor1:["1","#ffffff","#153577"],
    tor2:["2","#ffffff","#153577"],
    tor3:["3","#ffffff","#153577"],
    tor4:["4","#ffffff","#153577"],
    tor5:["5","#ffffff","#153577"],
    serial:["EN96A-001","#eef5fb","#333e4b"],
    reg:["2 140 964-9","#eef5fb","#333e4b"],
    railname:["POLREGIO","#ffffff","#333e4b"],
    torun:["TORUŃ GŁÓWNY","#ffb441","#141923"]
 }
 d.stationSigns={}
 for(let key in data){
   d.stationSigns[key]=rows.length+64
   rows.push(data[key])
 }
}
