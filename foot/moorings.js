import {clamp} from "../util.js"
// Same local frame and water datum as lemara() in brda.js. The shore
// polygon continues below the vessel and must not let a swimmer inside.
const ux=Math.cos(.3715),uz=Math.sin(.3715),X=111.24,Z=205.47
export function lemara(x,z){
 if(x<107||x>163||z<201||z>229)return null
 const dx=x-X,dz=z-Z,u=dx*ux+dz*uz,v=dz*ux-dx*uz
 const axial=u-clamp(u,2.798,48.68),l=Math.hypot(axial,v)||1e-6
 const depth=2.86-l
 if(depth<-.64)return null
 let top=33.04+(u<6?1.98:u>42.5?1.92:Math.abs(v)<2.21?2.978-.112*Math.abs(v):1.57)
 if(Math.abs(v)<2.034&&[13,38.44,45].some(a=>Math.abs(u-a)<1.785))top=36.912
 return {depth,nx:(axial*ux-v*uz)/l,nz:(axial*uz+v*ux)/l,top}
}

