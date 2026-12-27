import api from './api'
import { refService } from './ref.service'

// Observability reads (docs/concepts/observability.md § Tables). The event
// client is utils/obsClient.js; this is the board's side.
const _ids = new Map() // table address → skeleton id (an address never changes its id)

export const obsService = {
  // One OBS_TABLE instance, rendered by the server: title, note, a GFM
  // table, and for the screen heatmap `grid.lines`. `ref` is the address of
  // the instance (`skeletons/<hash>`) or its numeric id.
  async table (ref) {
    let id = /^\d+$/.test(String(ref)) ? Number(ref) : _ids.get(ref)
    if (!id) {
      const s = await refService.summary(ref)
      id = s?.summary?.id ?? s?.id ?? null
      if (!id) throw Object.assign(new Error('not a table'), { response: { status: 404, data: { error: { code: 40400 } } } })
      _ids.set(ref, id)
    }
    const { data } = await api.get(`/obs/table/${id}`)
    return data
  }
}
