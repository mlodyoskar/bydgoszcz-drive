import { attachSpan, bridgeStreet } from './fordonSpan.js'
import { attachValley, valley } from './fordonValley.js'
import { mikolaj } from './fordonChurch.js'
import { squareLots, rowhouse } from './fordonRow.js'
import { attachSquare, market } from './fordonSquare.js'
import { attachCampus, campusBuilding, campusStreet } from './fordonCampus.js'
export { fordonWater } from './fordonWater.js'

// Survey IDs select the individual models. They retain the original building
// outlines, terrain contacts and collision geometry of the city data.
export function fordonBuilding(g, shade, d, b, detail, f) {
  const id = b.index
  if (id === 10911) {
    mikolaj(g, d, b, detail)
    return true
  }
  if (squareLots.has(id)) {
    rowhouse(g, d, b, detail, f)
    return true
  }
  return campusBuilding(g, shade, d, b, detail, f)
}
export function attachFordon(d, cover) {
  attachSquare(d)
  attachCampus(d, cover)
  attachValley(d, cover)
  attachSpan(d)
}
export function fordonStreet(g, shade, d, cell, detail, f) {
  const base = g.base,
    drape = g.drape
  g.drape = null
  if (cell.fordon === 1) market(g, shade, d, detail, f)
  if (cell.fordon & 30) campusStreet(g, shade, d, cell, detail, f)
  if (cell.fordon & 32) valley(g, shade, d, cell, detail, f)
  if (cell.fordon & 64) bridgeStreet(g, d, cell, detail)
  g.base = base
  g.drape = drape
}
export function fordonLabels(d, rows) {
  const definitions = {
    rail: ['103', '#f8f6ea', '#2d3838'],
    span: ['Most Fordoński', '#f8f6ea', '#273c5a'],
    namesake: ['im. Rudolfa Modrzejewskiego', '#f8f6ea', '#273c5a'],
    route: ['80', '#fff8e9', '#b63626'],
    mileA: ['16,6', '#191d1b', '#e2ded1'],
    mileB: ['17,0', '#191d1b', '#e2ded1'],
    rynek: ['Rynek', '#ffffff', '#21486e'],
    cafe: ['KAWIARNIA', '#fff3d4', '#573d30', 'Georgia'],
    school: ['POLITECHNIKA BYDGOSKA', '#f6f7f6', '#8c1c2d'],
    rector: ['REKTORAT', '#8f2032', '#efe8d8'],
    aula: ['AUDITORIUM NOVUM', '#f5eee4', '#8d202d'],
    library: ['BIBLIOTEKA GŁÓWNA', '#fff', '#82162a'],
  }
  d.fordonLabels = {}
  for (const [key, row] of Object.entries(definitions)) {
    d.fordonLabels[key] = rows.length + 64
    rows.push(row)
  }
}
