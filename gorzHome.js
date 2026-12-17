import {attachNotableTrees} from './gorzHomeTrees.js'
import {manor,attachManor} from './gorzHomeManor.js'
import {plots} from './gorzHomePlotsData.js'
import {cottage,allotment} from './gorzHomePlots.js'
import {greenhouse} from './gorzHomeGreens.js'
import {inowroclawska} from './gorzHomeVilla.js'
import {hash,rng,clamp} from './util.js'
import {homes} from './gorzHomeSurvey.js'
import {envelope} from './villaEnvelope.js'
import {identifyShop} from './gorzHomeStores.js'
import {urbanType} from './gorzHomeUrban.js'
import {elevation} from './gorzHomeWalls.js'
import {crown} from './gorzHomeRoofs.js'
import {parcel,bind} from './gorzHomeGardens.js'

export function attachGorzHomes(d){bind(d);attachManor(d);attachNotableTrees(d)}
const stucco=[0xf1eddd,0xf4e1b5,0xf2e5c7,0xf4f3ea,0xd4cbbd,0xf5ebd8,0xf8f2e4,0xe9dfbd,0xe5d6c6,0xf4eee2,0xeedbc9,0xcac5be,0xefdfac]
const warm=[0xe7d2ab,0xece1c4,0xd3cdbf,0xddbda1,0xe2d6c2,0xe8cda7,0xdad7d1,0xe6e1d5]
const smoky=[0x3e4345,0x44484c,0x363b3e,0x343632,0x433d3a,0x49474b]
const oak=[0x6a4830,0x84462b,0x655143,0x764d36,0x67452e,0x5c4235]
const individual={
 5915:[0xe8d8ba,0x8c4c34,0xedece3],62518:[0xe2d3b9,0x93492e,0xe9e8dd],
 5908:[0xf9f8f5,0x373c40,0x515656],5931:[0xe4e0d9,0x373c40,0x44494a],
 5940:[0xe6d9bf,0x5b483f,0x654637],5886:[0xeee9db,0x493931,0xf5f2e9],
 5901:[0xf0ebdf,0x574438,0xf5f2ee],5957:[0xf0ede5,0x493a35,0xf0ebe3],
 5958:[0xeee7d9,0x554539,0xd8dcd9],5966:[0xf3edda,0x474343,0xebeae4],
 6263:[0xe5c79e,0x523e33,0xe2d8be],6328:[0xe6dbca,0x54504b,0xf3ece1]
}
function prepare(ctx,rec){
 let {g,d,b,walls,crest}=ctx
 let [form,x,z,pair,entry,party,setback,no,bits]=rec
 let R=rng(hash(pair||b.index,637)),pick=p=>p[Math.floor(R()*p.length)]
 if(plots[b.index])[x,z]=plots[b.index]
 let f=ctx.primary,min=Infinity
 for(let w of walls)if(w.local){
  w.entry=false;w.garage=false;w.street=w.dist<24&&!w.hidden
  const gap=Math.hypot(w.x-x*.1,w.z-z*.1)
  if(gap<min){f=w;min=gap}
 }
 if(!f)return false
 ctx.primary=f;f.entry=true;f.street=true
 ctx.form=form;ctx.no=no;ctx.seed=pair||b.index
 ctx.solar=bits&1;ctx.sides=party||0;ctx.prefer=entry||0
 ctx.depth=setback===undefined?Math.min(f.dist,10):setback*.1
 const service=ctx.service=form<0||form===7,urban=ctx.urban=form===4
 const modern=ctx.contemporary=form===2||form===5
 const glass=ctx.sash=modern?pick([0x473d35,0x383c3e,0xeaded2,0x383d3e]):R()<.22?pick(oak):pick([0xf6f5ef,0xe3e0d5,0xecece8,0xd9d6cb])
 ctx.metal=modern?pick(smoky):ctx.red?pick(oak):pick(smoky)
 ctx.plaster=service?pick(warm):modern?pick([0xfaf8f3,0xece9df,0xf5f1ed,0xe8e5de,0xf5f5ec,0xfffcf8]):pick(urban?warm:stucco)
 if(individual[b.index])[ctx.plaster,ctx.metal,ctx.sash]=individual[b.index]
 ctx.sill=R()<.56?ctx.metal:pick([0xcdc6bc,0xcacbc6,0xaaa79f])
 ctx.baseColor=pick([0xaaa599,0x928e85,0xb7afa4,0x767875,0xa29589,0xb9ae9e])
 ctx.frameColor=modern||urban?0xf9f6ec:pick([0xe3d6c4,0xf6edda,0xf8f7ed,0xe9e4dc])
 ctx.tone=pick([0xc2b3a5,0xd7d3cb,0xcac4b2,0xc9bdad,0xbab9b1])
 ctx.trim=pick([0xc4a283,0x897165,0xcfc8bd,0xaba79f])
 ctx.edge=ctx.red?0x874936:ctx.metal
 ctx.apartment=false
 ctx.shift=R()<.54?1:-1
 ctx.shades=R()<.34
 ctx.rail=(hash(ctx.seed,639)>>>6)%5
 ctx.ground=clamp(d.drawY(f.x,f.z)-g.base,-.52,1.42)
 let h=Math.max(f.eave,Math.min(f.high,b[1]*.1))
 let n=clamp(Math.round(h/3.217),1,4)
 let registered=bits>>1
 if(registered>0&&h/registered>=2.55&&h/registered<3.86)n=registered
 if(service)n=1
 let above=service?.074:urban?.265:clamp(h-n*(modern?3.023:2.913)-.216,.201,ctx.depth<2.926?.612:1.602)
 if(modern&&above>.622)above=.553
 ctx.floor=Math.max(.098,Math.min(h-2.447,ctx.ground+above))
 ctx.storey=clamp((h-ctx.floor-.073)/n,2.411,3.54)
 ctx.levels=n
 ctx.bay=urban?2.865:modern?3.595:3.333
 urbanType(ctx)
 identifyShop(ctx)
 ctx.principal=ctx.depth>1.591
 return true
}
export function gorzHome(g,shade,d,b,detail,f){
 if(b.index===6263){manor(g,d,detail,f);return true}
 const rec=homes[b.index]
 if(!rec||b.pass)return false
 const ctx=envelope(g,d,b,detail,f)
 if(!prepare(ctx,rec))return false
 if(ctx.form===-5){greenhouse(ctx);return true}
 if(ctx.form===-4)cottage(ctx)
 if(!inowroclawska(ctx)){
  for(let w of ctx.walls)elevation(ctx,w)
  crown(ctx)
  if(ctx.hut)allotment(ctx)
 }
 if(b.gorzFronts)parcel(ctx)
 return true
}
