import {frame,lay} from './masonry.js'
import {lettering} from './villaText.js'
import {plaque} from './gorzHomeNumber.js'
import {pavilion,wares,freezer,arcadeShield,condenser,label,crate} from './kossakaShop.js'
import {storefront} from './commercial.js'
import {cafePart} from './cafeFurniture.js'
import {markPart} from './fittings.js'
import {rng,hash,TAU} from './util.js'
const milk=0xf5eee0,metal=0xa9aea8,black=0x2a2928,red=0x992d21,sky=0x82919a,ash=0x57534c,steel=0xa6a5a0,wood=0x87583c,bronze=0xaf8655
const origin=g=>frame(g,-1373,1355,-.443)
const names={5848:rumas,5936:kebab,63138:tortoland,63139:mech}
export function attachKossakaUnits(d){
 const K=origin(null)
 for(const [x,side] of [[183.04,1],[189.88,-1]]){
  const T=K.compose(x,18.188,side*.116)
  cafePart(d,T,"table",.322,.914,.381,"stolik")
  for(const s of [-1,1])cafePart(d,T.compose(.11*s,.613*s),"chair",.248,.876,0,"krzesło")
 }
 for(let [x,z,r,kind,height,fragile] of [[108.003,29.011,.32,"kosz",1.01,"bin"],[537.43,10.431,.247,"donica",.841,"planter"],[547.35,10.214,.247,"donica",.841,"planter"]]){
  const [u,,v]=K.P(x,0,z)
  d.obstacle({x:u,z:v,r,kind,height,fragile})
 }
}
export function kossakaUnits(g,shade,d,b,detail,f){
 const fn=names[b.index]
 if(!fn)return false
 g.drape=null
 fn(g,origin(g),d,detail,f)
 return true
}
function risers(F,x,z,w,start,end,n=3){
 for(let j=0;j<n;j++){
  const y=start+(end-start)*(n-j)/n
  F.box(x,start-.286,z+(j+.5)*.331,w,y-start+.264,.344,0xb0a79b,53)
  F.box(x,y-.027,z+(j+.5)*.331,w+.04,.031,.358,0xcec4b8,53)
  F.box(x,y-.009,z+(j+.968)*.331,w-.107,.018,.019,ash)
 }
}
function down(F,x,z,top,bottom=-.067,m=0x736e68){
 F.tube([x,top,z+.339],[x,top-.315,z+.128],.048,m)
 F.pole(x,bottom+.171,z+.128,top-bottom-.456,.048,.045,m,7)
 for(let y=bottom+.384;y<top-.472;y+=1.542)F.box(x,y,z+.089,.115,.043,.194,ash)
 F.tube([x,bottom+.199,z+.128],[x,bottom+.066,z+.294],.057,m)
}
function vent(F,x,y,z,w,h,m=ash){
 F.box(x,y,z,w,h,.067,black)
 for(let j=0;j<h-.029;j+=.059)F.box(x,y+j,z+.038,w+.033,.033,.038,m)
}
function apron(g,d,F,x,z,X,Z,width,k=50,c=0xfff5e1,y=.043){
 const [u,,v]=F.P(x,0,z),[U,,V]=F.P(X,0,Z)
 const h=g.base,prior=g.drape
 g.base=0;g.drape=null
 lay(g,d,u,v,U,V,width,y,k,c,3.073,.701)
 g.drape=prior;g.base=h
}
function rumas(g,K,d,detail){
 // Two flat-roofed sections with a return behind the older house at 43.
 g.base=69.46
 const R=K.compose(104.33,14.092,Math.PI-.012),cream=0xe6dcc1,forest=0x31534a,orange=0xd4a23e
 const {box}=R
 apron(g,d,K,101.537,13.114,107.902,13.114,2.127)
 apron(g,d,K,109.218,11.757,109.218,35.9,4.024,50,0xe6dfcf,.034)
 pavilion(g,d,R,5.592,9.76,3.498,detail,{paint:cream,frames:0xe9e6d9,trim:0x797869,base:0x7d6859,kind:3,door:-1,number:'43',blind:1,inside:0xafa38c})
 const S=K.compose(102.643,23.767,-.001)
 S.box(0,-.074,6.108,8.984,3.684,12.338,0xd4c8a9,-37)
 S.box(0,-.118,6.123,9.076,1.083,12.387,0x897864,53)
 S.box(0,3.504,6.12,9.222,.212,12.537,ash)
 S.box(0,3.709,6.116,8.997,.071,12.292,0xb9b8ad,53)
 const L=K.compose(107.139,30.032,-Math.PI/2)
 box(0,2.579,.102,5.615,.683,.201,forest)
 box(0,2.545,.21,5.631,.058,.13,orange)
 lettering(g,R,'RUMAS',.06,2.722,.211,.413,milk,.047,0xceae83,-19,2.441)
 for(let i of [-1,1])box(i*2.013,2.919,.225,1.054,.031,.054,orange)
 R.pole(-2.409,.141,.182,2.393,.045,.039,0xdcd9c8,6)
 const D=-1.748
 risers(R,D,.705,1.537,-.243,.202,3)
 if(!detail)return
 arcadeShield(g,R,D,2.377,.028,1.897,1.291,true)
 box(.696,2.684,.006,2.595,.117,.154,milk,-20)
 for(let i=0;i<5;i++){
  const u=-.368+i*.546
  box(u,.583,.028,.474,.498,.017,forest)
  box(u,.61,.039,.434,.369,.012,i%2?0xa75938:0xe1b331)
  R.disk(u,.821,.056,.127,milk,12,19,0,TAU,.092)
  box(u,.697,.065,.297,.036,.009,red)
 }
 wares(R,0,.252,-3.212,4.749,1.988,true,89)
 freezer(R,1.56,.252,-1.873,1.823)
 {
  box(.008,.248,-1.774,1.065,.872,.791,wood,-33)
  box(.008,1.094,-1.774,1.156,.067,.841,steel)
  crate(R,.004,1.156,-1.774,1.061,.709,5)
 }
 for(let x of [-3.822,-1.674,4.218]){
  L.box(x,1.607,.034,1.344,1.136,.129,0x8e856d)
  L.box(x,1.694,.105,1.186,.966,.083,milk)
  L.panel(x,1.756,.158,1.117,.832,0x718082,-21)
  for(let n=-4;n<=4;n++)L.box(x+n*.129,1.693,.21,.019,.972,.031,ash)
  for(let y of [1.731,2.492])L.box(x,y,.213,1.222,.026,.031,ash)
 }
 L.box(2.128,.48,.036,1.678,2.483,.153,0x8e876f)
 L.box(2.128,.544,.138,1.512,2.342,.105,forest)
 for(let i of [-1,1]){
  let x=2.128+i*.369
  L.box(x,.599,.219,.676,2.196,.058,0x516859)
  vent(L,x,.769,.271,.469,.246,0x727963)
 }
 L.box(2.209,1.726,.302,.227,.037,.089,steel)
 L.box(2.11,2.962,.481,2.115,.067,1.067,ash)
 L.box(2.11,3.028,.493,2.155,.044,1.101,steel)
 for(let x of [-5.721,5.79])down(L,x,.087,3.65,.362)
 const T=K.compose(102.629,36.19,0)
 for(let i of [-2.119,1.239])condenser(T,i,2.239,.248,true)
 for(let i of [-2.106,.379,3.463])vent(T,i,1.411,.075,1.072,.583)
 for(let u of [-2.224,.1,3.621]){
  S.pole(u,3.741,8.1,.397,.106,.091,metal,7)
  S.pole(u,4.122,8.1,.098,.163,.124,ash,7)
 }
 for(let i=0;i<6;i++)S.box(-4.491,3.724,1.014+i*1.988,.099,.063,1.472,metal)
 const first=g.count
 const [x,,z]=K.P(108.003,0,29.011),base=d.drawY(x,z)
 K.box(108.003,base-g.base,29.011,.561,.918,.688,forest)
 K.box(108.003,base-g.base+.844,29.011,.693,.123,.719,0x1f392f)
 for(let side of [-.261,.261])K.pole(108.003+side,base-g.base+.161,29.07,.258,.019,.023,steel)
 markPart(g,first,K,108.003,29.011,"bin",null,base)
}
function cafeTable(g,K,d,x,z,side){
 let T=K.compose(x,z,side*.116),[X,,Z]=T.P(0,0,0)
 let first=g.count,base=d.drawY(X,Z)+.029,y=base-g.base
 // Folding chairs stay loose at the counter. Only the crossed legs carry the tabletop.
 for(let j=0;j<5;j++)T.box(0,y+.872,(j-2)*.128,1.369,.042,.118,wood,-33)
 for(let s of [-1,1]){
  T.box(.54*s,y+.806,0,.066,.074,.652,black)
  for(let t of [-1,1])T.tube([.54*s,y+.838,.216*t],[.54*s,y+.022,-.333*t],.023,black)
 }
 markPart(g,first,T,0,0,'table',null,base)
 for(let s of [-1,1]){
  const A=T.compose(.11*s,.613*s,-s*.148+(s>0?0:Math.PI)),start=g.count
  for(let j=0;j<4;j++)A.box(0,y+.473,(j-1.5)*.117,.488,.037,.106,wood,-33)
  for(let a of [-1,1]){
    A.tube([a*.221,y+.007,.272],[a*.221,y+.876,.231],.021,black)
    A.tube([a*.221,y+.007,-.233],[a*.221,y+.512,-.183],.022,black)
  }
  for(let j=0;j<2;j++)A.box(0,y+.649+j*.114,.231,.484,.086,.038,wood,-33)
  markPart(g,start,A,0,0,'chair',null,base)
 }
}
function kebab(g,K,d,detail){
 g.base=69.116
 const R=K.compose(186.13,22.128,Math.PI+.02),graphite=0x343432,cherry=0x982e1f,oat=0xe6bf66
 const {box,poly,pole}=R
 apron(g,d,K,181.09,19.571,191.29,19.571,5.317,50,0xdfd7ca,.039)
 apron(g,d,K,180.54,16.914,180.54,28.28,1.273,53,0xa9a196,.041)
 box(0,-.309,-2.974,9.779,.589,6.042,0x64615d,53)
 box(0,.248,-2.971,9.669,.064,5.925,0xcebb9d,50)
 box(0,.245,-5.854,9.761,2.656,.239,0xc0ad96,-37)
 box(0,.249,-3.663,9.656,2.657,.172,0xb7af9c,-36)
 box(0,2.851,-2.921,9.913,.182,6.293,ash)
 box(0,3.012,-2.944,9.819,.042,6.159,0x928e84,53)
 for(let i of [-1,1]){
   let x=i*4.748
   box(x,.239,-2.91,.261,2.683,5.931,graphite,-32)
   box(i*4.782,.116,-2.939,.213,.439,6.028,0x4f4a42,53)
   box(i*4.427,.189,.016,.617,2.69,.211,graphite)
   box(i*2.612,.228,-.017,3.048,.553,.168,0x4d423a,-33)
   storefront(g,R,i*2.613,.755,-.033,3.047,1.483,detail,{frame:graphite,glass:0x9ca5a6,cols:3,rows:1})
   box(i*.968,.17,.011,.259,2.122,.181,graphite)
   box(i*2.614,.691,.068,3.105,.075,.377,ironDark)
 }
 box(0,.163,-.385,1.946,2.148,.391,black)
 storefront(g,R,0,.278,-.149,1.691,1.97,detail,{frame:graphite,glass:0x7f9193,cols:2,rows:1})
 box(0,.059,.316,2.034,.201,.858,0xb4aea2,53)
 box(0,2.231,.038,9.795,.768,.272,graphite)
 box(0,2.193,.168,9.798,.046,.039,cherry)
 lettering(g,R,'BD',-3.167,2.425,.186,.397,oat,.037,bronze,-19,1.128)
 lettering(g,R,'KING',-1.031,2.402,.187,.46,milk,.047,ash,-19,2.448)
 lettering(g,R,'KEBAB',2.068,2.402,.187,.463,oat,.043,bronze,-19,3.142)
 plaque({g,no:'33',urban:true},R,-4.393,1.779,.127)
 // Small canvas shades shown by the returns just outside the frontage.
 for(let s of [-1,1]){
  let x=2.602*s
  for(let jj=0;jj<9;jj++){
    let left=x-1.648+jj*.366,right=left+.367,t=jj%2?0x782418:cherry
    poly([[left,2.278,.206],[right,2.278,.206],[right,2.194,1.65],[left,2.194,1.65]],t)
    R.panel(left+.182,2.053,1.643,.367,.145,t)
    if(detail)box(left+.181,2.062,1.661,.368,.017,.024,oat)
  }
  for(let side of [-1.57,1.57])R.tube([x+side,2.203,1.643],[x+side,1.73,.174],.022,graphite)
 }
 const Q=R.compose(-4.937,-2.811,Math.PI*.5)
 Q.box(0,.999,.013,4.101,1.258,.123,black)
 lettering(g,Q,'KING KEBAB',0,1.428,.083,.383,oat,.036,bronze,-19,3.544)
 if(!detail)return
 for(let s of [-1,1])box(s*.105,.928,.052,.033,.663,.042,metal,-25)
 // Backlit menu strips, tiled kitchen, beverage coolers and rotisserie.
 for(let i=-3;i<=3;i++){
   let x=i*1.189
   box(x,1.921,-3.51,1.122,.777,.136,graphite)
   R.panel(x,1.982,-3.437,1.041,.633,i%2?0x672c20:0x343433,-19)
   R.disk(x-.209,2.268,-3.427,.193,oat,12)
   R.disk(x-.209,2.268,-3.418,.139,i%2?0x875334:0xb25126,10)
   for(let j=0;j<4;j++)box(x+.262,2.091+j*.103,-3.421,.298+.029*j,.036,.027,milk,-19)
 }
 box(0,.308,-2.054,6.062,.802,.685,wood,-33)
 box(0,1.103,-2.038,6.165,.079,.837,metal,-25)
 for(let j=0;j<10;j++)box(1.857-j*.372,1.18,-2.07,.338,.081,.422,[0xb14f2b,0x709354,0xecc486,0x927c3d][j%4])
 for(let x of [-2.526,2.526]){
   box(x,.321,-2.886,.932,1.537,.526,steel,-25)
   box(x,1.181,-2.544,.863,.614,.214,0xb53515,-19)
   pole(x,1.169,-2.373,.679,.033,.029,steel,8)
   for(let j=0;j<9;j++)pole(x,1.21+j*.058,-2.336,.061,.14+j*.008,.163+j*.007,j%2?0xbe7443:0x7b4024,12)
 }
 for(let x of [-3.883,3.883]){
    box(x,.315,-1.694,1.06,2.106,.833,cherry)
    box(x,.358,-1.235,.932,1.843,.104,0x283237)
    for(let i=0;i<5;i++){
       for(let j=-2;j<3;j++)pole(x+j*.154,.519+i*.323,-1.068,.217,.063,.061,j%2?0x29716c:cherry,7)
       box(x,.491+i*.323,-1.16,.928,.032,.279,milk)
    }
 }
 for(let u of [-3.69,-1.199,1.304,3.653])box(u,2.681,-1.84,1.711,.093,.092,0xffdca2,-20)
 for(let i of [-1,1])down(R,4.788*i,.109,2.787,.08)
 let rear=R.compose(0,-6.038,Math.PI)
 for(let i of [-2.11,-.54])condenser(rear,i,1.946,.223,true)
 pole(2.16,3.038,-5.063,.744,.203,.203,steel,12)
 pole(2.16,3.682,-5.063,.118,.328,.232,metal,12)
 box(2.169,3.196,-4.09,.444,.415,1.716,steel,-25)
 cafeTable(g,K,d,183.04,18.188,1)
 cafeTable(g,K,d,189.88,18.188,-1)
}
const ironDark=0x42413d

