import {quayside} from "./brda.js"
import { TAU, lerp, vec } from "./util.js";
import { Batch } from "./geo.js";
import * as T from "three";
const iron = 0x323736,
  brass = 0xc9964e,
  cream = 0xeedbc0,
  red = 0xb03828;
function tables(g, x, z, m) {
  g.pole(x, z, 0, 3.7, 0.044, 0.034, 0x644938);
  g.pole(x, z, 2.64, 3.68, 2.38, 0.08, m, 10);
  g.pole(x, z, 2.49, 2.65, 2.39, 2.39, m, 10);
  for (let i = 0; i < 10; i++) {
    let a = (TAU * i) / 10;
    g.bar(
      [x, 3.655, z],
      [x + 2.375 * Math.cos(a), 2.63, z + 2.375 * Math.sin(a)],
      0.017,
      cream,
    );
  }
  for (let i = 0; i < 3; i++) {
    let a = (TAU * i) / 3,
      X = x + 1.23 * Math.cos(a),
      Z = z + 1.23 * Math.sin(a);
    g.pole(X, Z, 0, 0.78, 0.062, 0.054, iron);
    g.circle(X, Z, 0.78, 0.5, 19, cream, 1, 16);
    g.pole(X, Z, 0.72, 0.78, 0.5, 0.5, 0x6a4830);
    for (let j of [1, -1]) {
      let q = X - j * 0.8 * Math.sin(a),
        s = Z + j * 0.8 * Math.cos(a);
      g.block(q, 0.434, s, 0.46, 0.057, 0.43, 0x70472e, 19, a);
      g.block(
        q - j * 0.18 * Math.sin(a),
        0.54,
        s + j * 0.18 * Math.cos(a),
        0.46,
        0.39,
        0.075,
        0x724330,
        19,
        a,
      );
      for (let k of [-1, 1])
        g.block(q + k * 0.17, 0, s, 0.05, 0.46, 0.21, iron);
    }
  }
}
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
  for (let [x, z] of [

    [147, 235],
    [61, 196],
    [70, 206],

    [54, 216],
    [82, 245],
    [44, 272],
  ]) {
    g.pole(x, z, 0, 0.68, 0.38, 0.55, 0x856448, 8);
    for (let i = 0; i < 20; i++) {
      let u = x + 0.4 * Math.sin(i * 2.39),
        v = z + 0.4 * Math.cos(i * 2.39);
      g.pole(
        u,
        v,
        0.65,
        0.82 + 0.12 * Math.sin(i * 1.35),
        0.23,
        0.11,
        i % 4 == 0 ? 0xc33846 : i % 3 == 0 ? 0xf9d2ac : 0x446023,
        5,
      );
    }
  }
}
export function specials(scene, material,d) {
  let g = new Batch();
  quayside(g,d);
  g.drape=d.ground;stoneBank(g);g.drape=null
  for (let [x, z] of [
    [149, 249],
    [155, 251],
    [161, 253],
  ])
    {g.base=d.ground(x,z);tables(g, x, z, x % 3 ? 0xe5d2b2 : 0xb65233);}
  let mesh = g.build(material, scene);
 }
