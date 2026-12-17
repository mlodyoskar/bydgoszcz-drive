import { Shop, sites } from './gorzShopsFrame.js'
import { kossaka17 } from './gorzShopsGable.js'
import { zwirki } from './gorzShopsZwirki.js'
import { inowroclawska } from './gorzShopsIno.js'
import { pepco } from './gorzShopsPepco.js'
import { borders } from './gorzShopsBorders.js'
import { works } from './gorzShopsWorks.js'
import { lidl } from './gorzShopsLidl.js'
import { aldi } from './gorzShopsAldi.js'
import { shoppingPark } from './gorzShopsKossaka.js'
import { assignLot, parking } from './gorzShopsGround.js'

const architectures = {
  69982: works,
  63130: pepco,
  25448: inowroclawska,
  22663: zwirki,
  11800: kossaka17,
  38339: lidl,
  62499: aldi,
  67940: shoppingPark,
}
export function attachGorzShops(d) {
  for (const [key, row] of Object.entries(sites)) {
    const b = d.buildings[+key]
    b.origin = row[4]
    b[1] = Math.round(row[5] * 10)
    b[2] = +key === 67940 ? 2 : 1
    const f = Shop.site(null, d, b)
    assignLot(f)
    architectures[key]?.(f, true)
  }
}
export function gorzShops(g, shade, d, b, detail, plants) {
  if (!sites[b.index]) return false
  const f = Shop.site(g, d, b, detail)
  parking(f)
  borders(f, plants)
  if (!architectures[b.index]) return false
  architectures[b.index](f, false, plants)
  return true
}
