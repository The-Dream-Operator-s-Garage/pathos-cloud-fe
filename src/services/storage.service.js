import api from './api'

// STORAGE: what a tree weighs and what it costs (2026-12-27, free trial T14;
// `/api/storage`, docs/concepts/storage.md § What a tree weighs, and what it
// costs). The Storage well's tier section reads `usage` (elements against
// the tier, bytes by class, plans, the rate card, the latest signed record)
// and buys a plan. `segments` and `verify` are the owner's recomputation.
export const storageService = {
  async usage () {
    const { data } = await api.get('/storage/usage')
    return data
  },

  async segments () {
    const { data } = await api.get('/storage/usage/segments')
    return data
  },

  async records (limit = 30) {
    const { data } = await api.get('/storage/usage/records', { params: { limit } })
    return data
  },

  // → { signature: { valid, … }, merkle: { recorded, recomputed, match } }
  async verify (day) {
    const { data } = await api.get('/storage/usage/verify', { params: day ? { day } : {} })
    return data
  },

  async rateCard () {
    const { data } = await api.get('/storage/rate-card')
    return data
  },

  // { units, periods } → { plan, order, balance, quota }. 409 / 40920 when
  // the purse is short (nothing moves), 409 / 40953 when no plan is on sale.
  async buyPlan ({ units = 1, periods = 1 } = {}) {
    const { data } = await api.post('/storage/plans', { units, periods })
    return data
  }
}
