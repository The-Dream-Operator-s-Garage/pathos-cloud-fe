// The references of a text whose element is gone (erased, or never there),
// taken out before the text is edited. Only an answer that says nothing stands
// at the address counts: a locked or a thrown-away element, a failed read or a
// dropped connection all leave the reference where it is.
import { refService } from 'src/services/ref.service'
import { locateRefs, removeRef } from './pathosRefs'

const AT_ONCE = 6

/** → { text, count } : the text without its lost references, and how many were taken out. */
export async function dropLostRefs (text) {
  const addresses = [...new Set(locateRefs(text).map((r) => r.address))]
  const lost = new Set()
  const ask = async (address) => {
    try {
      const r = await refService.summary(address)
      if (r?.success && r.summary && r.summary.id == null && !r.summary.locked) lost.add(address)
    } catch (_) { /* unknown is not lost */ }
  }
  for (let i = 0; i < addresses.length; i += AT_ONCE) await Promise.all(addresses.slice(i, i + AT_ONCE).map(ask))
  let out = text
  let count = 0
  if (lost.size) {
    const at = locateRefs(text).filter((r) => lost.has(r.address)).map((r) => r.index).reverse()
    for (const i of at) { out = removeRef(out, i); count++ }
  }
  return { text: out, count }
}
