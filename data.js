import {handheld} from "./device.js"
import {StreetPart,Junction} from "./compactRoads.js"
import {oldTownFloor} from "./embankment.js"
import {attachKossakaUnits} from "./kossakaUnits.js"
import {attachArena} from "./arena.js"
import {attachGorzShops} from "./gorzShops.js"
import {shopAttach} from "./kossakaShop.js"
import reopened from "./restored.json" with {type:"json"}
import {supplementTrees} from "./gorzVegetation.js"
import {attachGorzFlats} from "./gorzFlats.js"
import {attachPads} from "./helipads.js"
import {attachLeisure} from "./gorzLeisure.js"
import {skateBarriers} from "./gorzSkate.js"
import {addresses} from "./address.js"
import {attachGorzHomes} from "./gorzHome.js"
import {attachGorzHistory} from "./gorzHistory.js"
import {attachPolonia} from "./polonia.js"
import {attachArkady} from "./arkady.js"
import {attachHospitals} from "./hospitals.js"
import {attachAirfield} from "./airfield.js"
import {attachZawisza} from "./zawisza.js"
import {attachWaterTower} from "./water-tower.js"
import {attachFocus} from "./focus.js"
import {attachPhilharmonic} from "./philharmonic.js"
import {attachFordon} from "./fordon.js"
import {attachPostOffice} from "./postoffice.js"
import {attachPark} from "./park.js"
import {attachStation} from "./station.js"
import {attachBasilica} from "./basilica.js"
import {attachGdanska} from "./gdanska.js"
import {attachVillas} from "./villaParcels.js"
import {attachLloyd} from "./lloyd.js"
import transit from "./services.json" with {type:"json"}
import caps from './caps.json' with {type:'json'}
import alignment from "./alignment.json" with {type:"json"}
import {attachMarket} from "./market.js"
import {attachRiversideCafe} from "./riversideCafe.js"
import {attachNiemcz} from "./niemcz.js"
import hydro from "./hydro.json" with {type:"json"}
import overpass from "./overpass.json" with {type:"json"}
import {attachOpera} from "./opera.js"
import {groundFloors,filled,ceiling} from "./portals.js"
import {setupArrivals} from "./spawn.js"
import {controlsOnStreets} from "./regulations.js"
import {readStreetProps} from "./signs.js"
import {kerbs} from "./curbs.js"
import {gardens} from "./gardens.js"
import {trees} from "./wood.js"
import {survey} from "./blocks.js"
import towns from "./districts.json" with { type: "json" };
import { near, contains, clamp } from "./util.js";
export const pois = [
  ["Most Staromiejski", 91, 176, "most"],
  ["Stary Rynek", 17, 338, "rynek"],
  ["Spichrze nad Brdą", 115, 234, "zabytek"],
  ["Opera Nova", -152, 63, "kultura"],
  ["Wyspa Młyńska", -225, 231, "park"],
  ["Młyny Rothera", -320, 235, "kultura"],
  ["Katedra Bydgoska", -63, 236, "zabytek"],
  ["Rybi Rynek", 183, 237, "rynek"],
  ["Wieża ciśnień", -621, 586, "zabytek"],
  ["Bydgoszcz Główna", -524, -1100, "dworzec"],
  ["Filharmonia Pomorska", 725, -442, "kultura"],
  ["Bazylika św. Wincentego", 1159, -231, "zabytek"],
  ["Focus Bydgoszcz", 1191, 139, "zakupy"],
  ["Hala Łuczniczka", 1749, 604, "sport"],
  ["Most Uniwersytecki", 1188, 486, "most"],
  ["Stadion Polonii", 1627, -280, "sport"],
  ["Zielone Arkady", 716, 997, "zakupy"],
  ["Stadion Zawiszy", 1371, -2299, "sport"],
  ["Park Myślęcinek · molo", 2474, -4282, "park"],
  ["Ogród zoologiczny", 2440, -4084, "park"],
  ["Ogród botaniczny", 2702, -5382, "park"],
  ["Port Lotniczy Bydgoszcz", -154, 3460, "lotnisko"],
  ["Exploseum", 5045, 5948, "kultura"],
  ["Politechnika Bydgoska", 8771, -2008, "uczelnia"],
  ["Stary Fordon", 11638, -2710, "rynek"],
  ["Most Fordoński", 11616, -1922, "most"],
  ["Dolina Śmierci", 9247.367, -3681.653, "zabytek"],
  ["Szpital im. Jurasza", 2162, -281, "szpital"],
  ["Szpital im. Biziela", 1831, 1080, "szpital"],
  ["Niemcz", 2198, -6612, "centrum"],
  ["Szkoła im. Agaty Mróz", 2181, -6302, "szkoła"],
  ["Kościół w Niemczu", 2384, -6111, "zabytek"],
  ["Niemcz • Mickiewicza", 2618, -6277, "przystanek"],
  ["Niemcz • Malczewskiego", 2650, -7160, "przystanek"],
  ["Niemcz • Krzyszkowiaka", 2696, -7712, "przystanek"],
  ["Stary Kartodrom · Drift",4213.7,835.9,"sport"],
  ["Tor Bydgoszcz Kartodrom",4244,727,"sport"],
  ["Hotel Pod Orłem",252,-103,"zabytek"],
  ["Pałacyk Lloyda",202,272,"zabytek"],
  ["Nowe Spichrze",238,285,"zabytek"],
  ["Dom Towarowy Jedynak",228,-101,"zabytek"],
  ["Plac Wolności",323,-205,"rynek"],
  ["Niemcz · Posterunek Policji",2571,-6832,"centrum"],
  ["Niemcz · Bydgoska 52",2249,-6411,"zakupy"],
  ["Kamienica · plac Wolności 1",357,-261,"zabytek"],
  ["Niemcz · Klinika Zdrówko",2757,-6370,"szpital"],
  ["Niemcz · Kusocińskiego",2567,-7339,"zakupy"],
  ["Niemcz · Kolonijna 25",2744,-7742,"zakupy"],
  ["Poczta Główna",239,128,"zabytek"],
  ["Focus · wjazd na parking",1299,-37,"zakupy"],
  ["Polonia · tor żużlowy",1586,-301,"sport"],
  ["Górzyskowo · Kossaka",-1320,1343,"centrum"],
  ["Górzyskowo · Matki Kościoła",-1686,1409,"zabytek"],
  ["Górzyskowo · Gersona",-1420,1565,"centrum"],
  ["SP 12 · Rada Osiedla Górzyskowo",-1847,1004,"szkoła"],
  ["Kaplica przy Kcyńskiej",-1953.5,1114.9,"zabytek"],
  ["Cmentarz przy Kossaka",-1781.6,1488.2,"zabytek"],
  ["Skatepark Górzyskowo",-1662.02,1619.036,"sport"],
  ["SP 61 · Krucza 5a",-1344,1267,"szkoła"],
  ["SP 30 · Czackiego 8",-760,1593,"szkoła"],
  ["Kossaka 72 · dawne przedszkole",-1585.5,1399.7,"szkoła"],
  ["Zajezdnia MZK · Inowrocławska 11",-1028,2003,"transport"],
  ["Gołębia 67 · NEST",-1841,1326,"osiedle"],
  ["Orla · kamienice",-693.6,833.81,"osiedle"],
  ["Perłowa Dolina",-1068,1199,"osiedle"],
  ["Podniebne Ogrody",-1884,1712,"osiedle"],
  ["Kossaka 82 · Wesołe Serduszka",-2026,1614,"szkoła"],
  ["EPBY · Pas 08/26",-2619.86,3295.97,"lotnisko"],
  ["Aeroklub Bydgoski · Biedaszkowo 28d",-2013.971,2235.626,"lotnisko"],
  ["Hangary Aeroklubu",-2033.25,2159.21,"lotnisko"],
  ["Inowrocławska 27A",-1271,1972,"osiedle"],
  ["Kossaka 50 · SAM",-1393.3,1357.01,"zakupy"],
  ["Kossaka 48 · Warzywniak",-1363.89,1346.19,"zakupy"],
  ["Różana · ogrody działkowe",-1800,2400,"park"],
  ["Szubińska 93–95 · Wident",-2150.05,997.139,"szpital"],
  ["Kcyńska 44 · poczta",-1818.344,939.081,"centrum"],
  ["Bielicka 41 · Stokrotka",-555.87,1565.987,"szkoła"],
  ["Przedszkole nr 34 · remont",-2103,851,"szkoła"],
  ["Park handlowy · Kossaka 82",-1993,1617,"zakupy"],
  ["ALDI · Jaskółcza 43",-1996,1553,"zakupy"],
  ["Lidl · Inowrocławska 21",-1153,1995,"zakupy"],
  ["Biedronka · Inowrocławska 1A",-708,1962,"zakupy"],
  ["Biedronka · Żwirki i Wigury 11C",-2066,1194,"zakupy"],
  ["Biedronka · Kossaka 17",-1019,1249,"zakupy"],
  ["Pepco · Kossaka 23",-1040,1275,"zakupy"],
  ["Abrahama 1 · Kacperek",-1678,635,"szkoła"],
  ["Grupa Moderator Arena",1855.13,595.93,"sport"],
  ["Lodowisko Torbyd",1579.55,567.36,"sport"],
  ["Łaźnia Miejska · Skorupki 2",-639.13,850.665,"zabytek"],
  ["Kossaka 43 · Rumas",-1272.7,1326.4,"zakupy"],
  ["Kossaka 33 · BD King Kebab",-1194.3,1298.2,"zakupy"],
  ["Stroma 34 · Tortoland",-876.9,1136.2,"zakupy"],
  ["Klub Logistyk · Szubińska 101",-2431,1152,"kultura"],
  ["Ikara 18 · dawny Apollo",-2457,1223,"osiedle"],
  ["Górzyskowo 14 · rampa",-1693,2306,"osiedle"],
  ["Folwark Goryczkowo · Orla 66",-1057.74,973.17,"zabytek"],
  ["Dąb Lotników · Inowrocławska 11",-1012.65,1947.72,"park"],
  ["Foton · Piękna 13",-1295,811,"zabytek"],
].map(([name, x, z, type], id) => ({ name, x, z, type, id }));
export const S = 160;
export function createData(d,files={}) {
  d.areas=d.areas.filter(a=>a[0]>1).concat(hydro.map(a=>[1,a[1].slice(),...a.slice(2)]))
  // Mill Island. Keep the two clipped vertices on the unsplit opposite edge.
  for(const a of d.areas)if(a[0]===1){
    const p=a[1]
    for(let i=0;i<p.length;i+=2)if(p[i]===0&&p[i+1]===1567)p[i+1]=1561+119*15/291
  }
  for(let [i,r] of Object.entries(overpass.update))d.roads[+i]=[...r.slice(0,6),[...r[6]]]
  for(let r of overpass.extra)d.roads.push([...r.slice(0,6),[...r[6]]])
  for(let [i,coords] of Object.entries(alignment.shift))d.roads[+i][6]=[...coords]
  for(let r of alignment.aprons)d.roads.push([...r.slice(0,6),[...r[6]]])
  for(let [i,r] of Object.entries(caps.update))d.roads[+i]=[...r.slice(0,6),[...r[6]]]
  for(let r of caps.extra)d.roads.push([...r.slice(0,6),[...r[6]]])
  d.lines=transit.routes
  for(let r of transit.extra)d.roads.push([...r.slice(0,6),[...r[6]]])
  // Road works in the map extract temporarily removed several existing
  // carriageways. Append them after numbered ways for stable deck IDs.
  d.restored=[]
  for(const [name,cl,w,flags,lanes,speed,path,id] of reopened){
    let sid=d.streets.indexOf(name)
    if(sid===-1)sid=d.streets.push(name)-1
    let r=[sid,cl,w,flags,lanes,speed,[...path]]
    r.workId=id;d.roads.push(r);d.restored.push(r)
  }
  // Narrow individual segments at gateways and between surveyed walls.
  // Keep the graph, node ids and unaffected stretches of the same road.
  for(const [id,widths] of Object.entries(alignment.widths))d.roads[id].widths=widths
  survey(d,files.roofs);groundFloors(d);d.ceiling=(x,z,y,pad)=>ceiling(d,x,z,y,pad);
  const grid = new Map(),
    big = new Map(),
    segments = [],
    names = new Map();
  function cell(i, j) {
    let n = i * 10000 + j;
    if (!grid.has(n))
      grid.set(n, {
        n,
        i,
        j,
        b: [],
        s: [],
        cars: [],
        trees: [],
        r: [],
        p: [],
        land: [],
        houses: [],
        water: [],
        solid: [],
      });
    return grid.get(n);
  }
  const at = (x, z) => cell(Math.floor(x / S), Math.floor(z / S));
  function cover(x, z, X, Z, fn) {
    for (let i = Math.floor(x / S); i <= Math.floor(X / S); i++)
      for (let j = Math.floor(z / S); j <= Math.floor(Z / S); j++)
        fn(cell(i, j));
  }
  const box = (p) => {
    let l = 1e6,
      t = 1e6,
      r = -1e6,
      b = -1e6;
    for (let i = 0; i < p.length; i += 2) {
      let x = (p[i] /= 10),
        z = (p[i + 1] /= 10);
      l = Math.min(l, x);
      r = Math.max(r, x);
      t = Math.min(t, z);
      b = Math.max(b, z);
    }
    return [l, t, r, b];
  };
  for (let b of d.buildings) {
    let bounds = box(b[3]);
    if (b[4]) b[4].forEach(box);
    let [l, t, r, q] = bounds;
    b.bounds = bounds;
    at((l + r) / 2, (t + q) / 2).b.push(b);
    cover(l - 4, t - 4, r + 4, q + 4, (c) => c.houses.push(b));
  }
  for (let a of d.areas) {
    let bounds = box(a[1]),
      [l, t, r, b] = bounds;
    a.bounds = bounds;
    let i = Math.floor((l + r) / 640),
      j = Math.floor((t + b) / 640),
      n = i * 1000 + j;
    if (!big.has(n)) big.set(n, { n, i, j, areas: [] });
    big.get(n).areas.push(a);
    if (
      a[0] == 1 ||
      a[0] == 2 ||
      a[0] == 3 ||
      a[0] == 4 ||
      a[0] == 5 ||
      a[0] == 6 ||
      a[0] == 7
    ) {
      cover(l - 4, t - 4, r + 4, b + 4, (c) => {
        c.land.push(a);
        if (a[0] == 1) c.water.push(a);
      });
    }
  }
  const graph = new Map();
  function node(x, z) {
    let k = Math.round(x * 10) * 400000 + Math.round(z * 10);
    if (!graph.has(k)) graph.set(k,handheld?new Junction(x,z):{ x, z, e: [] });
    return graph.get(k);
  }
  for (let r of d.roads) {
    let [sid, cl, w, flags, lanes, speed, p] = r;
    let name = d.streets[sid];
    r.bounds = box(p);
    let length=0,prior=null;
    if(name==="Most Staromiejski")w=58;

    for (let i = 2; i < p.length; i += 2) {
      let x = p[i - 2],
        z = p[i - 1],
        X = p[i],
        Z = p[i + 1],
        len = Math.hypot(X - x, Z - z);
      if (!len) continue;
      const metres=(r.widths?.[i/2-1]??w)/10
      let s = handheld?new StreetPart(r,i/2-1,segments.length,len,length,name,metres,cl<=4&&metres<4.5?1:lanes):{
        r,
        x,
        z,
        X,
        Z,
        name,
        track:!!(flags&4096),
        cycle:!!(flags&32),
        tram:!!(flags&64),
        double:!(flags&1)&&cl<=2&&lanes>=3,
        cl,
        w: metres,
        flags,
        len,
        segmentId: segments.length,
        index: i / 2 - 1,
        offset: length,
        ux: (X - x) / len,
        uz: (Z - z) / len,
        first: i == 2,
        last: i == p.length - 2,
        speed,
        lanes: cl<=4&&metres<4.5?1:lanes,
      };
      if(flags&2&&prior){
       s.prev=prior;prior.next=s
      }
      prior=s
      length += len;
      segments.push(s);
      at((x + X) / 2, (z + Z) / 2).s.push(s);
      if (cl <= 7) {
        let a = node(x, z),
          b = node(X, Z);
        s.a = a;
        s.b = b;
        const k = s.track?2.45:cl < 4 ? 1 : cl == 4 ? 1.12 : cl == 5 ? 1.66 : cl===6?2.23:3.58;
        s.cost=k;s.rev=(flags&1)?52:1
        if(handheld){
          a.add(b,len*k)
          b.add(a,len*k*s.rev)
        }else{
          a.e.push([b, len * k]);
          b.e.push([a, len * k * s.rev]);
        }
        if (sid) {
          if (!names.has(name)) names.set(name, []);
          names.get(name).push(s);
        }
      }
      cover(
        Math.min(x, X) - 16,
        Math.min(z, Z) - 16,
        Math.max(x, X) + 16,
        Math.max(z, Z) + 16,
        (c) => c.r.push(s),
      );
    }
  }
  if(handheld)graph.clear()
  box(d.niemcz);
  for (let p of d.points) {
    p[1] /= 10;
    p[2] /= 10;
    at(p[1], p[2]).p.push(p);
  }
  for (let j = 0; j < d.trees.length; j += 3) {
    let x = d.trees[j] / 10,
      z = d.trees[j + 1] / 10;
    at(x, z).trees.push(x, z, d.trees[j + 2]);
  }
  d.trees = null;
  trees(files.wood,cell,d)
  function nearest(x, z, spawn = false, bearing,level) {
    const base=level!=null&&d.ground?d.ground(x,z):null
    let best = null,
      dist = Infinity;
    function scan(c) {
      for (let s of c.r) {
        if (s.cl > 7) continue;
        let h = near(x, z, s.x, s.z, s.X, s.Z);
        let score =
          Math.sqrt(h.d) +
          (spawn && !s.name && s.cl >= 5 ? 12 : 0) +
          (spawn && s.cl == 6 ? 8 : 0) +
          (spawn && s.len < 3 ? 1 : 0);
        if (base!=null) {
          const delta=Math.abs(level-(s.y!=null?d.deckY(s,h.x,h.z):base))
          score+=Math.min(16,Math.max(0,delta-1.11)*4.5)
        }
        if (bearing != null)
          score +=
            1.3 *
            (1 - Math.abs(Math.sin(bearing) * s.ux - Math.cos(bearing) * s.uz));
        if (score < dist) {
          dist = score;
          best = { ...h, s };
        }
      }
    }
    scan(at(x, z));
    if (!best || dist > 15)
      for (let rad of [180, 520, 1700, 4200]) {
        cover(x - rad, z - rad, x + rad, z + rad, scan);
        if (dist < rad) break;
      }
    return best;
  }
  function blocking(x,z,c=at(x,z)){
    for (let b of c.houses) {

      let [l, t, r, q] = b.bounds;
      if (l > x || t > z || r < x || q < z) continue;
      if (filled(b,x,z))
        return "dom";
    }

    return false
  }
  function submerged(x,z,c=at(x,z)){
    if(x>75&&x<115&&z>193&&z<216&&oldTownFloor(x,z)!=null)return false
    for(let a of c.water){
      const [l,t,r,q]=a.bounds
      if(l>x||t>z||r<x||q<z)continue
      let inside=false,k=0
      for(let n of a[3]){
        if(contains(x,z,a[1],k*2,n*2))inside=!inside
        k=n
      }
      if(inside)return true
    }
    return false
  }
  function hazard(x, z, solid = false, c = at(x,z)) {
    if (solid) {
      for (let ob of c.cars) {
        let dx = x - ob.x,
          dz = z - ob.z;
        if (
          Math.abs(dx * ob.ux + dz * ob.uz) < 2.06 &&
          Math.abs(dx * ob.uz - dz * ob.ux) < 0.89
        )
          return "auto";
      }
      const trees=c.trees, indices=c.treeOffsets, felled=(c.source??c).felled
      const end=indices?indices.length:trees.length, stride=indices?1:3
      for (let k=0;k<end;k+=stride) {
        const i=indices?indices[k]:k
        if (!felled?.has(i) && (x-trees[i])**2 + (z-trees[i+1])**2 < 0.117)
          return "drzewo";
      }
    }

    if(blocking(x,z,c))return "dom"
    if(submerged(x,z,c)&&!d.onCrossing?.(x,z))return "woda"
    return false
  }
  function place(x, z) {
    if (contains(x, z, d.niemcz)) return "Niemcz";
    for (let [name, p] of towns) if (contains(x, z, p)) return name;
    return "Okolice Bydgoszczy";
  }

  function obstacle(o){
    let x=o.x,z=o.z,X=o.X??x,Z=o.Z??z
    cover(Math.min(x,X)-4,Math.min(z,Z)-4,Math.max(x,X)+4,Math.max(z,Z)+4,c=>c.solid.push(o))
  }
  const flood = [nearest(92, 167).s.a];
  for (let i = 0; i < flood.length; i++) {
    let p = flood[i];
    for (let [n] of p.e)
      if (!n.main) {
        n.main = true;
        flood.push(n);
      }
  }
  function route(x,z,goal,y) {
    let start = nearest(x, z,false,null,y),
      end = d.destination(goal);
    if (start && !start.s.a.main) start = d.safe(x, z);
    if (!start || !end) return null;
    // Route to the projected point on the edge. Stopping as soon as
    // either endpoint is reached can send the last turn against traffic.
    const destX=end.s.x+end.s.ux*end.t*end.s.len
    const destZ=end.s.z+end.s.uz*end.t*end.s.len
    let best=Infinity,terminal=null
    if (start.s===end.s){
      best=Math.abs(end.t-start.t)*start.s.len*start.s.cost*(end.t>=start.t?1:start.s.rev)
    }
    let heap = [],
      cost = new Map(),
      prev = new Map();
    function push(n, d, p) {
      if (cost.has(n) && cost.get(n) <= d) return;
      cost.set(n, d);
      prev.set(n, p);
      let item = [d + Math.hypot(n.x - destX, n.z - destZ), n, d],
        i = heap.length;
      while (i && heap[(i - 1) >> 1][0] > item[0]) {
        heap[i] = heap[(i - 1) >> 1];
        i = (i - 1) >> 1;
      }
      heap[i] = item;
    }
    push(start.s.a, start.t * start.s.len*start.s.cost*start.s.rev, null);
    push(start.s.b, (1 - start.t) * start.s.len*start.s.cost, null);
    while (heap.length) {
      if(heap[0][0]>=best)break
      let [, n, distance] = heap[0],
        last = heap.pop();
      if (heap.length) {
        let i = 0;
        while (i * 2 + 1 < heap.length) {
          let j = i * 2 + 1;
          if (j + 1 < heap.length && heap[j + 1][0] < heap[j][0]) j++;
          if (heap[j][0] > last[0]) break;
          heap[i] = heap[j];
          i = j;
        }
        heap[i] = last;
      }
      if (distance > cost.get(n)) continue;
      if (n===end.s.a||n===end.s.b){
        const edge=n===end.s.a?end.t:(1-end.t)*end.s.rev
        const score=distance+edge*end.s.cost*end.s.len
        if(score<best){best=score;terminal=n}
      }
      for(let [m,w] of n.e)push(m,distance+w,n)
    }
    if(!isFinite(best))return null
    const path=[end]
    for(let n=terminal;n;n=prev.get(n))path.push(n)
    path.push(start)
    return path.reverse()
  }
  Object.assign(d, {
    grid,
    big,
    segments,
    names,
    at,
    cell,
    cover,
    nearest,
    hazard,
    obstacle,
    place,
    blocking,submerged,
    route,
  });
  addresses(d,files.addresses)
  d.obstacle({x:-291.42,z:151.16,r:.45,height:11.27,kind:"drzewo"});
  for(let i of [-1,1]){
   let x=-356.65+i*4.041,z=163.642+i*1.439
   d.obstacle({x:x-.936,z:z+2.63,X:x+.936,Z:z-2.63,r:.199,kind:"bariera"})
  }
  d.obstacle({x:-303.77,z:235.33,r:1.47,kind:"komin"});
  attachOpera(d);attachLloyd(d);attachBasilica(d);setupArrivals(d)
  gardens(d,files.furniture);attachNiemcz(d);attachVillas(d);attachPark(d);attachPostOffice(d);attachGdanska(d);
 attachStation(d);
  kerbs(d,files.curbs);attachMarket(d);attachRiversideCafe(d);
  attachKossakaUnits(d);
  shopAttach(d);
  d.at(-1662.02,1619.036).plaza=true
  skateBarriers(d);attachLeisure(d);attachPads(d)
  supplementTrees(d)
  attachGorzFlats(d,files.cover);
  attachGorzHomes(d);
  attachGorzHistory(d);
  attachPolonia(d);
  attachArena(d);
  attachArkady(d);
  attachHospitals(d);
  attachAirfield(d);
  attachZawisza(d);
  attachWaterTower(d);
  attachFocus(d);
  attachPhilharmonic(d);
  attachFordon(d,files.cover);
  readStreetProps(d,files.props);
  attachGorzShops(d);
  controlsOnStreets(d);
  return d
}
