import {recordPart} from './fittings.js'

// A window shares its metal frame's break key, but stays in the glazing
// batch. Keep each sheet a plain ABC ACD quad for impact fragmentation.
export function fixtureGlass(g,x,z,kind,panels,tint=0x9eb7ba){
 const panes=g.panes
 if(!panes)return
 const base=panes.base,first=panes.count
 panes.base=g.base
 for(const [a,b,c,d] of panels)panes.quad(a,b,c,d,19,tint)
 const part=recordPart(panes,first,x,z,kind,null,g.base)
 if(part)part.glass=true
 panes.base=base
}
