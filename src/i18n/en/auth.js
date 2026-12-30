export default {
  form: {
    head: 'identity',
    minLength: 'Min 8 chars'
  },
  enter: {
    title: 'enter',
    username: 'Username',
    password: 'Password',
    submit: 'Enter the pathchain',
    lost: 'lost your password? your inviter can mint you a recovery secret',
    failed: 'Login failed',
    carry: 'Your visit comes with you: what you made as {name} becomes an alter-ego of the account you enter.'
  },
  recover: {
    title: 'recover',
    vouch: 'A vouch from your inviter',
    secret: 'Recovery secret',
    newPassword: 'New password',
    submit: 'Recover & enter',
    back: 'back to log in',
    failed: 'Recovery failed'
  },
  join: {
    title: 'join',
    gotSecret: 'I\'ve got a secret',
    secret: 'Invite secret',
    username: 'Choose username',
    password: 'Choose password',
    submit: 'Join the pathchain',
    failed: 'Registration failed',
    carry: 'Your visit comes with you: what you made as {name} becomes yours, as an alter-ego of your new account.'
  },
  google: {
    continue: 'Continue with Google',
    keep: 'Keep it with Google',
    failed: 'Google sign-in failed',
    failedCode: 'Google sign-in failed (code {code})',
    errors: {
      40107: 'No pathos identity is linked to that Google account. Enter with your password and link it from the identity window, or, as a guest, use "Keep it with Google".',
      40108: 'That Google sign-in expired or was already used — try again.',
      40109: 'Google did not complete the sign-in — try again.',
      40931: 'That Google account already has a pathos identity. Continue with Google to sign in to it.',
      50320: 'Google sign-in is not configured on this server.'
    }
  },
  errors: {
    40100: 'Invalid secret',
    40101: 'Secret already used',
    40103: 'Invalid credentials',
    40105: 'Invalid recovery secret for that username',
    40106: 'Username already taken'
  },
  wall: {
    title: 'Your free trial reached its limit.',
    titleOf: 'Your free trial reached its limit of {counter}.',
    invite: 'I\'ve got an invite secret',
    noteVisitor: 'With Google, what you make is stored on your own Google Drive, with your permission.',
    noteKept: 'Your visit is kept with Google. It is a copy for now, so the trial limits stay. An invite secret opens a full account, and your visit comes with you.',
    noteGuest: 'Keeping the visit with Google puts a copy of what you make on your own Google Drive, with your permission. The trial limits stay for now. An invite secret opens a full account, and your visit comes with you.'
  },
  counter: {
    posts: 'posts',
    nodes: 'nodes',
    labels: 'labels',
    uploads: 'uploads',
    operations: 'operations',
    storage: 'storage',
    elements: 'elements',
    comments: 'comments',
    files: 'files',
    fileSize: 'file size',
    uploadSpace: 'upload space',
    typingReports: 'today\'s typing reports',
    questions: 'questions to Talavero',
    transcriptions: 'transcriptions',
    recordingLength: 'recording length'
  },
  notice: {
    full: {
      title: 'The free trial is full right now.',
      note: 'Guest seats open again later. You can still log in, or join with an invite secret.'
    },
    address: {
      title: 'This connection has used today\'s guest visits.',
      note: 'Another one opens within a day. You can still log in, or join with an invite secret.'
    },
    google: {
      title: 'Your visit is kept with Google.',
      note: 'Your session here ended. Continue with Google to come back to what you made.'
    },
    bound: {
      title: 'That Google account already has a pathos identity.',
      note: 'Continue with Google to sign in to it. An invited account takes this visit along, as an alter-ego. A visit kept with Google does not: download your bag first if you want to take this one along.'
    },
    join: {
      title: 'Join to use this.',
      note: 'A guest can read, post and upload. This tool needs an account: log in, or join with an invite secret.'
    }
  },
  page: {
    sloganRest: 'Set your mind at rest.',
    sloganBlaze: 'Set your heart ablaze.',
    legal: 'Legal',
    privacy: 'privacy',
    terms: 'terms',
    assistance: 'assistance'
  }
}
