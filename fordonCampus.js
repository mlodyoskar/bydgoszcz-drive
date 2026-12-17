import { rci } from './fordonCampusRci.js'
import { attachGround, courtyard } from './fordonCampusGround.js'
import { core } from './fordonCampusCore.js'
import { wingIds, wingsBuilding } from './fordonCampusWings.js'
export function attachCampus(d, cover) {
  attachGround(d, cover)
  const western = d.buildings[35623],
    eastern = d.buildings[37894]
  if (western?.pass) {
    western.origin = 49.512
    western.pass = 3.331
  }
  if (eastern?.pass) {
    eastern.origin = 49.113
    eastern.pass = 3.428
  }
}
export function campusBuilding(g, shade, d, b, near) {
  const prior = g.base
  if (wingIds.has(b.index)) wingsBuilding(g, b.index, near)
  else if (b.index === 37293) rci(g, b, d, near)
  else if (!core(g, b, d, near)) return false
  g.base = prior
  return true
}
export const campusStreet = courtyard
