import {kossakaLobby,registerLobbies} from "./kossakaLobbies.js"
import { estatePalette, estateEnd, estateTrim, estateColor } from './gorzFlatsEstate.js'
import { ApartmentFront } from './gorzFlatsMaterial.js'
import { garageDoor } from './fenestraEntries.js'
import { residences } from './gorzFlatsData.js'
import { pearl } from './gorzFlatsPearl.js'
import { sides, shell } from './gorzFlatsShell.js'
import { palette } from './gorzFlatsPalette.js'
import { layout, storeys } from './gorzFlatsPlan.js'
import { opening, cladding } from './gorzFlatsOpening.js'
import { balcony } from './gorzFlatsBalcony.js'
import { entrance, shopwin } from './gorzFlatsLobby.js'
import { sideNumber, trim } from './gorzFlatsTrim.js'
import { roofPlant } from './gorzFlatsRoof.js'
import { clamp } from './util.js'
import { terraces } from './gorzFlatsTerrace.js'
import { roofWindow } from './gorzFlatsMansard.js'
import { arcade, arcadeSide, registerArcades } from './gorzFlatsArcade.js'
import { strzelecka } from './gorzFlatsStrzelecka.js'
import { nestFront } from './gorzFlatsNest.js'
import { orlaWall } from './gorzFlatsOrla.js'
import { jaskolczaWall } from './gorzFlatsJaskolcza.js'
import { courtyard, courtyardGround } from './gorzFlatsLandscape.js'

