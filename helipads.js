// Local landing areas. x,z align to the game's road grid, y is the highest
// painted part of the slab. The service building is a hand-built replacement
// for the coarser LoD roof. All distances are for this fictional game.
export function landingSite(id,name,frame,u,v,width,depth,altitude=null,heading=null){
 const [x0,z0,b]=frame,cs=Math.cos(b),sn=Math.sin(b)
 const x=x0+u*cs-v*sn,z=z0+v*cs+u*sn
 const inside=(X,Z,margin=0)=>Math.abs((X-x)*cs+(Z-z)*sn)<width*.5-margin&&Math.abs((Z-z)*cs-(X-x)*sn)<depth*.5-margin
 return {id,name,x,z,b,a:heading??b,width,depth,altitude,inside,
    y:(d,X=x,Z=z)=>altitude??d.drawY(X,Z)+.088}
}
export const pads=[
 landingSite(0,"Szpital Jurasza",[2162,-281,-.255],-53.524,39.485,43.465,35.881,71.589,-1.839),
 landingSite(1,"Lotnisko · EPBY",[-2789.33,3101.81,-.137],0,0,20.36,20.36,null,1.432),
 landingSite(2,"Szpital Wojskowy",[1007.94,-1818.219,-.0188],0,0,28.887,28.88,null,-.02),
 landingSite(3,"Baza LPR",[6805.48,-9486.39,.507],0,0,24.78,24.78,null,-2.636),
 landingSite(4,"EPBY · północ",[-2798.158,3039.67,-.137],0,0,20.36,20.36,null,1.432),
 landingSite(5,"EPBY · południe",[-2780.382,3164.24,-.137],0,0,20.36,20.36,null,1.432),
 landingSite(6,"LPR · 1",[6949.916,-9400.99,.496],0,0,15.28,15.28,null,-1.07),
 landingSite(7,"LPR · 2",[6960.11,-9418.19,.488],0,0,15.67,15.67,null,-1.07),
 landingSite(8,"Bydgoszcz · południe",[2154.634,2800.24,.222],0,0,9.5,8.8,null,.222)
]
export function padAt(x,z,margin=0){
 for(let pad of pads){
  if(Math.abs(x-pad.x)<31&&Math.abs(z-pad.z)<31&&pad.inside(x,z,margin))return pad
 }
 return null
}
export function attachPads(d){
 d.helipads=pads
 for(let pad of pads)if(pad.altitude===null){
   let c=d.at(pad.x,pad.z)
   ;(c.helipads??=[]).push(pad)
 }
}
