// Comment-thread navigation: given a COMMENT skeleton id, open the ROOT of
// its thread (the originating post or node). The side viewer lists the
// comments beside it.
import { skeletonService } from 'src/services/skeleton.service'

export async function gotoCommentThread (router, commentId) {
  try {
    const r = await skeletonService.thread(commentId)
    const root = r.success && r.chain?.[0]
    if (root) {
      router.push(root.kind === 'node' ? `/nodes/${root.id}` : `/posts/${root.id}`)
      return true
    }
  } catch (_) { /* fall back to the comment itself */ }
  router.push(`/posts/${commentId}`)
  return false
}
