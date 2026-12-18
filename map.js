import {jumpRun} from "./skydive/spot.js"
import {walks} from "./foot/walks.js"
import {drives,approach,arrivalMessage} from "./approaches.js"
import {displayAirfield} from "./taxiways.js"
import {local,numberLabels,simplify} from "./address.js"
import { pois } from "./data.js";
import { clamp, lerp, near } from "./util.js";
const $ = (id) => document.getElementById(id);
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const localized = (n) => n.toFixed(1).replace(".", ",");
const length = (m) =>
  m < 995 ? Math.round(m) + " m" : localized(m / 1000) + " km";
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l");
const tone = (p) =>
  p.walk?"#79efbf":p.approach||p.type==="lądowisko"?"#6bf1d6":p.type == "park"
    ? "#75e4a6"
    : p.type==="adres"?"#9ebcd0":p.type==="szkoła"?"#b8afff"
    : p.type == "szpital"
      ? "#fe8382"
      : p.id >= 29 && p.id < 35
        ? "#68eacb"
        : ["most", "dworzec", "lotnisko", "przystanek", "uczelnia"].includes(
              p.type,
            )
          ? "#8bc5ff"
          : "#ffc775";
const icons = {
  pokaz:"M-5 5V-2Q0-8 5-2V5H-5M-5-2H5M0-2V5M-6 5H6",
  przejazd:"M-4-1L-3-4H3L4-1M-5 3V-1H5V3H-5M-4 3V5M4 3V5M-3 1H-2M3 1H2",
  osiedle:"M-5 5V-5H1V5M1-2H5V5M-6 5H6M-2-2H-1M-2 1H-1",
  park: "M-5 4L-2 0H-4L0-6L4 0H2L5 4H-5M0 4V6",
  most: "M-6 4V-3M6 4V-3M-6 1H6M-6-3Q0 3 6-3",
  szpital: "M-2-6H2V-2H6V2H2V6H-2V2H-6V-2H-2Z",
  lądowisko:"M-4-5V5M4-5V5M-4 0H4",
  transport:"M-5-4Q-4-6 0-6Q4-6 5-4V4H-5ZM-5 0H5M-3.5 4V6M3.5 4V6",
  lotnisko: "M0-6V6M-6 2L0-2L6 2M-2 6L0 5L2 6",
  dworzec: "M-4-5H4V3H-4ZM-4 0H4M-2 3L-4 6M2 3L4 6",
  sport: "M-5 3V-3Q0-8 5-3V3Q0 8-5 3ZM-5 0H5",
  zakupy: "M-5-2H5V5H-5ZM-2-1V-4Q0-7 2-4V-1",
  szkoła: "M-6-2L0-5L6-2L0 1L-6-2M-4-1V3Q0 6 4 3V-1M6-2V3",
  centrum: "M-6 0L0-5L6 0M-4-1V5H4V-1",
  rynek: "M0-6L1.7-2L6-2L2.5 1L4 5L0 3L-4 5L-2.5 1L-6-2L-1.7-2Z",
  zabytek: "M-6-2L0-6L6-2ZM-4 0V4M0 0V4M4 0V4M-6 5H6",
};
const walkerIcon=new Path2D("M0-3.85a1.24 1.24 0 1 1 .01 0M-5 0L-1-2L3 1H5M0-2L-1 1L2 3L3 6M-1 1L-3 5L-5 6")
for(const p of walks)p.icon=walkerIcon
for (let p of [...pois,...drives]) p.icon = new Path2D(icons[p.type] || icons.zabytek);
function size(c) {
  let w = c.clientWidth,
    h = c.clientHeight,
    k = Math.min(2, devicePixelRatio);
  if (c.width != Math.round(w * k) || c.height != Math.round(h * k)) {
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
  }
  return [w, h, k];
}
function path(p, ctx) {
  ctx.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
}
function fill(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function txt(c, s, x, y, color, font, stroke = "#15212c") {
  c.font = font;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineJoin = "round";
  c.lineWidth = 3.5;
  c.strokeStyle = stroke;
  c.strokeText(s, x, y);
  c.fillStyle = color;
  c.fillText(s, x, y);
}
// The atlas and immediate teleports finish the whole map at once.
function mapBase(...args) {
  const layers=mapLayers(...args)
  let step
  do step=layers.next();while(!step.done)
  return step.value
}
function* mapLayers(d, c, w, h, x, z, a, mini) {
  let batch=0
  const l = x - w / (2 * a),
    t = z - h / (2 * a),
    r = x + w / (2 * a),
    b = z + h / (2 * a);
  const included = ([X, Z, Q, P]) => !(X > r || Q < l || Z > b || P < t);
  c.fillStyle = "#192532";
  c.fillRect(0, 0, w, h);
  c.save();
  c.scale(a, a);
  c.translate(-l, -t);
  let areas = new Set(),
    roads = new Set(),
    buildings = new Set();
  d.cover(
    Math.max(-9000, l),
    Math.max(-9900, t),
    Math.min(14200, r),
    Math.min(8900, b),
    (q) => {
      for (let item of q.land) areas.add(item);
      if (a > 0.23) for (let item of q.houses) buildings.add(item);
      for (let s of q.r) roads.add(s.r);
    },
  );
  yield
  for (let group of [[4, 5], [2, 3, 7], [1]]) {
    c.fillStyle =
      group[0] == 1 ? "#195270" : group[0] == 2 ? "#203f39" : "#24303e";
    for (let [k, p, tri, ends] of areas)
      if (group.includes(k)) {
        if (k == 7 && a < 0.2) continue;
        c.beginPath();
        let start = 0;
        for (let stop of ends) {
          c.moveTo(p[start * 2], p[start * 2 + 1]);
          for (let i = start + 1; i < stop; i++)
            c.lineTo(p[i * 2], p[i * 2 + 1]);
          c.closePath();
          start = stop;
        }
        c.fill("evenodd");
        if(++batch%32===0)yield
      }
  }
  displayAirfield(c,l,t,r,b,a)
  yield
  c.fillStyle = "#344351";
  c.beginPath();
  for (let item of buildings)
    if (included(item.bounds)) {
      path(item[3], c);
      c.closePath();
      if(++batch%160===0)yield
    }
  c.fill();
  yield
  let levels = Array.from({ length: 10 }, () => new Path2D()),
    labels = new Map();
  for (let item of roads) {
    if(++batch%100===0)yield
    let [sid, cl, width, flags, , speed, p] = item;
    if (cl == 8 || cl == 9 || (cl >= 5 && a < 0.135) || (cl >= 4 && a < 0.044))
      continue;
    path(p, levels[cl]);
    if (a > 0.22 && sid && cl != 6 && cl != 5) {
      for (let i = 2; i < p.length; i += 2) {
        let X = p[i - 2],
          Z = p[i - 1],
          dx = p[i] - X,
          dz = p[i + 1] - Z,
          sz = Math.hypot(dx, dz),
          cx = X + dx * 0.5,
          cz = Z + dz * 0.5;
        if (
          cx < l ||
          cx > r ||
          cz < t ||
          cz > b ||
          sz < (labels.get(sid)?.sz || 0)
        )
          continue;
        labels.set(sid, {
          x: (cx - l) * a,
          z: (cz - t) * a,
          angle: Math.atan2(dz, dx),
          name: d.streets[sid],
          sz,
          cl,
        });
      }
    }
  }
  c.lineJoin = c.lineCap = "round";
  for (let border of [true, false]) {
    for (let k of [6, 7, 5, 4, 3, 2, 1, 0]) {
      let width = clamp(
        [10, 8, 7.2, 6.6, 5.1, 3.8, 2.4, 4.6][k] * a,
        [2.8, 2.4, 2, 1.3, 1, 0.6, 0.45, 0.65][k],
        32,
      );
      if (mini)
        width = Math.max(width, [4.3, 4, 3.7, 3, 2.45, 1.1, 0.9, 1.6][k]);
      c.lineWidth = (width + (border ? 1.7 : 0)) / a;
      c.strokeStyle = border
        ? "#132330"
        : k <= 1
          ? "#e1c596"
          : k == 2
            ? "#c3c4b8"
            : k == 3
              ? "#acb8c2"
              : k == 4
                ? "#8597a8"
                : k == 7
                  ? "#718698"
                  : "#4a6073";
      c.stroke(levels[k]);
      yield
    }
  }
  c.restore();
  const slots = [], occupied=[];
  if (a < 0.49) {
    for (let [name, X, Z] of [
      ["Bydgoszcz", 170, 475],
      ["Niemcz", 2198, -6740],
      ["Fordon", 10200, -2800],
      ["Górzyskowo", -1488, 1594],
      ["Osielsko", 4300, -6500],
      ...d.regions,
    ]) {
      let u = (X - l) * a,
        v = (Z - t) * a;
      if (
        u < 0 ||
        u > w ||
        v < 0 ||
        v > h ||
        slots.some(
          (pt) => Math.abs(pt[0] - u) < 107 && Math.abs(pt[1] - v) < 37,
        )
      )
        continue;
      slots.push([u, v]);occupied.push({x:u,z:v,r:5*name.length+3,h:10})
      txt(
        c,
        name.toUpperCase(),
        u,
        v,
        "#a4b9c9",
        "650 " +
          (name == "Bydgoszcz" || name == "Niemcz" ? 14 : 11) +
          "px Arial",
      );
    }
  }
  for (let q of [...labels.values()].sort(
    (a, b) => a.cl - b.cl || b.sz - a.sz,
  )) {
    if (
      q.sz * a < Math.min(55, q.name.length * 3) ||
      slots.some(
        (pt) => Math.abs(pt[0] - q.x) < 96 && Math.abs(pt[1] - q.z) < 50,
      )
    )
      continue;
    let angle = q.angle;
    if (angle > Math.PI / 2 || angle < -Math.PI / 2) angle += Math.PI;
    c.save();
    c.translate(q.x, q.z);
    c.rotate(angle);
    txt(
      c,
      q.name,
      0,
      0,
      mini ? "#cbd6db" : "#e0e8ed",
      "500 " + (mini ? 10 : 12) + "px Arial",
      "#233343eb",
    );
    c.restore();
    slots.push([q.x, q.z])
    if(++batch%12===0)yield
    if(!mini){
      // A chain of short oriented intervals reserves only the strip
      // actually occupied by a street name, even on a diagonal road.
      const half=c.measureText(q.name).width*.5+2
      const n=Math.max(1,Math.ceil(half/10))
      for(let j=0;j<n;j++){
        const d=half*(2*(j+.5)/n-1)
        occupied.push({x:q.x+d*Math.cos(angle),z:q.z+d*Math.sin(angle),r:10.3,h:9})
      }
    }
  }
  return occupied
}
export function cartography(d, car, ui) {
  const mini = $("minimap"),
    big = $("bigmap");
  let landingSites=d.helipads.map(p=>({x:p.x,z:p.z,pad:p.id,
    name:"Lądowisko · "+p.name,type:"lądowisko",icon:new Path2D(icons.lądowisko)}))
  let map = { x: car.x, z: car.z, a: 0.62 },
    cache = document.createElement("canvas"),
    cachedScale = 0,cachedX = 1e6,
    cachedZ = 1e6,
    shown = [],numbers=[],
    selected = null,
    route = null,
    dest = null,
    tab = 0,drivePoints=drives,walkPoints=walks,
    mode = false,
    visited = new Set(),
    counter = 0;
  try {
    visited = new Set(JSON.parse(localStorage.getItem("bdPlaces1") || "[]"));
  } catch {}
  const miniScale=()=>mini.clientWidth/(car.onFoot?car.person.agl>17||car.person.suit&&car.v>45?770:159:car.helicopter?(car.flight.onGround?522:car.flight.agl<42?881:1786):car.flying?(car.flight.onGround?1660:3940):530)
  function paint(c, view, small, w, h,occupied=[]) {
    let { x, z, a } = view;
    const u = (X) => (X - x) * a + w * 0.5,
      v = (Z) => (Z - z) * a + h * 0.5;
    const ax = u(car.x),
      az = v(car.z);
    if (route && route.length) {
      c.lineCap = c.lineJoin = "round";
      c.beginPath();
      c.moveTo(ax, az);
      for (let p of route) c.lineTo(u(p.x), v(p.z));
      for (let i = 0; i < 2; i++) {
        c.strokeStyle = i ? "#69fada" : "#0a514f";
        c.lineWidth = i ? 4 : 7;
        c.stroke();
      }
    }
    let visible = [];
    if(!small){
       occupied.push({x:ax,z:az,r:16,h:18})
       if(selected)occupied.push({x:u(selected.x),z:v(selected.z),r:16,h:16})
    }
    const points=!small&&tab===5?walkPoints:!small&&tab===4?drivePoints:car.helicopter?landingSites.concat(pois):small?pois:pois.concat(landingSites)
    for (let p of points) {
      let X = u(p.x),
        Z = v(p.z),
        r = small ? 8.6 : 12;
      if (
        X < -r ||
        Z < -r ||
        X > w + r ||
        Z > h + r ||
        visible.some((q) => Math.hypot(q.X - X, q.Z - Z) < r * 2.03) ||
        (Math.hypot(ax - X, az - Z) < r + 9 && small)
      )
        continue;
      visible.push({ X, Z, p });
      let color = tone(p);
      fill(c, X, Z, r + 2, "#0d1620");
      fill(c, X, Z, r, color);
      c.save();
      c.translate(X, Z);
      if (small) c.scale(0.77, 0.77);
      c.lineJoin = c.lineCap = "round";
      c.strokeStyle = "#13262f";
      c.lineWidth = 1.65;
      c.stroke(p.icon);
      c.restore();
      if(!small)occupied.push({x:X,z:Z,r:r+3,h:r+3})
    }
    ui.online?.()?.mapDraw(c,u,v,w,h,small,occupied,ax,az)
    if (!small) {
       shown=visible
       c.font="bold 12px Arial"
       for(let q of visible){
         const {X,Z,p}=q
         if(a<=.24&&!p.approach&&!p.walk&&![0,29,24].includes(p.id))continue
         const text=p.name,half=c.measureText(text).width*.5+4
         for(let [x,z] of [[X,Z+25],[X,Z-25],[X+half+17,Z],[X-half-17,Z]]){
           if(x-half<3||x+half>w-3||z<11||z>h-11)continue
           if(occupied.some(t=>Math.abs(x-t.x)<half+t.r&&Math.abs(z-t.z)<9+t.h))continue
           occupied.push({x,z,r:half,h:10})
           q.caption=[x,z,half]
           txt(c,text,x,z,"#fff","bold 12px Arial")
           break
         }
       }
    }
    const p = small ? dest : selected;
    if (p) {
      let X = u(p.x),
        Z = v(p.z);
      if(small&&p.skydive){
        const f=Math.max(1,Math.abs(X-ax)/(w/2-14),Math.abs(Z-az)/(h/2-14))
        X=ax+(X-ax)/f;Z=az+(Z-az)/f
      }
      fill(c, X, Z, 13, "#0b1722");
      fill(c, X, Z, 10, p.skydive?"#ffd789":"#64f9c5");
      fill(c, X, Z, 4, "#10241f");
    }
    if(car.onFoot&&car.parked){
      const park=car.parked
      const dx=u(park.x)-ax,dz=v(park.z)-az
      const gap=Math.max(.001,Math.hypot(dx,dz))
      const reach=small?clamp(gap,27,Math.min(w,h)*.5-18):Math.max(31,gap)
      const px=ax+dx*reach/gap,pz=az+dz*reach/gap
      c.save()
      c.beginPath();c.moveTo(ax,az);c.lineTo(px,pz)
      c.strokeStyle="#ffcc72c7";c.setLineDash([2.5,4]);c.lineWidth=1.6;c.stroke();c.setLineDash([])
      fill(c,px,pz,11,"#152432");fill(c,px,pz,9.5,"#ffd68a")
      c.font="bold 13px system-ui";c.fillStyle="#182c34";c.textAlign="center";c.textBaseline="middle"
      c.fillText("P",px,pz+.45)
      c.restore()
    }
    c.save();
    c.translate(ax, az);
    c.rotate(car.a);
    let size = small ? 1 : 1.13;
    c.scale(size, size);
    fill(c, 0, 0, 19, "#64ffe22d");
    c.shadowColor = "#030810";
    c.shadowBlur = 6;
    c.beginPath();
    if(car.onFoot){
      c.arc(0,0,6,0,Math.PI*2);c.moveTo(-4,-9);c.lineTo(0,-14);c.lineTo(4,-9)
    }else if(car.helicopter){
      c.moveTo(0,-14);c.bezierCurveTo(8,-14,8,-2,3,3)
      for(let [x,z] of [[1,10],[4,12],[4,14],[0,13],[-4,14],[-4,12],[-1,10],[-3,3]])c.lineTo(x,z)
      c.bezierCurveTo(-8,-2,-8,-14,0,-14)
      c.moveTo(-10,-5);c.lineTo(10,-5)
    }else if(car.flying){
      c.moveTo(0,-16)
      for(let [x,z] of [[2,-12],[2,-4],[14,3],[14,6],[2,2],[2,9],[6,12],[6,14],[0,12],[-6,14],[-6,12],[-2,9],[-2,2],[-14,6],[-14,3],[-2,-4],[-2,-12]])c.lineTo(x,z)
    }else{
    c.moveTo(0, -14);
    c.lineTo(10, 11);
    c.lineTo(0, 7);
    c.lineTo(-10, 11);
    }
    c.closePath();
    c.strokeStyle = "#122226";
    c.lineWidth = 5;
    c.stroke();
    c.strokeStyle = "#ffffff";
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = "#47f6c4";
    c.fill();
    c.restore();
  }
  // At 999 km/h the old cache edge arrives in less than a second. Build
  // its successor behind the live map, and keep drawing the player, route
  // and POIs on top of the current sheet until the new one is complete.
  let back=null,pending=null
  function prepareMini(){
    if(!pending||pending.ready)return
    const start=performance.now()
    do{
      if(pending.layers.next().done){pending.ready=true;break}
    }while(performance.now()-start<.85)
  }
  function miniDraw() {
    if (!mini.clientWidth || !mini.clientHeight) return;
    const [w,h,k]=size(mini),a=miniScale()
    const c=mini.getContext("2d")
    const W=Math.round(w*k*1.7),H=Math.round(h*k*2)
    const spanX=car.flying||car.onFoot?w*.311/a:150
    const spanZ=car.flying||car.onFoot?h*.364/a:150
    const coverage=(x,z)=>Math.max(Math.abs(x-car.x)/spanX,Math.abs(z-car.z)/spanZ)
    const offset=coverage(cachedX,cachedZ)
    const resize=a!==cachedScale||cache.width!==W||cache.height!==H
    const fast=car.onFoot&&car.person.suit&&car.v>50
    if(!fast||resize||pending&&coverage(pending.x,pending.z)>.94)pending=null
    if(!resize&&fast&&!pending&&offset>.33&&offset<.87){
      const x=car.x+clamp(car.vx*.41,-spanX*.6,spanX*.6)
      const z=car.z+clamp(car.vz*.41,-spanZ*.6,spanZ*.6)
      back??=document.createElement("canvas")
      back.width=W;back.height=H
      const ctx=back.getContext("2d")
      ctx.scale(k,k)
      pending={x,z,layers:mapLayers(d,ctx,W/k,H/k,x,z,a,true),ready:false}
    }
    if(!resize&&pending&&offset>.8&&coverage(pending.x,pending.z)<offset-.11&&(pending.ready||offset>1)){
      while(!pending.ready)prepareMini()
      const prev=cache
      cache=back;back=prev
      cachedX=pending.x;cachedZ=pending.z
      pending=null
    }else if(resize||offset>1){
      // A teleport, zoom, abrupt reversal or resize can outrun prediction.
      pending=null
      cachedScale=a;cachedX=car.x;cachedZ=car.z
      cache.width=W;cache.height=H
      const ctx=cache.getContext("2d")
      ctx.scale(k,k)
      mapBase(d,ctx,W/k,H/k,cachedX,cachedZ,a,true)
    }
    c.setTransform(k, 0, 0, k, 0, 0);
    c.drawImage(
      cache,
      (w - cache.width / k) / 2 + a * (cachedX - car.x),
      (h - cache.height / k) / 2 + a * (cachedZ - car.z),
      cache.width / k,
      cache.height / k,
    );
    paint(c, { x: car.x, z: car.z, a }, true, w, h);
  }
  function bigDraw() {
    if (!mode) return;
    let [w, h, k] = size(big),
      c = big.getContext("2d");
    c.setTransform(k, 0, 0, k, 0, 0);
    const occupied=mapBase(d, c, w, h, map.x, map.z, map.a, false);
    if(tab===3){
       c.save()
       c.translate(w*.5-map.a*map.x,h*.5-map.a*map.z)
       c.scale(map.a,map.a)
       c.beginPath();path(local[3],c);c.closePath()
       c.fillStyle="#61ffce0b";c.fill()
       c.lineWidth=1.6/map.a
       c.strokeStyle="#74f6d2d7";c.setLineDash([6/map.a,4/map.a]);c.stroke()
       c.restore()
    }
    paint(c, map, false, w, h,occupied);
    numbers=numberLabels(d,c,w,h,map.x,map.z,map.a,occupied)
  }
  function choose(p, focus = false) {
    selected = p;
    $("tip").hidden = !!p;
    $("destination").hidden = !p;
    $("destination").classList.toggle("walkTarget",!!p?.walk)
    if (p) {
      $("dest").querySelector("strong").textContent = p.name;
      $("heliJump").lastChild.textContent=p.pad!=null?"Start z H":"Helikopter"
      $("heliJump").title=p.pad!=null?"Start z lądowiska":"Zawiśnij nad tym miejscem"
      let safe = approach(d,p,car.vehicle) || d.destination(p);
      $("description").textContent =
        localAddress(p) +
        " · " +
        (p.walk?p.type:p.show?"Pokaz w oknie":p.approach?"Przejazd":safe?.s?.name || "Pobliska droga") +
        " · " +
        length(dist(p, car));
      if (focus) {
        map.x = p.x;
        map.z = p.z;
        map.a = p.walk?Math.max(1.87,map.a):p.approach?Math.max(1.45,map.a):p.street?Math.max(2.26,map.a):p.type==="osiedle"&&p.id==null ? .27 : Math.max(p.id>=51?1.18:.56,map.a);
      }
    }
    for (let btn of $("list").children)
      btn.classList.toggle("chosen", btn.point === p);
    bigDraw();
  }
  let streets = [],gorzStreets=[]
  const matchesLocal=p=>d.inGorz(p.x,p.z)||p.name.includes("Górzyskowo")
  const localAddress=p=>p.key==="molo"?"Myślęcinek":d.nearby(p.x,p.z)
  const normalizeQuery=q=>simplify(q).replace(/(\d)\s+([a-z])$/,"$1$2")
  function streetScore(p,q){
    const key=simplify(p.name)
    if(key===q)return 0
    if(p.street&&/\d/.test(q))return key.endsWith(" "+q)?1:key.endsWith(" "+q.split(" ").at(-1))?2:6
    if(key.startsWith(q))return 2
    if(p.type==="ulica")return 3
    if(p.type==="adres")return 9
    return 4
  }
  for (let [name, arr] of d.names) {
    let towns = new Map(),nearby=null,weight=Infinity
    for(const s of arr){
       const x=(s.x+s.X)/2,z=(s.z+s.Z)/2
       if(!d.inGorz(x,z))continue
       const score=Math.hypot(x+1463,z-1519)+s.cl*53-s.len*.128
       if(score<weight){weight=score;nearby={x,z,name,type:"ulica",location:"Bydgoszcz"}}
    }
    if(nearby)gorzStreets.push(nearby)
    for (let s of arr) {
      const where = d.place(s.x, s.z);
      if (!towns.has(where)) towns.set(where, []);
      towns.get(where).push(s);
    }
    for (let [location, a] of towns) {
      const cx = location == "Niemcz" ? 2198 : 0,
        cz = location == "Niemcz" ? -6612 : 0;
      const score = (s) =>
        Math.hypot(s.x - cx, s.z - cz) +
        100 * s.cl -
        Math.min(s.len, 100) * 0.3;
      let s = a.reduce((s, t) => (score(s) < score(t) ? s : t));
      streets.push({
        name,
        x: (s.X + s.x) / 2,
        z: (s.Z + s.z) / 2,
        type: "ulica",
        location,
      });
    }
  }
  const neighbourhoodHighlights=[71,53,57,51,52,54,61,73,70,62,64,65,60]
  const priority=p=>{const i=neighbourhoodHighlights.indexOf(p.id);return i>=0?i:p.type==="ulica"?500:100}
  function list() {
    const raw=normalizeQuery($("query").value)
    const area=tab===3||raw.includes("gorzyskowo")&&raw!=="gorzyskowo"
    const q=area&&raw!=="gorzyskowo"?raw.replace(/\bgorzyskowo\b/g,"").trim():raw
    const items = $("list")
    items.replaceChildren()
    const group=area?gorzStreets:streets
    let visible=(car.helicopter&&!q&&!area?landingSites.concat(pois):pois.concat(q?landingSites:[])).concat(q||area?group:[],q&&!area?d.districtNames:[])
       .filter(p=>!q||simplify(p.name).includes(q)||p.pad!=null&&("helikopter smiglowiec heliport "+(p.pad===3?"zoledowo":"")).includes(q))
    if(q)visible.push(...d.findNumbers(q,area))
    if(tab===4||!car.helicopter)for(const p of drives){
      if(q&&!simplify(p.name+" "+p.hints+" przejazd").includes(q))continue
      // Keep the square's drive next to its landmark in the initial list.
      if(!q&&!area&&p.key==="bistro")visible.splice(2,0,p)
      else visible.push(p)
    }
    const walking=walks.filter(p=>!q||simplify(p.name+" "+p.type+" "+p.search+" spacer pieszo").includes(q))
    if(tab===5)visible=walking
    else if(tab===4)visible=visible.filter(p=>p.approach&&(!area||matchesLocal(p)))
    else visible=visible.filter(p=>area?matchesLocal(p):!tab||(p.location||d.place(p.x,p.z))===(tab===1?"Bydgoszcz":"Niemcz"))
    if(q&&!tab&&!area)visible.push(...walking)
    if(q){
       const score=new Map(visible.map(p=>[p,streetScore(p,q)]))
       visible.sort((a,b)=>score.get(a)-score.get(b)||dist(a,car)-dist(b,car))
    }else if(area)visible.sort((a,b)=>priority(a)-priority(b)||a.name.localeCompare(b.name,"pl"))
    if(tab===4)drivePoints=visible
    if(tab===5)walkPoints=visible
    for (let p of (q?visible.slice(0,Math.max(128,pois.length)):visible)) {
      let el = document.createElement("button");
      el.innerHTML =
        '<svg><use href="#' +
        (p.walk?"walkIcon":p.pad!=null?"heliIcon":p.approach||p.type == "ulica" ? "go" : "pin") +
        '"/></svg><span></span><em></em>';
      el.firstElementChild.style.color = tone(p);
      el.point = p;
      if (selected === p) el.classList.add("chosen");
      let name = el.querySelector("span");
      name.textContent = p.name;
      let sub = document.createElement("small");
      sub.textContent =
        localAddress(p) +
        " · " +
        p.type +
        (visited.has(p.id) ? "  ✓" : "");
      name.append(sub);
      el.querySelector("em").textContent = length(dist(p, car));
      el.onclick = () => choose(p, true);
      items.append(el);
    }
    if (!visible.length) items.innerHTML = "<p>Nie znaleziono miejsca.</p>";
    items.scrollTop = 0;
    $("found").textContent =
      tab===5?visible.length+" / "+walks.length+" spacerów":tab===4?visible.length+" / "+drives.length+" przejazdów":visited.size + " / " + pois.length + " odwiedzonych";
  }
  $("query").oninput = list;
  $("query").onkeydown = (e) => {
    if (e.key == "Enter") {
      $("list").querySelector("button")?.click();
      $("query").blur();
    }
  };
  for (let el of $("tabs").children)
    el.onclick = () => {
      tab = Number(el.dataset.view);
      for (let btn of $("tabs").children) btn.classList.toggle("on", btn == el);
      list();
      if (tab===4||tab===5){
        const points=tab===5?(walkPoints.length?walkPoints:walks):drivePoints.length?drivePoints:drives
        const xs=points.map(p=>p.x),zs=points.map(p=>p.z)
        const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs)
        map.x=(left+right)*.5;map.z=(top+bottom)*.5
        map.a=clamp(Math.min((big.clientWidth-73)/(right-left+160),(big.clientHeight-127)/(bottom-top+160)),.033,1.51)
        choose(null)
      }else if (tab===3){
        map.x=-1533;map.z=1561
        map.a=clamp(Math.min((big.clientWidth-48)/1963,(big.clientHeight-70)/1850),.06,.693)
        choose(null)
      } else if (tab) {
        map.x = tab == 1 ? 2600 : 2175;
        map.z = tab == 1 ? -150 : -6780;
        map.a = tab == 1 ? 0.053 : 0.22;
        choose(null);
      } else {
        map.x = car.x;
        map.z = car.z;
        map.a = 0.42;
        choose(null);
      }
    };
  function open() {
    ui.set("map");
    mode = true;
    map.x = car.x;
    map.z = car.z;
    map.a=car.helicopter?.249:car.flying?.103:.53
    $("follow").title=car.onFoot?"Pokaż postać":car.winged?"Pokaż koparko-samolot":car.helicopter?"Pokaż helikopter":car.flying?"Pokaż odrzutowiec":"Pokaż auto"
    $("teleport").lastChild.nodeValue=car.flying?car.vehicle===3?"Wróć do koparki":"Wsiądź do auta":"Teleportuj"
    $("route").lastChild.nodeValue=car.onFoot?"Wskaż kierunek":car.flying?"Wskaż kurs":"Wyznacz trasę"
    $("query").value = "";
    tab = 0;
    for (let el of $("tabs").children)
      el.classList.toggle("on", el == $("tabs").firstElementChild);
    list();
    choose(null);
  }
  function close() {
    mode = false;
    ui.set("drive");
    miniDraw();
  }
  let dragging = null;
  big.onpointerdown = (e) => {
    dragging = { x: e.clientX, y: e.clientY, a: map.x, b: map.z };
    big.setPointerCapture(e.pointerId);
  };
  big.onpointermove = (e) => {
    if (!dragging) return;
    map.x = clamp(dragging.a - (e.clientX - dragging.x) / map.a, -9000, 14200);
    map.z = clamp(dragging.b - (e.clientY - dragging.y) / map.a, -9900, 8900);
    bigDraw();
  };
  big.onpointerup = (e) => {
    if (!dragging) return;
    let clicked =
      Math.hypot(e.clientX - dragging.x, e.clientY - dragging.y) < 5;
    dragging = null;
    if (!clicked) return;
    let rect = big.getBoundingClientRect(),
      X = e.clientX - rect.x,
      Z = e.clientY - rect.y;
    pickAt(rect,X,Z)
  };
  function pickAt(rect,X,Z){
    if(ui.online?.()?.mapClick(X,Z))return
    let found = shown.find((p) => Math.hypot(p.X - X, p.Z - Z) < 16);
    if(!found)found=shown.find(p=>p.caption&&Math.abs(X-p.caption[0])<p.caption[2]&&Math.abs(Z-p.caption[1])<10)
    if (found) {
      choose(found.p);
      return;
    }
    const number=numbers.find(q=>Math.abs(q.X-X)<q.r+3&&Math.abs(q.Z-Z)<10)
    if(number){choose(number.p);return}
    let x = clamp(map.x + (X - rect.width * 0.5) / map.a, -8995, 14195),
      z = clamp(map.z + (Z - rect.height * 0.5) / map.a, -9895, 8895);
    choose({ x, z, name: "Wybrany punkt" });
  }
  big.onpointercancel = () => (dragging = null);
  function zoom(s, x = 0, z = 0) {
    let a = map.a;
    map.a = clamp(map.a * s, 0.023, 5);
    map.x = clamp(map.x + x * (1 / a - 1 / map.a), -9000, 14200);
    map.z = clamp(map.z + z * (1 / a - 1 / map.a), -9900, 8900);
    bigDraw();
  }
  big.onwheel = (e) => {
    e.preventDefault();
    let b = big.getBoundingClientRect();
    zoom(
      Math.exp(-e.deltaY * 0.0027),
      e.clientX - b.x - b.width / 2,
      e.clientY - b.y - b.height / 2,
    );
  };
  $("plus").onclick = () => zoom(1.6);
  $("minus").onclick = () => zoom(1 / 1.6);
  $("follow").onclick = () => {
    map.x = car.x;
    map.z = car.z;
    map.a = 0.7;
    choose(null);
  };
  $("unpick").onclick = () => choose(null);
  $("leave").onclick = close;
  $("mini").onclick = $("atlas2").onclick = open;
  function cancel() {
    if(car.person)car.person.target=null
    dest = null;
    route = null;
    $("nav").hidden = true;
  }
  $("cancel").onclick = cancel;
  $("teleport").onclick = () => {
    if (!selected) return;
    let p = approach(d,selected,car.vehicle) || d.destination(selected);
    if (!p) {
      $("description").textContent =
        "Brak miejsca na drodze. Wybierz inny punkt.";
      return;
    }
    cancel();
    ui.jump(p.x, p.z, p.a,p);
    close();
    ui.toast(arrivalMessage(selected));
  };
  $("footJump").onclick=()=>{
    if(!selected)return
    const site=selected
    cancel()
    const result=ui.walk(site)
    if(result){close();ui.toast(site.tip||result)}
    else $("description").textContent="Brak wolnego miejsca w pobliżu."
  }
  $("heliJump").onclick=()=>{
    if(!selected)return
    const {x,z,name,pad}=selected
    let a=car.a
    if(Math.min(14200-x,x+9000,8900-z,z+9900)<710)a=Math.atan2(200-x,z)
    ui.fly(pad!=null?{heli:true,pad}:{heli:true,air:true,x,z,a,height:94})
    close();ui.toast(pad==null?"Zawis · "+name:name)
  }
  $("highJump").onclick=()=>{
    if(!selected)return
    if(ui.online?.()?.race.locked()){$("description").textContent="Poczekaj na start";return}
    const net=ui.online?.()?.net
    const site=selected
    const options=jumpRun(site,d.bounds,net?.sharing?net.id-1:0)
    if(!options){$("description").textContent="Wybierz miejsce wewnątrz granic mapy.";return}
    if(!ui.highJump(options))return
    routeTo({...site,skydive:true});close()
  }
  $("airJump").onclick=()=>{
    if(!selected)return
    const {x,z,name}=selected
    let a=car.a
    if(Math.min(14200-x,x+9000,8900-z,z+9900)<2300)a=Math.atan2(200-x,z)
    if(selected.id===67){ui.fly();close();ui.toast("Pas 08 · przytrzymaj W");return}
    ui.fly({air:true,x,z,a,height:360,speed:138})
    close();ui.toast("Nad celem · "+name)
  }
  $("route").onclick = () => {
    if (!selected) return;
    routeTo(selected);close()
  };
  function routeTo(point){
    if(car.person)car.person.target=null
    dest = point;
    route=car.flying||car.onFoot?[dest]:d.route(car.x,car.z,dest,car.y);
    if (!route) route = [d.safe(dest.x, dest.z) || dest];
    dest = { ...dest, x: route.at(-1).x, z: route.at(-1).z };
    if(dest.skydive&&car.person)car.person.target=dest
    $("nav").hidden = false;
    guide();
  };
  function guide() {
    if (!dest) return;
    const flying=car.onFoot&&(car.person.mode==="freefall"||car.person.mode==="chute"||car.person.mode==="jetpack")
    if(dest.skydive&&!flying){
      if(car.onFoot){
       const gap=Math.round(dist(car,dest)),water=car.person.wet
       ui.toast((water?"Wodowanie":car.person.mode==="ragdoll"?"Twarde lądowanie":"Lądowanie")+" · "+gap+" m od celu")
      }
      cancel();return
    }
    if (!flying&&dist(car,dest)<(car.onFoot?3.5:car.helicopter?18:car.flying?152:16)){
      ui.toast("Jesteś na miejscu · " + dest.name);
      cancel();
      return;
    }
    if(car.flying||car.onFoot){
      $("nav").querySelector("span").textContent=dest.skydive?length(dist(car,dest))+" · "+dest.name:dest.name+" · "+length(dist(car,dest))
      $("nav").querySelector("svg").style.transform="rotate("+(Math.atan2(dest.x-car.x,car.z-dest.z)-car.a-Math.PI/4)+"rad)"
      return
    }
    let closest = Infinity,
      j = 0;
    for (let i = 0; i < Math.min(route.length, 30) - 1; i++) {
      let a = route[i],
        b = route[i + 1],
        q = near(car.x, car.z, a.x, a.z, b.x, b.z);
      if (q.d < closest) {
        closest = q.d;
        j = i;
      }
    }
    if (closest < 400 && route.length > 1) {
      let A = route[j],
        B = route[j + 1],
        pt = near(car.x, car.z, A.x, A.z, B.x, B.z);
      route.splice(0, j + 1, pt);
    } else if (closest > 600 && counter % 15 == 0) {
      let next = d.route(car.x, car.z, dest,car.y);
      if (next) route = next;
    }
    let distance = 0,
      prev = car;
    for (let q of route) {
      distance += dist(prev, q);
      prev = q;
    }
    $("nav").querySelector("span").textContent =
      dest.name + " · " + length(distance);
    let next = route.find((p) => dist(p, car) > 13) || dest;
    $("nav").querySelector("svg").style.transform =
      "rotate(" +
      (Math.atan2(next.x - car.x, car.z - next.z) - car.a - Math.PI / 4) +
      "rad)";
  }
  const reach=pois.map(p=>d.destination(p)||p)
  const visitedSite=p=>{
    const distance=dist(p,car),approach=dist(reach[p.id],car)
    // Tightly spaced street frontages should be discovered individually.
    if(p.id===71||p.id===72)return approach<11.6||distance<16.72
    if(p.id>=74)return approach<16.53||distance<24
    const radius=p.type==="sport"||p.type==="park"?74:p.type==="zakupy"?79:44
    return approach<25||distance<radius
  }
  function update() {
    counter++;
    miniDraw();
    guide();
    if(car.flying||car.person?.agl>7)return
    for (let p of pois)
      if (
        !visited.has(p.id) &&
        visitedSite(p)
      ) {
        visited.add(p.id);
        try {
          localStorage.setItem("bdPlaces1", JSON.stringify([...visited]));
        } catch {}
        if (counter > 3)
          ui.toast(
            "Odkryto · " + p.name + "   " + visited.size + "/" + pois.length,
          );
      }
  }
  window.addEventListener("resize", () => {
    if (mode) bigDraw();
    else miniDraw();
  });
  function panPad(x,y,scale,dt){
    if(!mode)return
    if(selected&&(x||y))choose(null)
    const rate=(Math.min(834,big.clientWidth)*.89+64)*dt/map.a
    map.x=clamp(map.x+rate*x,-8995,14195)
    map.z=clamp(map.z+rate*y,-9895,8895)
    map.a=clamp(map.a*Math.exp(1.95*scale*dt),.023,5)
    bigDraw()
  }
  function pickCenter(){
    if(!mode)return
    const rect=big.getBoundingClientRect()
    pickAt(rect,rect.width*.5,rect.height*.5)
  }
  return { open, close, update, prepareMini, cancel, redraw:bigDraw,routeTo,panPad,pickCenter,get selected(){return selected} };
}
