// Inowrocławska. Original parked electric, articulated and older diesel
// buses, built once per model per sector. Local front is towards -Z.
import * as T from 'three'
import {Batch} from './geo.js'
import {frame} from './masonry.js'
import {curtainWall} from './curtain.js'
const PI=Math.PI, black=0x202327, trim=0x171b1f, alloy=0x9ca3a6, white=0xecebe4,
      blue=0x155190, red=0xc51f34, amber=0xe79529, glass=0x243945
const length=k=>k===1?18:k===3?16.5:12
function wheel(g,S,u,detail){
 const n=detail?16:8
 if(!detail){
    S.disk(u,.472,.027,.483,trim,n)
    S.disk(u,.472,.035,.275,alloy,7)
    return
 }
 const P=(r,t,z)=>S.P(u+r*Math.sin(t),.478+r*Math.cos(t),z)
 for(let [r,z,R,Z,c] of [[.476,-.236,.476,-.019,black],[.476,-.019,.447,.014,0x282826],[.299,.014,.252,-.015,alloy]]){
    for(let i=0;i<n;i++){
       let a=i*PI*2/n,b=(i+1)*PI*2/n
       g.quad(P(r,a,z),P(R,a,Z),P(R,b,Z),P(r,b,z),19,c)
    }
 }
 for(let [r,z,c,m] of [[.452,.013,black,16],[.317,.015,0x707475,15],[.287,.017,alloy,15],[.219,.02,0x545a60,14],[.165,.023,0xb0b6b9,12],[.063,.028,0x747879,9]])S.disk(u,.478,z,r,c,m)
 for(let i=0;i<8;i++){
   let t=i*PI/4
   S.disk(u+.187*Math.cos(t),.478+.187*Math.sin(t),.027,.023,0xc0c1ba,5)
 }
 for(let i=0;i<10;i++){
    let t=-.388+(PI+.776)*i/10,T=t+(PI+.776)/10
    let p=(a,r)=>S.P(u+Math.cos(a)*r,.478+Math.sin(a)*r,.024)
    g.quad(p(t,.532),p(t,.575),p(T,.575),p(T,.532),19,0x292c30)
 }
}
// Split painted belt at each wheel. The rubber occupies the actual
// opening, with a second layer of black trim above the arch.
function skirt(g,S,u,U,axles,low,mid,upper,detail){
 const stripe=(a,b,h=.218)=>{
    if(b<a+.001)return
    for(let [y,Y,c] of [[.218,.621,low],[.621,.923,mid],[.923,1.254,upper]]){
       let v=Math.max(h,y)
       if(Y>v)S.panel((a+b)*.5,v,0,b-a,Y-v,c,-25)
    }
 }
 let prev=u
 for(let x of axles){
    if(x<=u||x>=U)continue
    if(detail){
       stripe(prev,x-.552)
       let y=a=>.478+.552*Math.sin(a)
       for(let i=0;i<8;i++){
          let t=PI-i*PI/8,T=t-PI/8,a=x+.552*Math.cos(t),b=x+.552*Math.cos(T)
          // Clip each coloured course at the circular edge.
          for(let [h,H,c] of [[.218,.621,low],[.621,.923,mid],[.923,1.254,upper]]){
             let v=Math.max(h,y(t)),V=Math.max(h,y(T))
             if(v>=H&&V>=H)continue
             if(v>=H||V>=H){
                let split=a+(b-a)*(H-v)/(V-v)
                if(v>=H)g.tri(S.P(split,H),S.P(b,V),S.P(b,H),-25,c)
                else g.tri(S.P(a,v),S.P(split,H),S.P(a,H),-25,c)
             }else g.quad(S.P(a,v),S.P(b,V),S.P(b,H),S.P(a,H),-25,c)
          }
       }
       prev=x+.552
    }
    wheel(g,S,x,detail)
 }
 stripe(prev,U)
}
function side(g,A,h,k,sign,detail,label){
 const electric=!k,art=k===1||k===3,vintage=k===3,front=-h+.258,rear=h-.176
 const low=vintage?0x1b4777:k===2?white:blue,mid=vintage?0xe8a31d:k===2?0x224684:red,
   upper=vintage?0xe8a31d:white,roof=vintage?0xe5d5ad:electric?blue:white
 const S=A.compose(1.245*sign,0,-sign*PI/2)
 const axles=[-h+2.704,-h+(art?8.582:8.621),...(art?[h-3.428]:[])].map(v=>-v*sign).sort((a,b)=>a-b)
 const panes=art?[[front,.777],[1.87,rear]]:[[front,rear]]
 for(let [a,b] of panes){
   let u=sign>0?-b:a,U=sign>0?-a:b,w=U-u,m=(U+u)/2
   skirt(g,S,u,U,axles,low,mid,upper,detail)
   S.panel(m,1.248,0,w,1.4,trim)
   S.panel(m,2.634,0,w,.271,roof,-25)
   let windows=detail?Math.max(3,Math.round(w/1.524)):1
   for(let j=0;j<windows;j++){
      let x=u+(j+.5)*w/windows
      S.panel(x,1.309,.014,w/windows-(detail?.051:0),1.261,(j+k)%4?glass:0x394857,-22,detail?1:6)
      if(!detail)continue
      if(j%3!==1){
         S.panel(x,2.269,.018,w/windows-.019,.033,trim)
         S.panel(x+.192,2.281,.019,.042,.293,trim)
      }
      S.panel(x,.238,.004,.013,.936,0x364659)
      if(j%3===0)S.panel(x+.133,.318,.007,.109,.045,amber)
   }
   if(detail){
     S.panel(m,.194,.008,w,.043,black)
     S.panel(m,2.619,.009,w,.055,black)
     S.panel(m,2.826,.007,w,.046,roof)
     for(let v of [u+.125,U-.125])S.panel(v,2.695,.012,.124,.053,amber)
   }
 }
 if(sign>0){
    for(let v of [-h+1.086,-h+5.491,...(art?[2.998]:[]),h-1.103]){
       let x=-v,w=vintage?1.014:1.298
       S.panel(x,.183,.022,w,2.398,trim)
       if(!detail)continue
       for(let i of [-1,1]){
          let U=x+i*w*.25
          S.panel(U,.366,.029,w*.5-.071,2.028,i>0?0x253844:0x2d3f4b,-22)
          S.panel(U,.986,.036,w*.5-.063,.047,black)
          S.panel(U,.269,.036,w*.5-.061,.08,0x3e474f)
          S.panel(U,2.312,.038,w*.5-.053,.057,black)
          S.panel(x+i*(w*.5-.035),.225,.046,.041,2.354,0x36393f)
       }
       S.panel(x,.194,.046,w,.051,0xadb3ae)
       S.disk(x-w*.5-.071,1.174,.031,.061,0xf5c728,8)
       S.disk(x-w*.5-.071,1.174,.042,.031,0x57b963,7)
    }
    if(detail){
       S.panel(h-3.196,2.171,.036,1.564,.348,black)
       S.panel(h-3.196,2.206,.045,1.417,.263,0xd4c499,label)
    }
 }else if(detail){
    S.panel(h-.847,.613,.023,1.22,.568,black)
    for(let i=0;i<8;i++)S.panel(h-.847,.637+.064*i,.037,1.171,.03,low)
 }
 if(electric&&detail){
    // Narrow green power line and plug on the electric series.
    S.panel(0,1.491,.053,2*h-.622,.023,0x78b744)
    for(let [u,U,y,Y] of [[-2,-1.7,1.491,1.921],[-1.7,-1.353,1.921,1.302],[-1.353,-1.143,1.302,1.491]]){
       S.tube([u,y,.065],[U,Y,.065],.015,0x86c153,4)
    }
 }
 if(!detail)return
 // Long rear-view mirrors swept to the front of the driving position.
 let a=-front*sign
 S.tube([a-.13*sign,2.608,0],[a+.217*sign,2.601,.206],.03,trim)
 S.tube([a+.217*sign,2.601,.206],[a+.33*sign,2.272,.16],.029,trim)
 S.box(a+.313*sign,1.946,.15,.123,.472,.215,black)
}
function cabin(g,A,h){
 const F=A.compose(0,-h,PI),rail=0xc99c39
 // Steering wheel, fare console, padded seat and yellow grab rails are
 // visible behind the sloped laminated windscreen from both directions.
 F.box(0,.962,-.511,2.351,.18,.692,0x3e464d)
 F.box(.567,1.103,-.508,.927,.115,.436,0x2e3337)
 F.box(-.678,1.091,-.631,.855,.074,.491,0x5c6366)
 F.box(.631,.789,-1.341,.572,.248,.588,0x34445b)
 F.box(.631,.927,-1.636,.564,.822,.127,0x4d6374)
 F.box(.631,1.735,-1.624,.39,.247,.155,0x465b6b)
 F.box(.615,1.919,-1.016,1.072,.083,1.864,0x41494d)
 F.box(-.303,1.127,-.659,.257,.337,.119,black)
 F.panel(-.303,1.157,-.59,.208,.271,0x44615d,-22)
 F.box(.132,1.081,-.936,.263,.212,.231,0xbfb5a4)
 F.panel(.132,1.136,-.811,.211,.125,0x384051)
 let p=t=>[.639+.242*Math.cos(t),1.316+.128*Math.sin(t),-.883+.21*Math.sin(t)]
 for(let i=0;i<12;i++){
    let q=p(i*PI/6)
    F.tube(q,p((i+1)*PI/6),.021,trim,5)
    if(i%4===0)F.tube(q,[.639,1.306,-.883],.019,black,4)
 }
 F.tube([.639,1.306,-.883],[.639,1.106,-.467],.053,black,6)
 for(let x of [-1.04,-.298,.091,1.119])F.pole(x,.948,-1.828,1.671,.022,.022,rail,5)
 F.tube([-1.117,2.347,-1.828],[1.176,2.347,-1.828],.034,rail,5)
 F.tube([-.298,1.461,-1.828],[.091,1.461,-1.828],.036,rail,5)
 F.box(-.629,2.198,-.419,.456,.144,.146,trim)
 F.panel(-.629,2.208,-.338,.405,.115,0x536e76,-22)
 F.box(0,2.41,-.494,2.272,.407,.859,trim)
}
function ends(g,A,h,k,detail,label,glazing){
 const electric=!k,vintage=k===3,roof=vintage?0xe5d5ad:electric?blue:white
 for(let front of [true,false]){
   let E=A.compose(0,front?-h:h,front?PI:0),depth=front?.258:.176
   // Curved front cap. The windscreen has a central crown, rounded
   // corners and a small rearward rake towards the roof.
   const rows=front?[
     [.195,.274,-.122,.016,0x383c3d,19],
     [.274,.572,-.023,.024,vintage?blue:white,-25],
     [.572,1.018,.024,.026,vintage?0x16416c:blue,-25],
     [1.018,1.091,.026,.032,trim,19],
     [1.091,2.524,.032,-.023,glass,-22],
     [2.524,2.896,-.023,-.067,trim,19]
   ]:[
     [.197,.455,-.027,0,white,-25],[.455,.754,0,0,blue,-25],
     [.754,1.096,0,0,vintage?0xe8a31d:red,-25],[1.096,1.377,0,-.013,white,-25],
     [1.377,2.651,-.013,-.025,glass,-22],[2.651,2.902,-.025,-.054,roof,-25]
   ]
   const cuts=detail?[[-1.245,-depth],[-1.168,-.089],[-1.081,-.04],[-.526,-.01],[.526,-.01],[1.081,-.04],[1.168,-.089],[1.245,-depth]]:[[-1.245,-depth],[-.981,-.015],[.981,-.015],[1.245,-depth]]
   for(let [y,Y,z,Z,m,t] of rows){
      for(let j=1;j<cuts.length;j++){
         let p=(i,a,b)=>E.P(cuts[i][0],a,cuts[i][1]+(i&&i<cuts.length-1?b:0))
         let pane=glazing&&front&&t===-22
         ;(pane?glazing:g).quad(p(j-1,y,z),p(j,y,z),p(j,Y,Z),p(j-1,Y,Z),t,pane?0x677e89:m)
      }
   }
   for(let s of [-1,1]){
      if(front&&detail&&!vintage){
         E.poly([[s*.666,.336,.054],[s*1.081,.362,.054],[s*1.113,.573,.054],[s*.721,.552,.054]],black)
         E.poly([[s*.666,.344,.064],[s*.711,.342,.064],[s*.769,.526,.064],[s*.71,.536,.064]],0xdfebed,-25)
         E.poly([[s*.715,.546,.069],[s*1.128,.565,.069],[s*1.134,.587,.069],[s*.72,.571,.069]],0xe2e7ec)
         E.poly([[s*.682,.276,.063],[s*1.067,.288,.063],[s*.906,.328,.063],[s*.697,.31,.063]],0x30363d)
      }else E.panel(s*.916,front?.416:.378,.048,front?.389:.221,front?.105:.359,black)
      if(!detail)continue
      for(let i=0;i<3;i++){
         let x=s*(front?.789+i*.129:.927),y=front?.474:.442+i*.109
         E.disk(x,y,.059,.046,i===2?amber:front?0xd4dde3:0xce2434,8,-25)
      }
      E.panel(s*1.092,1.011,.023,.059,1.598,black)
      E.panel(s*.947,2.825,.014,.12,.038,front?white:red)
   }
   E.panel(0,.307,.045,.477,.12,electric?0x8bcfab:white)
   if(!detail)continue
   E.panel(-.217,.311,.049,.043,.114,blue)
   for(let i=0;i<6;i++)E.panel(-.137+i*.057,.337,.056,.021,.063,trim)
   E.panel(0,front?2.54:2.26,.01,front?2.028:1.027,front?.28:.305,0xf4e5cf,label)
   if(front){
      for(let s of [-1,1]){
         let x=s*.05
         E.tube([x,1.043,.078],[x+s*.084,1.884,.091],.016,trim)
         E.tube([x+s*.071,1.345,.115],[x+s*.188,2.382,.077],.022,black)
      }
      E.panel(0,.746,.055,1.145,.017,0x78838a)
      E.disk(0,.793,.065,.132,alloy,12,-25,0,PI*2,.056)
      E.disk(0,.793,.07,.111,blue,12,-25,0,PI*2,.033)
      for(let x of [-1.045,1.045])E.panel(x,1.093,.043,.039,1.391,trim)
      E.disk(-.746,.814,.05,.077,red,9)
      E.panel(-.746,.821,.056,.133,.036,white)
      if(electric){
        E.disk(.896,1.253,.038,.105,0x79ab42,9)
        E.panel(.893,1.259,.047,.152,.036,white)
      }
   }else{
      E.panel(0,1.398,.031,1.872,.068,black)
      E.panel(0,2.628,.031,1.063,.053,red)
      for(let i=0;i<5;i++)E.panel(.598,.837+i*.045,.024,.528,.024,0x503132)
   }
 }
}
function model(g,k,detail,label,glazing){
 const A=frame(g,0,0),h=length(k)/2,art=k===1||k===3
 for(let s of [-1,1])side(g,A,h,k,s,detail,label)
 ends(g,A,h,k,detail,label,glazing)
 if(detail)cabin(g,A,h)
 for(let [a,b] of art?[[-h+.071,.793],[1.858,h-.049]]:[[-h+.071,h-.049]]){
    let w=b-a,z=(a+b)/2
    A.box(0,.214,z,1.933,.116,w-.319,black)
    let wall=detail&&a<0?2.945:.137
    A.box(0,.917,z+wall*.5-.057,2.349,1.126,w-wall,trim)
    A.box(0,2.688,z,2.375,.211,w-.085,k===0?blue:white,-25)
    A.box(0,2.863,z,2.419,.085,w,0xe4e3df,-25)
 }
 if(art){
    A.box(0,.247,1.321,2.307,2.529,1.117,black)
    for(let i=0,n=detail?14:3;i<n;i++){
       let v=.799+1.063*(i+.5)/n
       A.box(0,.27,v,2.46,2.556,.587/n,i%2?0x6a6e71:0x5b5e5e)
    }
 }
 if(!k){
    A.box(0,2.934,0,2.165,.266,9.934,0x2c5982,-25)
    A.box(0,3.151,0,2.171,.117,9.649,0xe6e5dc)
    if(detail)for(let i=0;i<4;i++){
       A.box(0,3.231,-3.18+i*2.117,1.41,.148,1.62,0xabaeaf)
       A.pole(0,3.379,-3.18+i*2.117,.021,.48,.001,0x40474a,12)
    }
 }else if(k!==3){
    A.box(0,2.911,-2.628,1.883,.254,3.253,0xb8bfc1)
    if(detail)for(let x of [-.419,.419])for(let z of [-3.455,-1.793]){
       A.pole(x,3.153,z,.021,.369,.001,0x555b5e,10)
    }
 }
 if(detail){
    A.box(0,2.944,h-1.358,1.032,.073,.648,alloy)
    A.box(0,2.944,-h+1.162,1.032,.073,.648,alloy)
 }
}
function install(group,m,d,k,list,detail){
 const tmp=new Batch(),glazing=detail?new Batch():null
 model(tmp,k,detail,d.gorzLabels.depot,glazing)
 const geo=tmp.build(m.mat,{add(){}},detail).geometry
 const mat=m.mat.clone()
 // Preserve the parallax-corrected city reflection in each vehicle's
 // coordinate frame. The city batch itself never needs this extra matrix.
 mat.onBeforeCompile=shader=>{
    m.mat.onBeforeCompile(shader)
    shader.vertexShader=shader.vertexShader.replace("modelMatrix*vec4(position,1.)","modelMatrix*instanceMatrix*vec4(position,1.)")
 }
 mat.customProgramCacheKey=()=>"mzk-depot-v1"
 let mesh=new T.InstancedMesh(geo,mat,list.length),matrix=new T.Matrix4(),rotation=new T.Euler()
 mesh.name='Górzyskowo · zajezdnia'
 for(let i=0;i<list.length;i++){
    let [x,z,a]=list[i],c=Math.cos(a),s=Math.sin(a),l=length(k)*.298
    const elevation=(u,v)=>d.ground(x+c*u-s*v,z+s*u+c*v)
    let front=elevation(0,-l),rear=elevation(0,l)
    let slope=Math.atan2(front-rear,l*2),cross=Math.atan2(elevation(1,0)-elevation(-1,0),2)
    rotation.set(slope,-a,cross,'YXZ')
    matrix.makeRotationFromEuler(rotation).setPosition(x,(front+rear)*.5+.006,z)
    mesh.setMatrixAt(i,matrix)
 }
 mesh.castShadow=detail
 mesh.receiveShadow=true
 mesh.userData.cleanup=()=>{mesh.dispose();mat.dispose()}
 group.add(mesh)
 if(!glazing)return
 const glass=curtainWall(m)
 glass.vertexShader=glass.vertexShader
    .replace("modelViewMatrix*vec4(position","modelViewMatrix*instanceMatrix*vec4(position")
    .replace("modelMatrix*vec4(position","modelMatrix*instanceMatrix*vec4(position")
    .replace("mat3(modelMatrix)*normal","mat3(modelMatrix*instanceMatrix)*normal")
 let glassGeo=glazing.build(glass,{add(){}},false).geometry
 let windshield=new T.InstancedMesh(glassGeo,glass,list.length)
 windshield.name='Górzyskowo · szyby czołowe'
 windshield.instanceMatrix.array.set(mesh.instanceMatrix.array)
 windshield.userData.cleanup=()=>{windshield.dispose();glass.dispose()}
 group.add(windshield)
}
export function buses(g,d,F,arr,detail){
 const lists=[[],[],[],[]]
 for(let [u,v,t,k] of arr){
    let [x,,z]=F.P(u,0,v),a=F.a+t
    if(g){lists[k].push([x,z,a]);continue}
    // Small oriented colliders keep both ends and the centre in the
    // normal parked-vehicle broad phase, including across chunk seams.
    let ux=Math.sin(a),uz=-Math.cos(a),w=length(k),n=Math.ceil(w/4.5)
    for(let i=0;i<n;i++){
       let p=w*((i+.5)/n-.5),X=x+p*ux,Z=z+p*uz
       let box={x:X,z:Z,ux,uz,stall:true,kind:'autobus',height:3.2,halfLength:w/(2*n),halfWidth:1.25}
       d.cover(X-4,Z-4,X+4,Z+4,c=>c.cars.push(box))
    }
 }
 if(!g)return
 let previous=g.depot
 g.depot=(group,m)=>{
    previous?.(group,m)
    for(let k=0;k<4;k++)if(lists[k].length)install(group,m,d,k,lists[k],detail)
 }
}
