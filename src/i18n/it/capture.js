export default {
  dock: {
    title: 'Cattura',
    closeTip: 'Chiudi (una nota in corso viene salvata come versione e conservata)',
    receipts: 'salvati',
    savedCount: '{count} salvati in questa sessione',
    private: 'privato · tuo'
  },
  camera: {
    photoAlt: 'La foto appena scattata',
    asking: 'Richiesta di accesso alla fotocamera…',
    rec: 'REC',
    photo: 'foto',
    video: 'video',
    switchCamera: 'Cambia fotocamera',
    takePhoto: 'Scatta una foto',
    stop: 'Ferma la registrazione',
    record: 'Registra un video',
    retake: 'Rifai',
    reviewHint: 'Tieni salva nella tua raccolta privata di nodi; Rifai butta via lo scatto.',
    silentHint: 'Nessun microfono: i video si registrano senza audio.',
    noVideoHint: 'Questo browser non può registrare video; le foto funzionano comunque.',
    hint: 'Le foto si salvano in JPEG; i video nel formato registrato dal browser.'
  },
  recorder: {
    asking: 'Richiesta di accesso al microfono…',
    stop: 'Ferma',
    record: 'Registra',
    reviewHint: '{length} · {size}: Tieni salva nella tua raccolta privata di nodi; Scarta ricomincia da capo.',
    noAudioHint: 'Questo browser non può registrare audio.',
    hint: 'Premi per registrare una nota vocale.'
  },
  take: {
    keep: 'Tieni',
    saving: 'Salvataggio…',
    recordingHint: 'Registrazione in corso: si ferma da sola a {time}.',
    startFailed: 'Impossibile avviare la registrazione: {reason}',
    uploadFailed: 'Caricamento non riuscito',
    overCap: '{size} supera il limite di caricamento di {cap}'
  },
  media: {
    unsupported: 'Qui questo browser non può usare fotocamera e microfono (serve https o localhost).',
    camera: {
      refused: 'Permesso negato: consenti al browser di usare la fotocamera, poi riprova.',
      missing: 'Nessuna fotocamera trovata su questo dispositivo.',
      busy: 'La fotocamera è in uso in un’altra app.',
      failed: 'Impossibile avviare la fotocamera.'
    },
    microphone: {
      refused: 'Permesso negato: consenti al browser di usare il microfono, poi riprova.',
      missing: 'Nessun microfono trovato su questo dispositivo.',
      busy: 'Il microfono è in uso in un’altra app.',
      failed: 'Impossibile avviare il microfono.'
    }
  },
  notepad: {
    titlePlaceholder: 'Titolo',
    bodyPlaceholder: 'Scrivi…',
    newNote: 'Nuova nota',
    saveVersion: 'Salva una versione adesso',
    backToNotes: 'Torna alle tue note',
    versionsTip: 'Versioni di questa nota',
    viewing: 'Stai vedendo la versione {index} di {total}',
    restore: 'Ripristina come nuova versione',
    backToCurrent: 'Torna a quella attuale',
    versionsHead: 'Versioni · in ordine di successione',
    notesHead: 'Le tue note',
    current: 'attuale',
    noVersions: 'Ancora nessuna versione: la prima si crea quando esci da questa nota o la salvi.',
    noNotes: 'Ancora nessuna nota: inizia a scrivere qui sopra.',
    readOnly: 'sola lettura',
    unsaved: 'non salvata',
    blank: 'nuova nota',
    saving: 'salvataggio',
    draftSaved: 'bozza salvata',
    edited: 'modificata',
    saved: 'salvata',
    error: 'errore',
    autosaveTip: 'Si salva da sola quando ti fermi; una versione si crea quando esci dalla nota o la salvi',
    saveFailed: 'Impossibile salvare la nota',
    draftFailed: 'Bozza non salvata',
    versionFailed: 'Versione non salvata'
  },
  transcript: {
    title: 'trascrizione',
    yes: 'sì',
    yesTip: 'Fai trascrivere questa registrazione',
    no: 'no',
    noTip: 'Nessuna trascrizione',
    away: 'in coda · chi trascrive è assente',
    listening: 'ascolto…',
    failOff: 'qui non c’è chi trascrive',
    failRequest: 'richiesta non riuscita',
    failTimeout: 'ancora nessuna risposta',
    failSilence: 'nessun parlato rilevato',
    failLength: 'troppo lunga',
    failed: 'trascrizione non riuscita',
    predicted: 'previsto {cost}: la funzione di costo dichiarata, applicata ai conteggi di questa esecuzione',
    measured: 'misurati {wall} reali · {cpu} di cpu · picco di {memory} MB',
    attestation: 'attestazione: {name}'
  }
}
