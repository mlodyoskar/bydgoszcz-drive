import * as T from 'three'
import { climate } from './weather.js'
import { poolX, poolY, poolZ, radius, nozzles } from './fordonSquare.js'

// One indexed mesh and one pass for the entire 22.5 m fountain. The park
// has 37 water jets and two mist nozzles flanking each jet.
const poolMaterial = new WeakMap()
const vertexShader = `
varying vec3 pos;
varying vec2 coord;
varying vec3 effect;
attribute vec3 motion;
uniform float time;
#include <fog_pars_vertex>
float jet(vec2 origin,float t) {
  float ring=length(origin);
  float sweep=sin(t*1.67-.79*ring+sin(t*.337));
  float across=sin(t*1.234-.68*origin.x+.47*origin.y);
  float a=mix(sweep,across,smoothstep(-.6,.6,sin(t*.298)));
  float gain=.795+.16*sin(.932*t);
  return .11+gain*(1.9+1.768*a);
}
void main() {
  vec3 p=position;
  float mode=motion.x,seed=motion.y,spin=motion.z;
  float strength=1., age=0.;
  vec2 screen=vec2(0.);
  if(mode>.5){
    float h=jet(position.xz,time);
    if(mode<1.5){
      float y=uv.y;
      float rate=12.*time+spin-14.*y;
      bool satellite=seed>.01;
      h=jet(position.xz,time-.269*y);
      p.y=.018+h*y*(1.-.134*seed)+.041*sin(rate*1.53)*y*y;
      // The unbroken lower jet develops a turbulent, wider crest.
      float r=(.022+.004*y+.027*y*y*y)*(1.+.392*sin(rate+uv.x));
      if(satellite){
        r*=.51;
        float rot=seed*6.283+.317*sin(rate);
        p.xz+=y*y*(.139+.076*cos(rate*.743))*vec2(cos(rot),sin(rot));
      }
      p.xz+=r*vec2(cos(uv.x),sin(uv.x));
      p.xz+=y*y*vec2(.057+.031*sin(rate),.036*cos(rate*.692));
      age=y;
      strength=(1.-.33*y)*(.5+.467*sin(rate*1.854+uv.x));
      if(satellite)strength*=.5;
    }else if(mode<2.5){
      // Ballistic returns. Flight time follows the launch speed.
      float peak=.225+.675*jet(position.xz,time-.423);
      float flight=sqrt(8.*peak/9.81);
      age=fract((time+seed)*(1.032+.238*seed)+spin);
      float phase=age*(1.-age);
      float travel=(.12+.293*seed)*flight*age*2.;
      p.xz+=travel*vec2(cos(spin),sin(spin));
      p.x+=.136*phase+.086*age;
      p.y=.026+4.*phase*(.154+h*(.606+.562*seed));
      float size=.004+.018*fract(spin);
      screen=uv*vec2(size,size+.053*abs(2.*age-1.));
      strength=.569+.419*sin(spin+time*8.46);
    }else if(mode<3.5){
      // Fine spray leaving the twin atomisers drifts and disperses.
      age=fract(.727*time+seed);
      p.x+=sign(spin)*.218;
      p.xz+=age*vec2(.433+.286*cos(spin+time),.583*sin(spin));
      p.y=.08+age*(.442+.096*h);
      screen=uv*(.178+.427*age);
      strength=(.117+.053*sin(time*1.23+spin))*(1.-age*age);
    }else{
      age=fract(2.23*time+seed);
      float speed=sin(seed*17.838);
      p.xz+=(.25+.29*age)*vec2(cos(spin),sin(spin));
      p.y=.024+.246*age*(1.-age);
      screen=uv*vec2(.113+.067*speed,.033+age*.068);
      strength=.491*(1.-age);
    }
  }
  pos=p;
  effect=vec3(mode,strength,age);
  coord=uv;
  vec4 mvPosition=modelViewMatrix*vec4(p,1.);
  mvPosition.xy+=screen;
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}
`
const fragmentShader = `
varying vec3 pos;
varying vec2 coord;
varying vec3 effect;
uniform mat4 modelMatrix;
uniform samplerCube city;
uniform float time,night;
#include <fog_pars_fragment>
vec3 beam(vec2 p){
  float t=.71*time+.236*length(p)+dot(p,vec2(.31,.091))*(.5+.5*cos(.373*time));
  vec3 led=.5+.5*cos(vec3(.563,2.658,4.828)+t);
  return led*led*vec3(3.64,3.226,4.052)+.067;
}
void main(){
  vec3 color;
  float opacity;
  float mode=effect.x,strength=effect.y,age=effect.z;
  vec2 index=floor((pos.xz+vec2(-pos.z,pos.x)*.008787)/2.731+.5);
  vec2 v=pos.xz-index*2.731-vec2(index.y,-index.x)*.024;
  vec3 glow=beam(index*2.731);
  if(mode<.5){
    float r=length(v);
    float live=(1.-step(10.49,dot(index,index)))*(1.-smoothstep(.72,1.363,r));
    vec3 V=normalize((modelMatrix*vec4(pos,1.)).xyz-cameraPosition);
    float surge=cos(38.*r-11.2*time)+.33*cos(69.*r+16.8*time);
    vec2 wobble=v/(.13+r)*surge*.054*live;
    wobble+=.019*sin(pos.zx*24.6-6.57*time+sin(pos.xz*17.2));
    vec3 N=normalize(vec3(wobble.x,1.,wobble.y));
    vec3 refl=textureLod(city,reflect(V,N),1.16).rgb;
    float fresnel=pow(1.-clamp(-V.y,0.,1.),4.);
    float halo=(.041/(.066+r*r)+1.08*(1.-smoothstep(.068,.165,r)))*live;
    color=refl*vec3(.785,.873,.934)*(.473+.49*fresnel)+vec3(.029,.044,.058);
    color+=glow*night*halo*(.827+.113*surge);
    opacity=(.379+.417*fresnel+.156*min(halo,1.))*(1.-smoothstep(10.73,10.99,length(pos.xz)));
  }else{
    float rise=smoothstep(.018,2.4,pos.y);
    color=vec3(.637,.879,1.)*(.75+strength*2.)*(1.-.865*night);
    color+=glow*night*(1.84+.7*strength-1.64*rise);
    if(mode<1.5){
      opacity=(.263+.562*strength)*(1.-.831*age*age);
    }else{
      float r2=dot(coord,coord);
      if(r2>1.) discard;
      opacity=strength*(1.-r2);
      if(mode<2.5){
        color+=vec3(.517)*strength;
        opacity=min(1.,opacity*1.216);
      }else if(mode<3.5){
        opacity*=1.-r2;
      }
    }
  }
  gl_FragColor=vec4(color,opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`
