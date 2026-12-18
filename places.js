import {quayside} from "./brda.js"
import {lerp} from "./util.js"
import {Batch} from "./geo.js"
const iron=0x323736,brass=0xc9964e
function stoneBank(g) {
  for (let [x, z, X, Z] of [
    [113.5, 210.1, 168, 231.31],
    [76.1, 197.5, 44, 191.2],
    [43.86, 191.16, -1, 191.45],
  ]) {
    let len = Math.hypot(X - x, Z - z),
      n = Math.floor(len / 3.2);

    for (let i = 0; i <= n; i++) {
      let u = lerp(x, X, i / n),
        v = lerp(z, Z, i / n);
      g.pole(u, v, -0.09, 0.77, 0.081, 0.066, iron, 7);
      g.pole(u, v, 0.66, 0.72, 0.082, 0.079, brass);
      if (i == n) break;
      let a = lerp(x, X, (i + 0.5) / n),
        b = lerp(z, Z, (i + 0.5) / n);
      g.bar([u, 0.59, v], [a, 0.37, b], 0.018, iron);
      g.bar(
        [a, 0.37, b],
        [lerp(x, X, (i + 1) / n), 0.59, lerp(z, Z, (i + 1) / n)],
        0.018,
        iron,
      );
    }
  }
}
export function specials(scene,material,d){
 const g=new Batch()
 quayside(g,d)
 g.drape=d.ground
 stoneBank(g)
 g.build(material,scene)
}
