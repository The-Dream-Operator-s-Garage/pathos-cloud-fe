export default {
  dock: {
    title: 'Capture',
    closeTip: 'Close (notes are saved, and tabs with work in them wait here)',
    closeTab: 'Close this tab',
    menu: 'New capture',
    discardTitle: 'Discard this capture?',
    discardText: '“{name}” hasn\'t been saved: closing its tab throws it away.',
    receipts: 'saved',
    savedCount: '{count} saved this sitting',
    private: 'private · yours'
  },
  camera: {
    photoAlt: 'The photo just taken',
    asking: 'Asking for the camera…',
    rec: 'REC',
    photo: 'photo',
    video: 'video',
    switchCamera: 'Switch camera',
    takePhoto: 'Take a photo',
    stop: 'Stop recording',
    record: 'Record a video',
    retake: 'Retake',
    reviewHint: 'Keep saves it to your private node collection; Retake throws it away.',
    silentHint: 'No microphone — clips record without sound.',
    noVideoHint: 'This browser cannot record video; photos still work.',
    hint: 'Photos save as JPEG; clips as the browser records them.'
  },
  recorder: {
    asking: 'Asking for the microphone…',
    stop: 'Stop',
    record: 'Record',
    reviewHint: '{length} · {size} — Keep saves it to your private node collection; Discard starts over.',
    noAudioHint: 'This browser cannot record audio.',
    hint: 'Press to record a voice note.'
  },
  take: {
    keep: 'Keep',
    saving: 'Saving…',
    recordingHint: 'Recording — stops by itself at {time}.',
    startFailed: 'Could not start recording: {reason}',
    uploadFailed: 'Upload failed',
    overCap: '{size} is over the {cap} upload cap'
  },
  media: {
    unsupported: 'This browser cannot open media devices here (needs https or localhost).',
    camera: {
      refused: 'Permission refused — allow the browser to use the camera, then try again.',
      missing: 'No camera found on this machine.',
      busy: 'The camera is busy in another app.',
      failed: 'Could not start the camera.'
    },
    microphone: {
      refused: 'Permission refused — allow the browser to use the microphone, then try again.',
      missing: 'No microphone found on this machine.',
      busy: 'The microphone is busy in another app.',
      failed: 'Could not start the microphone.'
    }
  },
  notepad: {
    titlePlaceholder: 'Title',
    bodyPlaceholder: 'Write…',
    view: 'Note view',
    markdown: 'Markdown',
    previewEmpty: 'Nothing to preview yet…',
    toPost: 'Post',
    toPostTip: 'Turn this note into a post draft and open it in the post window',
    saveNote: 'Save note',
    saveVersion: 'Save a version now',
    backToNotes: 'Back to your notes',
    versionsTip: 'Versions of this note',
    viewing: 'Viewing version {index} of {total}',
    restore: 'Restore as a new version',
    backToCurrent: 'Back to the current',
    versionsHead: 'Versions · in order of succession',
    notesHead: 'Your notes',
    current: 'current',
    noVersions: 'No versions yet — the first mints when you leave or save this note.',
    noNotes: 'No notes yet — start writing above.',
    readOnly: 'read-only',
    unsaved: 'unsaved',
    blank: 'new note',
    saving: 'saving',
    draftSaved: 'draft saved',
    edited: 'edited',
    saved: 'saved',
    error: 'error',
    autosaveTip: 'Autosaves as you pause; a version mints when you leave or save the note',
    saveFailed: 'Could not save the note',
    draftFailed: 'Draft not saved',
    versionFailed: 'Version not saved'
  },
  file: {
    drop: 'Drag files here, or click to browse',
    unstage: 'Remove from staging',
    done: 'Uploaded!',
    overCap: 'over the {size} upload cap',
    upload: 'Upload',
    uploadCount: 'Upload {count} file | Upload {count} files'
  },
  link: {
    placeholder: 'Paste or type an address',
    add: 'Add link',
    known: 'Already among your nodes:',
    as: 'Recognized as {name}',
    plain: 'A link to {name}',
    done: 'Link added',
    notYet: 'This does not read as an address yet',
    hint: 'A page, a video, a song: it is saved as a node of yours'
  },
  transcript: {
    title: 'transcript',
    yes: 'yes',
    yesTip: 'Have this take transcribed',
    no: 'no',
    noTip: 'No transcript',
    away: 'in line · the transcriber is away',
    listening: 'listening…',
    failOff: 'no transcriber here',
    failRequest: 'couldn\'t ask',
    failTimeout: 'no answer yet',
    failSilence: 'no speech heard',
    failLength: 'too long',
    failed: 'couldn\'t transcribe',
    predicted: 'predicted {cost} — the declared cost function on this run\'s counts',
    measured: 'measured {wall} wall · {cpu} cpu · {memory} MB peak',
    attestation: 'attestation: {name}'
  }
}
