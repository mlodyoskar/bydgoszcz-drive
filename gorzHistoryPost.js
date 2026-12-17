// FUP Bydgoszcz 21 at Kcyńska 44 occupies the street corner. The
// underlying flats, roof mesh, balconies and lobby remain the residences
// layer's own building. This is a ground-floor fit-out around the survey.
import {frame} from './masonry.js'
import {each} from './gdanska-stone.js'
import {lettering} from './hospitals-type.js'
import {line,underside,paving} from './gorzHistoryLot.js'
import {overhead} from './gorzHistoryMzkYard.js'
const office=g=>frame(g,-1828,924,1.14794-Math.PI/2)
const red=0xc51e2c,black=0x342e2a,white=0xf5ebd6,brass=0xc69654,ivory=0xe6ded0,yellow=0xffd236
export function attachPostOffice(d){
 let A=office(null)
 line(d,A,1.411,17.886,5.104,17.862,.413,'wejście')
 line(d,A,5.381,17.904,7.144,15.913,.213,'wejście')
 overhead(d,A,1.262,17.397,5.362,18.783,70.16,2.552,2.898)
}
function emblem(A,x,y,z,w){
 const pts=[
    [-.466,.002],[-.377,-.035],[-.224,-.033],[-.057,.05],[-.025,.198],[-.111,.243],[.062,.269],
    [.015,.099],[.027,-.081],[.098,-.144],[.248,-.132],[.391,-.025],[.487,.051],[.419,-.083],[.278,-.216],
    [.171,-.257],[.044,-.252],[-.169,-.15],[-.291,-.104],[-.496,-.091]
 ]
 A.relief(pts.map(([u,v])=>[x+u*w,y+v*w]),z,z-.026,yellow)
 for(let s of [-1,1])A.disk(x+s*w*.196,y+(.032-.056*s)*w,z+.004,w*.081,yellow,9)
}
function shopfront(g,A,w,n,detail,door=false,label=null){
 A.box(w*.5,-.285,.055,w,3.012,.258,ivory,-37)
 let a=.117
 each(a,w-a,n,(x,i,b)=>{
    let entry=door&&i===1,y=entry?.081:.338
    if(!detail){
       A.box(x,y,.192,b+.006,2.423-y,.054,brass)
       A.panel(x,y+.103,.227,b-.105,2.258-y,0x334b56,-22)
       return
    }
    const l=x-b*.5,r=x+b*.5
    for(let u of [l,r])A.box(u,y,.19,.065,2.423-y,.113,brass)
    A.box(x,y,.185,b,.091,.119,brass)
    A.box(x,2.362,.194,b,.064,.109,brass)
    // Shallow indoor display. The outer glazier, parcel ledge and
    // shelves behind it move against one another as the camera passes.
    A.panel(x,y+.037,.189,b-.053,2.381-y,entry?0x554634:0x786043)
    if(!entry)for(let j=0;j<3;j++){
       let v=.666+.398*j
       A.box(x,v,.219,b-.079,.058,.042,0x9a7848)
       for(let p=0;p<3;p++){
          let U=x+b*(p-1)*.311,H=.26-.079*Math.cos(p*21+j)
          A.box(U,v+.057,.213,b*.264,H,.033,[0xb78a45,0x967547,0xad7555][(p+j)%3])
          A.panel(U,v+.118,.234,b*.135,.077,white)
       }
    }
    if(entry)A.panel(x,.151,.208,b-.159,.88,0x67594b)
    if(g.panes)g.panes.quad(A.P(l+.033,y+.069,.271),A.P(r-.033,y+.069,.271),A.P(r-.033,2.381,.271),A.P(l+.033,2.381,.271),19,0x354956)
    else A.panel(x,y+.103,.271,b-.094,2.258-y,0x334b56,-22)
    A.panel(x,1.891,.278,b-.101,.458,0x586776,-21)
    A.panel(x,1.831,.287,b,.064,brass)
    A.panel(x,1.019,.286,b,.071,brass)
    if(!entry)A.panel(x,y+.11,.288,b-.114,.304,0x8c8173)
    if(entry){
       A.box(x+b*.314,1.037,.327,.037,.419,.107,brass)
       A.panel(x,1.461,.298,.344,.167,0xffffff,label)
       A.box(x,2.349,.236,.506,.063,.072,black)
    }else if(i===2){
       A.panel(x,1.151,.291,.651,.538,red)
       A.panel(x,1.176,.301,.642,.227,white)
       emblem(A,x,1.545,.32,.361)
    }
 })
 A.box(w*.5,2.487,.186,w,.197,.173,0xb6aca1)
}
function apartmentWindow(A,x,y,detail){
 let w=1.469
 A.box(x,y,.053,w+.317,1.657,.126,0xb8a894,-37)
 A.panel(x,y+.086,.121,w,1.481,ivory)
 A.panel(x,y+.16,.137,w-.121,1.331,0x48576a,-21,2)
 if(!detail)return
 for(let s of [-1,1])A.box(x+s*.751,y+.048,.139,.108,1.537,.162,0xe3d6c3)
 A.box(x,y,.144,w+.299,.092,.225,0xb8b3a5)
 A.box(x,y+1.57,.142,w+.243,.089,.147,0xe0d5c3)
 A.box(x,y+.147,.151,.057,1.391,.045,ivory)
}
export function postOfficeKcynska(g,d,detail){
 let A=office(g),B=A.compose(1.379,17.639,-.025),C=A.compose(5.292,17.997,-.8529)
 let s=d.gorzLabels,glass=g.panes?.base
 if(g.panes)g.panes.base=g.base
 // Each advancing party wall has a different roof height. The window
 // centres follow the two infilled storeys of the stepped street return.
 let W=A.compose(0,16.567,-.013)
 for(let [x,y] of [[-7.718,5.027],[-4.67,5.027],[-1.364,5.027],[-4.67,8.088],[-1.364,8.088]])apartmentWindow(W,x,y,detail)
 for(let [a,b,y] of [[-11.925,-9.327,4.765],[-9.327,-6.084,7.427],[-6.084,1.364,10.996]]){
   W.box((a+b)*.5,y-.162,.077,b-a,.126,.206,0xa69e90)
 }
 // Return fitted around the angular bay. The nearest point of the
 // diagonal to the amenity marker is below its first balcony.
 shopfront(g,B,3.762,3,detail,true,d.gorzLabels.enter)
 shopfront(g,C,3.694,3,detail)
 if(g.panes)g.panes.base=glass
 B.box(1.932,2.653,.448,4.039,.137,1.224,ivory,-37)
 underside(g,B,1.932,2.654,.447,4.039,1.219,0xb5ab96)
 B.box(1.934,2.458,1.088,4.104,.591,.161,red)
 emblem(B,.523,2.739,1.196,.853)
 lettering(g,'POCZTA POLSKA',x=>[B.compose(x+2.493,0),2.61,1.205],2.722,.269,white,detail,.058,35,-19)
 C.box(1.239,2.472,.257,2.46,.457,.087,red)
 C.panel(1.239,2.48,.315,2.411,.434,0xffffff,s.post)
 A.box(1.275,-.241,17.119,.303,3.026,1.219,0xcac0b4)
 let P=A.compose(1.115,17.373,Math.PI*.5)
 P.panel(0,2.097,.099,.621,.454,0xffffff,s.fortyfour)
 if(!detail)return
 for(let x of [.141,3.713])B.pole(x,-.238,.934,2.947,.095,.095,ivory,9)
 for(let x of [.688,2.768]){
    B.box(x,2.591,.718,.227,.072,.149,0xffe6c1,-19)
    underside(g,B,x,2.589,.718,.221,.143,0xffd69a)
 }
 // Red cast drop box, sloped rain hood, letter slot, lock and collection card.
 let D=W.compose(.716,.098)
 D.box(0,.239,-.031,.904,2.235,.187,0xd4c9b8)
 D.box(0,.721,.237,.746,1.01,.389,0xbb1724)
 D.box(0,1.684,.259,.788,.101,.406,red)
 D.panel(0,1.488,.442,.552,.086,black)
 D.box(0,1.572,.478,.646,.041,.115,red)
 D.panel(0,1.006,.442,.296,.203,white)
 for(let i=0;i<4;i++)D.panel(0,1.032+.046*i,.452,.236,.014,black)
 D.disk(.233,1.343,.451,.023,0xbdac87,8)
 emblem(D,0,1.346,.459,.364)
 D.panel(0,1.879,.132,.793,.419,0xffffff,s.fup)
 // Kerb-free, shallow paved approach to the entrance. Leave the line of
 // sight and turning path on the public street clear.
 paving(g,d,A,3.16,17.761,3.111,21.904,3.971,50,0xcdc6ba,.08)
 for(let j=0;j<7;j++)paving(g,d,A,2.942+j*.063,19.147,2.942+j*.063,21.494,.029,19,0xe0ce84,.095)
}