// A low construction-stage return on these two blocks predates their
// completed upper storey. Keep their mapped outline and current floor count.
export function attachGorzFlats(d, cover) {
  courtyardGround(d, cover)
  registerArcades(d)
  registerLobbies(d)
  d.buildings[36278].origin = 69.055
  d.buildings[67834][1] = 106
  d.buildings[67834][2] = 3
  d.buildings[64005][1] = 138
  d.buildings[68337][1] = 126
  d.buildings[68337][2] = 4
  d.buildings[65940][1] = 94
  d.buildings[65941][1] = 124
}
function footing(f, shade) {
  const { l, s } = f
  const a = f.ground(0, 0.01),
    e = f.ground(l, 0.01),
    c = f.ground(l * 0.5, 0.014)
  f.grade = clamp(0.24 * (a + e) + 0.52 * c, -2, Math.max(0, f.h - 1.6))
  const low = f.base || Math.min(-0.166, Math.min(a, e, c) - 0.724)
  if (!f.base && f.detail && !f.blocked && l > 1.3) {
    const n = Math.max(1, Math.ceil(l / 2.366))
    for (let i = 0; i < n; i++) {
      const L = (l * i) / n,
        R = (l * (i + 1)) / n
      shade.quad(
        f.p(L, 0.052, -0.415),
        f.p(R, 0.052, -0.415),
        f.p(R, 0.052, 1.107),
        f.p(L, 0.052, 1.107),
        19,
        0xe2e1df,
        0.49 / n,
        0.5,
        0.31,
        0.255 + (0.49 * i) / n,
      )
    }
  }
  if (!f.base) f.fill(0, l, low - 1.03, low + 0.006, s.foot, 53, -0.01)
  return low
}
function facade(f, shade, plants) {
  const { s, l, h } = f
  if (l > 1.26) f.survey()
  const low = footing(f, shade)
  if (orlaWall(f, low) || strzelecka(f, low) || nestFront(f, low) || jaskolczaWall(f, low, plants)) return
  const { n, bottom, step } = storeys(f)
  if (l < 1.53 || step < 1.65 || f.blocked) {
    f.fill(0, l, low, bottom, s.foot, 53)
    f.fill(0, l, bottom, h, s.wall, s.blank)
    if (l > 1.02 && s.modern && !f.blocked) f.course(0, l, h - 0.113, h + 0.014, 0, 0.115, s.tint)
    return
  }
  if (s.estate && estateEnd(f, low, bottom)) return
  const end =
    !s.estate && s.panel &&
    l > 4.5 &&
    l < (s.tower ? 14.1 : 12.3) &&
    n >= 4 &&
    !s.entries[f.face] &&
    !s.balcs[f.face] &&
    s.entranceEdge !== f.face
  if (end) {
    f.fill(0, l, low, bottom, s.foot, 53)
    sideNumber(f, bottom, n, step)
    return
  }
  const id = f.b.index
  const main = f.face === s.primary
  const shops = arcadeSide(s, id, f.face)
  f.retail = !!(shops || (main && (s.site === 'orla' || id === 6558 || id === 6273)))
  if (shops) arcade(f, low, bottom + step, plants)
  const { cols, balconies } = layout(f)
  for (const col of cols) {
    const x = (col.a + col.e) * 0.5
    const blank = col.e - col.a < 1.425 || f.obstruction(x, 0.31)
    if (!f.base && !col.door && !col.garage && !f.retail) f.fill(col.a, col.e, low, bottom, s.foot, 53)
    for (let k = shops ? 1 : 0; k < n; k++) {
      const y = bottom + step * k,
        t = k + 1 === n ? h : y + step
      const [m, tile] = s.estate ? [estateColor(f, k, n, col), -37] : cladding(f, f.face, k, n, col)
      const floor = k === 0 && !f.base
      if (floor && col.vestibule) kossakaLobby(f, col, low, t, m, tile)
      else if (floor && col.door) entrance(f, col, low, t, m, tile)
      else if (floor && col.garage) {
        f.s = { ...s, wall: m, blank: tile }
        garageDoor(f, col.a, col.e, low, t)
        f.s = s
      } else if (floor && f.retail) shopwin(f, col, low, t, m, tile)
      else if (blank) f.fill(col.a, col.e, y, t, m, tile)
      else if (k !== n - 1 || !roofWindow(f, col, y, t, k))
        opening(f, col, y, t, k, n, k || f.base ? col.deck : null, m, tile)
    }
  }
  for (const span of balconies)
    for (let k = f.base ? 0 : 1; k < n; k++) {
      const y = bottom + k * step
      balcony(f, plants, span, y, y + step, k, n, shade)
      if (f.detail && span.divider && s.modern) {
        f.side(span.start, y + 0.056, y + 2.013, -0.012, span.depth - 0.101, 0xb0aaa2)
        f.flat(span.start - 0.022, span.start + 0.022, y + 0.054, y + 2.028, span.depth - 0.098, s.iron)
      }
    }
  trim(f, cols, bottom, n, step, plants)
  if (s.estate) estateTrim(f, cols, bottom, step)
}
function entranceSide(s, shape, id) {
  let best = -1,
    side = s.primary
  for (let i = 0; i < shape.list.length; i++) {
    const [x, z, X, Z, h] = shape.list[i],
      l = Math.hypot(X - x, Z - z)
    if (arcadeSide(s, id, i)) continue
    const score =
      Math.min(l, 34) +
      (i === s.primary ? 8 : 0) +
      (s.entries[i]?.some((v) => v > 0) ? 45 : 0) -
      (s.balcs[i] ? 3 : 0)
    if (l > 2.65 && h > 2.67 && score > best) {
      best = score
      side = i
    }
  }
  return side
}
export function gorzFlats(g, shade, d, b, detail, plants) {
  const row = residences[b.index]
  if (!row) return false
  courtyard(g, d, b, plants, detail)
  if (b.index === 36278) {
    pearl(g, d, b, detail, plants)
    roofPlant(g, b, row[6], detail)
    return true
  }
  const s = palette(b, row),
    shape = sides(d, b)
  estatePalette(s, b.index)
  s.entranceEdge = entranceSide(s, shape, b.index)
  const tier = terraces(g, d, b, s, shape, detail, plants)
  if (!tier) shell(g, d, b, s, detail, shape)
  roofPlant(g, b, s.stacks, detail)
  for (let i = 0; i < shape.list.length; i++) {
    const [x, z, X, Z, h] = shape.list[i]
    const l = Math.hypot(X - x, Z - z)
    const f = new ApartmentFront(g, d, b, s, x, z, X, Z, l, tier ? tier.h : h, detail)
    if (tier) f.levels = tier.n
    f.face = i
    facade(f, shade, plants)
  }
  return true
}
