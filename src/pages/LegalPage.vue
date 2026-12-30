<template>
  <!-- ── THE LEGAL PAGES (2026-10-31, user ask: privacy policy + terms of
       service for Google's OAuth consent screen, "in plain written
       nasalization english", EN + ES, based on a node allegue can edit).
       ONE page for every document (`meta.legal` picks the doc), in
       the landing's grammar: the metallic wordmark over the starfield, one
       warm plaque, the whole surface in ONE FACE (Nasalization — the same
       single rule as `.auth-page`). The text is NOT in the repo: it is read
       live from allegue's source note through GET /api/legal/:doc
       (services/legalService.js), so a saved edit of the note IS the new
       policy. Google links the clean doors public/privacy/ + public/terms/,
       which forward here keeping ?lang=.
       ⭐ 2026-11-02 — a THIRD document, ASSISTANCE (user ask: "an ASSISTANCE
       page under the same kind of element as the terms and privacy ones,
       with their unique url and managed by a node"): /assistance, door
       public/assistance/, read from its OWN note (ASSISTANCE_SOURCE_NODE),
       so help edits never re-version the policy.
       ⭐ 2026-12-26 — THE TYPING RECORDER'S SECTION (keylogger plan § 9 G2,
       typing.md § 9.8): the privacy page carries ONE section the page holds
       itself, `TYPING` below, drawn UNDER the note's receipt so the receipt
       keeps naming only what the signed note says. It ships in the same
       build as the recorder, which is the point: the recorder flag is
       flipped on only after this text is live. It must keep agreeing with
       the first-run notice (components/typing/recorder/TypingNotice.vue)
       and with docs/concepts/typing.md § 7, § 9.6 to § 9.8 and § 15. It is
       shown even when the note cannot be read. -->
  <q-page class="legal-page" :style-fn="() => ({})">
    <header class="legal-hero">
      <router-link to="/auth" class="legal-wordmark nasalization">pathos.cloud</router-link>
      <nav class="legal-switch" :aria-label="copy.nav">
        <div class="legal-switch__group">
          <router-link
            v-for="d in DOCS" :key="d"
            :to="{ path: `/${d}`, query: { lang } }"
            class="legal-chip" :class="{ 'is-on': d === doc }"
            :aria-current="d === doc ? 'page' : null"
          >{{ copy.docs[d] }}</router-link>
        </div>
        <div class="legal-switch__group">
          <button
            v-for="l in LANGS" :key="l" type="button"
            class="legal-chip legal-chip--lang" :class="{ 'is-on': l === lang }"
            :aria-pressed="l === lang"
            @click="setLang(l)"
          >{{ l }}</button>
        </div>
      </nav>
    </header>

    <article class="legal-plaque" :lang="served || lang">
      <div v-if="loading" class="legal-state">
        <q-spinner-dots size="28px" color="brown-6" />
      </div>
      <div v-else-if="failed" class="legal-state">
        <template v-if="lang === 'es'">
          {{ SPANISH.unavailable }}
          <a href="mailto:allegue@pathos.cloud">allegue@pathos.cloud</a> <!-- i18n-ok -->
        </template>
        <i18n-t v-else keypath="pages.legal.unavailable" scope="global">
          <template #address><a href="mailto:allegue@pathos.cloud">allegue@pathos.cloud</a></template> <!-- i18n-ok -->
        </i18n-t>
      </div>
      <template v-else>
        <h1 class="legal-title">{{ title }}</h1>
        <MarkdownBody class="legal-body md-rendered" :text="markdown" :breaks="false" plain-refs />
        <footer v-if="source" class="legal-receipt">
          {{ copy.receipt(source.author) }} · {{ copy.version(shortHash) }} · {{ stamp }}
        </footer>
      </template>
      <section v-if="!loading && addendum" class="legal-addendum" data-testid="legal-typing">
        <MarkdownBody class="legal-body md-rendered" :text="addendum" :breaks="false" plain-refs />
        <footer class="legal-receipt">{{ copy.appSection }}</footer>
      </section>
      <FriezeBar slim />
    </article>
  </q-page>
</template>

<script>
import { defineComponent, ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from 'src/services/api'
import MarkdownBody from 'src/components/shared/MarkdownBody.vue'
import FriezeBar from 'src/components/layout/FriezeBar.vue'
import { t, currentLocale, formatDate } from 'src/i18n'

const DOCS = ['privacy', 'terms', 'assistance']
const LANGS = ['en', 'es']

// The page's own chrome only — the documents themselves live in the note.
// The documents exist in English and Spanish, chosen by `?lang=`. Round a
// Spanish document the chrome is Spanish, whatever the interface speaks, and
// these are its words; round an English one it speaks the interface's
// language, from the catalog (`pages.legal`).
const SPANISH = {
  nav: 'Documentos legales', // i18n-ok
  docs: { privacy: 'privacidad', terms: 'condiciones', assistance: 'asistencia' },
  unavailable: 'Esta página no está disponible por ahora. Escribe a', // i18n-ok
  receipt: (author) => `leído en vivo de una nota firmada por ${author}`, // i18n-ok
  version: (hash) => `versión ${hash}`, // i18n-ok
  appSection: 'esta sección es parte de la aplicación, no de la nota firmada de arriba · 2026-12-26' // i18n-ok
}

// THE TYPING RECORDER (2026-12-26). The one legal text the page holds
// itself; see the note at the top of the file. Plain markdown, rendered by
// MarkdownBody like the note's. Every statement here is a claim about the
// code: change the recorder, the doors or the notice and this changes too.
const TYPING = {
  en: `## The typing recorder

pathos can keep a record of what you type in it. The record is called a
typing trace. It is there so that you can show, if you choose to, how a text
of yours was written. A trace shows what your browser recorded and what the
server received. It does not prove that a person typed it.

If there is no keyboard chip in the top bar, the recorder is not running in
the app you are using and nothing is being recorded.

**What is recorded.** What you type in the text fields of pathos itself:
notes, posts, comments, chat messages, titles, search boxes and the other
text fields of the app. Every change is kept with its timing: what was
typed, pasted, dropped in or deleted, at which place in the text, and how
many milliseconds after the change before it. Text that you type and then
delete is part of the record. Each record also says which kind of field it
came from and when it started.

**What is never recorded.** Passwords, secrets, keys, tokens, invites and
sign-in fields. The sign-in pages are not recorded at all, and the server
refuses a record that names one of them or a field of those kinds. Nothing
outside pathos is recorded: no other site, no other tab, no other program.
Nothing is recorded before you have answered the notice that tells you about
the recorder, and nothing is recorded while it is off.

**Who can read it.** Only you, signed in as the identity that typed it.
Another identity of yours does not read it. Nobody reads it by delegation:
not a person you let read for you, not an agent, a key or a token that acts
for you. An identity that several people can act as, such as an
organization, is one identity: whoever acts as it reads what was typed as
it. Nothing in a trace is published unless you publish it yourself. You can
publish the verdict of a text (how much of it was typed, pasted or not
accounted for, and when) or its full replay. A full replay gives the reader
the recorded changes themselves, so text you typed and then deleted is
shown. You can take either back at any time; a reader who already watched a
replay has seen it.

**How to turn it off.** Press the keyboard chip in the top bar and use the
switch in the panel it opens. Off takes effect at once, in every open tab of
that browser. Another device follows the next time its pathos tab is opened
or brought to the front, and the server refuses what such a device recorded
more than two minutes after you switched it off. The switch belongs to one
identity: each of your identities has its own. Switching it off erases
nothing; what was recorded before stays until you erase it.

**How to erase it.** Each stretch of typing is kept as a typing block with
one events file. Throw a block, or its events file, to the trash, and then
erase it from the trash. Erasing destroys the recorded changes for good.
What stays is a signed marker that a block was there and when the server
received it, with none of its text; the trace of that text then says that a
part of it is not accounted for. The dated history of when you switched the
recorder on and off is kept and cannot be thrown away. Nothing is erased by
itself: there is no expiry date.

**Where it is stored.** On the pathos server, in the private chain of your
account, as sealed files that are not shown in galleries, feeds or search.
As with every sealed file here, the server holds the key that seals them,
which is how it serves them back to you.
Typing that has not been sent yet waits on your device, in the storage of
this browser. It is removed from the device when you log out, and the next
time pathos opens there after your session has ended. If you switch to
another of your identities, the unsent typing of the one you left waits on
the device until you act as it again.`,
  es: `## El registro de escritura

pathos puede guardar un registro de lo que escribes en él. Ese registro se
llama traza de escritura. Existe para que puedas mostrar, si así lo decides,
cómo se escribió un texto tuyo. Una traza muestra lo que tu navegador
registró y lo que el servidor recibió. No prueba que lo haya escrito una
persona.

Si no hay una ficha de teclado en la barra superior, el registro no está
funcionando en la aplicación que usas y no se está guardando nada.

**Qué se registra.** Lo que escribes en los campos de texto del propio
pathos: notas, publicaciones, comentarios, mensajes de chat, títulos, cajas
de búsqueda y los demás campos de texto de la aplicación. Cada cambio se
guarda con su tiempo: lo que se escribió, se pegó, se soltó o se borró, en
qué lugar del texto y cuántos milisegundos después del cambio anterior. El
texto que escribes y luego borras forma parte del registro. Cada registro
dice además de qué tipo de campo viene y cuándo empezó.

**Qué no se registra nunca.** Contraseñas, secretos, llaves, tokens,
invitaciones y campos de inicio de sesión. Las páginas de inicio de sesión
no se registran en absoluto, y el servidor rechaza un registro que nombre
una de ellas o un campo de esos tipos. No se registra nada fuera de pathos:
ningún otro sitio, ninguna otra pestaña, ningún otro programa. No se
registra nada antes de que respondas al aviso que te habla del registro, ni
mientras está apagado.

**Quién puede leerlo.** Solo tú, con la sesión de la identidad que lo
escribió. Otra identidad tuya no lo lee. Nadie lo lee por delegación: ni una
persona a la que dejas leer por ti, ni un agente, una llave o un token que
actúe por ti. Una identidad con la que pueden actuar varias personas, como
una organización, es una sola identidad: quien actúa con ella lee lo que se
escribió con ella. Nada de una traza se publica si no lo publicas tú. Puedes
publicar el veredicto de un texto (cuánto se escribió, cuánto se pegó,
cuánto queda sin explicar, y cuándo) o su reproducción completa. La
reproducción completa entrega al lector los cambios registrados, así que se
muestra el texto que escribiste y luego borraste. Puedes retirar cualquiera
de los dos cuando quieras; un lector que ya vio una reproducción ya la vio.

**Cómo apagarlo.** Pulsa la ficha de teclado de la barra superior y usa el
interruptor del panel que abre. El apagado vale al instante, en todas las
pestañas abiertas de ese navegador. Otro dispositivo lo sigue la próxima vez
que su pestaña de pathos se abre o pasa al frente, y el servidor rechaza lo
que ese dispositivo haya registrado más de dos minutos después de que lo
apagaste. El interruptor es de una identidad: cada una de tus identidades
tiene el suyo. Apagarlo no borra nada; lo registrado antes se queda hasta
que lo borres.

**Cómo borrarlo.** Cada tramo de escritura se guarda como un bloque de
escritura con un archivo de eventos. Tira un bloque, o su archivo de
eventos, a la papelera, y después bórralo de la papelera. Borrar destruye
los cambios registrados para siempre. Lo que queda es una marca firmada de
que allí hubo un bloque y de cuándo lo recibió el servidor, sin nada de su
texto; la traza de ese texto dice entonces que una parte queda sin explicar.
El historial fechado de cuándo encendiste y apagaste el registro se conserva
y no se puede tirar. Nada se borra solo: no hay fecha de caducidad.

**Dónde se guarda.** En el servidor de pathos, en la cadena privada de tu
cuenta, como archivos sellados que no aparecen en galerías, feeds ni
búsquedas. Como con todo archivo sellado aquí, el servidor tiene la llave
que los sella, y así es como te los entrega de vuelta. Lo que aún no se ha enviado espera en tu dispositivo, en el
almacenamiento de este navegador. Se quita del dispositivo cuando cierras
sesión, y la próxima vez que pathos se abre allí después de que tu sesión
haya terminado. Si cambias a otra de tus identidades, lo no enviado de la
que dejaste espera en el dispositivo hasta que vuelvas a actuar con ella.`
}

// No ?lang → the browser's language, so a Spanish visitor arriving from
// Google's consent screen (one URL per document there) reads Spanish.
const browserLang = () =>
  (typeof navigator !== 'undefined' && /^es\b/i.test(navigator.language || '')) ? 'es' : 'en'

export default defineComponent({
  name: 'LegalPage',
  components: { MarkdownBody, FriezeBar },
  setup () {
    const route = useRoute()
    const router = useRouter()

    const doc = computed(() => (DOCS.includes(route.meta.legal) ? route.meta.legal : 'privacy'))
    const lang = computed(() => {
      const q = String(route.query.lang || '').toLowerCase()
      if (LANGS.includes(q)) return q
      // the interface's language when the document exists in it
      return LANGS.includes(currentLocale()) ? currentLocale() : browserLang()
    })
    const copy = computed(() => (lang.value === 'es'
      ? SPANISH
      : {
          nav: t('pages.legal.nav'),
          docs: { privacy: t('pages.legal.privacy'), terms: t('pages.legal.terms'), assistance: t('pages.legal.assistance') },
          receipt: (author) => t('pages.legal.receipt', { author }),
          version: (hash) => t('pages.legal.version', { hash }),
          appSection: `${t('pages.legal.appSection')} · 2026-12-26`
        }))

    const loading = ref(true)
    const failed = ref(false)
    const title = ref('')
    const markdown = ref('')
    const served = ref('')
    const source = ref(null)
    const updatedAt = ref(null)

    const load = async () => {
      loading.value = true
      failed.value = false
      try {
        const { data } = await api.get(`/legal/${doc.value}`, { params: { lang: lang.value } })
        title.value = data.title
        markdown.value = data.markdown
        served.value = data.lang
        source.value = data.source
        updatedAt.value = data.updated_at
        document.title = `${data.title} · pathos.cloud` // i18n-ok
      } catch (e) {
        failed.value = true
        document.title = 'pathos.cloud'
      } finally {
        loading.value = false
      }
    }
    watch([doc, lang], load, { immediate: true })

    // The page's own section rides the privacy document only, in the
    // language the note was served in (the asked one when it was not).
    const addendum = computed(() => {
      if (doc.value !== 'privacy') return ''
      const l = (!failed.value && LANGS.includes(served.value)) ? served.value : lang.value
      return TYPING[l] || TYPING.en
    })

    const setLang = (l) => router.replace({ query: { ...route.query, lang: l } })

    const shortHash = computed(() => String(source.value?.version || '').replace(/^nodes\//, '').slice(0, 8))
    const stamp = computed(() => {
      if (!updatedAt.value) return ''
      const how = { year: 'numeric', month: 'long', day: 'numeric' }
      return lang.value === 'es'
        ? new Date(updatedAt.value).toLocaleDateString('es-MX', how)
        : formatDate(updatedAt.value, how)
    })

    return {
      DOCS,
      LANGS,
      SPANISH,
      doc,
      lang,
      copy,
      setLang,
      loading,
      failed,
      title,
      markdown,
      served,
      source,
      addendum,
      shortHash,
      stamp
    }
  }
})
</script>

<style scoped lang="scss">
// ONE FACE, as on the landing (`.auth-page`): set once, inherited by the
// switch, the title, the prose and the receipt.
.legal-page {
  font-family: var(--font-display);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 22px;
  padding: 40px 14px 56px;
}

.legal-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  max-width: 96vw;
}

// The landing's metallic wordmark, smaller: a way home, not a hero.
.legal-wordmark {
  font-size: clamp(1.6em, 4.6vw, 2.2em);
  letter-spacing: 0.14em;
  text-decoration: none;
  background: linear-gradient(172deg,
    var(--brown-1) 8%, var(--brown-3) 38%, var(--brown-1) 52%,
    var(--brown-4) 78%, var(--brown-2) 96%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 14px rgba(100, 255, 218, 0.16));
}

.legal-switch {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px 22px;
}

.legal-switch__group { display: flex; gap: 6px; }

// Doors on the canvas: warm outline at rest, the mint of "enter" when on.
.legal-chip {
  font: inherit;
  font-size: 0.74em;
  letter-spacing: 0.16em;
  padding: 4px 12px;
  border-radius: 7px;
  border: 1px solid rgba(255, 224, 178, 0.28);
  background: transparent;
  color: var(--brown-3);
  text-decoration: none;
  cursor: pointer;
  transition: box-shadow 0.2s ease, color 0.2s ease;

  &:hover { color: var(--brown-1); box-shadow: 0 0 14px rgba(100, 255, 218, 0.22); }

  &.is-on {
    color: var(--brown-10);
    border-color: transparent;
    background: linear-gradient(180deg, #a7ffeb 0%, #64ffda 100%);
  }
}

.legal-chip--lang { text-transform: uppercase; }

// The landing's plaque (brown-1 coat, heavier foot, mint/ember halo) sized
// for reading.
.legal-plaque {
  --ink: var(--brown-10);
  --ink-rgb: 62, 39, 35;
  width: min(820px, 96vw);
  background: var(--brown-1);
  border: 1px solid var(--brown-4);
  border-bottom-width: 3px;
  border-radius: 10px;
  overflow: hidden;
  color: var(--ink);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.85),
    0 4px 10px rgba(0, 0, 0, 0.42),
    0 -16px 60px -22px rgba(100, 255, 218, 0.28),
    0 26px 70px -26px rgba(255, 110, 64, 0.30);
}

.legal-title {
  margin: 0;
  padding: 32px 40px 6px;
  font-size: 1.5em;
  line-height: 1.3;
  letter-spacing: 0.1em;
  color: var(--brown-8);
}

// `.md-rendered` (css/_components.scss) is the platform's prose skin; the
// page only puts its type back on the ONE FACE (the skin sets display/mono
// faces per element) and opens the measure.
.legal-body {
  padding: 4px 40px 8px;
  font-size: 0.9em;
  line-height: 1.75;

  :deep(h2) {
    font-family: inherit;
    font-size: 1.08em;
    letter-spacing: 0.08em;
    color: var(--brown-8);
    margin: 1.7em 0 0.5em;
  }
  :deep(code) { font-family: inherit; font-size: 0.92em; word-break: break-word; }
  :deep(strong) { color: var(--brown-10); }
  :deep(a) { color: #00829c; word-break: break-word; }
  :deep(li) { margin: 0.3em 0; }
}

// The receipt: which signed version this page is, and when it was minted.
.legal-receipt {
  margin: 18px 40px 22px;
  padding-top: 12px;
  border-top: 1px solid rgba(var(--ink-rgb), 0.18);
  font-size: 0.66em;
  letter-spacing: 0.06em;
  color: var(--brown-6);
}

// The page's own section (the typing recorder), under the note's receipt:
// the same prose skin, and its own receipt line saying whose text it is.
.legal-addendum { border-top: 1px solid rgba(var(--ink-rgb), 0.18); }

.legal-state {
  padding: 48px 40px;
  text-align: center;
  font-size: 0.86em;
  a { color: #00829c; }
}

@media (max-width: 600px) {
  .legal-title { padding: 24px 20px 4px; font-size: 1.24em; }
  .legal-body { padding: 4px 20px 8px; }
  .legal-receipt { margin: 16px 20px 18px; }
}
</style>
