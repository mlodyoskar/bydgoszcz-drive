import {textureScale} from "./device.js"
import * as T from "three";
export const TAU = Math.PI * 2,
  clamp = (x, a, b) => Math.max(a, Math.min(x, b)),
  lerp = (a, b, t) => a + (b - a) * t,
  damp = (a, b, x) => lerp(a, b, 1 - Math.exp(-x));
export function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
}
export const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export function canvas(w, h, paint, repeat = false) {
  const el = document.createElement("canvas");
  const scale=textureScale(w,h)
  el.width = w*scale;
  el.height = h*scale;
  const c = el.getContext("2d", { willReadFrequently: true });
  if(scale!==1)c.scale(scale,scale)
  paint(c, w, h);
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}
export function shadowTex() {
  return canvas(256, 256, (c) => {
    let g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "#000f");
    g.addColorStop(0.52, "#000b");
    g.addColorStop(0.82, "#0003");
    g.addColorStop(1, "#0000");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
export function near(x, z, ax, az, bx, bz) {
  const u = bx - ax,
    v = bz - az,
    t = clamp(((x - ax) * u + (z - az) * v) / (u * u + v * v || 1), 0, 1);
  const X = ax + u * t,
    Z = az + v * t;
  return { x: X, z: Z, t, d: (X - x) ** 2 + (Z - z) ** 2 };
}
export function hash(x, z) {
  return (
    (Math.imul(Math.floor(x), 73856093) ^
      Math.imul(Math.floor(z), 19349663)) >>>
    0
  );
}
export function contains(x, z, p, from=0, to=p.length) {
  let on = false;
  for (let i = from, j = to - 2; i < to; j = i, i += 2) {
    if (
      p[i + 1] > z != p[j + 1] > z &&
      x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]
    )
      on = !on;
  }
  return on;
}