function patisserie(F,x,y,z,seed){
 const rand=rng(seed),palette=[0xefe1c0,0x84442f,0xf6ebe1,0xc96b7a,0xecc78d,0xc58978,0xd18d98,0xf9eedc]
 const radius=.145+rand()*.061,tiers=rand()>.73?2:1,base=palette[seed%8],frost=palette[seed*3%8]
 F.pole(x,y,z,.016,radius+.049,radius+.049,0xbfa07a,14)
 y+=.016
 for(let k=0;k<tiers;k++){
  const r=radius*(1-k*.326),height=.107+rand()*.049
  F.pole(x,y,z,height,r,r-.003,base,14)
  F.pole(x,y+.046,z,.012,r+.002,r+.002,frost,14)
  F.pole(x,y+height-.029,z,.034,r+.002,r,frost,14)
  y+=height
 }
 for(let i=0;i<5;i++){
    let alpha=i*TAU/5,R=radius*(tiers>1?.39:.685)
    F.pole(x+Math.cos(alpha)*R,y,z+Math.sin(alpha)*R,.042,.034,.024,i%2?0xb92f37:0x85352c,6)
 }
}
function slopeRoof(F,w,length,y,fall,metal,panel,detail){
 let h=w*.5,near=.144,far=-length-.178,back=y-fall
 F.poly([[-h,y,near],[h,y,near],[h,back,far],[-h,back,far]],panel,53)
 for(let s of [-1,1]){
  let x=s*h
  F.poly([[x,y,near],[x,back,far],[x,back-.416,far],[x,back-.416,near]],metal,-32)
  F.tube([x,y,near],[x,back,far],.045,metal,4)
 }
 F.box(0,y-.229,near,w,.233,.056,metal)
 F.box(0,back-.213,far,w,.222,.059,metal)
 F.tube([-h,back-.116,far-.038],[h,back-.116,far-.038],.071,metal,7)
 if(!detail)return
 for(let j=0;j<w-.41;j+=.632){
  const u=j-h+.247
  F.tube([u,y+.013,near-.058],[u,back+.013,far+.05],.014,0x787777,4)
 }
}
function planter(g,K,d,x,z,seed){
 const [X,,Z]=K.P(x,0,z),base=d.drawY(X,Z)+.052,first=g.count
 const y=base-g.base
 K.pole(x,y,z,.449,.163,.264,0x323539,8)
 K.pole(x,y+.437,z,.048,.282,.276,0x454947,8)
 K.pole(x,y+.483,z,.012,.247,.247,0x43332a,8)
 const R=rng(seed+423)
 for(let i=0;i<24;i++){
   const a=TAU*R(),r=.057+R()*.24,h=.262+R()*.32
   let u=x+Math.sin(a)*r,v=z+Math.cos(a)*r
   K.tube([x,y+.456,z],[u,y+.435+h,v],.019,0x537734,4)
   let c=R()>.4?0x435f2a:0x668247
   for(let j=0;j<2;j++){
    const v1=a-1.773+j*3.14159,q=[u,y+.284+h,v],t=[u+Math.cos(v1)*.201,y+h+.46,v+Math.sin(v1)*.201]
    for(let k of [-1,1])K.poly([q,[u+Math.cos(v1)*.091+Math.sin(v1)*k*.047,y+h+.419,v+Math.sin(v1)*.091-Math.cos(v1)*k*.047],t,[u+Math.cos(v1)*.12,y+h+.479,v+Math.sin(v1)*.12]],c)
   }
   if(i%3===0)for(let k=0;k<4;k++)K.pole(u+Math.cos(k*1.57)*.036,y+.463+h,v+Math.sin(k*1.57)*.036,.068,.017,.041,i%2?0xebd2cf:0x9e4251,6)
 }
 markPart(g,first,K,x,z,'planter',null,base)
}
function tortoland(g,K,d,detail){
 // The southern eave drops by approximately 60 cm. Raised masonry
 // conceals the sheet along the street and both narrow end elevations.
 g.base=71.441
 const F=K.compose(542.251,11.893,Math.PI-.014),{box}=F
 const powder=0xf0dfdc,pink=0xad6068,maroon=0x5d2832,pearl=0xfff5e2
 apron(g,d,K,534.671,10.369,550.711,10.058,3.719,50,0xeaded3,.043)
 box(0,-.697,-2.523,13.592,.999,5.095,0x8c8076,53)
 box(0,.271,-2.524,13.503,.062,5.008,0xece2dd,50)
 box(0,.246,-4.951,13.578,3.108,.226,0xe9ddd5,-37)
 box(0,.247,-3.718,13.454,3.081,.162,0xe6d9cd,-37)
 box(0,3.148,-2.523,13.509,.169,4.804,milk)
 box(0,2.741,-.088,13.668,1.598,.269,powder,-37)
 box(0,4.317,-.085,13.795,.104,.394,0x777771)
 box(0,2.737,.046,13.702,.145,.29,maroon)
 slopeRoof(F.compose(0,-.331),13.402,4.627,4.028,.617,0x817772,0x9b9891,detail)
 for(let s of [-1,1]){
   const A=F.compose(s*6.79,-2.529,-s*Math.PI*.5)
   box(6.676*s,.238,-2.522,.246,3.413,5.084,0xe5dcce,-37)
   box(6.681*s,3.564,-2.476,.272,.766,5.112,powder,-37)
   box(6.684*s,4.268,-2.471,.342,.102,5.216,0x777771)
   A.box(0,.066,.029,5.037,.645,.067,0x79716c,53)
   A.box(0,2.743,.044,5.271,.135,.112,maroon)
   A.box(-s*1.6,1.279,.049,1.469,1.036,.079,0xe4ded7)
   A.panel(-s*1.6,1.363,.11,1.332,.873,sky,-21)
   A.box(-s*1.6,1.367,.135,.059,.893,.039,milk)
   if(detail)down(A,2.34*s,.066,4.298,-.024)
   const x=s*3.431
   box(x,.214,-.054,4.655,.392,.216,maroon)
   box(x,.538,.054,4.754,.089,.323,bronze)
   storefront(g,F,x,.599,-.021,4.625,2.157,detail,{frame:maroon,glass:0xb9b1b2,cols:3,rows:1})
   box(1.002*s,.219,-.033,.247,2.558,.251,powder)
   box(6.293*s,.284,-.029,1.102,2.558,.279,powder,-37)
   box(6.297*s,.302,.093,1.154,.286,.161,maroon)
   for(let j=-4;j<=4;j++)box(6.312*s+j*.094,.651,.151,.039,2.064,.067,0xcca5a0)
   if(detail){
     for(let j=0;j<8;j++){
       let u=s*1.662+s*j*.56
       box(u,2.508,-.146,.364,.194,.053,pink)
       F.poly([[u-.163,2.587,-.123],[u+.163,2.587,-.123],[u,2.332,-.121]],j%2?powder:maroon)
     }
   }
 }
 storefront(g,F,0,.307,-.207,1.747,2.469,detail,{frame:maroon,glass:0xb9b5b2,cols:2,rows:1})
 box(0,-.27,.262,2.124,.586,.917,0xb6aba1,53)
 box(0,-.27,.91,2.283,.437,.392,0x989289,53)
 box(0,-.466,1.278,2.386,.484,.369,0x938b80,53)
 for(let s of [-1,1])box(s*.093,1.07,-.04,.037,.668,.079,bronze,-25)
 plaque({g,no:'34',urban:true},F,6.253,1.913,.212,true)
 lettering(g,F,'TORTOLAND',.12,3.292,.093,.611,maroon,.067,bronze,19,5.701)
 lettering(g,F,'PRACOWNIA CUKIERNICZA',.06,2.957,.082,.182,0x884953,.027,bronze,19,4.59)
 for(let i of [-1,1]){
   const x=i*4.578
   F.disk(x,3.589,.12,.527,maroon,25)
   F.disk(x,3.589,.132,.467,powder,25)
   for(let j=0;j<3;j++)box(x,3.316+j*.132,.144,.605-j*.127,.116,.037,pink)
   box(x,3.702,.152,.025,.134,.024,maroon)
   F.disk(x,3.846,.158,.051,bronze,8)
 }
 if(!detail)return
 // Refrigerated cases and the glass front are on separate depth planes.
 const A=g.panes
 if(A){A.base=g.base;A.drape=null}
 for(let s of [-1,1]){
  let u=s*3.431
  box(u,.327,-1.296,4.412,.482,.907,pink)
  box(u,.808,-1.27,4.452,.064,1.002,pearl)
  for(let k=0;k<2;k++){
    let Y=.875+k*.407
    box(u,Y,-1.252,4.326,.024,.784,0xada293,-25)
    for(let i=0;i<7;i++){
      const X=u+(i-3)*.577
      patisserie(F,X,Y+.025,-1.24,17+11*s+i+k*8)
      box(X,Y+.031,-.894,.152,.064,.017,pearl)
      box(X,Y+.06,-.88,.124,.012,.012,black)
    }
  }
  for(let j of [-2.197,0,2.197])box(u+j,.826,-.76,.034,.868,.045,bronze)
  box(u,1.659,-1.251,4.433,.062,1.038,pearl)
  box(u,1.613,-1.273,4.201,.051,.041,0xffdb9c,-20)
  if(A)A.quad(F.P(u-2.188,.866,-.769),F.P(u+2.188,.866,-.769),F.P(u+2.188,1.655,-.769),F.P(u-2.188,1.655,-.769),19,0xc5c2bc)
  for(let n=0;n<3;n++){
    let x=u+(n-1)*1.422
    F.pole(x,2.548,-1.162,.691,.013,.013,bronze,5)
    F.pole(x,2.367,-1.162,.222,.253,.057,maroon,12)
    F.pole(x,2.332,-1.162,.037,.224,.219,0xffdaa4,12,-20)
    let [X,,Z]=F.P(x,2.33,-1.18)
    ;(g.bulbs??=[]).push({x:X,z:Z,y:g.base+2.348,old:true,radius:1.961,strength:.311})
  }
  box(u,.313,-3.245,4.017,1.022,.712,powder)
  for(let j=0;j<3;j++){
    box(u,1.373+j*.462,-3.206,4.821,.049,.387,bronze)
    for(let i=-3;i<=3;i++)box(u+i*.621,1.424+j*.462,-3.194,.509,.311,.336,i%3?powder:maroon)
  }
 }
 const B=F.compose(0,-5.084,Math.PI)
 for(let x of [-4.477,-3.17])condenser(B,x,2.039,.271,true)
 vent(B,5.113,2.064,.051,1.578,.771)
 for(let x of [-5.673,5.531])down(B,x,.092,3.319,.219)
 F.box(2.07,3.773,-3.231,.879,.808,.704,0xbbada4,53)
 F.box(2.071,4.562,-3.236,1.014,.077,.847,ash)
 for(let i of [-1,1])F.pole(2.066+i*.214,4.623,-3.229,.446,.113,.124,metal,8)
 planter(g,K,d,537.43,10.431,237)
 planter(g,K,d,547.35,10.214,217)
}
export function shutter(F,x,y,z,w,h,detail,m=0x9ca49e){
 const {box}=F
 box(x,y,z,w+.261,h+.173,.138,0x414242)
 box(x,y+.022,z+.071,w,h-.014,.086,m,-32)
 box(x,y+.016,z+.12,w+.027,.087,.048,black)
 for(let s of [-1,1])box(x+w*.5*s,y,z+.146,.089,h+.036,.126,metal)
 if(!detail)return
 const n=Math.max(2,Math.round(h/.417)),l=h/n
 for(let j=1;j<=n;j++){
   box(x,y+j*l-.025,z+.119,w,.026,.067,0x626664)
   box(x,y+j*l+.003,z+.122,w,.013,.072,0xbec5ba)
 }
 for(let s of [-1,-.333,.333,1]){
  const X=x+s*w*.338
  box(X,y+h*.61,z+.148,w*.193,.274,.057,0x32353a)
  F.panel(X,y+h*.61+.03,z+.181,w*.17,.211,0x697980,-21)
 }
 box(x-w*.255,y+.919,z+.192,.286,.042,.083,black)
}
function mech(g,K,d,detail){
 g.base=71.052
 const F=K.compose(521.304,17.777,Math.PI-.051),{box}=F
 apron(g,d,K,516.71,13.853,525.75,13.491,8.48,53,0xbcb8af,.039)
 box(0,-.619,-3.306,8.894,4.719,6.672,0xb8ac96,-37)
 box(0,-.481,-3.309,8.953,1.012,6.799,0x716854,53)
 box(0,3.456,.029,8.913,.687,.135,0x314858)
 box(0,3.402,.103,8.937,.074,.066,0xc0ad67)
 for(let i of [-1,1])shutter(F,i*2.186,.202,.093,3.613,3.014,detail,0xb6bbb4)
 lettering(g,F,'AUTO SERWIS',0,3.62,.107,.323,milk,.043,steel,19,3.872)
 for(let s of [-1,1])down(F,4.293*s,.132,4.163,.041)
 slopeRoof(F,9.102,6.723,4.168,-.714,0x797367,0xe6eee8,detail)
 const B=F.compose(0,-6.624,Math.PI)
 B.box(0,3.831,.002,8.864,1.056,.228,0x9e836f,-37)
 for(let s of [-1,1]){
  const X=F.compose(4.427*s,-3.361,-s*Math.PI/2)
  X.poly([[-3.423*s,4.043,.056],[3.362*s,4.043,.056],[3.362*s,4.86,.056],[-3.423*s,4.164,.056]],0x947d6c,-37)
  if(detail)for(let k=-1;k<=1;k++){
    let u=k*1.691
    X.box(u,2.117,.009,1.426,.988,.136,0x776b5a)
    X.box(u,2.176,.076,1.307,.87,.071,milk)
    X.panel(u,2.226,.119,1.208,.782,sky,-21)
    for(let i of [-.22,.22])X.box(u+i,2.181,.144,.042,.843,.059,milk)
  }
 }
 if(!detail)return
 plaque({g,no:'3',urban:true},F,-4.143,1.983,.133)
 vent(B,2.839,2.524,.128,1.013,.844)
 for(let j=0;j<4;j++)B.pole(-2.772,.558+j*.209,.902,.207,.356,.351,0x2a2928,13,-61)
 for(let j of [-3.34,2.17]){
   B.pole(j,-.13,.492,5.25,.126,.118,metal,9)
   B.pole(j,5.117,.492,.167,.209,.152,ash,9)
 }
}
