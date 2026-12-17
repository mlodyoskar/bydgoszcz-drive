// Hotel Pod Orłem, Gdańska 14. Cut-corner return to Parkowa, recessed
// four-storey loggia, stone figures and the spread-winged eagle above it.
import {along} from "./masonry.js"
import {room,dining} from "./gdanska-room.js"
import {crown,pediment} from "./classic.js"
import {footprint,each,openwork,mould,ogee,turn,gallery,trim,buff,bronze,ochre,iron} from "./gdanska-stone.js"
const salmon=0xd98b69, plinth=0x9c5e47, peach=0xf5c49e, wash=0xf7d5b9, milk=0xffeed9,
      shade=0xc39c7c, gilt=0xc19453, oxide=0x715249, pearl=0xfff8ec, teak=0x2d2322
const C=-4.14,L=1.94,H=22.66
function eagle(g,F,x,y,z,detail){
 let brown=0x423731,tip=0x271f1c,gold=0xd29b4d,choc=0x4f4539
 F.box(x,y,z,1.52,.23,.7,0x937557)
 for(let s of [-1,1]){
    let u=x+.267*s
    F.pole(u,y+.19,z,.55,.084,.144,gold,7)
    if(detail){
       for(let j=-1;j<2;j++)F.tube([u,y+.282,z+.03],[u+j*.092,y+.21,z+.269],.031,gold,4)
       F.tube([u,y+.62,z+.062],[u+s*.067,y+.37,z+.124],.115,choc)
    }
    const p=(u,v)=>[x+s*u,y+v]
    F.relief([p(.19,.62),p(.21,1.28),p(.72,1.58),p(1.48,1.83),p(2.07,1.48),p(2.72,.88),p(2.25,.48),p(1.43,.34),p(.84,.411)],z+.135,z-.106,brown)
    if(!detail)continue
    for(let i=0;i<10;i++){
       let t=i/9,u=.38+t*1.07,v=1.264+t*.437,X=.75+t*2.091,Y=.296+(t-.36)**2*1.65
       let w=.159
       let P=[p(u-w*.36,v),p(u+w*.36,v+.045),p(X+w,Y+.109),p(X+.052,Y+.016),p(X-.066,Y-.039),p(X-w,Y+.052)]
       F.relief(P,z+.147+i*.006,z-.073,i%2?tip:brown)
       F.tube([...p(u,v),z+.21],[...p(X-.172,Y+.141),z+.235],.023,0x5c4d39,4)
    }
    F.relief([p(.18,.973),p(.27,1.45),p(1.4,1.867),p(1.68,1.743),p(1.87,1.45),p(1.22,1.269),p(.44,.8)],z+.238,z+.165,choc)
 }
 turn(g,F,x,y,z,[[.25,.092,.17],[.57,.304,.283,brown],[1.14,.431,.409,choc],[1.426,.27,.249,brown],[1.59,.186,.19,brown]],10)
 turn(g,F,x,y,z,[[1.31,.127,.209],[1.55,.283,.249,choc,-.06,.17],[1.762,.219,.177,choc,-.104,.198],[1.827,0,0,choc,-.117,.18]],9)
 F.relief([[x-.178,y+1.662],[x-.446,y+1.603],[x-.508,y+1.457],[x-.411,y+1.488],[x-.182,y+1.537]],z+.422,z+.234,gold)
 F.disk(x-.181,y+1.684,z+.408,.028,0xecc270,6)
}
// Squared shoulders of the atlantes, folded drapery, arms and volutes.
function atlas(g,F,x,y,z,s=1){
 const flank=0xc3aa90
 F.box(x,y,z-.087,.644,.187,.589,cream)
 turn(g,F,x,y,z,[[.14,.218,.172],[.4,.221,.209,flank],[.98,.314,.322,trim],[1.183,.366,.29,trim],[1.42,.253,.205,buff],[1.93,.434,.247,trim],[2.127,.36,.225,milk],[2.185,.146,.11,trim]],8)
 for(let side of [-1,1]){
   let a=x+side*.35,u=x+side*.572
   F.tube([a,y+1.99,z],[u,y+2.308,z+.093],.123,milk,6)
   F.tube([u,y+2.308,z+.09],[x+side*.213,y+2.583,z],.086,trim,6)
   F.pole(x+side*.201,y+2.494,z,.17,.073,.113,trim,6)
   F.disk(x+side*.16,y+1.953,z+.193,.162,trim,7,19,0,Math.PI*2,.128)
   F.tube([x+side*.124,y+.235,z+.133],[x+side*.124,y+1.209,z+.252],.082,milk,6)
 }
 for(let i=0;i<4;i++)F.tube([x-.238*s,y+.71+i*.12,z+.174],[x+.199*s,y+.919+i*.131,z+.311],.079,i%2?buff:trim,5)
 turn(g,F,x,y,z,[[1.898,.023,.058,trim,0,.37],[2.213,.161,.149,buff,0,.201],[2.437,.211,.218,trim,0,.147],[2.54,.146,.184,trim,0,.103],[2.566,0,0,trim,0,.096]],8)
 F.pole(x,y+2.161,z+.367,.178,.057,.026,milk,5)
 F.box(x,y+2.612,z-.013,.744,.157,.675,milk)
}
const cream=0xf6e6ce
function column(g,F,x,y,z,h,detail,column=pearl){
 let B=y+h
 F.box(x,y,z,.77,.148,.69,buff)
 F.box(x,y+.122,z,.637,.123,.588,cream)
 F.pole(x,y+.199,z,h-.491,.246,.199,column,detail?14:7)
 F.pole(x,B-.439,z,.094,.216,.23,ochre,9)
 F.pole(x,B-.359,z,.193,.241,.321,buff,10)
 F.box(x,B-.163,z,.724,.179,.701,milk)
 if(!detail)return
 for(let s of [-1,1]){
   F.disk(x+s*.205,B-.216,z+.262,.127,bronze,9)
   F.disk(x+s*.205,B-.216,z+.271,.086,gilt,8)
   F.disk(x+s*.205,B-.216,z+.279,.039,bronze,7)
 }
 for(let j=-2;j<=2;j++){
    let u=x+j*.089
    F.relief([[u-.041,B-.212],[u+.04,B-.212],[x+j*.067,B-.397]],z+.229,z+.207,j%2?gilt:ochre)
 }
}
// Central fanlight with a dark oak double door, brass pulls, two carved
// leaves, triangular hoods, and the original date in a plaster cartouche.
function entrance(g,F,detail,K){
 let {recess,wall}=openwork(g,F,detail)
 let u=C
 if(detail&&g.panes){
   room(F,u-L,u+L,-.014,4.918,8.05,peach,0xc3bba4)
   for(let z of [-2.68,-5.188]){
     F.pole(u,3.713,z,1.08,.029,.03,bronze)
     F.pole(u,3.415,z,.365,.161,.346,0xffde9a,8,-19)
     for(let s of [-1,1]){
       let x=u+s*1.249
       F.box(x,.018,z,.287,4.828,.323,cream)
       F.box(x,.019,z,.346,.971,.357,oxide)
       F.pole(x,2.411,z+.206,.33,.079,.153,0xffd283,8,-19)
     }
   }
   for(let s of [-1,1]){
      F.box(u+s*.431,.05,-7.782,.846,2.471,.145,0x44332d)
      F.panel(u+s*.431,.93,-7.691,.568,.988,0xffc97a,-19)
   }
 }
 recess(u,.031,1.953,3.98,{b:.969,frame:teak,rim:milk,edge:.153,bar:.118,depth:.282,back:"clear",glass:0x554634})
 wall(u-L,u+L,-3,5.67,salmon)
 for(let s of [-1,1]){
   let x=u+s*1.386
   F.box(x,-1,.176,.936,1.919,.896,0x632f29,-34)
   F.box(x,.83,.174,.836,.848,.776,0x75392e,-34)
   F.box(x,.928,.185,.88,.059,.805,0x96594b)
   column(g,F,x,1.585,.241,3.593,detail)
 }
 if(!detail)return
 for(let s of [-1,1]){
    let x=u+s*.451,v=u+s*1.386
    F.pole(v,1.869,.241,.725,.263,.262,milk,13)
    for(let j=-2;j<3;j++)for(let i=0;i<3;i++){
       let a=v+.094*j,b=1.99+.22*i,z=.521-.017*j*j
       F.disk(a,b,z,.06,buff,7)
       F.disk(a,b,z+.027,.041,cream,6)
    }
    F.pole(v,2.582,.241,.084,.282,.258,milk,12)
    F.box(x,.113,-.191,.812,.817,.124,teak)
    F.box(x,.211,-.108,.619,.599,.046,0x4e3730)
    F.panel(x,.267,-.081,.491,.478,0x302320)
    F.box(x,2.192,-.133,.821,.781,.182,teak)
    pediment(F,x,2.262,-.091,.731,.211,0x362826,0x47312c)
    for(let j of [-1,1])F.box(x+j*.341,.814,-.142,.069,1.398,.108,0x34251f)
    F.box(x,.89,-.111,.744,.083,.061,0x453126)
    F.box(u+s*.103,1.127,-.093,.037,.501,.04,gilt)
    for(let t of [1.128,1.589])F.box(u+s*.103,t,-.152,.049,.048,.155,ochre)
    F.box(x,2.579,-.074,.869,.098,.109,0x543b2a)
    for(let i=-1;i<2;i++)F.pole(x+i*.223,2.675,-.092,.328,.048,.04,0x523c2f,6)
    F.tube([u+s*.312,4.087,.137],[u+s*.961,3.631,.208],.091,milk)
    for(let i=0;i<5;i++){
       let v=u+s*(.463+.093*i),b=4.147-.109*i
       F.disk(v,b,.129,.125,buff,7)
       F.disk(v,b,.136,.091,cream,6)
    }
    F.tube([u+s*.552,4.057,.117],[u+s*.751,4.13,.12],.059,milk)
    F.disk(u+s*.384,4.227,.202,.149,milk,10)
 }
 F.disk(u,4.289,.198,.49,shade,16)
 F.disk(u,4.289,.225,.421,milk,16)
 F.panel(u,4.224,.243,.624,.261,0xffffff,K.date)
 for(let i=-1;i<2;i++)F.disk(u+i*.108,4.13,.247,.039,gilt,5)
 pediment(F,u,5.658,.662,3.812,.747,cream,peach)
 F.box(u,5.121,.189,3.84,.517,.875,salmon)
 F.panel(u,5.151,.678,3.411,.367,0xffffff,K.hotel)
 ogee(g,F,u,4.994,.44,3.887,.144,.244,milk)
 ogee(g,F,u,5.588,.56,4.068,.117,.235,milk)
 F.disk(u,6.212,.741,.334,bronze,13)
 F.disk(u,6.212,.763,.296,0x8d2324,11)
 F.disk(u,6.212,.779,.198,gilt,10)
 F.disk(u,6.212,.794,.114,bronze,8)
}
function shops(g,F,l,r,zone,detail,K){
 let {wall,recess}=openwork(g,F,detail),n=zone===3?10:3,m=zone===2?3:1
 let row=[]
 if(zone<2){
   if(detail&&g.panes)dining(g,F,l,r,zone?.046:.354)
   let a=l+2.48,d=r-2.48
   row=[[a,3.686],[(l+r)/2,1.456],[d,3.686]]
 }else each(l,r,n,(x,i,w)=>row.push([x,w*(zone===2&&i===1?.489:.71)]))
 for(let i=0;i<n;i++){
   let [x,w]=row[i]
   let e=zone===0?.391:zone===1?.076:-.418,y=e+(i%3===1?.681:0)
   let h=4.127-y,b=Math.min(w*.5,.964),Y=4.127-b
   let bars=w>2.66?3:2
   recess(x,y,w,h,{b,depth:.176,shadow:0x9c7658,rim:trim,edge:.081,columns:bars,bar:.084,frame:teak,back:zone<2?"clear":-22,glass:i%2?0x5e493a:0x62544c})
   if(!detail)continue
   if(zone<2){
      F.box(x,y-.527,.024,w+.197,.528,.394,plinth,-34)
      F.box(x,y-.073,.058,w+.197,.074,.373,peach)
   }
   let rail=Y-.398
   F.box(x,rail,-.103,w,.347,.081,teak)
   F.box(x,rail+.019,-.047,w,.045,.063,0x674a39)
   if(w>2.4&&zone<3)F.panel(x,rail+.095,-.033,1.991,.228,0xffffff,zone===2?K.bank:K.dining)
   F.box(x,y,-.079,w,.376,.159,teak)
   F.box(x,y+.375,-.012,w,.051,.07,0x6a4830)
   if(i%3===1){
     F.box(x,y-.093,.027,w+.182,.109,.281,peach)
     F.panel(x,y+.586,-.057,w*.641,.614,0xffffff,zone===2?K.bank:K.eagle)
   }else if(zone<3){
    for(let s of [-1,1]){
      let u=x+s*(w/bars)
      F.box(u,rail-.545,-.078,.043,.461,.062,gilt)
      for(let j=0;j<3;j++){
       F.box(u+.152*j-.151,y+.065,-.004,.122,.21,.03,0x51382b)
      }
    }
   }
   if(zone===3)continue
   let pts=crown(x,Y,w+.225,b+.11,8)
   for(let j=0;j<=8;j++){
    let [a,c]=pts[j]
    F.tube([a,c,.009],[a+(a-x)*.136,4.667,.023],.019,plinth,4)
   }
   if(!(i%2))continue
   F.box(x,4.376,.019,.793,.242,.112,peach)
   F.panel(x,4.405,.084,.671,.157,0xffffff,zone===2?K.bank:K.cafe)
 }
 wall(l,r,-3,5.67,salmon,-37,.378,0xba674f)
 if(!detail||zone>1)return
 for(let x of [l+.274,(l+r)*.5-1.687,(l+r)*.5+1.687,r-.274]){
   let w=.551
   F.box(x,1.144,.034,w+.09,1.417,.141,plinth)
   F.box(x,1.185,.104,w,1.336,.098,peach)
   for(let y of [1.148,2.451])F.box(x,y,.111,w+.226,.093,.233,milk)
   if(Math.abs(x-C)<3){
      F.panel(x,1.359,.165,w*.841,1.019,0xae7e47)
      F.panel(x,1.668,.178,w*.814,.286,0xffffff,K.rooms)
      F.disk(x,2.084,.179,.074,gilt,6)
      F.tube([x,3.206,.026],[x,3.343,.576],.022,bronze)
      F.pole(x,3.201,.525,.17,.061,.209,bronze,8)
      F.pole(x,3.157,.525,.051,.056,.091,0xf6ce88,8,-24)
   }
 }
}

