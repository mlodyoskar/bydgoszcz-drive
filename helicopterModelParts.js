import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Preserve the indexed airfoil and cabin surfaces. A separate colour per
// vertex allows small fasteners, enamel panels and instrument needles to
// use the same draw as other parts with the same finish.
const palettes=new WeakMap()
export function palette(source,colors){
 const shared=source.clone()
 shared.vertexColors=true
 shared.color.setRGB(1,1,1)
 for(let m of colors)palettes.set(m,shared)
 return shared
}
export function batch(parent,shadows=true){
 const groups=new Map()
 for(let obj of [...parent.children]){
  if(!obj.isMesh||obj.userData.unique)continue
  obj.updateMatrix()
  const src=obj.material,shared=palettes.get(src)
  const key=shared||src,g=obj.geometry
  const n=g.attributes.position.count
  if(shared){
   let colors=new Float32Array(3*n)
   for(let j=0;j<n;j++)src.color.toArray(colors,3*j)
   g.setAttribute('color',new T.BufferAttribute(colors,3))
  }
  if(!g.index){
   const idx=new Uint16Array(n)
   for(let i=0;i<n;i++)idx[i]=i
   g.setIndex(new T.BufferAttribute(idx,1))
  }
  g.applyMatrix4(obj.matrix)
  const list=groups.get(key)||[]
  list.push(g);groups.set(key,list)
  parent.remove(obj)
 }
 for(let [m,items] of groups){
  const mesh=new T.Mesh(items.length===1?items[0]:mergeGeometries(items),m)
  mesh.castShadow=shadows&&!m.transparent;mesh.receiveShadow=true
  parent.add(mesh)
 }
}
export function flatten(o){
 o.updateMatrix()
 for(let child of [...o.children])if(child.isMesh){
  child.applyMatrix4(o.matrix)
  o.parent.add(child)
 }
}
