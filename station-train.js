// Two-car EN96A on the straight section of the track by platform 2.
// In the cab frame x is transverse, z points forwards. Section changes
// form the nose, shoulder caps, visor, recessed coupling and roof taper.
import {stationFrame} from "./station-hall.js"
const red=0xde1c27, orange=0xf47218, frost=0xe0e2e4, rim=0x9ca5aa, rubber=0x141820,
   mask=0x333e4b, under=0x32353b, steel=0x626975, white=0xe9f1fb, glass=0x344653
const half=21.415, length=half-.329, centre=1.417, rail=-24.21
const sections=[
 // height, half width, mask half width, bow depth and shoulder setback
 [.136,1.228,.714,.663,1.241],
 [.382,1.313,.759,.47,1.162],
 [.438,1.352,.771,.337,1.219],
 [.503,1.369,.774,.269,1.317],
 [1.223,1.391,.784,.231,1.239],
 [1.307,1.39,.722,.257,1.283],
 [1.372,1.398,.726,.388,1.397],
 [1.502,1.405,.729,.473,1.471],
 [1.864,1.42,.746,.564,1.562],
 [2.209,1.42,.775,.719,1.695],
 [2.327,1.42,.788,.746,1.826],
 [3.169,1.42,.873,1.262,2.371],
 [3.498,1.346,.897,1.496,2.722],
 [3.647,1.299,.906,1.618,2.947],
 [3.864,1.199,.882,1.881,3.319],
 [3.992,1.105,.789,2.167,3.806],
 [4.035,1.039,.754,2.49,4.163]
]
function sample(y){
 let j=1
 while(j<sections.length-1&&sections[j][0]<y)j++
 let a=sections[j-1],b=sections[j],t=(y-a[0])/(b[0]-a[0])
 return a.map((v,k)=>v+(b[k]-v)*t)
}
// The windscreen, lights, wipers and number plates stay flush on the shell.
function surface(x,y,z=.026){
 let [,w,r,d,t]=sample(y)
 let a=Math.abs(x)
 if(a<=r)return [x,y,z-d-.057*(a/r)**2]
 let f=Math.max(.006,1-Math.min(1,(a-r)/(w-r))**2)
 return [x,y,z-d-.057-(t-d-.057)*(1-Math.sqrt(f))]
}
function cab(g,F,K,detail,front){
 let p=(x,y,z)=>F.P(...surface(x,y,z)),u=front?white:0xb12329,beam=front?-27:-28
 for(let side of [-1,1]){
    let prev=null
    let slices=detail?sections.flatMap((p,j)=>j>0&&p[0]-sections[j-1][0]>.171?[sample((p[0]+sections[j-1][0])*.5),p]:[p]):sections
    let n=detail?11:4
    for(let [y,w,r,d,t] of slices){
       let ring=[F.P(0,y,-d),F.P(side*r*.5,y,-d-.01425),F.P(side*r,y,-d-.057)]
       for(let j=1;j<=n;j++){
          let a=j*Math.PI/(2*n)
          ring.push(F.P(side*(r+(w-r)*Math.sin(a)),y,-t+(t-d-.057)*Math.cos(a)))
       }
       // The side returns end at the front bogie cut-out. 
       let end=y<=.503?2.862:y<=1.223?3.019:4.213
       ring.push(F.P(side*w,y,-end))
       if(y===1.223)ring[ring.length-1]=F.P(side*1.42,y,-4.213)
       if(prev){
          for(let j=1;j<ring.length;j++){
             let m=y<=.382?under:y<=.503?red:y<=1.223?(j<=Math.floor(n*.622)+2?rubber:red):
               j<3?mask:j===ring.length-1&&y<3.499?frost:red
             g.quad(prev[j-1],prev[j],ring[j],ring[j-1],-25,m)
          }
       }
       prev=ring
    }
 }
 F.poly([[-1.039,4.035,-4.214],[-1.039,4.035,-4.163],[-.754,4.035,-2.547],[0,4.035,-2.49],[.754,4.035,-2.547],[1.039,4.035,-4.163],[1.039,4.035,-4.214]],steel)
 function panel(a,b,y,Y,m,k=19,o=.024){
   g.quad(p(a,y,o),p(b,y,o),p(b,Y,o),p(a,Y,o),k,m)
 }
 panel(-.739,.739,2.283,3.507,rubber,19,.082)
 panel(-.677,.677,2.346,3.124,glass,-22,.117)
 panel(-.709,.709,3.214,3.472,0xffffff,K.torun,.126)
 if(!detail)return
 panel(-.317,.317,1.812,1.983,0xffffff,K.serial,.076)
 panel(-.298,.298,1.996,2.114,0xffffff,K.reg,.065)
 panel(-.182,.182,1.593,1.746,0xffffff,K.railname,.091)
 function oval(x,y,r,h,m,k,z){
    let A=p(x,y,z),B=p(x+r,y,z)
    for(let j=1;j<=11;j++){
       let a=j*Math.PI*2/11,C=p(x+r*Math.cos(a),y+h*Math.sin(a),z)
       g.tri(A,B,C,k,m)
       B=C
    }
 }
 oval(0,3.656,.162,.109,rubber,19,.056)
 oval(0,3.659,.131,.091,front?white:steel,front?-27:19,.069)
 for(let s of [-1,1]){
    let a=s*.524
    panel(a-.153,a+.153,1.418,1.673,under,19,.066)
    oval(a,1.552,.115,.118,rubber,19,.083)
    oval(a,1.547,.083,.086,u,beam,.104)
    let T=[[.893,1.864],[1.061,1.967],[1.229,2.021],[1.175,1.822],[1.095,1.723],[.985,1.728],[.906,1.779]]
    for(let j=0,i=T.length-1;j<T.length;i=j++){
       g.tri(p(1.039*s,1.832,.073),p(T[i][0]*s,T[i][1],.059),p(T[j][0]*s,T[j][1],.059),-25,mask)
    }
    oval(s*1.058,1.844,.095,.091,front?rim:u,front?19:beam,.089)
    F.tube(surface(.351*s,2.331,.151),surface(.61*s,2.548,.146),.019,rubber,4)
    F.tube(surface(.61*s,2.417,.156),surface(.693*s,3.029,.146),.023,rubber,4)
    for(let j=0;j<7;j++){
       let y=.539+j*.091
       for(let a of [.533,.807]){
          let l=a*s,r=(a+.274)*s
          g.quad(p(l,y,.074),p(r,y,.074),p(r,y+.037,.074),p(l,y+.037,.074),19,under)
          g.quad(p(l,y+.037,.074),p(r,y+.037,.074),p(r,y+.037,.007),p(l,y+.037,.007),19,steel)
       }
    }
    F.box(.488*s,.481,-.221,.056,.758,.173,steel)
    F.tube([.49*s,.944,-.026],[.235*s,.936,-.228],.041,steel,4)
 }
 // Scharfenberg coupling, twin sockets, control lines and cover.
 F.box(0,.554,-.185,.758,.496,.323,steel)
 F.box(0,1.025,-.155,.593,.098,.253,rim)
 F.box(0,1.084,-.116,.467,.043,.125,under)
 for(let s of [-1,1]){
    F.disk(.173*s,.79,-.014,.166,rim,12)
    F.disk(.173*s,.789,.003,.138,rubber,12)
    F.disk(.176*s,.787,.011,s>0?.06:.091,under,10)
    F.box(s*.157,1.047,-.019,.089,.056,.048,0xe68c27)
 }
 F.tube([-.171,.789,-.011],[-.171,.789,.115],.091,under,10)
 F.disk(-.171,.789,.119,.091,under,11)
 F.tube([.159,.574,.004],[.369,.37,.11],.026,rubber,5)
 F.tube([-.086,.592,-.006],[-.339,.521,-.043],.034,rubber,5)
 F.box(0,2.171,-.631,.114,.079,.157,rim)
 F.disk(0,2.193,-.548,.035,rubber,7)
}
function sideWindows(F,s,K,detail){
 let R=F.compose(s*1.42,0,-s*Math.PI*.5)
 function pane(u,y,w,h,opening=false){
   let x=u*s
   R.panel(x,y,.017,w,h,rubber)
   R.panel(x,y+.046,.039,w-.086,h-.091,glass,opening?-22:-21)
   if(detail){
       R.panel(x,y+h-.056,.057,w-.062,.031,rim)
       if(opening)R.panel(x,y+h*.734,.064,w-.081,.057,rubber)
   }
 }
 // The low-floor windows drop in height below the raised end section.
 for(let [x,y,w,h] of [[5.294,1.976,.551,1.094],[6.536,1.976,1.654,1.094],[10.911,1.369,1.627,1.107],[12.691,1.369,1.616,1.107],[14.481,1.369,1.652,1.107],[16.321,1.369,1.575,1.107],[18.114,1.369,1.619,1.107],[20.038,1.974,1.629,1.096]]){
   pane(x,y,w,h,x>15.9&&x<18)
 }
 // Driver side glazing, a tapered red shoulder and a matching orange sweep.
 let p=(path,z,m,k=19)=>R.poly(path.map(([x,y])=>[x*s,y,z]),m,k)
 p([[1.933,2.117],[2.292,2.891],[3.166,3.124],[4.245,3.171],[4.347,2.213],[4.216,1.964],[2.113,1.974]],.023,rubber)
 p([[2.087,2.166],[2.375,2.853],[3.013,3.037],[4.153,3.069],[4.209,2.172],[4.12,2.052],[2.167,2.067]],.048,glass,-22)
 p([[3.566,1.091],[4.212,1.987],[4.684,1.088]],.017,orange,-25)
 p([[3.774,3.178],[4.216,3.379],[4.583,3.382],[4.24,2.024]],.014,red,-25)
 if(!detail)return
 R.panel(3.039*s,2.04,.071,.043,1.024,rubber)
 R.box(4.107*s,3.001,.101,.084,.093,.239,steel)
 R.box(4.146*s,2.913,.187,.178,.168,.138,rubber)
 R.panel(4.741*s,2.836,.068,.236,.253,0xffffff,K.tor2)
 R.panel(9.611*s,2.67,.074,.322,.314,0xffffff,K.tor2)
 R.panel(10.941*s,2.785,.083,.941,.219,0xffffff,K.torun)
 R.panel(14.525*s,.721,.037,2.143,.151,0xffffff,K.reg)
 // Sheets slide past the body. The rubber edges and window recesses protrude.
 let u=8.536*s
 R.box(u,.727,.025,1.613,2.557,.076,rubber)
 R.box(u,.752,.078,1.529,2.491,.058,frost,-25)
 for(let q of [-1,1]){
    let v=u+.383*q
    R.panel(v,1.313,.113,.491,1.653,rubber)
    R.panel(v,1.356,.126,.42,1.57,glass,-22)
    R.disk(u+.667*q,1.571,.134,.043,0x71a44a,7,-19)
 }
 R.panel(u,.749,.131,.028,2.496,rubber)
 R.box(u,.73,.11,1.598,.054,.186,steel)
 R.box(u,.749,.171,1.53,.042,.113,0xe3aa38)
}
function coach(g,F,K,detail){
 let a=4.213,b=length,m=(a+b)*.5
 for(let s of [-1,1]){
   let p=(x,y,z)=>F.P(s*x,y,-z)
   for(let [[x,y],[X,Y],c] of [
       [[1.373,.484],[1.405,.757],under],
       [[1.405,.757],[1.42,1.036],rim],
       [[1.42,1.036],[1.42,1.116],frost],
       [[1.42,1.116],[1.42,1.933],orange],
       [[1.42,1.933],[1.42,2.021],rim],
       [[1.42,2.021],[1.42,3.169],red],
       [[1.42,3.169],[1.346,3.498],red],
       [[1.346,3.498],[1.199,3.864],frost],
       [[1.199,3.864],[1.105,3.992],rim],
       [[1.105,3.992],[1.039,4.035],red],
       [[1.039,4.035],[0,4.035],steel]
   ]){
      let l=Y<1.104?6.789:a,r=Y<1.104?19.493:b
      g.quad(p(x,y,l),p(x,y,r),p(X,Y,r),p(X,Y,l),-25,c)
   }
   sideWindows(F,s,K,detail)
 }
 F.box(0,.388,-13.141,2.629,.789,12.703,under)
 F.box(0,.963,-11.721,2.679,.237,18.729,under)
 F.box(0,.749,-b,2.692,2.758,.082,steel)
 if(!detail)return
 for(let x of [-.974,.974])F.box(x,4.042,-m,.068,.076,b-a,steel)
 for(let u of [5.347,8.48,12.172,18.781]){
   F.box(0,4.013,-u,1.586,.248,2.392,rim,-32)
   for(let s of [-1,1]){
      F.box(s*.683,4.263,-u,.147,.031,2.172,steel)
      F.box(s*.529,4.265,-u,.093,.027,2.176,mask)
   }
   for(let j=0;j<7;j++)F.box(0,4.247,-u+.796-j*.273,.762,.049,.104,steel)
 }
}
// Running gear with three bogies including the shared axle pair.
function bogie(F,x,detail){
 F.box(0,.416,x,1.279,.657,3.164,under)
 for(let i of [-1,1]){
    let y=x+i*1.177
    F.tube([-.946,.441,y],[.946,.441,y],.103,rubber,7)
    for(let s of [-1,1]){
       let R=F.compose(.713*s,y,-s*Math.PI*.5)
       R.tube([0,.439,-.063],[0,.439,.069],.431,rubber,detail?14:7)
       R.disk(0,.44,.073,.424,steel,detail?14:7)
       if(detail){
          R.disk(0,.438,.092,.331,under,10)
          R.disk(0,.441,.098,.144,rim,9)
          R.box(0,.318,.304,.444,.228,.226,steel)
          R.disk(0,.431,.426,.089,under,9)
          R.disk(0,.431,.437,.048,rim,7)
          R.tube([-.42,.727,.291],[.107,.436,.291],.064,rim,5)
          R.box(0,.691,.332,.585,.157,.123,steel)
          for(let j=-1;j<2;j++)R.panel(j*.196,.742,.402,.109,.041,rim)
       }
    }
 }
 for(let s of [-1,1]){
    F.box(1.068*s,.613,x,.193,.227,3.028,under)
    if(!detail)continue
    let C=F.compose(1.129*s,x,-s*Math.PI*.5)
    C.box(0,.513,.043,.753,.166,.126,steel)
    for(let i of [-1,1]){
       C.tube([.821*i,.711,.094],[.279*i,.483,.121],.049,rim,5)
       C.tube([.663*i,.835,.078],[.386*i,.498,.102],.058,steel,4)
       for(let j=0;j<4;j++)C.pole(i*.674,.668+j*.067,.124,.046,.09,.09,rim,6)
    }
 }
}
function pantograph(F,y){
 for(let s of [-1,1]){
    for(let t of [-1,1]){
       F.pole(s*.473,4.021,t*.711,.211,.079,.084,under,5)
    }
    F.box(s*.431,4.199,0,.088,.084,1.884,steel)
    F.tube([s*.304,4.244,-.623],[s*.246,5.291,1.015],.051,rubber,5)
    F.tube([s*.246,5.291,1.015],[s*.472,y-.085,-.322],.039,steel,5)
    F.tube([s*.246,5.143,.914],[s*.456,y-.111,-.389],.023,under,4)
    F.tube([s*.262,4.303,-.281],[s*.271,5.028,.721],.028,rubber,4)
    F.tube([-.859,y-.021,-.327+s*.161],[.859,y-.021,-.327+s*.161],.029,rubber,4)
    F.tube([s*.871,y-.032,-.337],[s*1.041,y-.244,-.337],.024,steel,4)
 }
 F.box(0,y-.103,-.336,1.461,.056,.412,under)
}
export function attachTrain(d){
 let F=stationFrame(null)
 const segment=(u,v,U,V,r)=>{
    let [x,,z]=F.P(centre+u,0,rail+v),[X,,Z]=F.P(centre+U,0,rail+V)
    d.obstacle({x,z,X,Z,r,kind:"pociąg"})
 }
 for(let s of [-1,1]){
    segment(-half+1.246,s*1.383,half-1.246,s*1.383,.053)
    segment(s*(half-.362),-.881,s*(half-.362),.881,.122)
    for(let t of [-1,1])segment(s*(half-1.241),t*1.383,s*(half-.362),t*.881,.085)
 }
}
export function localTrain(g,d,detail,shade){
 let F=stationFrame(g).compose(centre,rail,-Math.PI*.5),K=d.stationSigns||{}
 let [x,,z]=F.P(0,0,0),saved=g.base
 g.base=d.trackHeight(x,z)+.035
 for(let s of [-1,1]){
   let A=F.compose(0,half*s,s>0?0:Math.PI)
   cab(g,A,K,detail,s>0)
   coach(g,A,K,detail)
   bogie(F,(half-4.841)*s,detail)
 }
 bogie(F,0,detail)
 F.box(0,.756,0,2.467,3.159,.733,rubber)
 if(detail){
    for(let i=-2;i<=2;i++)F.box(0,.754,i*.133,2.592,3.249,.063,under)
    pantograph(F.compose(0,-5.572),saved+5.813-g.base)
    if(shade&&shade!==g)for(let i=-19.03;i<20;i+=2.119){
       shade.quad(F.P(-2.024,.059,i-2.42),F.P(2.024,.059,i-2.42),F.P(2.024,.059,i+2.42),F.P(-2.024,.059,i+2.42))
    }
 }
 g.base=saved
}
