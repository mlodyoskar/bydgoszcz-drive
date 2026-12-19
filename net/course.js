import {runway} from "../strip.js"

// Shared by race control, player HUD and the 3D gates. Running east leaves
// another 1.3 km of asphalt after the line to slow down or take off.
export const start=126,metres=1000,countdown=5200,timeout=90000
export const finish=start+metres
export const lane=(i,n)=>(i-(n-1)*.5)*Math.min(5.35,(runway.width-9)/Math.max(1,n-1))
export const grid=v=>runway.position(start,v)
export const along=p=>runway.local(p.x,p.z).u-start
export const rankOrder=(a,b)=>(a.result||Infinity)-(b.result||Infinity)||Number(!!a.fault)-Number(!!b.fault)||a.lane-b.lane
