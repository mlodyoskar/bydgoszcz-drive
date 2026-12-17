// The nineteenth-century island station between platforms 3 and 4.
// The two pairs of higher pavilions have their own upper lights, dentil
// cornices and parapets. The west annexe is lower and flat roofed.
import {each,openwork,ogee} from "./gdanska-stone.js"
import {stationFrame} from "./station-hall.js"
const plaster=0xfff3d9, ivory=0xfff9ec, sand=0xe6d7bd, shadow=0x9d8a6d, chalk=0xd4c19e,
      oak=0x604536, iron=0x373536, zinc=0x514b45
const body=13.646, tower=16.463,south=-49.158,north=-67.762
function casement(F,x,y,w,h,detail,k=-21){
 F.panel(x,y,.017,w,h,0x444746,k)
 if(!detail)return
 for(let j of [-1,0,1])F.panel(x+.5*w*j,y,.044,.067,h,oak)
 F.panel(x,y+h*.68,.051,w,.087,oak)
 F.box(x,y+h-.056,.067,w+.258,.132,.243,ivory)
 F.box(x,y-.091,.031,w+.187,.091,.239,shadow)
}
function cornice(g,F,w,y,detail,high){
 F.box(0,y-.932,.046,w+.069,.143,.236,sand)
 F.box(0,y-.782,.038,w,.471,.126,plaster)
 ogee(g,F,0,y-.323,.059,w+.132,.321,.329,ivory)
 if(!detail)return
 each(-w*.5,w*.5,Math.round(w/.433),(x,i)=>{
   F.box(x,y-.756,.132,.157,.394,.169,ivory)
 })
 F.box(0,y-.119,.228,w+.143,.062,.386,0xa27d4c,-19)
 if(high){
   F.box(0,y,-.021,w+.118,.427,.33,plaster)
   F.box(0,y+.391,.033,w+.198,.103,.371,ivory)
   for(let s of [-1,1]){
     F.box(s*(w*.5-.266),y-.058,.034,.456,.668,.397,sand)
     F.box(s*(w*.5-.266),y+.579,.036,.321,.251,.317,ivory)
   }
 }
}
function wing(g,F,w,n,detail,high=false){
 let H=high?tower:body
 let S=openwork(g,F,detail),r=w*.5
 each(-r,r,n,(x,i,b)=>{
   let door=(high?i===0:i%5===1)
   let y=door?.226:.881,a=Math.min(1.411,b*.556)
   S.recess(x,y,a,4.104-y,{b:a*.5,frame:oak,depth:.181,edge:.115,shadow:shadow,rim:ivory,columns:2,bar:.066,back:door?-22:-21})
   if(detail){
      F.box(x,y-.111,.036,a+.241,.114,.268,door?chalk:sand)
      if(door){
         F.box(x,y,-.086,a-.092,2.447,.134,oak)
         for(let u of [-1,1])F.panel(x+u*a*.211,.492,.012,a*.333,1.942,0x7b5441)
         F.panel(x,2.827,-.036,a-.178,.068,oak)
      }else{
         F.panel(x,2.132,-.099,a-.099,.067,oak)
      }
   }
 })
 stones(S,r,-1.546,4.917)
 each(-r,r,n,(x,i,b)=>{
   let w=Math.min(high?1.197:1.381,b*.517)
   if(high){
      S.recess(x,5.816,w,2.872,{b:w*.499,frame:oak,depth:.206,edge:.112,rim:ivory,bar:.057,sill:.211})
      S.recess(x,10.261,w,2.526,{b:w*.499,frame:oak,depth:.221,edge:.131,rim:ivory,sill:.261})
      if(detail){
         F.panel(x,9.957,.079,w+.943,.118,0x64564d)
         F.panel(x,5.631,.078,w+.799,.121,zinc)
      }
      for(let s of [-1,1])casement(F,x+s*.403,13.726,.491,1.28,detail,-22)
   }else{
      S.recess(x,5.721,w,2.416,{frame:oak,rim:ivory,bar:.066,edge:.122,depth:.192,sill:.234})
      S.recess(x,10.037,w*.885,2.181,{frame:oak,rim:ivory,bar:.063,edge:.102,depth:.164})
      if(detail){
         F.box(x,8.196,.059,w+.472,.153,.326,ivory)
         F.box(x,12.254,.037,w+.159,.071,.202,sand)
      }
   }
 })
 stones(S,r,4.917,H)
 for(let y of [4.783,9.146])F.box(0,y,.048,w+.142,.15,.273,sand)
 if(high&&detail){
    F.box(0,13.506,.052,w-.688,.146,.244,zinc)
    F.box(0,9.919,.045,w-.525,.133,.237,zinc)
    for(let s of [-1,1])F.box(s*(w*.5-.153),4.936,.031,.298,4.202,.202,ivory)
 }
 cornice(g,F,w,H,detail,high)
}
function stones(S,r,y,Y){S.wall(-r,r,y,Y,plaster)}
function crossWing(g,F,x,w,detail){
 let m=(north+south)*.5,t=south-north,r=w*.5,v=t*.5
 let C=F.compose(x,m)
 let a=5.408
 for(let j=0;j<4;j++){
    let u=j%2?v:r,d=j%2?r:v
    let T=C.compose(0,0,j*Math.PI/2).compose(0,d)
    wing(g,T,2*(u-a),3,detail)
    for(let s of [-1,1])wing(g,T.compose(s*(u-a*.5),0),a,2,detail,true)
    T.box(0,body-.059,-a*.5,2*(u-a),.194,a,0x756c5b)
    T.poly([[-u+a,body+.091,0],[u-a,body+.091,0],[u-a,body+1.431,-2.523],[-u+a,body+1.431,-2.523]],0xb4aea6,-32)
 }
 for(let s of [-1,1])for(let q of [-1,1]){
    let u=s*(r-a*.5),z=q*(v-a*.5)
    // Close both inner returns above the much lower central ridge.
    C.box(u-s*.121,body-.074,z-q*.121,a-.236,tower-body+.094,a-.236,plaster)
    C.box(u,tower-.075,z,a,.183,a,0xa49981,55)
    if(detail){
       C.box(u,tower+.036,z,1.831,.289,1.693,metallic,-32)
       C.box(u,tower+.297,z,2.042,.088,1.861,iron)
    }
 }
 C.box(0,body-.078,0,w-4.883,1.566,t-4.887,0xa8a197,-32)
}
const metallic=0xc4bdb4
function roof(g,F,l,r,detail){
 let w=r-l,m=(r+l)/2
 for(let s of [-1,1]){
   let z=s>0?-51.49:-66.123,a=s>0?0:Math.PI
   let T=F.compose(m,z,a)
   wing(g,T,w,17,detail)
   if(detail){
      for(let u of [-w*.318,0,w*.318]){
         T.pole(u,.172,.158,13.417,.073,.068,0x847668,6)
      }
      T.box(0,13.669,.038,4.159,.641,.392,ivory)
      T.disk(0,14.289,.241,.374,sand,10)
      T.disk(0,14.29,.257,.219,ivory,8)
   }
 }
 F.pitch(m,-66.321,-51.291,w*.501,body-.037,.154,0xb7b4af,-32,4.925,zinc)
 let R=F.compose(m,-58.793,Math.PI*.5)
 R.pitch(0,-w*.501,w*.501,7.416,body+.092,1.868,0xb5b0aa,-32,3.319,zinc)
 for(let x of [-43.929,-30.161,-14.462,-.391]){
   F.box(x,14.673,-59.139,1.436,1.616,1.928,sand)
   F.box(x,16.186,-59.139,1.747,.15,2.12,zinc)
 }
}
function annexe(g,F,detail){
 let m=-80.561,w=20.819,t=south-north
 F.box(m,-1.716,-58.48,w,7.936,t,0xb8b8b2,-32)
 F.box(m,6.136,-58.48,w+.162,.371,t+.221,iron)
 F.box(m+2.691,6.429,-58.451,11.347,.829,8.438,0xbcb9af,-32)
 for(let [x,z,a,d] of [[m,south,0,w],[m,north,Math.PI,w],[m-w*.5,-58.47,Math.PI*.5,t]]){
   let A=F.compose(x,z,a)
   each(-d*.5,d*.5,Math.round(d/1.683),(u,j,w)=>{
      A.panel(u,.31,.152,w-.047,5.586,0x61798a,-22)
      if(detail)A.box(u-w*.5,.191,.157,.057,5.718,.083,iron)
   })
   A.box(0,3.355,.159,d,.071,.086,iron)
 }
}
export function island(g,d,detail){
 let F=stationFrame(g)
 crossWing(g,F,-60.239,20.468,detail)
 crossWing(g,F,16.213,20.656,detail)
 roof(g,F,-50.027,5.903,detail)
 annexe(g,F,detail)
}
