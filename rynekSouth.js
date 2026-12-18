// Architectural profiles along the south side of Stary Rynek.
// All dimensions are local to the measured façade and its pavement.
// The main roof planes, party walls and entrances stay in the city mesh.
import {sash, crown, casing, classicalColumn, pediment, trim, stone} from "./classic.js"

const limestone=0xf6efdc, ochre=0xc6ad83, bronze=0x594534, slate=0x4c494a
const porcelain=0xf7f5eb, under=0xa59376, rail=0x2d2b2a, zinc=0x646763

// Extrude only the exposed faces. A drip line, a recessed soffit and the
// projecting, gently pitched coping catch light at different sun angles.
function stringer(F,x,y,z,w,depth,paint,detail){
 const {g,P}=F
 let h=y-.108,v=z
 const a=x-w*.5,b=x+w*.5
 const run=(H,V,m)=>{
   g.quad(P(a,h,v),P(b,h,v),P(b,H,V),P(a,H,V),19,m)
   h=H;v=V
 }
 if(detail){
   run(y-.084,z+.055,stone)
   run(y-.071,z+.057,paint)
   run(y-.044,z+.031,under)
 }
 run(y,z+depth-.013,stone)
 run(y+.077,z+depth,paint)
 run(y+.098,z+.008,zinc)
}

// A cantilevered railing with lower returns, cast side brackets, and
// narrow bars. Use panels for the bars to keep the middle-distance cost low.
function ironwork(F,x,y,z,w,t,detail){
 const {box,panel,tube}=F
 const front=z+t
 box(x,y-.162,z+t*.5-.07,w+.135,.163,t+.19,limestone)
 box(x,y-.185,z+t*.45-.041,w+.052,.08,t+.105,stone)
 box(x,y+.885,front,w+.052,.046,.069,rail)
 panel(x,y+.083,front,w,.036,rail)
 const n=Math.max(7,Math.round(w/.174))
 for(let i=0;i<=n;i++)panel(x+w*(i/n-.5),y+.034,front-.009,.024,.875,rail)
 for(const dir of [-1,1]){
   const edge=x+w*.5*dir
   box(edge,y+.883,z+t*.5,.049,.048,t,rail)
   box(edge,y,front,.046,.896,.047,rail)
   if(!detail)continue
   tube([edge-dir*.194,y-.226,front-.092],[edge-dir*.194,y-.72,z+.014],.048,slate,4)
   for(let j=1;j<=4;j++)box(edge,y,z+t*j*.2,.018,.887,.021,rail)
 }
 if(!detail)return
 for(let h of [.162,.689])panel(x,y+h,front+.011,w,.024,rail)
 for(let i=0;i<n;i+=2){
    const u=x+w*((i+1)/n-.5)
    F.disk(u,y+.45,front+.019,.054,rail,7)
    for(let d of [-1,1])tube([u-d*.123,y+.181,front],[u+d*.123,y+.683,front],.011,slate,3)
 }
}

function medallion(F,x,y,z,r,detail){
 F.disk(x,y,z,r,under,12)
 F.disk(x,y,z+.016,r*.78,limestone,12)
 if(!detail)return
 F.disk(x,y,z+.029,r*.52,ochre,9)
 for(let i=0;i<5;i++){
   const a=i*Math.PI*.4
   F.disk(x+Math.cos(a)*r*.455,y+Math.sin(a)*r*.455,z+.033,r*.207,limestone,5)
 }
 F.disk(x,y,z+.051,r*.257,stone,6)
}

// The two shallow side lights and the central hexagonal bay overlook the
// square. The same window continues over all three faces of the oriel.
function oriel(F,y,z,w,height,detail){
 const h=height-1.144
 const mid=.435*w,side=(w-mid)*.5
 for(const sign of [-1,1,0]){
   const angle=-sign*.366
   const x=sign*(mid+side)*.5
   const D=F.compose(x,z-(sign?.5*side*Math.tan(.366):0),angle)
   const W=(sign?side/Math.cos(.366):mid)
   D.panel(0,y-.022,0,W+.01,height+.017,0x897150,-37,W/2.5,height/2.1)
   sash(D,0,y+.024,.035,W-.149,h,0,detail,bronze,ochre,sign?1:2,1,true)
   const fy=y+h+.225
   D.box(0,fy-.042,.044,W,.898,.188,limestone,-37)
   D.panel(0,fy+.061,.144,W-.147,.599,0xd4c19e)
   if(detail){
     D.panel(0,fy+.097,.155,W-.216,.531,0xe6d7b8)
     medallion(D,0,fy+.358,.159,.186,detail)
     for(const edge of [-1,1])D.box(edge*(W*.5-.064),fy,.162,.055,.754,.101,limestone)
   }
   stringer(D,0,y+height-.09,.04,W+.006,.185,limestone,detail)
 }
}