export function fordonWater(group, m, d, cell, detail) {
  if (cell.fordon !== 1) return
  if (!poolMaterial.has(m)) {
    poolMaterial.set(
      m,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        forceSinglePass: true,
        side: T.DoubleSide,
        fog: true,
        uniforms: {
          ...T.UniformsUtils.clone(T.UniformsLib.fog),
          city: m.glazing,
          time: m.wind,
          night: climate.cityNight,
        },
        vertexShader,
        fragmentShader,
      }),
    )
  }
  const p = [],
    motion = [],
    uv = [],
    ix = [],
    TAU = Math.PI * 2
  const point = (x, z, u, v, mode = 0, seed = 0, spin = 0) => {
    const n = p.length / 3
    p.push(x, 0.022, z)
    uv.push(u, v)
    motion.push(mode, seed, spin)
    return n
  }
  const n = detail ? 84 : 36
  const circle = (i) => (TAU * i) / n
  point(0, 0, 0, 0)
  for (let i = 0; i < n; i++) {
    const a = circle(i),
      r = radius - 0.285
    point(r * Math.cos(a), r * Math.sin(a), 0, 0)
    ix.push(0, 1 + i, 1 + ((i + 1) % n))
  }
  const sides = detail ? 6 : 4,
    segments = detail ? 9 : 4
  for (let j = 0; j < nozzles.length; j++) {
    const [x, z] = nozzles[j]
    for (let k = 0; k <= segments; k++)
      for (let i = 0; i < sides; i++) {
        const a = point(x, z, (i * TAU) / sides, k / segments, 1, 0, j * 0.5736)
        if (k === 0) continue
        const b = i === sides - 1 ? a + 1 - sides : a + 1
        ix.push(a, b, a - sides, b, b - sides, a - sides)
      }
    if (!detail) continue
    for (let branch = 1; branch <= 3; branch++) {
      for (let k = 0; k <= 7; k++)
        for (let i = 0; i < 3; i++) {
          const a = point(x, z, (i * TAU) / 3, k / 7, 1, branch / 3, j * 4.538 + branch * 1.784)
          if (k === 0) continue
          const b = i === 2 ? a - 2 : a + 1
          ix.push(a, b, a - 3, b, b - 3, a - 3)
        }
    }
    for (let i = 0; i < 60; i++) {
      const mode = i < 44 ? 2 : i < 52 ? 3 : 4
      const seed = (i * 0.618033989 + j * 0.41234319) % 1
      const spin = TAU * ((i * 0.422252 + j * 0.468979) % 1) * (i % 2 ? 1 : -1)
      const a = p.length / 3
      for (const u of [-1, 1]) for (const v of [-1, 1]) point(x, z, u, v, mode, seed, spin)
      ix.push(a, a + 1, a + 2, a + 2, a + 3, a + 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('motion', new T.Float32BufferAttribute(motion, 3))
  geo.setIndex(ix)
  geo.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), radius + 1)
  const mesh = new T.Mesh(geo, poolMaterial.get(m))
  mesh.position.set(poolX, poolY, poolZ)
  mesh.renderOrder = 3
  group.add(mesh)
}
