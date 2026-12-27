import { isGhostSession, ghostMay } from 'src/utils/session'
import { openAuthInSideViewer } from 'src/stores/flyoutViewers'

// ── THE JOIN DOOR (2026-12-27, docs/plans/free-trial.md, thread T6). A hosted
// ghost holds a closed grant set. A tool it does not cover (chat with people,
// the bug dock, the label maker, the schema builder) stays on the board, and
// pressing it opens the auth form with the `join` notice instead of a tool
// whose every request would be refused. Returns true when it took the press:
//   if (joinDoor('bug.report')) return
// `word` is the API's permission word for the tool's first write; a word no
// ghost holds (`chat.write`) always answers the door.
export function joinDoor (word) {
  if (!isGhostSession() || ghostMay(word)) return false
  openAuthInSideViewer({ reason: 'join' })
  return true
}