function tileSkirt(F,w,H,h,detail){
 const {g,P,box,tube}=F
 const r=w*.5-.052
 const y=H-.153,outer=.652,edge=.083
 g.quad(P(-r,y,outer),P(r,y,outer),P(r,h+.043,edge),P(-r,h+.043,edge),54,0xffccb4,w/3.96,(h-y)/3.71)
 for(const dir of [-1,1]){
   const u=dir*r
   g.quad(P(u,y,-.041),P(u,y,outer),P(u,h,edge),P(u,h,-.02),19,slate)
   tube([u,y,outer+.055],[u,h+.13,edge],.084,zinc,5)
   const x=dir*w*.307
   const D=F.compose(x,.701)
   const Y=H+.486
   D.box(0,Y-.097,-.314,1.56,1.597,.664,0x795240,-37)
   sash(D,0,Y,.039,1.238,1.388,.156,detail,bronze,limestone,2,1)
   D.pitch(0,.27,-.88,.951,Y+1.447,.214,zinc,53,2.4,slate)
   D.relief([[-.839,Y+1.323],[0,Y+1.655],[.839,Y+1.323]],.185,-.01,limestone)
   if(detail){
     stringer(D,0,Y-.071,.024,1.614,.223,limestone,true)
     for(let q of [-1,1])D.box(q*.773,Y-.116,.14,.127,1.645,.193,limestone)
   }
 }
 box(0,y-.123,.575,w,.147,.326,limestone)
 tube([-r,y,.758],[r,y,.758],.087,zinc,7)
 // Three small hooded eyebrow lights on the surveyed roof plane.
 for(const x of [-w*.313,0,w*.313]){
   const D=F.compose(x,-1.426)
   const Y=h+1.069
   D.panel(0,Y,.044,1.184,.357,0x453d37)
   D.relief([[-.64,Y+.254],[0,Y+.575],[.64,Y+.254]],.058,-.37,bronze)
   D.pitch(0,.23,-.81,.765,Y+.297,.347,0xf5c4a8,54,3.8,bronze)
   if(detail)D.panel(0,Y+.097,.085,.833,.257,0x3c4652,-22)
 }
}

// Lantern panels are on the ridge, rather than balanced on the parapet.
function lantern(F,h,detail){
 const z=-6.414,H=h+4.994
 F.pole(0,H-.542,z,.651,.972,.86,slate,12)
 F.pole(0,H+.101,z,.64,.791,.791,0x544d42,12)
 if(detail)for(let i=0;i<12;i++){
   const t=i*Math.PI/6
   F.pole(Math.sin(t)*.795,H+.091,z+Math.cos(t)*.795,.651,.057,.061,0xb5aba0,4)
 }
 F.pole(0,H+.741,z,.142,1.084,1.083,zinc,12)
 F.pole(0,H+.88,z,.515,1.064,.235,slate,12)
 F.pole(0,H+1.386,z,.33,.23,.06,slate,9)
 F.pole(0,H+1.58,z,1.331,.031,.011,zinc,5)
}

