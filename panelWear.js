import * as T from "three"

// Keep the pattern in the original stamped sheet even when the hinge turns.
// Store millimetre-scale rest coordinates and accumulated abrasion in 8 bytes.
// This travels with the existing draw of each painted part.
export function markablePanels(root,paint){
 root.traverse(obj=>{
   if(!obj.isMesh||obj.material!==paint)return
   const g=obj.geometry,pos=g.attributes.position
   const data=new Uint16Array(pos.count*4)
   for(let i=0;i<pos.count;i++){
    data[4*i]=Math.round(32768+8192*pos.getX(i))
    data[4*i+1]=Math.round(32768+8192*pos.getY(i))
    data[4*i+2]=Math.round(32768+8192*pos.getZ(i))
   }
   g.setAttribute("abrasion",new T.BufferAttribute(data,4,true))
 })
}

// For the deformation p'=p+axis*f(p) the cofactor applied to a normal is
// (1+grad(f).axis)*n - (axis.n)*grad(f). Keep the original smooth normals
// across UV seams. Recomputing normals on the triangle soup faceted the car.
export function dentNormal(a,i,nx,nz,dx,dy,dz,weight){
 const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
 const strain=(x*nx+z*nz+.14*y)*weight
 const stretch=Math.max(.31,1+weight*(dx*nx+dz*nz+.14*dy))
 const X=x*stretch-dx*strain,Y=y*stretch-dy*strain,Z=z*stretch-dz*strain
 const q=Math.sqrt(X*X+Y*Y+Z*Z)
 if(q>1e-6)a.setXYZ(i,X/q,Y/q,Z/q)
}

export function bareMetal(shader){
 shader.vertexShader="attribute vec4 abrasion; varying vec4 panelWear;\n"+shader.vertexShader.replace(
  "#include <begin_vertex>",
  "#include <begin_vertex>\n panelWear=vec4((abrasion.xyz*65535.-32768.)/8192.,abrasion.w);"
 )
 shader.fragmentShader=`
  varying vec4 panelWear;
  float chipRand(vec2 p){
    vec3 n=fract(p.xyx*vec3(.1031,.103,.0973));
    n+=dot(n,n.yzx+33.33);
    return fract((n.x+n.y)*n.z);
  }
  float scrape(vec3 p,float stress,float pixel){
    // Coating fails in groups of narrow, irregular streaks. Interpolate
    // their coverage away at distance to avoid strobing while driving.
    float u=.95*p.x+p.z;
    float v=p.y+.095*p.x-.029*p.z+.0031*sin(u*11.+p.y*6.);
    float line=v*79., band=floor(line);
    float h=chipRand(vec2(band,12.));
    float l=chipRand(vec2(band,19.));
    float x=u*(3.+l*11.)+band*4.341;
    float q=chipRand(vec2(floor(x),band));
    float slope=abs(fract(line)-(.34+.32*l+.097*sin(u*39.+band)));
    float cut=.033+.137*h*h;
    float groove=(1.-smoothstep(cut,cut+.082+pixel*7.,slope))*smoothstep(.26,.65,h);
    float trail=smoothstep(.03,.25,fract(x))*smoothstep(.0,.148,1.-fract(x));
    float chips=chipRand(floor(vec2(u*131.,v*319.)));
    float expose=smoothstep(.32,.844,stress*(.13+.75*q+.31*h+chips*.28));
    float grit=pow(chips,5.)*expose;
    float visible=clamp(.0043/(.00042+pixel),.0,1.);
    return clamp((groove*(.147+.89*trail)*expose+grit*.34)*visible+.021*stress*(1.-visible),0.,1.);
  }
 `+shader.fragmentShader.replace("#include <lights_physical_fragment>",`
   float wear=panelWear.w;
   float chip=0.;
   float surfacePixel=length(fwidth(panelWear.xyz));
   if(wear>.022){
     chip=scrape(panelWear.xyz,wear,surfacePixel);
     diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.376*wear),vec3(.301,.313,.324),chip);
     roughnessFactor=mix(roughnessFactor,.498,.37*wear+chip*.52);
     metalnessFactor=mix(metalnessFactor,.78,chip);
   }
   #include <lights_physical_fragment>
   material.clearcoat*=max(.05,1.-chip-.195*wear);
   material.clearcoatRoughness+=.118*wear;
  `)
}
