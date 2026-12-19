import {textureScale} from "./device.js"
import {signPanel} from "./signs.js"
import {art} from "./assets.js"
import * as T from "three";
import { rng, TAU, canvas, vec } from "./util.js";
export function atlas() {
  const R = rng(411),
    pick = (a) => a[Math.floor(R() * a.length)],
    W = 512;
  return canvas(W * 8, W * 8, (c) => {
    const rect = (color, x, y, w, h) => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    };
    const grad = (x, y, w, h, ...cols) => {
      let g = c.createLinearGradient(x, y, x + w, y + h);
      cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v));
      return g;
    };
    function noise(mul = 12) {
      const scale=textureScale(W*8,W*8)
      let px = c.getImageData(ox*scale, oy*scale, W*scale, W*scale),
        b = px.data;
      for (let i = 0; i < b.length; i += 4) {
        let a = (R() + R() + R() - 1.5) * mul;
        for (let j = i; j < i + 3; j++) b[j] += a;
      }
      c.putImageData(px, ox*scale, oy*scale);
    }
    function clouds(power) {
      for (let size of [4, 8, 16, 32, 64, 128]) {
        const b = document.createElement("canvas");
        b.width = b.height = size;
        let f = b.getContext("2d");
        for (let i = 0; i < size * size; i++) {
          f.fillStyle = R() > 0.5 ? "white" : "black";
          f.globalAlpha = R() * 0.19 * power;
          f.fillRect(i % size, Math.floor(i / size), 1, 1);
        }
        c.drawImage(b, -1, -1, W + 2, W + 2);
      }
    }
    function bricks(w, h, col, space = 2) {
      rect("#464442", 0, 0, W, W);
      for (let y = 0; y < W; y += h)
        for (let x = (-((y / h) % 2) * w) / 2; x < W; x += w) {
          rect(pick(col), x + space, y + space, w - space, h - space);
          rect("#fff2", x + space, y + space, w - space, 1);
          rect("#0002", x + space, y + h - 2, w - space, 2);
        }
    }
    function pane(x, y, w, h, k) {
      const pale = k == 0 || k == 2 || k == 4,
        frame = pale ? "#eee8d8" : "#433731";
      rect("#0d151c", x - 4, y - 4, w + 8, h + 8);
      rect(frame, x, y, w, h);
      x += 6;
      y += 6;
      w -= 12;
      h -= 12;
      rect(
        grad(
          x,
          y,
          w * 0.2,
          h,
          pick(["#84999e", "#647886", "#495969", "#8ea8b6"]),
          "#39454d",
          "#25313e",
        ),
        x,
        y,
        w,
        h,
      );
      for (let i = 0; i < 6; i++)
        rect(
          "#12213342",
          x + (i * w) / 6,
          y + h * (0.15 + R() * 0.12),
          w / 6,
          h * 0.68,
        );
      if (R() < 0.54) {
        rect(
          grad(x, y, 0, h, "#afa99c99", "#bcb7a170", "#666b6cba"),
          x,
          y,
          w,
          h,
        );
        for (let i = 0; i < w; i += 6) rect("#fff1", x + i, y, 3, h);
      }
      if (R() < 0.28) {
        let H = h * R();
        rect("#c4bcb1", x, y, w, H);
        for (let i = 2; i < H; i += 4) rect("#4839355c", x, y + i, w, 1);
      }
      rect(grad(x, y, 0, 24, "#0008", "#0000"), x, y, w, 24);
      rect("#100e0b44", x, y, 5, h);
      if (k != 3) {
        rect("#101518", x + w * 0.49, y, 8, h);
        rect(frame, x + w * 0.49, y, 6, h);
        rect("#1b1a1b", x, y + h * 0.34, w, 7);
        rect(frame, x, y + h * 0.34, w, 5);
      }
      if (k == 2)
        for (let j = 1; j <= 4; j++) rect(frame, x, y + (h * j) / 5, w, 3);
    }
    function wall(k) {
      const old = k == 0 || k == 2,
        modern = k == 3;
      if (k == 2 || k == 11 || k == 9)
        bricks(43, 18, [
          "#994433",
          "#b26144",
          "#9a4a33",
          "#a85439",
          "#b45b40",
          "#863624",
        ]);
      else
        rect(
          [
            "#e8dfcd",
            "#d8d6ca",
            "#b96749",
            "#adaba6",
            "#eee7d6",
            "#eae1cc",
            "#e2dac7",
          ][k] || "#e3d8b8",
          0,
          0,
          W,
          W,
        );
      if (k == 6 || k == 9) return;
      if (k == 11) {
        c.fillStyle = "#54291e";
        c.beginPath();
        c.moveTo(117, 466);
        c.lineTo(117, 197);
        c.quadraticCurveTo(117, 128, 256, 47);
        c.quadraticCurveTo(395, 128, 395, 197);
        c.lineTo(395, 466);
        c.fill();
        c.clip();
        pane(146, 92, 220, 350, 2);
        for (let x = 0; x < 512; x += 22) rect("#382627", x, 0, 2, 512);
        return;
      }
      if (modern) {
        for (let i = 0; i < 3; i++) {
          pane(3 + i * 171, 8, 163, 402, 3);
          rect("#525961", i * 171, 411, 4, 104);
        }
        rect("#45423a", 0, 492, 512, 20);
        return;
      }
      if (k == 5) {
        rect("#665848", 22, 69, 473, 438);
        pane(31, 157, 273, 326, 3);
        pane(318, 157, 157, 352, 3);
        rect("#c6b388", 330, 360, 9, 65);
        return;
      }
      if (old) {
        if (k == 0)
          for (let j = 0; j < W; j += 41) {
            rect("#8175626c", 0, j, 512, 2);
            rect("#fff8", 0, j + 2, 512, 2);
          }
        const ledge = (y, h, w) => {
          rect("#221a1640", (512 - w) / 2 + 7, y + 6, w + 5, h + 9);
          rect(
            grad(0, y, 0, h, "#fff9e6", "#efe4cc", "#9a8567"),
            (512 - w) / 2,
            y,
            w,
            h,
          );
        };
        rect("#3d312748", 127, 91, 280, 335);
        rect("#ece4d0", 119, 85, 274, 329);
        rect("#a19987", 129, 96, 254, 315);
        ledge(65, 20, 311);
        ledge(83, 12, 288);
        ledge(407, 23, 310);
        ledge(433, 9, 278);
        ledge(5, 14, 512);
        pane(140, 106, 232, 300, k);
      } else {
        rect("#25242259", 116, 116, 298, 281);
        pane(107, 107, 298, 275, k);
        rect("#a4998d", 98, 384, 316, 10);
        rect("#271b1444", 103, 394, 320, 8);
        if (k === 1) {
          rect("#686764", 0, 0, 512, 3);
          rect("#706a6045", 0, 0, 4, 512);
        }
      }
    }
    const shops = [
      "PIEKARNIA",
      "KSIĘGARNIA",
      "KAWIARNIA",
      "APTEKA",
      "KWIATY",
      "CUKIERNIA",
      "GALERIA",
      "BISTRO",
    ];
    let ox, oy;
    for (let k = 0; k < 64; k++) {
      ox = (k % 8) * W;
      oy = Math.floor(k / 8) * W;
      c.save();
      c.translate(ox, oy);
      c.beginPath();
      c.rect(0, 0, W, W);
      c.clip();
      rect("#fff", 0, 0, W, W);
      if(k>=60){
       rect(k===62?"#173832":"#212122",0,0,W,W)
       c.fillStyle="#f8e5be";c.font="600 60px Georgia";c.textAlign="center";c.textBaseline="middle";
       c.save();c.translate(256,268);c.scale(1,4.0)
       c.fillText(["KAWIARNIA","BISTRO","PIEKARNIA","MUZEUM"][k-60],0,0,420);c.restore()
      }
      if(k>=48 && k<=56){
        let key=k<54?"nawierzchnie":"dachy"
        let image=art[key],i=(k-36)%6;
        if(image){
          let w=image.width/3,h=k<54?image.height/2:image.height
          c.drawImage(image,w*(i%3)+2,h*Math.floor(i/3)+2,w-4,h-4,0,0,W,W)
        }else wall(1)
      }
      if (k < 7 || k == 9 || k == 11) wall(k);
      if (k == 7 || k == 8) {
        let red = k == 8;
        rect(red ? "#a3462e" : "#433f3c", 0, 0, W, W);
        for (let y = 0; y < W; y += 32)
          for (let x = 0; x < W; x += 16) {
            let b = red
              ? pick(["#b7522d", "#c16042", "#ac482f"])
              : pick(["#5f5e63", "#46454b", "#565760"]);
            rect(grad(x, y, 14, 0, "#0004", b, b, "#0003"), x, y, 16, 30);
            rect("#14090275", x, y, 16, 3);
          }
      }
      if (k == 10) {
        rect("#bdbbb2", 0, 0, W, W);
        for (let i = 0; i < W; i += 32)
          rect(
            grad(i, 0, 32, 0, "#878884", "#d4d3ce", "#aaa9a1", "#9d9c99"),
            i,
            0,
            32,
            512,
          );
        rect("#484848", 0, 0, 512, 3);
        pane(6, 123, 500, 130, 3);
      }
      if (k == 12) {
        rect("#ece2d3", 0, 0, W, W);
        for (let i = 0; i < 3; i++) {
          rect("#4c3127", 0, i * 256 - 12, 512, 24);
          rect("#492c21", i * 256 - 12, 0, 24, 512);
        }
        for (let i = 0; i < 2; i++) {
          c.strokeStyle = "#4a2e22";
          c.lineWidth = 19;
          c.beginPath();
          c.moveTo(2 + i * 508, 3);
          c.lineTo(256, 252);
          c.stroke();
        }
        rect("#442c21", 59, 302, 132, 162);
        rect("#201916", 73, 316, 103, 135);
        for (let j = 0; j < 4; j++) rect("#835940", 79 + j * 25, 322, 22, 123);
      }
      if (k >= 13 && k <= 18) {
        rect(
          ["#4f5153", "#bbb7af", "#687243", "#93856d", "#7b7771", "#5c5b5b"][
            k - 13
          ],
          0,
          0,
          W,
          W,
        );
        if (k == 14)
          bricks(128, 85.3333, ["#b7b2ab", "#bbb9b6", "#bfbcb6", "#b6b4ae"], 2);
        if (k == 17)
          bricks(
            39.385,
            25.6,
            ["#737373", "#797876", "#797675", "#646465", "#727273", "#85827e"],
            2.05,
          );
        if (k == 15 || k == 16)
          for (let i = 0; i < 15000; i++) {
            let x = R() * 512,
              y = R() * 512;
            rect(
              pick(["#23221277", "#efdf9877", "#35351599", "#524b3177"]),
              x,
              y,
              R() * 4 + 1,
              R() * 2 + 1,
            );
          }
        if (k == 13) {
          for (let i = 0; i < 2400; i++)
            rect(
              R() > 0.5 ? "#15131541" : "#d4d3cf50",
              R() * W,
              R() * W,
              R() * 2,
              R() * 2,
            );
          for (let i = 0; i < 4; i++) {
            let x = R() * 512,
              y = R() * 512;
            c.beginPath();
            c.moveTo(x, y);
            for (let j = 0; j < 13; j++) {
              x += R() * 11 - 5;
              y += R() * 9 - 2;
              c.lineTo(x, y);
            }
            c.strokeStyle = "#22212672";
            c.lineWidth = 0.85;
            c.stroke();
          }
        }
      }
      if ((k>=20&&k<=27)||k===32||k===33||k===34)signPanel(c,k);
      if (k == 35) {
        rect("#4e493e", 0, 0, W, W);
        for (let x = 0; x < 512; x += 13) rect("#383326", x, 0, 2, 512);
        for (let x = 72; x < 451; x += 185) {
          rect("#815439", x, 45, 174, 419);
          rect("#2e2925", x + 6, 53, 162, 183);
          pane(x + 11, 58, 152, 173, 3);
          rect("#6f452e", x + 9, 263, 151, 192);
          rect("#583c2a", x + 17, 272, 135, 174);
        }
        rect("#b7975a", 221, 278, 15, 12);
      }
      if (k == 28) {
        rect("#1f5a9e", 0, 0, 512, 512);
        rect("#fff", 11, 11, 490, 490);
        rect("#185a9e", 20, 20, 472, 472);
        c.font = "bold 440px Arial";
        c.fillStyle = "white";
        c.fillText("P", 104, 420);
      }
      if (k == 29) {
        rect("#11579a", 0, 0, 512, 512);
        c.fillStyle = "white";
        c.beginPath();
        c.moveTo(256, 16);
        c.lineTo(24, 480);
        c.lineTo(488, 480);
        c.fill();
        c.fillStyle = "#171822";
        c.beginPath();
        c.arc(249, 183, 34, 0, TAU);
        c.fill();
        c.lineWidth = 26;
        c.strokeStyle = "#191921";
        for (let p of [
          [250, 217, 264, 314, 333, 391],
          [262, 307, 216, 364, 182, 397],
          [175, 315, 247, 237, 325, 310],
        ]) {
          c.beginPath();
          c.moveTo(p[0], p[1]);
          c.lineTo(p[2], p[3]);
          c.lineTo(p[4], p[5]);
          c.stroke();
        }
        for (let j = 0; j < 5; j++) rect("#222", 101 + j * 65, 425, 42, 19);
      }
      if (k == 30) {
        rect("#686054", 0, 0, W, W);
        for (let j = 0; j < 500; j++)
          rect(
            R() > 0.5 ? "#30201355" : "#f4dbc451",
            R() * W,
            R() * W,
            R() * 6 + 2,
            R() * 83,
          );
        // Preserve the deterministic atlas stream used by subsequent tiles.
        if(art.kora)c.drawImage(art.kora,0,0,W,W);
      }
      if (k == 31) {
        rect("#b4b1a5", 0, 0, W, W);
        rect("#7f7e75", 0, 0, 7, W);
        rect("#f3f0e2", 8, 0, 3, W);
      }
      if (k < 19 || k == 30 || k == 31 || (k >= 20 && k < 28)) {
        clouds(k == 13 ? 0.095 : k == 15 ? 0.42 : k == 17 ? 0.045 : 0.115);
        noise(k == 13 ? 21 : k == 15 ? 36 : k == 6 ? 14 : 9);
      }
      c.restore();
    }
  });
}
export function foliage() {
  const R = rng(764);
  return canvas(2048, 1024, (c) => {
    for (let k = 0; k < 2; k++) {
      c.save();
      c.translate(1024 * k, 0);
      let tips = [];
      function limb(x, y, a, l, w, d) {
        let X = x + Math.sin(a) * l,
          Y = y - Math.cos(a) * l;
        c.lineCap = "round";
        c.lineWidth = w;
        c.strokeStyle = d > 2 ? "#544034" : "#5f5740";
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(X, Y);
        c.stroke();
        if (d == 0 || (d < 3 && R() < 0.68)) tips.push([X, Y, R()]);
        if (d > 0)
          for (let i = -1; i <= 1; i++)
            limb(
              X,
              Y,
              a + i * (0.29 + R() * 0.54) + (R() - 0.5) * 0.51,
              l * (0.55 + R() * 0.23),
              w * 0.59,
              d - 1,
            );
      }
      c.save();
      c.translate(512 * (1 - 0.67), 166);
      c.scale(0.67, 0.78);
      limb(512, 1100, -0.012, 382, 38, 5);
      for (let i = 0; i < 11; i++)
        limb(
          507,
          775 - R() * 227,
          (i % 2 === 0 ? -1 : 1) * (0.33 + R() * 0.92),
          104 + R() * 92,
          15,
          4,
        );
      c.restore();
      tips.sort((a, b) => b[1] - a[1]);
      for (let [x, y, t] of tips) {
        let l = 42 + R() * 101,
          q = (1 - y / 1000) * 0.64 + t * 0.36;
        for (let j = 0; j < 100; j++) {
          let a = R() * TAU,
            r = R() ** 0.59,
            u = 512 + (x - 512) * 0.67 + Math.cos(a) * r * l * 0.79,
            v = 166 + y * 0.78 + Math.sin(a) * r * l * 0.58;
          if (u < 13 || u > 1011 || v < 14 || v > 895) continue;
          let light =
            (q * 0.62 + 0.09 + R() * 0.33 - Math.sin(a) * r * 0.27) *
            (k ? 0.98 : 1);
          c.fillStyle =
            "hsl(" +
            (k ? 83 + R() * 22 : 64 + R() * 22) +
            ", " +
            (34 + R() * 20) +
            "%, " +
            (8 + light * 37) +
            "%)";
          c.beginPath();
          c.ellipse(u, v, 2.1 + R() * 6, 1.3 + R() * 4, a, 0, TAU);
          c.fill();
        }
      }
      c.restore();
    }
  });
}
