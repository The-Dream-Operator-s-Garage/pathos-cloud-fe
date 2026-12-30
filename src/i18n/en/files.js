export default {
  decoded: {
    title: 'decoded',
    loading: 'decoding…',
    failed: 'decode failed',
    schemaLoading: 'fetching schema…',
    schemaFailed: 'proto fetch failed',
    noSchema: 'no proto available'
  },
  contract: {
    verifying: 'verifying',
    verified: 'contract verified',
    violated: 'contract violated',
    verifiedTip: 'The sealed file on disk still matches the contract minted from this node',
    violatedTip: 'The file behind this node failed its contract check ({reason}) — it was altered or replaced on disk'
  },
  tree: {
    focusOwner: 'focus on this owner\'s subtree',
    browseEntity: 'browse this entity\'s tree',
    showPreview: 'show preview',
    hidePreview: 'hide preview',
    showDecoded: 'show decoded',
    hideDecoded: 'hide decoded',
    loading: 'loading…',
    loadMore: 'load 10 more',
    empty: 'empty',
    loadFailed: 'load failed',
    noPreview: 'No preview available for {kind}'
  },
  json: {
    items: '{count} item | {count} items',
    keys: '{count} key | {count} keys'
  },
  ref: {
    reveal: 'reveal {address}'
  },
  chrome: {
    title: 'Chrome history',
    refresh: 'Refresh the history',
    visits: '{count} visit | {count} visits',
    empty: 'No visits yet — the extension\'s first flush lands here.',
    older: 'Older visits',
    failed: 'could not read the history'
  }
}
