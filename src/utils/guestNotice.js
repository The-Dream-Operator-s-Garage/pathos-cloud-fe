// Is the guest's landing notice (trial/GuestNotice.vue) on screen? On a phone
// there is room for one notice, so the typing notice waits for it to close.
import { reactive } from 'vue'

export const guestNotice = reactive({ open: false })
