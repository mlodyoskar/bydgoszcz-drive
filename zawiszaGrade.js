// Nominal survey centre of the 105 × 68 m pitch and its measured course.
export const sx=1374,sz=-2298.9,az=.1592,datum=54.04
export const centre=-3.984,turn=42.195,inside=57.115
export function zawiszaGrade(field,N){
 const u=Math.cos(az),v=Math.sin(az)
 // The sampled relief includes a former earth bank running through the
 // lower seating and over the racetrack. Remove only the part hidden
 // below the concrete, retaining the real outer slope and access grades.
 for(let x=1252;x<=1492;x+=4)for(let z=-2440;z<=-2156;z+=4){
  const a=(x-sx)*u+(z-sz)*v,b=-(x-sx)*v+(z-sz)*u
  const r=Math.hypot(a-centre,Math.max(0,Math.abs(b)-turn))
  // Retain the outer bank. Near the east entrance the bank meets
  // three sloping flights of stairs, whose surveyed tops and toes
  // define the local upper bound of the bare earth under the apron.
  let cap=Infinity,upright=Math.abs(b+2.16)
  if(r<=78.36)cap=datum-.117+Math.max(0,r-inside+1.62)*.414
  if(a>84&&a<109.6&&upright<39.81){
   let d=(a-92.806)*.8973-(upright-32.708)*.4413
   let side=(a-92.806)*.4413+(upright-32.708)*.8973
   let flight=(upright<=20.05?(103.497-a)*.461:(9.376-d)*.448)
   if(upright<=20.05||Math.abs(side)<8.547)
    cap=Math.min(cap,datum-.111+Math.max(0,Math.min(4.845,flight)))
  }
  if(cap===Infinity)continue
  let k=(x+9120)/4+N*((z+10080)/4),original=field[k]*.04
  if(cap<original)field[k]=Math.round(cap*25)
 }
}