// Ornament is registered to individual bays. In the south risalit the twin
// arches give way to a lower attic colonnade above triangular window heads.
function upper(g,F,l,r,n,detail,part){
 let {recess,wall}=openwork(g,F,detail),full=detail&&part<3,risalit=part===2
 let run=fn=>each(l,r,n,fn),m=(l+r)/2,w=r-l
 run((x,i,p)=>{
   let opening=Math.min(1.389,p*.635)
   let b=opening*.499
   let door=part<2&&Math.abs(i-2)<=1
   let y=door?5.921:6.348
   recess(x,y,opening,8.984-y,{b,rim:milk,edge:.079,frame:pearl,sill:door?0:.289,style:1})
   if(!full)return
   if(!door){
     F.panel(x,5.846,.023,opening,.288,shade)
     F.panel(x,5.879,.036,opening-.114,.213,wash)
   }
   for(let s of [-1,1]){
     let u=x+s*(opening*.5+.102)
     F.box(u,8.19,.022,.212,.126,.184,milk)
     F.box(u,8.11,.018,.181,.076,.133,shade)
     F.tube([x+s*.437,8.912,.053],[x+s*.589,9.174,.038],.028,shade,4)
   }
   F.relief([[x-.102,8.892],[x+.102,8.892],[x+.194,9.239],[x-.194,9.239]],.156,.019,buff)
   F.disk(x,9.111,.165,.108,trim,8)
 })
 wall(l,r,5.67,9.539,peach,-37,full?.357:0,shade)
 run((x,i,p)=>{
   let u=Math.min(1.323,p*.634)
   let door=part<2&&i===2,y=door?9.716:10.331
   recess(x,y,u,12.972-y,{rim:wash,edge:.076,frame:pearl,sill:.274,style:1})
   if(full&&!door){
     F.panel(x,9.731,.033,u+.057,.456,0xb18768)
     each(x-u*.5,x+u*.5,6,(X,j)=>F.panel(X,9.752,.049,j%2?.089:.073,.396,milk))
   }
 })
 wall(l,r,9.539,13.633,wash,-37,full?.31:0,shade)
 run((x,i,p)=>{
   let u=Math.min(1.279,p*.624)
   recess(x,14.119,u,2.795,{rim:milk,edge:.139,frame:pearl,sill:.379,style:full})
   if(risalit&&full)pediment(F,x,17.209,.151,u+.48,.496,milk,buff)
   else if(full){
     // Broken segmental pediment and a small mask.
     for(let s of [-1,1]){
       let X=x+s*.728
       F.relief([[X,17.397],[X-s*.369,17.462],[x+s*.071,17.369],[x+s*.118,17.693],[X-s*.273,17.649]],.189,.028,buff)
       F.tube([X,17.405,.185],[X-s*.36,17.572,.185],.064,milk,4)
     }
     F.disk(x,17.679,.211,.255,0x92725a,8,19,0,Math.PI*2,.21)
     turn(g,F,x,17.326,.203,[[0,.049,.045],[.163,.126,.158,cream],[.394,.166,.162,buff],[.464,.109,.115,milk]],6)
     F.box(x,17.533,.36,.04,.109,.069,buff)
   }
 })
 wall(l,r,13.633,17.814,peach)
 run((x,i,p)=>{
   if(risalit||!full)recess(x,18.336,Math.min(p*.66,1.175),1.983,{b:.541,rim:milk,sill:.25})
   else for(let s of [-1,1]){
     recess(x+s*.371,18.371,.583,1.648,{b:.291,columns:1,rim:milk,edge:.061,bar:.049})
   }
   if(full){
     F.box(x,18.186,.071,1.596,.118,.368,milk)
     F.box(x,18.091,.055,1.451,.099,.302,shade)
     if(!risalit){
       F.pole(x,18.285,.09,1.408,.056,.049,buff,6)
       F.box(x,19.614,.101,.163,.136,.143,trim)
     }
   }
 })
 wall(l,r,17.814,20.837,wash)
 F.panel(m,20.837,0,w,H-20.837,peach,-37,w/2.5,1)
 if(detail){
   for(let j=0;j<=n;j++){
     let a=m+((j/(n||1))-.5)*(w-.286)
     if(j&&j<n)a=l+j*w/n
     if(full)for(let y of [10.456,11.081,11.712,12.331]){
       F.box(a,y,-.021,.43,.558,.191,peach)
       F.box(a,y+.544,.018,.449,.057,.127,milk)
     }
     F.box(a,14.037,.041,.391,6.557,.302,milk)
     F.box(a,14.037,.077,.493,1.561,.375,peach)
     F.box(a,15.549,.081,.588,.123,.427,trim)
     F.box(a,20.286,.099,.617,.348,.461,buff)
     if(!full)continue
     F.panel(a,15.711,.204,.221,1.661,wash)
     for(let i=-1;i<=1;i++)F.panel(a+.092*i,17.793,.206,.034,2.441,shade)
     for(let i of [-1,1])F.disk(a+i*.163,20.435,.347,.101,ochre,8)
     F.box(a,13.096,.083,.392,.264,.344,buff)
     F.box(a,13.334,.119,.637,.133,.384,wash)
   }
   if(part<2){
     let W=7.607
     for(let small of [false,true]){
       let width=small?3.059:W,level=small?9.459:5.508,ext=small?1.056:1.199
       mould(g,F,m,level,0,width,[0,-.038,0,ext-.194,.14,ext,.23,ext,.23,-.038],wash)
       ogee(g,F,m,level+.194,ext-.384,width+.124,.099,.43,milk)
       gallery(g,F,m,level+.271,0,small?width-.191:width*.548,ext,true)
       if(!small)for(let s of [-1,1]){
         let x=m+s*.39*width
         F.box(x,level+.224,ext-.207,width*.231,.676,.354,peach)
         F.box(x,level+.883,ext-.178,width*.247,.131,.478,milk)
         F.panel(x,level+.384,ext-.017,width*.17,.292,shade)
         F.panel(x,level+.419,ext-.007,width*.163,.228,wash)
         F.box(m+s*(width*.5-.124),level+.221,ext*.5,.221,.713,ext,wash)
       }
     }
   }
 }
}
function cornices(g,F,l,r,detail,important=true){
 let x=.5*(l+r),w=r-l
 for(let [y,h,t,m] of [[4.799,.212,.181,wash],[5.32,.314,.387,milk],[9.323,.274,.341,milk],[13.521,.206,.323,buff],[13.728,.276,.414,milk],[20.513,.242,.351,milk],[22.183,.491,.727,milk]]){
   if(detail)ogee(g,F,x,y,0,w+.103,h,t,m)
   else F.box(x,y,.045,w,h,t*1.41,m)
 }
 F.box(x,22.654,-.046,w+.094,.264,.561,wash)
 F.box(x,23.597,-.019,w+.094,.181,.476,buff)
 if(!detail)return
 // Modillions, metopes and the pierced balustrade.
 F.box(x,23.738,-.017,w+.224,.103,.524,milk)
 each(l,r,Math.max(3,Math.floor(w/.735)),(u,i,p)=>{
    F.box(u,21.587,.197,.27,.711,.458,buff)
    if(!important)return
    F.box(u,22.08,.277,.327,.16,.617,cream)
    F.box(u,21.517,.147,.321,.094,.418,trim)
    F.panel(u+.5*p,21.721,.028,.257,.361,shade)
    F.panel(u+.5*p,21.746,.038,.203,.302,buff)
    F.box(u,13.366,.169,.207,.217,.287,cream)
    if(i%3===0)F.disk(u,20.996,.07,.131,gilt,8)
 })
 each(l,r,Math.ceil(w/.33),(u,i)=>{
    F.box(u,22.899,-.01,i%7?.108:.242,.761,i%7?.131:.352,cream)
    if(!(i%7))F.disk(u,22.598,.758,.173,buff,8)
 })
}
function loggia(g,F,detail){
 let left=C-L,right=C+L
 let B=F.compose(C,-1.682),A=openwork(g,B,detail)
 for(let y of [5.92,9.923,14.186,17.789])A.recess(0,y,1.816,2.681,{frame:milk,rim:peach})
 A.wall(-L,L,5.67,21.237,shade)
 for(let x of [left,right]){
    F.poly([[x,5.67,0],[x,5.67,-1.686],[x,21.237,-1.686],[x,21.237,0]],peach,-37)
 }
 for(let y of [5.665,9.479,13.723,17.533,21.231]){
    let z=y===17.533?-.538:.565
    F.poly([[left,y,z],[left,y,-1.684],[right,y,-1.684],[right,y,z]],buff)
    if(y===17.533){
      F.pole(C,y,-.708,.176,.97,.966,cream,12)
      F.poly(Array.from({length:12},(_,i)=>[C+.966*Math.cos(i*.524),y,-.708+.966*Math.sin(i*.524)]),cream)
    }else{
      F.box(C,y,.058,3.911,.189,1.108,milk)
    }
    if(y<21&&detail){
      let w=y===17.533?1.754:2.706
      gallery(g,F,C,y+.154,-.481,w,y===17.533?.582:1.027,true)
    }
 }
 for(let s of [-1,1]){
    let x=C+s*1.482
    F.box(x,5.716,.029,.869,.754,.753,wash)
    F.box(x,6.397,.062,.884,.164,.907,milk)
    if(detail)atlas(g,F,x,6.558,.224,s)
    else F.box(x,6.558,.223,.604,2.774,.397,cream)
    F.box(x,9.306,.133,.797,4.573,.773,peach)
    F.box(x,13.861,.101,.673,1.514,.732,wash)
    column(g,F,x,15.27,.156,5.398,detail)
    if(!detail)continue
    for(let i=0;i<11;i++)F.box(x,10.274+i*.289,.156,.813,.243,.814,wash)
    F.box(x,9.48,.13,.915,.36,.918,milk)
    F.disk(x,13.449,.582,.239,buff,8)
    F.disk(x,13.449,.598,.132,ochre,7)
    for(let u of [-1,1])F.tube([x+.124*u,15.731,.382],[x+.124*u,20.127,.356],.017,shade,4)
 }
 F.box(C,20.594,-.633,L*2,H-20.594,2.034,wash)
 cornices(g,F.compose(0,.348),left,right,detail)
 F.box(C,22.683,.109,L*2,.279,.854,cream)
 eagle(g,F,C,23.777,.089,detail)
}
function corner(g,F,detail,K){
 let a=Math.hypot(.8,2.4)*.5
 let {recess,wall}=openwork(g,F,detail)
 recess(0,.189,1.206,3.879,{b:.598,columns:1,rim:peach,frame:teak})
 wall(-a,a,-3,5.67,salmon,-37,.38,0xbd6e56)
 if(detail){
   F.panel(0,2.964,-.132,1.069,.412,0xffffff,K.restaurant)
   for(let s of [-1,1]){
     let x=s*.975
     F.box(x,-1,.123,.631,1.328,.54,salmon)
     F.relief([[x-.131,.299],[x+.131,.299],[x+.238,2.171],[x-.238,2.171]],.389,-.031,pearl)
     atlas(g,F,x,2.102,.253,s)
     F.box(x,4.774,.105,.76,.681,.935,peach)
   }
 }
 upper(g,F,-a,a,1,detail,4)
 cornices(g,F,-a,a,detail,false)
}
export function hotel(g,d,b,detail){
 let F=along(g,258.8,-115.5,241.7,-84.3),A=along(g,241.7,-84.3,242.5,-81.9),P=along(g,242.5,-81.9,275.5,-73.9)
 let w=Math.hypot(17.1,31.2)*.5,v=Math.hypot(33,8)*.5
 let split=2*C+w
 let K=d.gdanskaLabels||{}
 footprint(g,b,H,[0,1,16],0xe9c1a6,-37,0x9a938b,55,(R,l,j)=>{
   if(j===15||j<1||l<6)return
   for(let y of [6.084,10.317,14.325,18.359])each(-l*.5,l*.5,Math.round(l/2.891),x=>{
     R.panel(x,y,.036,1.159,2.276,0x4c4947,-22)
     if(detail)R.panel(x,y,.058,.07,2.276,wash)
   })
   R.box(0,H-.35,.012,l,.369,.436,buff)
 })
 for(let [l,r,n,part] of [[-w,C-L,5,0],[C+L,split,5,1],[split,w,3,2]]){
   shops(g,F,l,r,part,detail,K)
   upper(g,F,l,r,n,detail,part)
   cornices(g,F,l,r,detail)
 }
 entrance(g,F,detail,K)
 loggia(g,F,detail)
 corner(g,A,detail,K)
 shops(g,P,-v,v,3,detail,K)
 upper(g,P,-v,v,12,detail,3)
 cornices(g,P,-v,v,detail,false)
 // Thermal plant and the longitudinal skylight follow the roof survey.
 F.box(-3.948,H-.035,-11.225,2.588,3.851,8.421,0xaba197,-32)
 F.box(-3.948,H+3.746,-11.225,2.715,.197,8.571,0x776b5e)
 F.box(3.88,H-.074,-24.141,9.867,2.868,7.357,0x9c9081,-37)
 F.box(3.88,H+2.691,-24.141,10.123,.321,7.641,0x65594a)
 if(detail){
   for(let x of [-14.268,-8.01,2.478,11.812]){
     F.box(x,H-.041,-6.382,.938,1.834,1.26,0xc3ac98,-31)
     F.box(x,H+1.785,-6.382,1.159,.148,1.393,0x877466)
     for(let s of [-1,1])F.pole(x+.235*s,H+1.922,-6.382,.413,.136,.129,0x80584a,7)
   }
 }
}
