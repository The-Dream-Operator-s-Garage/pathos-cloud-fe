import { boot } from 'quasar/wrappers'
import { i18n, startLocale } from 'src/i18n'

// First in the boot list: the language is chosen and loaded before anything
// is drawn, so a page never shows English and then changes.
export default boot(async ({ app }) => {
  app.use(i18n)
  await startLocale()
})
