export default {
  dock: {
    title: 'Capturer',
    closeTip: 'Fermer (les notes sont enregistrées et les onglets en cours vous attendent ici)',
    closeTab: 'Fermer cet onglet',
    menu: 'Nouvelle capture',
    discardTitle: 'Abandonner cette capture ?',
    discardText: '« {name} » n’a pas été enregistré : fermer son onglet le jette.',
    receipts: 'enregistrés',
    savedCount: '{count} enregistrés cette fois-ci',
    private: 'privé · à vous'
  },
  camera: {
    photoAlt: 'La photo qui vient d’être prise',
    asking: 'Demande d’accès à la caméra…',
    rec: 'REC',
    photo: 'photo',
    video: 'vidéo',
    switchCamera: 'Changer de caméra',
    takePhoto: 'Prendre une photo',
    stop: 'Arrêter l’enregistrement',
    record: 'Filmer une vidéo',
    retake: 'Reprendre',
    reviewHint: 'Garder l’enregistre dans votre collection privée de nœuds ; Reprendre la jette.',
    silentHint: 'Pas de micro : les vidéos sont enregistrées sans son.',
    noVideoHint: 'Ce navigateur ne peut pas enregistrer de vidéo ; les photos fonctionnent quand même.',
    hint: 'Les photos sont enregistrées en JPEG ; les vidéos, telles que le navigateur les enregistre.'
  },
  recorder: {
    asking: 'Demande d’accès au micro…',
    stop: 'Arrêter',
    record: 'Enregistrer',
    reviewHint: '{length} · {size}. Garder l’enregistre dans votre collection privée de nœuds ; Abandonner recommence à zéro.',
    noAudioHint: 'Ce navigateur ne peut pas enregistrer de son.',
    hint: 'Appuyez pour enregistrer une note vocale.'
  },
  take: {
    keep: 'Garder',
    saving: 'Enregistrement…',
    recordingHint: 'Enregistrement en cours : il s’arrête tout seul à {time}.',
    startFailed: 'Impossible de lancer l’enregistrement : {reason}',
    uploadFailed: 'Échec de l’importation',
    overCap: '{size} dépasse la limite d’importation de {cap}'
  },
  media: {
    unsupported: 'Ce navigateur ne peut pas ouvrir la caméra ni le micro ici (il faut https ou localhost).',
    camera: {
      refused: 'Autorisation refusée : laissez le navigateur utiliser la caméra, puis réessayez.',
      missing: 'Aucune caméra trouvée sur cette machine.',
      busy: 'La caméra est utilisée par une autre application.',
      failed: 'Impossible de démarrer la caméra.'
    },
    microphone: {
      refused: 'Autorisation refusée : laissez le navigateur utiliser le micro, puis réessayez.',
      missing: 'Aucun micro trouvé sur cette machine.',
      busy: 'Le micro est utilisé par une autre application.',
      failed: 'Impossible de démarrer le micro.'
    }
  },
  notepad: {
    titlePlaceholder: 'Titre',
    bodyPlaceholder: 'Écrivez…',
    view: 'Vue de la note',
    markdown: 'Markdown',
    previewEmpty: 'Rien à prévisualiser…',
    toPost: 'Publi.',
    toPostTip: 'Faire de cette note un brouillon de publication et l’ouvrir dans l’éditeur',
    saveNote: 'Garder',
    saveVersion: 'Enregistrer une version maintenant',
    backToNotes: 'Retour à vos notes',
    versionsTip: 'Versions de cette note',
    viewing: 'Version {index} sur {total}',
    restore: 'Rétablir comme nouvelle version',
    backToCurrent: 'Retour à la version actuelle',
    versionsHead: 'Versions · par ordre de succession',
    notesHead: 'Vos notes',
    current: 'actuelle',
    noVersions: 'Aucune version : la première est créée quand vous quittez ou enregistrez cette note.',
    noNotes: 'Aucune note : commencez à écrire ci-dessus.',
    readOnly: 'lecture seule',
    unsaved: 'à enregistrer',
    blank: 'nouvelle note',
    saving: 'enregistrement',
    draftSaved: 'brouillon enregistré',
    edited: 'modifiée',
    saved: 'enregistrée',
    error: 'erreur',
    autosaveTip: 'Enregistrement automatique à chaque pause ; une version est créée quand vous quittez ou enregistrez la note',
    saveFailed: 'Impossible d’enregistrer la note',
    draftFailed: 'Brouillon non enregistré',
    versionFailed: 'Version non enregistrée'
  },
  file: {
    drop: 'Faites glisser des fichiers ici, ou cliquez pour parcourir',
    unstage: 'Retirer de la sélection',
    done: 'Importation terminée !',
    overCap: 'dépasse la limite d’importation de {size}',
    upload: 'Importer',
    uploadCount: 'Importer {count} fichier | Importer {count} fichiers'
  },
  link: {
    placeholder: 'Collez ou saisissez une adresse',
    add: 'Ajouter le lien',
    known: 'Déjà parmi vos nœuds :',
    as: 'Reconnu comme {name}',
    plain: 'Un lien vers {name}',
    done: 'Lien ajouté',
    notYet: 'Ceci ne ressemble pas encore à une adresse',
    hint: 'Une page, une vidéo, une chanson : elle est enregistrée comme un de vos nœuds'
  },
  transcript: {
    title: 'transcription',
    yes: 'oui',
    yesTip: 'Faire transcrire cette prise',
    no: 'non',
    noTip: 'Pas de transcription',
    away: 'en file · la transcription est indisponible',
    listening: 'écoute…',
    failOff: 'pas de transcription ici',
    failRequest: 'demande impossible',
    failTimeout: 'pas encore de réponse',
    failSilence: 'aucune parole entendue',
    failLength: 'trop long',
    failed: 'transcription impossible',
    predicted: 'prévu : {cost}, la fonction de coût déclarée appliquée aux quantités de cette exécution',
    measured: 'mesuré : {wall} de temps réel · {cpu} de cpu · pic de {memory} Mo',
    attestation: 'attestation : {name}'
  }
}