function department(F,w,h,bottom,detail){
 const {box,panel}=F
 const eave=h-3.553
 const high=eave-3.539
 const first=bottom+.271,step=(high-first)*.5
 const center=.245*w
 const side=w*.307
 const W=w*.211
 tileSkirt(F,w,eave,h,detail)
 lantern(F,h,detail)
 for(let sign of [-1,1]){
   const x=side*sign
   for(let k=0;k<3;k++){
     const y=k===2?high:first+k*step
     const H=(k===2?eave-.44:step+y-.173)-y
     const z=.248
     box(x,y-.173,.069,W+.594,H+.489,.32,0xad9262,-37)
     sash(F,x,y,z,W,H-(k===1?.693:.049),0,detail,bronze,ochre,3,k===0?1:2,true)
     if(k===1){
       const Y=y+H-.48
       box(x,Y,.278,W+.316,.639,.241,limestone)
       for(let j=-1;j<2;j++){
         const X=x+j*W*.328
         panel(X,Y+.065,.405,W*.247,.492,0xd2c09f)
         if(detail)medallion(F,X,Y+.302,.413,.18,true)
       }
     }
   }
   for(let dir of [-1,1]){
     const u=x+(W*.5+.228)*dir
     box(u,first-.465,.271,.267,eave-first+.4,.477,ochre,-37)
     if(detail){
       box(u,first-.316,.473,.101,eave-first+.357,.142,limestone)
       for(let k of [high-.356,eave-.543]){
         box(u,k,.468,.321,.397,.166,stone)
         box(u,k+.245,.452,.412,.18,.254,limestone)
       }
     }
   }
   stringer(F,x,first-.197,.24,W+.536,.274,limestone,detail)
   stringer(F,x,high-.143,.24,W+.536,.274,limestone,detail)
 }
 // Central bay under the semicircular hood. Construct a solid backing
 // behind the oriel, including the returns where the bay meets the wall.
 const radius=w*.195,hood=eave-.441
 const top=crown(0,hood,radius*2,2.407,detail?17:9)
 F.relief([[-radius,bottom],[radius,bottom],...top.slice().reverse()],.837,-.012,0xcdba91,-37)
 for(let k=0;k<2;k++)oriel(F,first+step*k,1.443,center,step,detail)
 oriel(F,high,1.443,center,eave-high-.032,detail)
 sash(F,0,eave+.032,.876,1.467,1.074,.44,detail,bronze,limestone,2,1,true)
 casing(F,0,bottom,.889,2*radius,hood-bottom,2.407,.205,limestone,detail?17:9)
 for(let i=1;i<top.length;i++){
   F.tube([...top[i-1],.951],[...top[i],.951],.066,under,5)
   if(detail&&i%2===0&&i>1&&i<top.length-1)
     F.disk(top[i][0]*.91,hood+(top[i][1]-hood)*.906,.932,.069,0xe5d2ac,7)
 }
 for(const s of [-1,1]){
   const x=s*radius*.805
   F.box(x,bottom,.932,.305,hood-bottom+.067,.357,0xefe1c2,-37)
   F.box(x,bottom-.063,1.087,.461,.436,.234,stone)
   F.box(x,hood-.338,1.14,.383,.442,.442,limestone)
   medallion(F,x,hood+.037,1.382,.239,detail)
   F.box(x,hood+.171,.998,.232,.831,.177,limestone)
   F.pole(x,hood+.985,.991,.395,.152,.025,stone,6)
 }
 stringer(F,0,bottom+.062,.84,center+.97,.641,stone,detail)
 box(0,bottom-.189,.696,center+.826,.221,1.508,limestone)
}

// Narrow pink house beside the former department store. The centre of
// the upper storey is a blind panel, with a raised cap and pierced parapet.
function pinkHouse(F,w,h,bottom,detail){
 const {panel,box}=F,paint=0xefdcd2
 const dx=w*.307,windowWidth=w*.178,floor=(h-.467-bottom)/3
 for(let level=0;level<3;level++){
   const Y=bottom+level*floor
   const door=level===0
   const low=Y+floor*.171,high=Y+floor*.817
   const cap=level===2
   for(let bay=-1;bay<=1;bay++){
     const x=bay*dx
     if(cap&&bay===0){
       box(0,low-.112,.07,windowWidth+.23,high-low+.213,.149,0xf3ddcc)
       panel(0,low,.148,windowWidth,high-low,0xc98d78,-37,.451,.799)
       for(let s of [-1,1])box(s*(windowWidth*.5-.122),low+.076,.168,.034,high-low-.152,.052,0xe6b8a1)
     }else{
       const y=door&&!bay?Y+.077:low
       sash(F,x,y,.041,windowWidth,high-y,0,detail,porcelain,paint,2,1,true)
     }
     if(!detail)continue
     stringer(F,x,high+.198,.024,windowWidth+.421,.229,paint,true)
     if(cap){
       for(const side of [-1,1]){
         const u=x+side*(windowWidth*.5+.214)
         box(u,low-.11,.118,.117,high-low+.236,.146,paint)
         box(u,high-.126,.122,.184,.236,.216,trim)
         panel(u,low+.118,.196,.03,high-low-.514,0xc9a99a)
       }
     }
   }
   if(level>0)stringer(F,0,Y,.027,w,.214,paint,detail)
 }
 ironwork(F,0,bottom+.01,.074,2.489,.779,detail)
 const parapet=.588
 panel(0,h,.046,w,parapet,0x76504a)
 for(let i=0;i<17;i++){
   const x=(i/16-.5)*(w-.146)
   box(x,h+.014,.119,.149,.554,.245,paint)
   if(detail)box(x,h+.141,.121,.211,.218,.314,0xe9c1ac)
 }
 stringer(F,0,h+parapet,.096,w+.291,.262,trim,detail)
 const Y=h-.053
 const arch=crown(0,Y+.653,2.373,.947,detail?14:7)
 F.relief([[-1.631,Y],[1.631,Y],...arch.slice().reverse()],.349,-.168,0xe6a28e,-37)
 casing(F,0,Y+.137,.381,2.323,.524,.932,.114,trim,12)
 for(let s of [-1,1]){
   const x=s*1.471
   box(x,Y,.341,.359,.763,.425,0xe8c5b7)
   medallion(F,x,Y+.647,.588,.199,detail)
   box(s*(w*.5-.108),h,.07,.224,.985,.365,paint)
   F.pole(s*(w*.5-.108),h+.942,.071,.491,.181,.024,zinc,6)
 }
 medallion(F,0,Y+.641,.402,.414,detail)
 F.pole(0,Y+1.548,.26,.31,.271,.111,stone,9)
 F.pole(0,Y+1.85,.26,.573,.118,.031,zinc,7)
}

