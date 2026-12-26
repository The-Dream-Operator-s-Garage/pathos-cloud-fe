/* eslint-env node */
const { configure } = require('quasar/wrappers');

module.exports = configure(function (ctx) {
  return {
    supportTS: false,

    boot: [
      'axios',
      'typing'
    ],

    css: [
      'app.scss'
    ],

    extras: [
      'roboto-font',
      'material-icons',
      'material-symbols-outlined'
    ],

    build: {
      vueRouterMode: 'hash',

      // The API origin is build-time config: PATHOS_API_URL (origin only,
      // no /api suffix — appended here). Unset, dev talks to the local API
      // and a prod build targets the deployed host (deployment-plan.md §2).
      env: {
        API_URL: (process.env.PATHOS_API_URL
          ? process.env.PATHOS_API_URL.replace(/\/+$/, '')
          : (ctx.dev ? 'http://localhost:3000' : 'https://api.pathos.cloud')) + '/api',
        // The typing recorder's capture (docs/concepts/typing.md § 9.8):
        // PATHOS_TYPING_RECORDER=on|off. Unset, it is ON (flipped for
        // production on 2026-12-26, after the prod one-block check); `off`
        // is the rollback. It gates the recording only; the viewer and
        // every endpoint work either way.
        TYPING_RECORDER: ['on', 'off'].includes(process.env.PATHOS_TYPING_RECORDER)
          ? process.env.PATHOS_TYPING_RECORDER
          : 'on'
      }
    },

    devServer: {
      server: { type: 'http' },
      port: 8080,
      open: true,
      proxy: {
        '/api': {
          target: 'http://localhost:3000',
          changeOrigin: true
        }
      }
    },

    framework: {
      config: {
        dark: true,
        brand: {
          primary:   '#6C63FF',
          secondary: '#00BCD4',
          accent:    '#FF4081',
          dark:      '#0D0D1A',
          positive:  '#21BA45',
          negative:  '#C10015',
          info:      '#31CCEC',
          warning:   '#F2C037'
        }
      },
      plugins: [
        'Notify',
        'Dialog',
        'Loading'
      ]
    },

    animations: [],

    ssr: { pwa: false, middlewares: ['render'] },
    pwa: {},
    cordova: {},
    capacitor: { hideSplashscreen: true },
    electron: { bundler: 'packager' }
  };
});
