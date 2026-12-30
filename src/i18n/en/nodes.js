export default {
  // Asking before a fork. {copy} is drawn in bold: ownedPath or ownedCopy.
  fork: {
    title: {
      node: 'Fork this node',
      post: 'Fork this post',
      comment: 'Fork this comment',
      fork: 'Fork this fork',
      path: 'Fork this path',
      label: 'Fork this label',
      skeleton: 'Fork this skeleton',
      link: 'Fork this link',
      moment: 'Fork this moment',
      secret: 'Fork this secret',
      entity: 'Fork this entity',
      element: 'Fork this element'
    },
    ownedPath: 'owned path',
    ownedCopy: 'owned copy',
    pathText: "A new {copy} will be created for you — the title is copied as your starting point and the underlying link chain is shared so you see the same steps. Your fork's comments, votes, and attachments are independent from the original.",
    pathHint: "After confirming you'll land on your fork. Rename it, attach things, or discuss it without affecting the source path.",
    text: 'A new {copy} will be created for you — the current content is inherited as your starting point. Comments and sub-forks come along tagged as inherited. Votes start at zero.',
    hint: "After confirming you'll land on your fork. Edit its content from there — each save creates a new version chained from the inherited node.",
    cancel: 'cancel',
    confirm: 'Confirm fork',
    busy: 'forking…'
  },
  card: {
    kind: 'A {type} node',
    edit: 'Edit this node'
  },
  mini: {
    untitled: 'Node #{id}',
    embed: 'Embed'
  },
  body: {
    empty: '(no content)',
    withheld: 'body withheld — integrity check failed',
    openReport: "open Talavero's report"
  },
  file: {
    name: '.{ext} file',
    image: '.{ext} image',
    imageAlt: 'node image .{ext}',
    missing: 'The file behind this node is missing on disk ({address}).'
  },
  editor: {
    live: 'Live',
    raw: 'Raw',
    words: '{count} words | {count} words',
    chars: '{count} chars | {count} chars',
    placeholder: 'Write in markdown…',
    bold: 'Bold',
    italic: 'Italic',
    inlineCode: 'Inline code',
    codeBlock: 'Code block',
    bullets: 'Bullet list',
    numbers: 'Ordered list',
    quote: 'Blockquote',
    link: 'Link',
    divider: 'Divider',
    table: 'Table / skeleton — keys are labels, cells are content'
  },
  // What a node came out of.
  origin: {
    head: 'Origin',
    original: 'Created from scratch',
    forkedFrom: 'forked from',
    commentOn: 'comment on',
    openSource: 'Open the source node',
    openPost: 'Open the commented-on post',
    openNode: 'Open the commented-on node'
  }
}
