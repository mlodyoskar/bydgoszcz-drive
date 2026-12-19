import {sides} from "./gorzFlatsShell.js"
import {residences} from "./gorzFlatsData.js"
import {entrance} from "./gorzFlatsLobby.js"

// The plan of the BSM estate places four lobby extensions on the Kossaka
// side and two on the garden wing. Architectural details are reconstructed.
const index=4771, half=1.361, depth=1.694
export function registerLobbies(d){
 const b=d.buildings[index],walls=sides(d,b).list
 const pins=residences[index][4]
 for(const key in pins){
   const [x,z,X,Z]=walls[key],len=Math.hypot(X-x,Z-z)
   const sx=(X-x)/len,sz=(Z-z)/len
   for(const pin of pins[key]){
     const point=(u,r)=>[x+sx*(.1*pin+u)-sz*r,z+sz*(.1*pin+u)+sx*r]
     const edge=([x,z],[X,Z])=>d.obstacle({x,z,X,Z,r:.082,kind:"wiatrołap",height:3.18})
     const a=point(-half+.08,depth-.08),e=point(half-.08,depth-.08)
     edge(a,e);edge(point(-half+.08,.01),a);edge(e,point(half-.08,.01))
   }
 }
}
export function kossakaLobby(f,col,low,top,m,tile){
 const {a,e,u}=col,l=u-half,r=u+half
 const grade=f.ground(u,depth)
 const h=Math.min(top-.214,grade+3.03)
 const wall=f.s.estate.wall,base=f.s.foot
 f.fill(a,e,low,top,m,tile)
 for(const x of [l,r]){
   f.side(x,low,grade+.33,0,depth,base)
   f.side(x,grade+.33,h,0,depth,wall)
 }
 f.lip(l,r,h,0,depth,0x787777)
 const face=Object.create(f)
 face.p=(x,y,v=0)=>f.p(x,y,depth+v)
 face.ground=(x,v=.14)=>f.ground(x,depth+v)
 // The overhanging pitched cover supplies the front canopy.
 face.dist=2
 entrance(face,{...col,a:l,e:r},low,h,m,tile)
 const rim=0x5d5652,roof=0x777a7b
 f.block(l-.052,r+.052,h-.077,h,0,depth+.304,rim,roof,rim)
 const V=depth+.346
 f.g.quad(f.p(l-.092,h+.132,0),f.p(r+.092,h+.132,0),
    f.p(r+.092,h+.026,V),f.p(l-.092,h+.026,V),-32,0xc0bcb5,1.05,1.3)
 f.flat(l-.092,r+.092,h-.094,h+.033,V,0x645d56)
 if(!f.detail)return
 const step=grade+.245
 face.block(l-.02,r+.02,grade-.062,step,0,.625,0x91908a,0xb7b5af,0x6e6862)
 face.block(l-.02,r+.02,grade-.092,grade+.137,.625,.919,0x94918b,0xaaa79f,0x655f57)
 for(const edge of [l+.073,r-.073]){
   for(const v of [.074,.564])face.g.bar(face.p(edge,step,v),face.p(edge,step+.694,v),.018,rim,5)
   face.g.bar(face.p(edge,step+.694,.074),face.p(edge,step+.694,.564),.023,rim,5)
 }
 for(const x of [l-.092,r+.092]){
   f.g.quad(f.p(x,h-.087,0),f.p(x,h+.136,0),f.p(x,h+.033,V),f.p(x,h-.087,V),19,rim)
 }
 // Door light, steel kick plate, slate doormat and grooves in the treads.
 face.block(u-.196,u+.196,h-.225,h-.11,.016,.112,0x605955)
 face.flat(u-.163,u+.163,h-.205,h-.132,.118,0xf0dec1,-19)
 face.lip(u-.547,u+.547,step+.006,.021,.473,0x414341)
 for(let i=0;i<12;i++)face.lip(u-.523+.088*i,u-.507+.088*i,step+.009,.04,.45,0x64635b)
 for(const v of [.52,.578,.817,.875])
   face.lip(l+.093,r-.093,v<.8?step+.005:grade+.142,v,v+.016,0x635f59)
}
