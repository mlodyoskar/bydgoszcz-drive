// A 160 m city cell can have hundreds of walls, cars, trees and kerbs.
// Keep only the candidates touching each 16 m walking tile. The 512 m
// window covers the crowd, with bounded memory even after teleports.
const windows=new WeakMap()
export function walkingCell(d,x,z){
 const c=d.at?.(x,z)
 if(c?.i==null||!c.solid||!c.trees)return c
 const i=Math.floor(x/16),j=Math.floor(z/16),key=(i&31)|((j&31)<<5)
 let tiles=windows.get(d)
 if(!tiles)windows.set(d,tiles=new Array(1024))
 const tile=tiles[key]
 // Late street decoration can add parked cars or reindex barriers.
 if(tile&&tile.i===i&&tile.j===j&&tile.source===c&&
    tile.allSolid===c.solid&&tile.ns===c.solid.length&&tile.nc===c.cars.length&&
    tile.trees===c.trees&&tile.nt===c.trees.length&&tile.nl===c.lips?.length&&
    tile.nh===c.houses.length&&tile.nw===c.water.length)return tile
 return tiles[key]=collect(c,i,j)
}

function collect(c,i,j){
 const x=i*16,z=j*16,X=x+16,Z=z+16
 // Only filter by static bounds. Preserve order and live references,
 // including parent tree indices used by felling, repair and network sync.
 const solid=[],lips=[],cars=[],treeOffsets=[],houses=[],water=[]
 function touches(a,b,r){return a>=x-r&&a<=X+r&&b>=z-r&&b<=Z+r}
 function overlaps(o,r){
  const u=o.X??o.x,v=o.Z??o.z
  return Math.max(o.x,u)>=x-r&&Math.min(o.x,u)<=X+r&&
         Math.max(o.z,v)>=z-r&&Math.min(o.z,v)<=Z+r
 }
 for(const o of c.solid)if(overlaps(o,(o.r||.14)+.18))solid.push(o)
 // Include the end overhang and the full lateral blend of d.kerb.
 for(const f of c.lips||[])if(overlaps(f,f.trim+.38))lips.push(f)
 for(const o of c.cars)if(touches(o.x,o.z,2.25/Math.sqrt(o.ux*o.ux+o.uz*o.uz)))cars.push(o)
 const trees=c.trees
 for(let k=0;k<trees.length;k+=3)if(touches(trees[k],trees[k+1],.35))treeOffsets.push(k)
 function inside({bounds:b}){return b[0]<=X&&b[1]<=Z&&b[2]>=x&&b[3]>=z}
 for(const h of c.houses)if(inside(h))houses.push(h)
 for(const a of c.water)if(inside(a))water.push(a)
 return {i,j,source:c,solid,lips,cars,trees,treeOffsets,houses,water,
  allSolid:c.solid,ns:c.solid.length,nc:c.cars.length,nt:trees.length,
  nl:c.lips?.length,nh:c.houses.length,nw:c.water.length}
}