// Pale green historic façade with paired central loggias. At the top,
// twelve little arches replace the generic rhythm of six tall windows.
function arcade(F,w,h,bottom,detail){
 const {box,panel}=F
 const frame=0xebece4,paint=0xacbebc,deep=0x7d8f8d
 const attic=h-3.065,floor=(attic-bottom)*.5
 const pitch=(w-.711)/6
 for(let i=0;i<=6;i++){
   const x=pitch*(i-3)
   box(x,bottom,.052,i===2||i===4?.271:.163,attic-bottom,.156,paint,-37)
   if(detail){
     for(let k=0;k<=1;k++){
       const y=bottom+floor*k
       box(x,y+.572,.148,.053,floor-.884,.073,0xc0cac1)
       box(x,y+floor-.222,.126,.234,.184,.221,limestone)
     }
   }
 }
 for(let i=0;i<6;i++){
   const x=pitch*(i-2.5),mid=i===2||i===3
   const W=pitch*(mid?.612:.639)
   for(let level=0;level<2;level++){
     const base=bottom+level*floor
     const y=base+(mid?.324:.626),top=base+floor*(level?.863:.764)
     const b=level?W*.468:0
     sash(F,x,y,.062,W,top-y,b,detail,porcelain,frame,2,1,true)
     if(!detail)continue
     stringer(F,x,y-.111,.026,W+.297,.228,frame,true)
     if(level){
       for(let d of [-1,1])box(x+d*W*.578,top-b-.051,.189,.236,.102,.144,limestone)
       box(x,top-.034,.204,.123,.306,.151,frame)
     }else if(!mid){
       if(i===0||i===5)pediment(F,x,top+.271,.269,W+.473,.431,frame,paint)
       else{
          const path=crown(x,top+.191,W+.331,.345,9)
          F.relief([[x-W*.643,top+.118],[x+W*.643,top+.118],...path.slice().reverse()],.239,.057,paint,-37)
          casing(F,x,top+.11,.259,W+.335,.084,.345,.115,frame)
          stringer(F,x,top+.101,.027,W+.54,.309,limestone,true)
       }
       box(x,y-.437,.092,W+.258,.249,.127,deep)
       panel(x,y-.412,.16,W+.078,.198,0xcbd1c5)
     }
   }
 }
 for(const level of [0,1,2])stringer(F,0,bottom+level*floor-.017,.113,w,.225,frame,detail)
 const span=pitch*2+.201
 for(const sign of [-1,1]){
   const x=sign*(span*.5-.127)
   classicalColumn(F,x,bottom+.201,.596,.317,floor-.201,detail,frame)
   classicalColumn(F,x,bottom+floor+.074,.947,.315,floor-.142,detail,frame)
   box(x,bottom+.036,.272,.429,2*floor,.351,paint,-37)
 }
 // Recessed ornaments on the central pier sit forward of the glazing.
 for(const level of [0,1]){
   const y=bottom+level*floor
   const z=level?.813:.699
   box(0,y+.031,.221,.61,floor-.058,.621,paint,-37)
   classicalColumn(F,0,y+.082,z,.339,floor-.159,detail,frame)
   if(detail){
     medallion(F,0,y+floor*.619,z+.159,.212,true)
     box(0,y+floor*.223,z+.111,.492,.174,.339,limestone)
   }
 }
 const upper=bottom+floor
 ironwork(F,0,upper+.069,.102,span,.921,detail)
 box(0,attic-.244,.557,span+.16,.257,1.169,paint)
 stringer(F,0,attic-.034,.907,span+.309,.422,frame,detail)
 const step=(w-.354)/12
 for(let j=0;j<12;j++){
   const u=(j-5.5)*step,Y=attic+.872,W=step*.758
   panel(u,Y-.453,.131,step-.021,.224,deep)
   sash(F,u,Y,.071,W,1.204,W*.479,detail,0xbec9c2,frame,1,0,true)
   if(detail){
     for(const mid of [-1,1])panel(u+step*mid*.221,Y-.429,.142,.118,.193,0xb5c6c1)
     box(u-step*.5,Y-.182,.161,.102,.938,.181,frame)
     box(u-step*.5,Y+.745,.159,.186,.092,.225,limestone)
   }
 }
 stringer(F,0,attic+.592,.042,w,.216,frame,detail)
}

