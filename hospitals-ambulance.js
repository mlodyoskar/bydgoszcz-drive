// High-roof medical van. Local +x points to the nose and z to the
// passenger side. Body panels and wheel cutouts share the same arch.
import {lettering} from "./hospitals-type.js"
import {TAU} from "./util.js"
const paint=0xf5df56, yellow=0xf7e05d, dark=0x202325, trim=0x3f454a, blue=0x1746ae, red=0xc61d2d, white=0xebece7
const axles=[-1.865,2.081]
function wheel(g,A,x){
 A.tube([x,.392,-1.041],[x,.392,-.796],.381,0x151514,16)
 A.disk(x,.392,1.043,.381,dark,16)
 A.disk(x,.392,1.046,.241,0x999899,16)
 A.disk(x,.392,1.053,.196,trim,16)
 A.disk(x,.392,1.061,.144,0xbbbaba,12)
 A.disk(x,.392,1.066,.093,0x76767a,10)
 for(let i=0;i<8;i++){
    let t=i*TAU/8
    A.disk(x+.171*Math.cos(t),.392+.171*Math.sin(t),1.061,.023,0xb3b4ba,6)
    A.disk(x+.093*Math.cos(t),.392+.093*Math.sin(t),1.07,.017,dark,5)
 }
}
function crest(A,x,y,z,r){
 A.disk(x,y,z,r,blue,22)
 A.disk(x,y,z+.004,r*.814,white,22)
 let shape=[]
 for(let i=0;i<6;i++)for(let [dr,t] of [[.692,-.29],[.692,.29],[.371,Math.PI/6]]){
    let u=t+i*TAU/6
    shape.push([x+r*dr*Math.sin(u),y+r*dr*Math.cos(u),z+.009])
 }
 A.poly(shape,blue)
 A.panel(x,y-r*.522,z+.013,r*.097,r*1.03,white)
 for(let i=0;i<5;i++){
    let a=t=>[x+r*.15*Math.sin(t*Math.PI*.72),y+r*(.441-t*.159),z+.018]
    A.tube(a(i),a(i+1),r*.042,white,4)
 }
}
function van(g,F,k){
 let shape=[[-3.127,.329],[-3.127,2.37],[-3.082,2.671],[-2.907,2.838],[1.483,2.838],[1.694,2.688],[1.859,2.327],[2.566,1.384],[2.994,1.206],[3.165,1.054],[3.165,.313]]
 for(let x of [...axles].reverse())for(let j=0;j<=12;j++){
    let t=j*Math.PI/12
    shape.push([x+.456*Math.cos(t),.332+.517*Math.sin(t)])
 }
 F.relief(shape,1.008,-1.008,yellow,-25,paint,-25)
 F.box(.021,.337,0,6.21,.442,1.712,dark)
 F.box(.098,.296,0,5.99,.179,1.131,dark)
 F.box(-.497,2.79,0,4.931,.077,1.966,yellow,-25)
 for(let s of [-1,1]){
    let A=s===1?F:F.compose(0,0,Math.PI)
    for(let x of axles)wheel(g,A,x*s)
    const panel=(x,y,z,w,h,m,t=19)=>A.panel(x*s,y,z,w,h,m,t)
    const face=(path,z,c,t=19)=>A.poly(path.map(([x,y])=>[x*s,y,z]),c,t)
    panel(-.292,.531,1.022,2.974,.209,trim)
    panel(-.42,.352,1.028,2.191,.164,0xffffff,k.ambulance)
    panel(-.334,.888,1.023,5.601,.192,red)
    panel(-.515,1.099,1.026,5.214,.172,blue)
    panel(-.673,2.526,1.014,4.835,.148,red)
    panel(.217,1.333,1.032,2.041,.991,dark)
    panel(.214,1.368,1.044,1.946,.912,0x203445,-22)
    face([[1.289,1.315],[1.289,2.316],[1.729,2.308],[2.478,1.349]],1.036,dark)
    face([[1.333,1.371],[1.333,2.263],[1.707,2.253],[2.367,1.384]],1.043,0x293f4b,-22)
    for(let x of [-.854,1.256,2.384]){
       panel(x,1.271,1.051,.016,x===2.384?.227:1.134,0x8e793d)
       if(x!==2.384)panel(x,.745,1.044,.016,.595,0x8e793d)
    }
    for(let x of [1.029,1.478])A.box(s*x,1.157,1.06,.231,.063,.071,dark)
    for(let x of [-2.841,.324,2.831])A.box(x*s,.623,1.037,.117,.061,.041,0xe68c30,-20)
    A.tube([2.191*s,1.509,1.045],[2.164*s,1.573,1.266],.043,dark)
    A.box(2.161*s,1.434,1.273,.139,.357,.182,dark)
    A.disk(.189*s,1.834,1.057,.365,red,20)
    A.disk(.189*s,1.834,1.061,.311,0x263646,20)
    lettering(g,"P",u=>[A.compose(.189*s+u,0),1.643,1.075],.216,.364,red,false,.072)
    crest(A,-1.856*s,1.865,1.028,.393)
    face([[-3.1,2.318],[-2.891,2.232],[-2.821,1.973],[-2.633,1.68],[-2.432,1.459],[-2.106,1.281],[-2.842,1.528],[-3.091,1.834]],1.033,blue)
    face([[-3.104,1.716],[-2.774,1.475],[-2.185,1.299],[-3.101,1.372]],1.034,blue)
    A.box(-3.013*s,.75,1.018,.187,.565,.056,red,-28)
    A.box(-3.013*s,1.019,1.027,.192,.117,.057,white,-27)
    A.box(-2.772*s,2.661,1.017,.279,.119,.047,blue,-25)
    A.box(1.379*s,2.665,1.016,.275,.119,.047,blue,-25)
 }
 // Inclined windshield, grille and light clusters.
 let P=(x,y,z)=>F.P(x,y,z)
 g.quad(P(2.594,1.412,-.921),P(2.594,1.412,.921),P(1.879,2.358,.942),P(1.879,2.358,-.942),-22,0x203643)
 let B=F.compose(3.164,0,-Math.PI/2)
 B.box(0,.307,.017,2.014,.254,.103,trim)
 B.box(0,.674,.011,1.039,.425,.077,dark)
 for(let j=0;j<4;j++)B.panel(0,.717+j*.091,.058,.978,.023,0x9ca1a5)
 B.disk(0,.889,.067,.134,0xbdc1c6,12)
 B.disk(0,.889,.071,.091,dark,12)
 B.panel(0,.431,.073,.491,.117,0xffffff,k.plate)
 for(let s of [-1,1]){
    B.box(.752*s,.812,.009,.415,.216,.127,white,-27)
    B.box(.934*s,.793,.009,.075,.22,.141,0xf5af3e,-25)
    B.box(.677*s,.349,.049,.169,.103,.069,dark)
    B.box(.624*s,1.271,-.266,.147,.05,.058,blue,-25)
    F.box(1.257,2.851,s*.596,.284,.138,.419,blue,-25)
    F.box(-2.861,2.851,s*.769,.233,.123,.316,blue,-25)
 }
 F.box(1.257,2.847,0,.273,.108,.976,white)
 F.box(-.579,2.832,0,1.071,.153,1.109,white)
 for(let j=0;j<6;j++)F.box(-.871+j*.131,2.976,0,.059,.019,.768,trim)
 let R=F.compose(-3.13,0,Math.PI/2)
 R.box(0,.301,.104,2.078,.219,.384,trim)
 R.panel(0,1.011,.023,1.831,.174,blue)
 R.panel(0,.818,.023,1.829,.149,red)
 R.panel(0,2.444,.016,1.721,.211,0xffffff,k.ambulanceRear)
 for(let s of [-1,1]){
    R.panel(.459*s,1.321,.027,.819,1.027,dark)
    R.panel(.459*s,1.366,.043,.763,.939,0x203643,-22)
    R.box(.187*s,1.196,.032,.113,.044,.089,dark)
    R.box(.942*s,.634,.023,.163,.707,.066,red,-28)
    R.box(.942*s,.981,.037,.164,.083,.058,white,-27)
 }
 crest(R,.446,1.855,.063,.329)
 R.disk(-.461,1.866,.067,.324,red,20)
 R.disk(-.461,1.866,.073,.274,0x243546,20)
 lettering(g,"P",u=>[R.compose(-.461+u,0),1.687,.084],.203,.339,red,false,.071)
 R.panel(0,.529,.042,.502,.122,0xffffff,k.plate)
 R.box(0,.451,.052,.026,1.974,.044,0x8c7c34)
}
export function attachVan(d,F,u,v,a){
 let A=F.compose(u,v,a)
 for(let offset of [-.918,.918]){
    let [x,,z]=A.P(-3.098,0,offset),[X,,Z]=A.P(3.106,0,offset)
    d.obstacle({x,z,X,Z,r:.144,kind:"ambulans"})
 }
}
export function ambulance(g,F,d,u,v,a){
 let A=F.compose(u,v,a),[x,,z]=A.P(0,0,0)
 let prev=g.base
 g.base=d.ground(x,z)+.028
 van(g,A,d.hospitalNames)
 g.base=prev
}
