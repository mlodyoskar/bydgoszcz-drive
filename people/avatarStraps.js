import * as T from "three"

// Sewn webbing follows the curved chest and the tops of the shoulders.
// Stitch borders, locking buckles and the waist band share one draw call.
let shared
function makeHarness(){
 const pos=[],col=[],tone=new T.Color()
 const point=(p,c)=>{pos.push(...p);tone.set(c);col.push(tone.r,tone.g,tone.b)}
 function quad(a,b,c,d,colour){
  for(const v of [a,b,c,a,c,d])point(v,colour)
 }
 function band(path,axis,w,shade,trim){
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   const at=(p,t)=>p.map((x,j)=>x+axis[j]*t*w)
   for(const [a0,b0,color] of [[-1,-.815,trim],[-.815,.815,shade],[.815,1,trim]]){
    quad(at(a,a0),at(a,b0),at(b,b0),at(b,a0),color)
   }
  }
 }
 function metal(x,y,z,w,h,d,c){
  const at=(a,b,t)=>[x+w*a,y+h*b,z+d*t]
  for(const s of [-1,1]){
   quad(at(-1,-1,s),at(1,-1,s),at(1,1,s),at(-1,1,s),c)
   quad(at(-1,s,-1),at(1,s,-1),at(1,s,1),at(-1,s,1),c)
   quad(at(s,-1,-1),at(s,1,-1),at(s,1,1),at(s,-1,1),c)
  }
 }
 const X=[1,0,0],Y=[0,1,0],navy=0x1e2833,seam=0x374354
 for(const s of [-1,1]){
  const path=[
   [.134,.064,-.111],[.13,.151,-.12],[.123,.242,-.129],[.114,.35,-.148],
   [.117,.425,-.128],[.124,.504,-.108],[.133,.551,-.071],[.131,.572,-.026],
   [.13,.576,.018],[.125,.566,.083],[.122,.524,.116],[.126,.429,.136],[.134,.275,.133]
  ].map(([x,y,z])=>[s*x,y,z])
  band(path,X,.027,navy,seam)
  for(const u of [-1,1]){
   metal(s*.117+u*.026,.392,-.148,.003,.024,.004,0x8996a1)
   metal(s*.117,.392+u*.022,-.147,.029,.0038,.005,0xa0abb2)
  }
  metal(s*.118,.3,-.153,.029,.039,.005,0x151f2a)
  metal(s*.118,.3,-.159,.019,.016,.005,s>0?0xe6863d:0x5c7287)
 }
 for(const [y,x,z,size] of [[.067,.206,.16,.031],[.078,.207,.162,.009]]){
  const path=[]
  for(let n=0;n<=28;n++){
   const t=n*Math.PI/14
   path.push([x*Math.sin(t),y+.008*Math.cos(t),z*Math.cos(t)])
  }
  band(path,Y,size,navy,seam)
 }
 band([[-.125,.343,-.147],[-.064,.343,-.163],[.064,.343,-.163],[.125,.343,-.147]],Y,.013,navy,seam)
 for(const y of [.059,.342]){
  const z=y<.1?-.169:-.166
  metal(.016,y,z,.03,.021,.009,0x111921)
  metal(.016,y,z-.011,.019,.013,.004,0x73808b)
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute("position",new T.Float32BufferAttribute(pos,3))
 shape.setAttribute("color",new T.Float32BufferAttribute(col,3))
 shape.computeVertexNormals()
 return {shape,refs:0,mat:new T.MeshStandardMaterial({roughness:.71,vertexColors:true,side:T.DoubleSide})}
}
export function harness(root){
 const asset=shared??=makeHarness()
 asset.refs++
 const mesh=new T.Mesh(asset.shape,asset.mat)
 mesh.name="Uprząż"
 mesh.visible=false
 root.add(mesh)
 return {
  update(a,visible){
   mesh.visible=visible
   if(visible){
    mesh.position.copy(a.hips).sub(root.position)
    mesh.quaternion.copy(a.packQuaternion)
   }
  },
  dispose(){
   if(!--asset.refs){asset.shape.dispose();asset.mat.dispose();shared=null}
  }
 }
}

