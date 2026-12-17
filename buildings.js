import { rng, hash, lerp, clamp, TAU } from "./util.js";
import earcut from "earcut";
const whites = [0xc9c5b7, 0xe7d4be, 0xfdf6e4, 0xe0e1dc, 0xfcf7f2, 0xf4eeea],
  warm = [
    0xfff0d7, 0xe9a780, 0xf1ce9a, 0xc0c7c0, 0xffdb9c, 0xedc4a4, 0xf9eedc,
    0xe6e1d4, 0xc8d7d0, 0xd3c0b9,
  ];
function cornice(g, x, z, X, Z, y, w, h, m) {
  let d = Math.hypot(X - x, Z - z) || 1,
    ux = ((z - Z) * w) / d,
    uz = ((X - x) * w) / d;
  g.wall(x + ux, z + uz, X + ux, Z + uz, y, y + h, 19, m);
  g.quad(
    [x, y + h, z],
    [X, y + h, Z],
    [X + ux, y + h, Z + uz],
    [x + ux, y + h, z + uz],
    19,
    m,
  );
  g.quad(
    [x, y, z],
    [X, y, Z],
    [X + ux, y, Z + uz],
    [x + ux, y, z + uz],
    19,
    0x554945,
  );
}
function spire(g, x, z, h, kind) {
  const m = 0x9b4835,
    f = 0xd9d3c4,
    green = 0x4a655e;
  g.block(x, h - 3, z, 7, 10, 7, 0xffffff, 11);
  for (let y of [h + 2, h + 6.6]) g.block(x, y, z, 7.44, 0.36, 7.44, f);
  g.pole(x, z, h + 7, h + 11, 5.2, 2.4, green, 8);
  g.pole(x, z, h + 11, h + 15, 2.4, 2.4, f, 8, 11);
  g.pole(x, z, h + 15, h + 17, 3.35, 1.66, green, 8);
  g.pole(x, z, h + 17, h + (kind == 10 ? 23 : 29), 1.75, 0.09, green, 8);
  let y = h + (kind == 10 ? 23 : 29);
  g.block(x, y, z, 0.17, 2, 0.17, 0xac8432);
  g.block(x, y + 1, z, 1.3, 0.16, 0.17, 0xbd913f);
}
export function building(g, shade, b, detail) {
  let [k, dm, f, p, holes] = b,
    h = dm / 10,
    R = rng(hash(p[0] * 10, p[1] * 10)),
    pick = (a) => a[Math.floor(R() * a.length)],
    n = p.length;
  let [l, t, r, q] = b.bounds,
    x0 = (l + r) * 0.5,
    z0 = (t + q) * 0.5;
  const historic = k == 2 || k == 9,
    church = k == 5 || k == 10,
    shop = historic && k != 9 && R() < 0.66,
    brick = k == 9 || (k == 2 && R() < 0.15);
  let tile = [6, 4, brick ? 2 : 0, 3, 10, 11, 1, 12, 3, 2, 11][k];
  let wallColor =
    brick || church || k == 7 || k == 8
      ? 0xffffff
      : historic
        ? pick(warm)
        : pick(whites);
  if (k == 1 && R() < 0.43) tile = pick([33, 34]);
  if (k == 6 && R() < 0.35) tile = 34;
  const fullRoof = (k == 7 || k == 1 || k == 2 || church) && n == 8 && !holes,
    roofStyle = k == 7 || church || historic || R() < 0.44 ? 8 : 7;
  const rims = k == 7 ? 0x503229 : historic ? 0xf9e9cf : 0x9c9b96;
  for (let ring of [p, ...(holes || [])]) {
    for (let i = 0; i < ring.length; i += 2) {
      let j = (i + 2) % ring.length,
        x = ring[i],
        z = ring[i + 1],
        X = ring[j],
        Z = ring[j + 1],
        len = Math.hypot(X - x, Z - z);
      if (len < 0.002) continue;
      let u = Math.max(
        1,
        Math.round(
          len /
            (church
              ? 5.1
              : k == 7
                ? 3.9
                : k == 4
                  ? 7
                  : historic
                    ? 3.31
                    : k == 3
                      ? 5
                      : 3.85),
        ),
      );
      let tex =
        len < (church ? 3.2 : 1.75) && k != 7
          ? (k == 2 && brick) || church
            ? 9
            : 6
          : tile;
      let bottom = shop && len > 3.1 && f > 1 ? Math.min(h * 0.6, 3.8) : 0;
      if (bottom) {
        let amount = Math.max(1, Math.round(len / 5.5)),
          base = Math.floor(R() * 8);
        for (let i = 0; i < amount; i++) {
          let k = 20 + ((base + i * 3) % 8);
          if (i % 2 == 1) k = 5;
          if (
            detail &&
            k != 5 &&
            (k == 20 || k == 22 || k == 23 || k == 25 || k == 27)
          ) {
            const nx = (z - Z) / len,
              nz = (X - x) / len,
              F = (t, y, r) => [
                lerp(x, X, (i + 0.07 + t * 0.86) / amount) + nx * r,
                y,
                lerp(z, Z, (i + 0.07 + t * 0.86) / amount) + nz * r,
              ];
            const color = [
              0x963622, 0x832b24, 0x315347, 0x14614d, 0xbc5434, 0x7d3731,
              0x985e22, 0x444b58,
            ][k - 20];
            for (let j = 0; j < 12; j++) {
              let a = j / 12,
                b = (j + 1) / 12,
                m = j % 2 == 0 ? color : 0xe0d4b8;
              g.quad(
                F(a, 2.77, 0.04),
                F(b, 2.77, 0.04),
                F(b, 2.39, 1.18),
                F(a, 2.39, 1.18),
                19,
                m,
              );
              g.quad(
                F(a, 2.39, 1.18),
                F(b, 2.39, 1.18),
                F(b, 2.22, 1.18),
                F(a, 2.22, 1.18),
                19,
                m,
              );
            }
            for (let t of [0, 1])
              g.bar(F(t, 2.15, 0), F(t, 2.36, 1.1), 0.027, 0x392c26);
          }
          g.wall(
            lerp(x, X, i / amount),
            lerp(z, Z, i / amount),
            lerp(x, X, (i + 1) / amount),
            lerp(z, Z, (i + 1) / amount),
            -0.11,
            bottom,
            k,
            0xffffff,
            1,
            1,
          );
        }
      }
      if (detail && tex == 0 && u >= 2) {
        let rows = Math.max(1, f - (bottom ? 1 : 0)),
          base = bottom || -0.12;
        for (let a = 0; a < u; a++)
          for (let j = 0; j < rows; j++) {
            g.wall(
              lerp(x, X, a / u),
              lerp(z, Z, a / u),
              lerp(x, X, (a + 1) / u),
              lerp(z, Z, (a + 1) / u),
              lerp(base, h, j / rows),
              lerp(base, h, (j + 1) / rows),
              R() > 0.45 ? 0 : 32,
              wallColor,
            );
          }
      } else
        g.wall(
          x,
          z,
          X,
          Z,
          bottom || -0.12,
          h,
          tex,
          wallColor,
          u,
          Math.max(1, church ? 1 : f - (bottom ? 1 : 0)),
        );
      if (detail && len > 1.3) {
        let nx = (z - Z) / len,
          nz = (X - x) / len;
        if (k == 2 || k == 7 || k == 9 || k == 10) {
          let width = 1.36;
          g.path(
            x + nx * 0.65,
            z + nz * 0.65,
            X + nx * 0.65,
            Z + nz * 0.65,
            -0.072,
            width,
            14,
            0xd1cdc5,
            3.8,
          );
          if (k == 2 && len > 4)
            for (let y of [0, 0.5]) {
              for (let j = 1; j <= 7; j++) {
                let a = 0.38 * j + 2.9 * y;
                if (a > h - 0.5) break;
                cornice(
                  g,
                  x,
                  z,
                  lerp(x, X, 0.46 / len),
                  lerp(z, Z, 0.46 / len),
                  a,
                  0.094,
                  0.33,
                  rims,
                );
              }
            }
        }
        g.wall(
          x + nx * 0.036,
          z + nz * 0.036,
          X + nx * 0.036,
          Z + nz * 0.036,
          -0.1,
          0.38,
          31,
          0x938a7c,
          Math.ceil(len / 1.6),
          0.5,
        );
        shade.quad(
          [x + nx * -1, 0.043, z + nz * -1],
          [X - nx, 0.043, Z - nz],
          [X + nx * 1.65, 0.043, Z + nz * 1.65],
          [x + nx * 1.65, 0.043, z + nz * 1.65],
          19,
          0xffffff,
          0.5,
          0.5,
          0.37,
          0.25,
        );
        if (k != 0 && k != 4) {
          cornice(g, x, z, X, Z, h - 0.17, 0.24, 0.21, rims);
          if (historic && len > 4) {
            for (let y = 0; y < 2; y++)
              g.pole(
                x + nx * 0.053,
                z + nz * 0.053,
                y ? h - 0.36 : 0.09,
                y ? h : 0.43,
                0.22,
                0.21,
                rims,
                6,
              );
            g.block(
              x + nx * 0.08,
              0.42,
              z + nz * 0.08,
              0.255,
              h - 0.6,
              0.255,
              rims,
              19,
              Math.atan2(Z - z, X - x),
            );
          }
          if (k == 7) {
            for (let j = 0; j <= u * 2; j++) {
              let cx = lerp(x, X, j / (2 * u)),
                cz = lerp(z, Z, j / (2 * u));
              g.block(cx, 0, cz, 0.17, h, 0.17, 0x503528);
            }
            for (let j = 0; j <= f; j++)
              cornice(g, x, z, X, Z, (h * j) / f, 0.105, 0.17, 0x412b20);
          }
          if (historic || k == 7) {
            cornice(g, x, z, X, Z, h - 0.56, 0.14, 0.12, rims);
            if (f > 1)
              cornice(g, x, z, X, Z, bottom || h / f, 0.16, 0.13, rims);
          }
          if (k == 8)
            for (let y of [4, 8, 12, 16, 19])
              cornice(g, x, z, X, Z, y - 1.6, 0.6, 1.62, 0xeee7d4);
          if (len > 5.3)
            g.pole(
              x + nx * 0.11,
              z + nz * 0.11,
              0,
              h,
              0.067,
              0.067,
              k == 7 ? 0x452a24 : 0x73706c,
              5,
            );
          if ((k == 1 || k == 6 || (k == 2 && !bottom)) && len > 6 && i === 0) {
            let cx = lerp(x, X, 0.5) + nx * 0.09,
              cz = lerp(z, Z, 0.5) + nz * 0.09;
            g.wall(
              cx - 1.11 * nz,
              cz + 1.11 * nx,
              cx + 1.11 * nz,
              cz - 1.11 * nx,
              -0.14,
              2.38,
              35,
              0xffffff,
            );
            g.block(cx, 0, cz, 2.26, 0.072, 0.77, 0x8e8175);
            g.block(
              cx + nx * 0.31,
              2.38,
              cz + nz * 0.31,
              1.98,
              0.14,
              0.91,
              0x5f5e56,
              19,
              Math.atan2(Z - z, X - x),
            );
          }
          if (k == 6 && len > 9 && f >= 3 && R() < 0.7) {
            for (let y = 1; y < f; y++)
              for (let v = 1; v < u; v += 3) {
                let a = Math.atan2(Z - z, X - x),
                  cx = lerp(x, X, v / u) + nx * 0.55,
                  cz = lerp(z, Z, v / u) + nz * 0.55;
                g.block(cx, (h / f) * y, cz, 3.25, 0.17, 1.3, 0xe9e3da, 19, a);
                g.block(
                  cx + nx * 0.62,
                  (h / f) * y + 0.14,
                  cz + nz * 0.62,
                  3.2,
                  0.89,
                  0.075,
                  wallColor,
                  19,
                  a,
                );
              }
          }
        }
      }
    }
  }
  if (fullRoof) {
    let A = [];
    for (let i = 0; i < 8; i += 2) A.push([p[i], h, p[i + 1]]);
    let len = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
    if (len(A[0], A[1]) > len(A[1], A[2])) A.unshift(A.pop());
    let [a, b, c, d] = A,
      H = k == 7 ? 5.35 : Math.min(len(a, b) * 0.34, church ? 9 : 4.7);
    let e = [(a[0] + b[0]) * 0.5, h + H, (a[2] + b[2]) * 0.5],
      i = [(c[0] + d[0]) * 0.5, h + H, (c[2] + d[2]) * 0.5];
    for (let [p, q, r] of [
      [a, b, e],
      [c, d, i],
    ])
      g.tri(
        p,
        q,
        r,
        k == 7 ? 12 : church ? 9 : 6,
        wallColor,
        Math.round(len(p, q) / 3.5),
        1.5,
      );
    for (let [p, q, r, s] of [
      [b, c, i, e],
      [d, a, e, i],
    ])
      g.quad(p, q, r, s, roofStyle, 0xffffff, len(p, q) / 4, H / 3);
    if (k == 7) {
      g.bar(e, i, 0.15, 0x88341e);
      for (let [p, q, y] of [
        [a, b, e],
        [c, d, i],
      ]) {
        g.bar(p, y, 0.112, 0x422c21);
        g.bar(q, y, 0.112, 0x422c21);
        let mx = (p[0] + q[0]) / 2,
          mz = (p[2] + q[2]) / 2,
          nx = (p[2] - q[2]) / len(p, q),
          nz = (q[0] - p[0]) / len(p, q);
        for (let j = 0; j < 4; j++) {
          let Y = h + j * 1.14,
            k = (j * 1.14) / H;
          g.bar(
            [lerp(p[0], mx, k), Y, lerp(p[2], mz, k)],
            [lerp(q[0], mx, k), Y, lerp(q[2], mz, k)],
            0.078,
            0x422e22,
          );
        }
        for (let j = 0; j < f + 1; j++) {
          let Y = 0.6 + (j * h) / f;
          let A = (t, y, r) => [mx + nx * r + nz * t, y, mz + nz * r - nx * t];
          g.quad(
            A(-0.73, Y, 0.19),
            A(0.73, Y, 0.19),
            A(0.73, Y + 1.79, 0.19),
            A(-0.73, Y + 1.79, 0.19),
            35,
            0xb5a497,
          );
          g.bar(
            A(-0.85, Y + 1.84, 0.22),
            A(0.85, Y + 1.84, 0.22),
            0.09,
            0x473225,
          );
        }
      }
      for (let v of [0.25, 0.5, 0.75]) {
        let cx = lerp(e[0], i[0], v),
          cz = lerp(e[2], i[2], v);
        g.block(cx, h + H - 0.3, cz, 0.57, 0.97, 0.72, 0x6d4837);
        g.block(cx, h + H + 0.6, cz, 0.73, 0.11, 0.86, 0x402419);
      }
    }
  } else {
    let flat = p,
      idx;
    if (holes) {
      idx = [];
      flat = p.slice();
      for (let hole of holes) {
        idx.push(flat.length / 2);
        flat.push(...hole);
      }
    }
    let ids = earcut(flat, idx);
    for (let i of ids)
      g.v(
        [flat[i * 2], h, flat[i * 2 + 1]],
        flat[i * 2] / 6,
        flat[i * 2 + 1] / 6,
        0xffffff,
        historic || church ? 8 : 18,
      );
    if (k == 1 && !holes && Math.min(r - l, q - t) > 4) {
      let H = Math.min(3.2, (r - l) * 0.19, (q - t) * 0.19);
      for (let i = 0; i < p.length; i += 2) {
        let j = (i + 2) % p.length;
        let x = p[i],
          z = p[i + 1],
          X = p[j],
          Z = p[j + 1];
        let ridge = (x, z) => [
          x0 + (x - x0) * (r - l > q - t ? 0.41 : 0.01),
          h + H,
          z0 + (z - z0) * (q - t > r - l ? 0.41 : 0.01),
        ];
        g.quad(
          [x, h, z],
          [X, h, Z],
          ridge(X, Z),
          ridge(x, z),
          roofStyle,
          0xffffff,
          Math.hypot(X - x, Z - z) / 4,
          1.32,
        );
      }
    }
    if (church || k == 9) {
      let w = (r - l) * 0.34,
        d = (q - t) * 0.34;
      const points = [
        [x0 - w, h, z0 - d],
        [x0 + w, h, z0 - d],
        [x0 + w, h, z0 + d],
        [x0 - w, h, z0 + d],
      ];
      let H = h + (k == 9 ? 4.7 : 8.1),
        a = [x0 + Math.max(0, w - d), H, z0 + Math.max(0, d - w)],
        b = [x0 - Math.max(0, w - d), H, z0 - Math.max(0, d - w)];
      for (let i = 0; i < 4; i++) {
        let p = points[i],
          q = points[(i + 1) % 4],
          u = (p[0] - x0) * (w > d ? 1 : 0) + (p[2] - z0) * (w <= d ? 1 : 0),
          v = (q[0] - x0) * (w > d ? 1 : 0) + (q[2] - z0) * (w <= d ? 1 : 0);
        g.quad(p, q, v > 0 ? a : b, u > 0 ? a : b, 8, 0xffffff, 6, 3);
      }
    }
  }
  if (detail && (k == 1 || historic) && r - l > 6 && q - t > 6)
    g.block(
      x0 - 0.8,
      h - 0.1,
      z0 - 0.4,
      0.89,
      fullRoof ? 4.4 : 1.82,
      0.8,
      0x99503e,
    );
  if (church && h >= 10) spire(g, k == 10 ? -76 : x0, k == 10 ? 238 : z0, h, k);
  if (k == 8) {
    for (let [x, z, r, H] of [
      [-170, 63, 29, 25],
      [-130, 68, 22, 20],
      [-143, 52, 19, 28],
    ]) {
      g.pole(x, z, 16, H, r, r, 0xf1ead9, 36);
      g.pole(x, z, H, H + 0.7, r + 0.4, r + 0.4, 0x7d7f7d, 36);
      g.circle(x, z, H + 0.7, r + 0.4, 18, 0xffffff, 6, 36);
    }
  }
}
