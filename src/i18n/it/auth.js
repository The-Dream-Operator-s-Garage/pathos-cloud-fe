export default {
  form: {
    head: 'identità',
    minLength: 'Min. 8 caratteri'
  },
  enter: {
    title: 'entra',
    username: 'Nome utente',
    password: 'Password',
    submit: 'Entra nella pathchain',
    lost: 'hai perso la password? chi ti ha invitato può crearti un segreto di recupero',
    failed: 'Accesso non riuscito',
    carry: 'La tua visita viene con te: ciò che hai creato come {name} diventa un alter ego dell’account con cui accedi.'
  },
  recover: {
    title: 'recupera',
    vouch: 'La garanzia di chi ti ha invitato',
    secret: 'Segreto di recupero',
    newPassword: 'Nuova password',
    submit: 'Recupera ed entra',
    back: 'torna all’accesso',
    failed: 'Recupero non riuscito'
  },
  join: {
    title: 'unisciti',
    gotSecret: 'Ho un segreto',
    secret: 'Segreto d’invito',
    username: 'Scegli un nome utente',
    password: 'Scegli una password',
    submit: 'Unisciti alla pathchain',
    failed: 'Registrazione non riuscita',
    carry: 'La tua visita viene con te: ciò che hai creato come {name} diventa tuo, come alter ego del tuo nuovo account.'
  },
  google: {
    continue: 'Continua con Google',
    keep: 'Conservala con Google',
    failed: 'Accesso con Google non riuscito',
    failedCode: 'Accesso con Google non riuscito (codice {code})',
    errors: {
      40107: 'Nessuna identità pathos è collegata a quell’account Google. Entra con la tua password e collegalo dalla finestra dell’identità oppure, come ospite, usa “Conservala con Google”.',
      40108: 'Quell’accesso con Google è scaduto o è già stato usato. Riprova.',
      40109: 'Google non ha completato l’accesso. Riprova.',
      40931: 'Quell’account Google ha già un’identità pathos. Continua con Google per accedervi.',
      50320: 'L’accesso con Google non è configurato su questo server.'
    }
  },
  errors: {
    40100: 'Segreto non valido',
    40101: 'Questo segreto è già stato usato',
    40103: 'Credenziali non valide',
    40105: 'Il segreto di recupero non corrisponde a quel nome utente',
    40106: 'Questo nome utente è già in uso'
  },
  wall: {
    title: 'La tua prova gratuita ha raggiunto il limite.',
    titleOf: 'La tua prova gratuita ha raggiunto il limite di {counter}.',
    invite: 'Ho un segreto d’invito',
    noteVisitor: 'Con Google, ciò che crei viene salvato sul tuo Google Drive, con il tuo permesso.',
    noteKept: 'La tua visita è conservata con Google. Per ora è una copia, quindi i limiti della prova restano. Un segreto d’invito apre un account completo e la tua visita viene con te.',
    noteGuest: 'Conservare la visita con Google mette una copia di ciò che crei sul tuo Google Drive, con il tuo permesso. I limiti della prova per ora restano. Un segreto d’invito apre un account completo e la tua visita viene con te.'
  },
  counter: {
    posts: 'post',
    nodes: 'nodi',
    labels: 'etichette',
    uploads: 'caricamenti',
    operations: 'operazioni',
    storage: 'spazio di archiviazione',
    elements: 'elementi',
    comments: 'commenti',
    files: 'file',
    fileSize: 'dimensione dei file',
    uploadSpace: 'spazio per i caricamenti',
    typingReports: 'resoconti di digitazione di oggi',
    questions: 'domande a Talavero',
    transcriptions: 'trascrizioni',
    recordingLength: 'durata della registrazione'
  },
  notice: {
    full: {
      title: 'La prova gratuita è al completo in questo momento.',
      note: 'I posti per gli ospiti si riaprono più tardi. Puoi comunque accedere o unirti con un segreto d’invito.'
    },
    address: {
      title: 'Questa connessione ha usato le visite di prova di oggi.',
      note: 'Se ne apre un’altra entro un giorno. Puoi comunque accedere o unirti con un segreto d’invito.'
    },
    google: {
      title: 'La tua visita è conservata con Google.',
      note: 'La tua sessione qui è terminata. Continua con Google per ritrovare ciò che hai creato.'
    },
    bound: {
      title: 'Quell’account Google ha già un’identità pathos.',
      note: 'Continua con Google per accedervi. Un account invitato porta con sé questa visita, come alter ego. Una visita conservata con Google no: scarica prima la tua borsa se vuoi portare con te anche questa visita.'
    },
    join: {
      title: 'Unisciti per usare questo strumento.',
      note: 'Un ospite può leggere, pubblicare e caricare file. Questo strumento richiede un account: accedi o unisciti con un segreto d’invito.'
    }
  },
  page: {
    // The slogan stays in English in every language.
    sloganRest: 'Set your mind at rest.',
    sloganBlaze: 'Set your heart ablaze.',
    legal: 'Note legali',
    privacy: 'privacy',
    terms: 'termini',
    assistance: 'assistenza'
  }
}
