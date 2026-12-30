export default {
  form: {
    head: 'identidade',
    minLength: 'Mín. 8 caracteres'
  },
  enter: {
    title: 'entrar',
    username: 'Usuário',
    password: 'Senha',
    submit: 'Entrar na pathchain',
    lost: 'perdeu a senha? quem convidou você pode criar um segredo de recuperação',
    failed: 'Não foi possível entrar',
    carry: 'Sua visita vem com você: o que você criou como {name} vira um alter ego da conta em que você entrar.'
  },
  recover: {
    title: 'recuperar',
    vouch: 'O aval de quem convidou você',
    secret: 'Segredo de recuperação',
    newPassword: 'Nova senha',
    submit: 'Recuperar e entrar',
    back: 'voltar para o login',
    failed: 'Não foi possível recuperar a conta'
  },
  join: {
    title: 'participar',
    gotSecret: 'Tenho um segredo',
    secret: 'Segredo de convite',
    username: 'Escolha seu usuário',
    password: 'Escolha sua senha',
    submit: 'Participar da pathchain',
    failed: 'Não foi possível concluir o cadastro',
    carry: 'Sua visita vem com você: o que você criou como {name} passa a ser seu, como alter ego da sua nova conta.'
  },
  google: {
    continue: 'Continuar com o Google',
    keep: 'Guardar com o Google',
    failed: 'Não foi possível entrar com o Google',
    failedCode: 'Não foi possível entrar com o Google (código {code})',
    errors: {
      40107: 'Nenhuma identidade do pathos está vinculada a essa conta do Google. Entre com sua senha e vincule-a na janela de identidade ou, como visitante, use “Guardar com o Google”.',
      40108: 'Esse login com o Google expirou ou já foi usado. Tente de novo.',
      40109: 'O Google não concluiu o login. Tente de novo.',
      40931: 'Essa conta do Google já tem uma identidade do pathos. Continue com o Google para entrar nela.',
      50320: 'O login com o Google não está configurado neste servidor.'
    }
  },
  errors: {
    40100: 'Segredo inválido',
    40101: 'Esse segredo já foi usado',
    40103: 'Usuário ou senha incorretos',
    40105: 'O segredo de recuperação não corresponde a esse usuário',
    40106: 'Esse nome de usuário já está em uso'
  },
  wall: {
    title: 'Seu teste gratuito chegou ao limite.',
    titleOf: 'Seu teste gratuito chegou ao limite: {counter}.',
    invite: 'Tenho um segredo de convite',
    noteVisitor: 'Com o Google, o que você cria fica no seu próprio Google Drive, com a sua permissão.',
    noteKept: 'Sua visita está guardada com o Google. Por enquanto é uma cópia, então os limites do teste continuam. Um segredo de convite abre uma conta completa, e sua visita vem com você.',
    noteGuest: 'Guardar a visita com o Google coloca uma cópia do que você cria no seu próprio Google Drive, com a sua permissão. Os limites do teste continuam por enquanto. Um segredo de convite abre uma conta completa, e sua visita vem com você.'
  },
  counter: {
    posts: 'posts',
    nodes: 'nós',
    labels: 'etiquetas',
    uploads: 'uploads',
    operations: 'operações',
    storage: 'armazenamento',
    elements: 'elementos',
    comments: 'comentários',
    files: 'arquivos',
    fileSize: 'tamanho do arquivo',
    uploadSpace: 'espaço para uploads',
    typingReports: 'relatórios de digitação de hoje',
    questions: 'perguntas ao Talavero',
    transcriptions: 'transcrições',
    recordingLength: 'duração da gravação'
  },
  notice: {
    full: {
      title: 'O teste gratuito está lotado no momento.',
      note: 'Mais tarde abrem novas vagas para visitantes. Você ainda pode entrar ou participar com um segredo de convite.'
    },
    address: {
      title: 'Esta conexão já usou as visitas de teste de hoje.',
      note: 'Outra abre em até um dia. Você ainda pode entrar ou participar com um segredo de convite.'
    },
    google: {
      title: 'Sua visita está guardada com o Google.',
      note: 'Sua sessão aqui terminou. Continue com o Google para voltar ao que você criou.'
    },
    bound: {
      title: 'Essa conta do Google já tem uma identidade do pathos.',
      note: 'Continue com o Google para entrar nela. Uma conta convidada leva esta visita junto, como alter ego. Uma visita guardada com o Google não leva: baixe sua sacola antes se quiser levar esta.'
    },
    join: {
      title: 'Participe para usar isto.',
      note: 'Como visitante você pode ler, publicar e enviar arquivos. Esta ferramenta precisa de uma conta: entre ou participe com um segredo de convite.'
    }
  },
  page: {
    // The slogan stays in English in every language.
    sloganRest: 'Set your mind at rest.',
    sloganBlaze: 'Set your heart ablaze.',
    legal: 'Jurídico',
    privacy: 'privacidade',
    terms: 'termos',
    assistance: 'assistência'
  }
}
