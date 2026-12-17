import {base,centre} from './arenaGrade.js'
import {contains} from './util.js'

// Flying vehicles need the surveyed upper envelope rather than a single
// storey-height estimate. Return absolute world levels at the API boundary.
const none=-Infinity,r2=Math.SQRT1_2
const lowOffice=[8.244,-40.174,36.916,-68.719,36.948,-73.083,47.925,-62.14,47.922,-46.434,50.124,-44.386,50.085,-37.9,44.479,-32.344,24.766,-29.987]
const highOffice=[9.925,-41.914,25.127,-56.91,34.793,-47.271,35.62,-40.711,40.72,-35.675,29.996,-25.734,8.503,-28.732]
function leaf(x,z,len,r){
 return Math.abs(z)<=len&&Math.abs(x)<=Math.sqrt(r*r-z*z)-Math.sqrt(r*r-len*len)+.056
}
function main(x,z,inside){
 const u=Math.abs(x-centre[0]),v=Math.abs(z-centre[1])
 const t=Math.max(u,v),p=Math.min(u,v)
 const s=33.283,a=(u-v)*r2,b=(u+v-2*s)*r2
 let y=inside?17.511:none
 if(inside&&contains(x,z,lowOffice))y=8.366
 if(contains(x,z,highOffice))y=12.62
 if(t<=30.058){
  const k=p/30.058
  y=23.931-6.57*k*k-.39*k**4+.049
 }else if(t<=51.351&&p<=Math.min(31.85,67.18-.95*t)){
  y=16.971+(t-30.058)*.0984+.062
  if(p<19.101&&t>=44.72&&t<50.821)y=Math.max(y,18.678)
 }
 if(leaf(a,b,7.348,9.178)){
  y=20.195
  if(Math.abs(a)<1.147&&Math.abs(b+.417)<1.764)y=20.874
  else if(Math.abs(a)<1.783&&Math.abs(b-2.721)<.913)y=20.573
 }
 if(Math.abs(x-35.297)<4.219&&Math.abs(z+59.843)<4.219&&y>7.93)y=Math.max(y,9.16)
 return y
}
function small(x,z,inside){
 let y=inside?10.687:none
 let u=Math.abs(x-103.379),v=Math.abs(z+25.215)
 const a=(u-22.893-(v-30.959))*r2,b=(u-22.893+(v-30.959))*r2
 if(u<24.969&&z>=-56.562&&z<=9.437){
  y=u>24.511||z>9.114||z<-56.13?11.429:10.685
 }
 if(leaf(a,b,7.348,8.451))y=Math.abs(a)<1.46&&Math.abs(b)<1.67?13.533:12.579
 if(z>=-49.238&&z<=-2.482&&u<=22.109){
  const X=x-103.34
  y=16.775-.00439*X*X-.062*(X/21.892)**4
  if(Math.abs(X)<9.985){
   for(let p of [-15.919,-19.142,-30.738,-33.95]){
    const f=(z-p)/1.392
    if(Math.abs(f)<1)return y+.171+.706*Math.sqrt(1-f*f)
   }
  }
  return y+.036
 }
 if(z>=-55.136&&z<=-49.001&&u<17.855)y=Math.max(y,z<-53.02?11.516:13.799)
 if(z>=-.769&&z<6.719&&x>=90.491&&x<120.162)y=Math.max(y,11.072)
 return y
}
const rim=[-36.241,16.91,-35.776,18.174,-10.488,18.313,-4.702,16.989,4.702,16.989,10.488,18.313,35.776,18.174,36.241,16.91,39.837,13.858,39.937,-5.762,39.664,-25.537,32.883,-35.28,31.941,-34.318,-31.941,-34.318,-32.883,-35.28,-39.664,-25.537,-39.937,-5.762,-39.837,13.858]
const alpha=.0027,cu=Math.cos(alpha),su=Math.sin(alpha)
function ice(x,z,inside){
 const u=(x+173.159)*cu+z*su,v=z*cu-(x+173.159)*su,A=Math.abs(u)
 if(!inside&&!contains(u,v,rim))return none
 const h=12.823-.0231*Math.abs(v+12.966)
 if(A<4.64&&v>13.366)return 13.86
 if(v>15.92||A>37.51||A>37.65+.643*(v+25.112)&&v<-25.112)return 14.415
 if(v<-33.761)return 12.489
 if(u< -33.693&&v>-3.791&&v<13.645)return h+1.329
 if(u< -26.684&&v>-1.513&&v<1.338)return h+1.682
 if(u>2.475&&u<5.578&&v>7.796&&v<8.93)return 14.767
 if(u>4.32&&u<8.445&&v>6.427&&v<10.893)return h+1.489
 if(u>15.674&&u<30.927&&v>8.638&&v<10.498)return 13.837
 if(u< -16.017&&v>11.962&&v<14.343)return h+1.318
 if(u>=-16.481&&u< -5.104&&v>12.184&&v<14.663)return h+1.598
 if(u<1.074&&v>=9.986&&v<11.829)return h+1.029
 if(u>4.513&&v>12.754&&v<14.231)return h+.795
 return h
}
export function attachRoofs(d,F){
 const [x0,,z0]=F.P(0,0,0),c=Math.cos(F.a),s=Math.sin(F.a)
 for(let [i,level,peak,sampler,points] of [
  [37421,10.623,24.122,main,[-54.021,-17.2,-54.021,21.221,48.781,-17.2,48.781,21.221,-21.851,53.562,16.565,53.562,-21.851,-49.392,16.565,-49.392]],
  [19441,7.743,17.711,small,[74.984,11.842,131.774,11.842,74.984,-62.541,131.774,-62.541]],
  [26742,5.564,14.817,ice,rim.map((q,j)=>j%2?q:-173.159+q)]
 ]){
  const b=d.buildings[i]
  let [l,t,r,h]=b.bounds
  for(let j=0;j<points.length;j+=2){
   const [u,,v]=F.P(points[j],0,points[j+1])
   l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);h=Math.max(h,v)
  }
  const bounds=[l-.411,t-.411,r+.411,h+.411]
  b.roofSurface={bounds,base:base+level,max:base+peak,height(x,z){
   if(x<bounds[0]||x>bounds[2]||z<bounds[1]||z>bounds[3])return none
   let dx=x-x0,dz=z-z0
   return base+sampler(dx*c+dz*s,dz*c-dx*s,contains(x,z,b[3]))
  }}
  d.cover(...bounds,cell=>{
   if(!cell.houses.includes(b)&&!cell.overhang?.includes(b))(cell.overhang??=[]).push(b)
  })
 }
}
