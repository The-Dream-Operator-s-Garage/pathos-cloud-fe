import api from './api'

// CONVERSION ORDERS (2026-12-06 — docs/concepts/conversions.md): the paid,
// asked-for door onto the operator seat. The agent seat in the side viewer
// reads what a file can be converted into, orders ONE conversion off that
// list, shows the seat's quote, and pays it.
export const conversionService = {
  // { offers, seat, order, wallet, rate } — offers is empty for an element
  // no conversion takes (the seat then stays out of the card).
  async offers (ref) {
    const { data } = await api.get('/conversions', { params: { ref } })
    return data
  },

  async request (ref, conversion) {
    const { data } = await api.post('/conversions', { ref, conversion })
    return data
  },

  async status (id) {
    const { data } = await api.get(`/conversions/${id}`)
    return data
  },

  // Pays the quoted ceiling as a hold; 409 code 40920 = not enough DOG.
  // `answers` = what the chain asks the requester: { language } (an ISO
  // code or 'auto') when it hears speech; 400 40010 without it.
  async accept (id, answers = {}) {
    const { data } = await api.post(`/conversions/${id}/accept`, answers)
    return data
  },

  async cancel (id) {
    const { data } = await api.post(`/conversions/${id}/cancel`)
    return data
  }
}
