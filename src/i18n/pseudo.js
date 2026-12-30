// THE MADE-UP LANGUAGE `xx`: English, 40% longer, with accented letters. It
// shows two things before a real translation exists: a box too small for a
// longer language, and text that is still written into a template (it stays
// plain English). Built at runtime from the English catalog, development
// builds only.
//
// Left alone: named values and literals `{…}`, linked messages `@:key`,
// pathos references `[[pathos:…]]`, addresses, and the plural bar.
const KEEP = /(\[\[pathos:[\s\S]*?\]\]|\{[^}]*\}|@(?:\.\w+)?:[\w.]+|https?:\/\/\S+|\s*\|\s*)/
const ACCENTS = { a: 'á', c: 'ç', e: 'é', i: 'í', n: 'ñ', o: 'ó', u: 'ú', A: 'Á', C: 'Ç', E: 'É', I: 'Í', N: 'Ñ', O: 'Ó', U: 'Ú' }
const PADDING = 'ões ätü ïn ñora élan über çom '
const GROW = 0.4

const accent = (s) => s.replace(/[aceinouACEINOU]/g, (c) => ACCENTS[c])

function branch (text) {
  const letters = text.split(KEEP).filter((_, i) => i % 2 === 0).join('').trim().length
  if (!letters) return text
  const need = Math.ceil(letters * GROW)
  const tail = PADDING.repeat(Math.ceil(need / PADDING.length)).slice(0, need).trimEnd()
  // A short word grows as a word; a sentence grows by words, so it can wrap.
  const joined = letters < 12 && !/\s/.test(text.trim()) ? tail.replace(/\s/g, '') : ' ' + tail
  return text.split(KEEP).map((part, i) => (i % 2 ? part : accent(part))).join('') + joined
}

export function pseudoText (message) {
  // The plural bar splits a message into branches; one inside `{'|'}` does not.
  return message.split(/\s\|\s/).map(branch).join(' | ')
}

export function pseudoCatalog (node) {
  if (typeof node === 'string') return pseudoText(node)
  return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, pseudoCatalog(v)]))
}
