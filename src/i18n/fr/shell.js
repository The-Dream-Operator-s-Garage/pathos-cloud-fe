export default {
  hub: {
    grip: 'Faites glisser le long de la barre',
    open: 'Capture : photo · audio · note · importation',
    camera: 'Caméra : prendre une photo ou une vidéo',
    recorder: 'Audio : une note vocale',
    notepad: 'Note : écrire une note privée',
    upload: 'Importer des fichiers, des liens ou des notes'
  },
  menu: {
    show: 'Afficher le menu',
    feed: 'Feed',
    explore: 'EXPLORER',
    paths: 'Chemins',
    nodes: 'Nœuds',
    labels: 'Étiquettes',
    skeletons: 'Squelettes',
    files: 'Fichiers',
    hide: 'Masquer le menu'
  },
  // The footer's gear and its panel.
  settings: {
    title: 'Paramètres'
  },
  footer: {
    bugsTitle: 'Signaler un bug, ou écrire la correction comme une idée pour la couche de prompts (public, envoyé à allegue{\'@\'}pathos.cloud)',
    bugsShort: 'Signaler un bug',
    post: 'PUBLIER',
    postTitle: 'Créer une publication',
    schemas: 'SCHÉMAS',
    schemasTitle: 'Créer des schémas : définir et forker des modèles ; les instances se remplissent dans leur propre visionneuse',
    labels: 'ÉTIQUETTES',
    labelsTitle: 'Éditeur d’étiquettes : faire pousser, forker et réorganiser les arbres d’étiquettes',
    dashboardTitle: 'Tableau de bord : le panneau qui monte de cette barre'
  },
  pins: {
    unpinThis: 'Désépingler ceci',
    pinThis: 'Épingler ceci',
    nothingToPin: 'Ouvrez un nœud, une publication, une étiquette ou un squelette pour l’épingler',
    stretch: 'Faites glisser pour allonger la bulle des épingles',
    close: 'Fermer : les épingles se rangent dans leur bande',
    park: 'Ranger dans la bande',
    title: 'Épinglés',
    openSkeleton: 'Ouvrir la liste des épingles comme un squelette : chaque paire, dans la visionneuse flottante',
    empty: 'Aucune épingle',
    emptyHint: 'Ouvrez un nœud, une publication, une étiquette ou un squelette, puis touchez la punaise pour l’épingler ici.',
    copied: 'Copié !',
    copyRef: 'Copier la référence [[pathos:…]] pour l’éditeur',
    unpin: 'Désépingler',
    count: '{count} épingle | {count} épingles',
    history: 'Historique des épingles',
    head: 'Épinglé : cliquez pour ouvrir, faites glisser pour déplacer',
    pinnedWhen: 'épinglé {when}'
  },
  restore: {
    maker: 'Rétablir l’éditeur de publications',
    schemaBuilder: 'Rétablir l’éditeur de schémas',
    labelMaker: 'Rétablir l’éditeur d’étiquettes',
    bugs: 'Rétablir la fenêtre des bugs',
    uploader: 'Rétablir la fenêtre d’importation',
    capture: 'Rétablir la fenêtre de capture',
    chat: 'Rétablir la fenêtre de chat',
    dashboard: 'Rétablir le tableau de bord',
    identity: 'Rétablir la fenêtre d’identité'
  },
  tab: {
    chats: 'chats',
    dashboard: 'tableau',
    identity: 'identité',
    labels: 'étiquettes'
  },
  panel: {
    restoreHeight: 'Rétablir la hauteur',
    fullHeight: 'Pleine hauteur',
    by: 'par {name}'
  },
  stack: {
    title: 'Pile de navigation',
    openSkeleton: 'Ouvrir la pile comme un squelette : chaque étape et sa sous-pile, dans la visionneuse flottante',
    empty: 'Aucune visite.',
    close: 'Fermer la pile',
    resize: 'Faites glisser pour redimensionner, double-cliquez pour la pleine hauteur',
    count: '{count} étape | {count} étapes',
    height: 'Hauteur du panneau de la pile',
    history: 'Historique de la pile de navigation',
    here: 'vous êtes ici'
  },
  visit: {
    came: 'Votre visite vous accompagne. {name} est maintenant votre alter ego, avec tout ce qui a été créé sous ce nom : passez à cette identité depuis la fenêtre d’identité.',
    yourGuest: 'Votre visite',
    refused: 'Votre visite n’a pas pu être emportée.',
    kept: 'Votre visite est gardée avec Google ({account}). Une copie de ce que vous créez va dans le dossier pathos.cloud de votre Drive. Vos limites d’essai restent pour l’instant.',
    noPermission: 'Google n’a pas accordé l’autorisation Drive. Réessayez et laissez la case cochée.',
    expired: 'Cette tentative a expiré ou a déjà été utilisée. Réessayez.',
    noFolder: 'Google Drive a refusé de créer le dossier.',
    otherDrive: 'Vos éléments sont sur le Drive d’un autre compte Google. Utilisez de nouveau ce compte pour garder la visite.',
    keepFailed: 'La visite n’a pas pu être gardée avec Google (code {code}).'
  },
  google: {
    yourAccount: 'votre compte',
    failed: 'L’association avec Google n’a pas pu aboutir',
    signInToo: 'Vous pouvez aussi vous connecter avec Google maintenant.',
    signInElsewhere: '(Ce compte Google sert déjà à se connecter à un autre compte pathos : stockage uniquement.)',
    linked: 'Google Drive associé : {account} · dossier {folder}.',
    noPermission: 'Google n’a pas accordé l’autorisation Drive : réessayez et laissez la case cochée',
    expired: 'Cette tentative d’association a expiré ou a déjà été utilisée : réessayez',
    policy: 'La politique de stockage de votre organisation impose le stockage de ses masques',
    noFolder: 'Google Drive a refusé de créer le dossier',
    otherDrive: 'Votre arbre est sur le Drive d’un autre compte Google : associez de nouveau ce compte, ou rapatriez d’abord l’arbre',
    linkFailed: 'L’association avec Google a échoué (code {code})'
  }
}
