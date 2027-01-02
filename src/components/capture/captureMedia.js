import { nodeService } from 'src/services/node.service'
import { errorOf, t, sizeText } from 'src/i18n'

// Shared by the capture window's camera and recorder faces (2026-10-11):
// which container the browser can record, what extension the platform
// reads it under, the one upload seam, and the small formatters.

// MediaRecorder's menu differs per engine — Chrome/Firefox hand out WebM
// (vp9/vp8 + opus), Safari MP4 (h264 + aac) — so each face asks for the
// first supported type in its list and names the file after what it got.
// The two devices a face opens, and what each says when it does not.
const DEVICE_KEYS = {
  camera: {
    refused: 'capture.media.camera.refused',
    missing: 'capture.media.camera.missing',
    busy: 'capture.media.camera.busy',
    failed: 'capture.media.camera.failed'
  },
  microphone: {
    refused: 'capture.media.microphone.refused',
    missing: 'capture.media.microphone.missing',
    busy: 'capture.media.microphone.busy',
    failed: 'capture.media.microphone.failed'
  }
}

export const VIDEO_TYPES = [
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
  'video/mp4'
]
export const AUDIO_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/ogg;codecs=opus'
]

export const pickMimeType = (candidates) => {
  if (typeof MediaRecorder === 'undefined') return ''
  return candidates.find((t) => {
    try { return MediaRecorder.isTypeSupported(t) } catch (_) { return false }
  }) || ''
}

// The API reads a FILE node's KIND off its extension (uploadService
// .KIND_BY_EXT): audio/webm must land as `.weba` — `.webm` reads as VIDEO
// there and the node would draw a video player around a voice note.
export const extForMime = (mime) => {
  const m = String(mime || '').toLowerCase()
  if (m.startsWith('audio/webm')) return 'weba'
  if (m.startsWith('audio/mp4')) return 'm4a'
  if (m.startsWith('audio/ogg')) return 'ogg'
  if (m.startsWith('audio/mpeg')) return 'mp3'
  if (m.startsWith('video/webm')) return 'webm'
  if (m.startsWith('video/mp4')) return 'mp4'
  if (m.startsWith('video/quicktime')) return 'mov'
  if (m === 'image/jpeg') return 'jpg'
  if (m === 'image/png') return 'png'
  if (m === 'image/webp') return 'webp'
  return 'bin'
}

// `20261011-142233` — local time, so two takes a second apart never share
// a name in the explorer (the hash is the identity; the name is for eyes).
export const stamp = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`
}

export const fmtClock = (ms) => {
  const s = Math.max(0, Math.floor((ms || 0) / 1000))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

export const fmtBytes = (n) => {
  if (!n) return sizeText(0, 0, 'B')
  const u = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(Math.floor(Math.log(n) / Math.log(1024)), u.length - 1)
  return sizeText(n / Math.pow(1024, i), i ? 1 : 0, u[i])
}

export const stopStream = (stream) => {
  try { stream?.getTracks().forEach((t) => t.stop()) } catch (_) { /* already gone */ }
}

// One sentence per failure the permission dance can end in.
export const mediaErrorText = (e, device) => {
  const n = e?.name || ''
  if (n === 'NotAllowedError' || n === 'SecurityError') return t(DEVICE_KEYS[device].refused)
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return t(DEVICE_KEYS[device].missing)
  if (n === 'NotReadableError' || n === 'AbortError') return t(DEVICE_KEYS[device].busy)
  if (typeof navigator !== 'undefined' && !navigator.mediaDevices) return t('capture.media.unsupported')
  return e?.message || t(DEVICE_KEYS[device].failed)
}

// The multer cap on POST /nodes/upload (api/routes/nodeRoutes.js), restated
// so an oversize take fails with a sentence instead of a 500.
export const UPLOAD_CAP = 25 * 1024 * 1024

// Who signs and what it wears, as the upload door reads them.
export const appendOwner = (fd, tab) => {
  if (tab?.authorEntityId) fd.append('authorEntityId', tab.authorEntityId)
  fd.append('labelIds', JSON.stringify(tab?.labelIds || []))
}

// THE ONE UPLOAD SEAM for what this window makes itself: POST /nodes/upload
// with the `capture` door (CAMERA | RECORDER | NOTEPAD → a PATHCHAIN > CAPTURE
// leaf on the node). `tab` brings the author and the labels chosen in the
// window's header. Private by default (no ACCESS path = owner-only).
// `typing` ({ stream }) names the typing stream the ONE text file was typed
// in (docs/concepts/typing.md § 6.1, the multipart save's form field).
export const uploadCapture = async (blob, name, capture, { tab = null, typing = null } = {}) => {
  if (blob.size > UPLOAD_CAP) {
    return { success: false, error: { message: t('capture.take.overCap', { size: fmtBytes(blob.size), cap: fmtBytes(UPLOAD_CAP) }) } }
  }
  const fd = new FormData()
  fd.append('files', blob, name)
  appendOwner(fd, tab)
  fd.append('capture', capture)
  if (typing?.stream) fd.append('typing', JSON.stringify({ stream: typing.stream }))
  try {
    return await nodeService.upload(fd)
  } catch (e) {
    const refusal = errorOf(e) // its code lets the caller say it in the reader's language
    return { success: false, error: { code: refusal?.code, message: refusal?.message || e?.message || t('capture.take.uploadFailed') } }
  }
}