// The short white façade has two broad semicircular windows at the first
// floor and a narrower pointed gable above three upper axes.
function steppedGable(F,w,h,bottom,detail){
 const {box,panel,relief}=F
 const plaster=0xf5f2e7,tint=0xd6d0bf
 const floor=(h-bottom-.345)/3
 for(let side of [-1,1]){
   sash(F,side*w*.22,bottom+.387,.039,w*.382,floor-.781,w*.178,detail,0x654333,plaster,3,1)
   if(detail)box(side*w*.432,bottom+.171,.121,.179,floor*.62,.202,tint)
 }
 for(let k=1;k<=2;k++){
   const y=bottom+floor*k
   stringer(F,0,y,.077,w,.281,plaster,detail)
   for(let bay=-1;bay<=1;bay++){
     const x=bay*w*.288,W=w*.183
     const Y=y+.656,H=floor*.598
     sash(F,x,Y,.041,W,H,bay===0&&k===2?.527:0,detail,porcelain,plaster,2,1,true)
     if(!detail)continue
     if(k===1&&bay)pediment(F,x,Y+H+.227,.257,W+.366,.606,plaster,tint)
     if(k===1&&!bay)stringer(F,x,Y+H+.193,.079,W+.508,.229,plaster,detail)
     for(const side of [-1,1])box(x+side*W*.603,Y-.363,.12,.081,H+.454,.139,plaster)
   }
 }
 const y=h-.803,p=(a,b)=>[a*w,b+y]
 const left=[p(-.491,0),p(-.491,1.278),p(-.442,1.278),p(-.366,2.241),p(-.331,2.241),p(-.331,3.319),p(-.254,3.319),p(-.193,4.52),p(-.147,4.52),p(-.147,5.921),p(-.078,5.921),p(0,6.278)]
 const apex=[...left,...left.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
 relief(apex,.217,-.262,plaster,-37)
 for(let j=1;j<apex.length;j++){
    const [x0,h0]=apex[j-1],[x1,h1]=apex[j]
    if(h0===h1||Math.abs(x1-x0)>.245)
      F.tube([x0,h0,.237],[x1,h1,.237],.076,stone,4)
 }
 for(let sign of [-1,1]){
   for(const [a,H] of [[.458,1.253],[.296,3.271],[.111,5.872]]){
     const u=w*a*sign
     box(u,y+H-.446,.284,.232,.466,.369,plaster)
     box(u,y+H,.278,.327,.122,.386,tint)
     F.pole(u,y+H+.117,.279,.54,.161,.012,zinc,7)
   }
   if(detail){
     const hood=[[.09,4.299],[.137,3.438],[.249,2.771],[.314,1.771],[.436,.718]]
     for(let j=1;j<hood.length;j++){
       F.tube([sign*w*hood[j-1][0],y+hood[j-1][1],.332],[sign*w*hood[j][0],y+hood[j][1],.332],.116,tint,6)
     }
   }
 }
 sash(F,0,y+.477,.244,1.149,1.993,.575,detail,rail,trim,2,1)
 ironwork(F,0,y+.451,.243,2.283,.683,detail)
 medallion(F,0,y+3.263,.255,.332,detail)
}

export function southHouse(F,w,h,bottom,i,detail){
 if(i===1954)department(F,w,h,bottom,detail)
 else if(i===2702)pinkHouse(F,w,h,bottom,detail)
 else if(i===1955)arcade(F,w,h,bottom,detail)
 else if(i===2720)steppedGable(F,w,h,bottom,detail)
 else return false
 return true
}
