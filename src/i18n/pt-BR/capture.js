export default {
  dock: {
    title: 'Capturar',
    closeTip: 'Fechar (as notas são salvas e as abas com conteúdo esperam aqui)',
    closeTab: 'Fechar esta aba',
    menu: 'Nova captura',
    discardTitle: 'Descartar esta captura?',
    discardText: '“{name}” não foi salvo: fechar a aba joga tudo fora.',
    receipts: 'salvos',
    savedCount: '{count} salvos nesta sessão',
    private: 'privado · seu'
  },
  camera: {
    photoAlt: 'A foto que acabou de ser tirada',
    asking: 'Pedindo acesso à câmera…',
    rec: 'REC',
    photo: 'foto',
    video: 'vídeo',
    switchCamera: 'Trocar de câmera',
    takePhoto: 'Tirar uma foto',
    stop: 'Parar a gravação',
    record: 'Gravar um vídeo',
    retake: 'Refazer',
    reviewHint: 'Guardar salva na sua coleção privada de nós; Refazer joga fora.',
    silentHint: 'Sem microfone — os vídeos são gravados sem som.',
    noVideoHint: 'Este navegador não grava vídeo; as fotos continuam funcionando.',
    hint: 'As fotos são salvas em JPEG; os vídeos, no formato em que o navegador grava.'
  },
  recorder: {
    asking: 'Pedindo acesso ao microfone…',
    stop: 'Parar',
    record: 'Gravar',
    reviewHint: '{length} · {size} — Guardar salva na sua coleção privada de nós; Descartar começa de novo.',
    noAudioHint: 'Este navegador não grava áudio.',
    hint: 'Pressione para gravar uma nota de voz.'
  },
  take: {
    keep: 'Guardar',
    saving: 'Salvando…',
    recordingHint: 'Gravando — para sozinho em {time}.',
    startFailed: 'Não foi possível começar a gravar: {reason}',
    uploadFailed: 'O envio falhou',
    overCap: '{size} passa do limite de upload de {cap}'
  },
  media: {
    unsupported: 'Este navegador não consegue abrir dispositivos de mídia aqui (precisa de https ou localhost).',
    camera: {
      refused: 'Permissão negada — autorize o navegador a usar a câmera e tente de novo.',
      missing: 'Nenhuma câmera encontrada neste dispositivo.',
      busy: 'A câmera está em uso por outro aplicativo.',
      failed: 'Não foi possível iniciar a câmera.'
    },
    microphone: {
      refused: 'Permissão negada — autorize o navegador a usar o microfone e tente de novo.',
      missing: 'Nenhum microfone encontrado neste dispositivo.',
      busy: 'O microfone está em uso por outro aplicativo.',
      failed: 'Não foi possível iniciar o microfone.'
    }
  },
  notepad: {
    titlePlaceholder: 'Título',
    bodyPlaceholder: 'Escreva…',
    view: 'Modo da nota',
    markdown: 'Markdown',
    previewEmpty: 'Nada para mostrar ainda…',
    toPost: 'Post',
    toPostTip: 'Transformar esta nota em rascunho de post e abri-la na janela de posts',
    saveNote: 'Salvar',
    saveVersion: 'Salvar uma versão agora',
    backToNotes: 'Voltar às suas notas',
    versionsTip: 'Versões desta nota',
    viewing: 'Vendo a versão {index} de {total}',
    restore: 'Restaurar como nova versão',
    backToCurrent: 'Voltar à atual',
    versionsHead: 'Versões · em ordem de sucessão',
    notesHead: 'Suas notas',
    current: 'atual',
    noVersions: 'Nenhuma versão ainda — a primeira é criada quando você sai desta nota ou a salva.',
    noNotes: 'Nenhuma nota ainda — comece a escrever acima.',
    readOnly: 'somente leitura',
    unsaved: 'não salvo',
    blank: 'nova nota',
    saving: 'salvando',
    draftSaved: 'rascunho salvo',
    edited: 'editado',
    saved: 'salvo',
    error: 'erro',
    autosaveTip: 'Salva sozinho quando você faz uma pausa; uma versão é criada quando você sai da nota ou a salva',
    saveFailed: 'Não foi possível salvar a nota',
    draftFailed: 'Rascunho não salvo',
    versionFailed: 'Versão não salva'
  },
  file: {
    drop: 'Arraste arquivos para cá ou clique para escolher',
    unstage: 'Tirar da lista de envio',
    done: 'Enviado!',
    overCap: 'acima do limite de upload de {size}',
    upload: 'Enviar',
    uploadCount: 'Enviar {count} arquivo | Enviar {count} arquivos'
  },
  link: {
    placeholder: 'Cole ou digite um endereço',
    add: 'Adicionar link',
    known: 'Já está entre os seus nós:',
    as: 'Reconhecido como {name}',
    plain: 'Um link para {name}',
    done: 'Link adicionado',
    notYet: 'Isto ainda não parece um endereço',
    hint: 'Uma página, um vídeo, uma música: fica salvo como um nó seu'
  },
  transcript: {
    title: 'transcrição',
    yes: 'sim',
    yesTip: 'Pedir a transcrição desta gravação',
    no: 'não',
    noTip: 'Sem transcrição',
    away: 'na fila · o transcritor está ausente',
    listening: 'ouvindo…',
    failOff: 'não há transcritor aqui',
    failRequest: 'não foi possível pedir',
    failTimeout: 'sem resposta ainda',
    failSilence: 'nenhuma fala detectada',
    failLength: 'longo demais',
    failed: 'não foi possível transcrever',
    predicted: 'previsto {cost} — a função de custo declarada, aplicada às contagens desta execução',
    measured: 'medido {wall} de relógio · {cpu} de cpu · pico de {memory} MB',
    attestation: 'atestado: {name}'
  }
}
