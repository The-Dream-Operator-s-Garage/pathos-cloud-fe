export default {
  form: {
    head: 'identité',
    minLength: '8 caractères min.'
  },
  enter: {
    title: 'entrer',
    username: 'Nom d’utilisateur',
    password: 'Mot de passe',
    submit: 'Entrer dans la pathchain',
    lost: 'mot de passe perdu ? la personne à l’origine de votre invitation peut vous créer un secret de récupération',
    failed: 'Échec de la connexion',
    carry: 'Votre visite vous accompagne : ce que vous avez créé en tant que {name} devient un alter ego du compte dans lequel vous entrez.'
  },
  recover: {
    title: 'récupérer',
    vouch: 'L’aval de la personne qui a envoyé votre invitation',
    secret: 'Secret de récupération',
    newPassword: 'Nouveau mot de passe',
    submit: 'Récupérer et entrer',
    back: 'retour à la connexion',
    failed: 'Échec de la récupération'
  },
  join: {
    title: 'rejoindre',
    gotSecret: 'J’ai un secret',
    secret: 'Secret d’invitation',
    username: 'Choisir un nom d’utilisateur',
    password: 'Choisir un mot de passe',
    submit: 'Rejoindre la pathchain',
    failed: 'Échec de l’inscription',
    carry: 'Votre visite vous accompagne : ce que vous avez créé en tant que {name} devient le vôtre, comme alter ego de votre nouveau compte.'
  },
  google: {
    continue: 'Continuer avec Google',
    keep: 'La garder avec Google',
    failed: 'Échec de la connexion avec Google',
    failedCode: 'Échec de la connexion avec Google (code {code})',
    errors: {
      40107: 'Aucune identité pathos n’est associée à ce compte Google. Entrez avec votre mot de passe et associez-le depuis la fenêtre d’identité ou, si vous êtes en visite, utilisez « La garder avec Google ».',
      40108: 'Cette connexion avec Google a expiré ou a déjà été utilisée. Réessayez.',
      40109: 'Google n’a pas terminé la connexion. Réessayez.',
      40931: 'Ce compte Google a déjà une identité pathos. Continuez avec Google pour y accéder.',
      50320: 'La connexion avec Google n’est pas configurée sur ce serveur.'
    }
  },
  errors: {
    40100: 'Secret non valide',
    40101: 'Ce secret a déjà été utilisé',
    40103: 'Identifiants incorrects',
    40105: 'Ce secret de récupération ne correspond pas à ce nom d’utilisateur',
    40106: 'Ce nom d’utilisateur est déjà pris'
  },
  wall: {
    title: 'Votre essai gratuit a atteint sa limite.',
    titleOf: 'Votre essai gratuit a atteint sa limite ({counter}).',
    invite: 'J’ai un secret d’invitation',
    noteVisitor: 'Avec Google, ce que vous créez est enregistré sur votre propre Google Drive, avec votre autorisation.',
    noteKept: 'Votre visite est gardée avec Google. C’est une copie pour l’instant, donc les limites de l’essai restent. Un secret d’invitation ouvre un compte complet, et votre visite vous accompagne.',
    noteGuest: 'Garder la visite avec Google place une copie de ce que vous créez sur votre propre Google Drive, avec votre autorisation. Les limites de l’essai restent pour l’instant. Un secret d’invitation ouvre un compte complet, et votre visite vous accompagne.'
  },
  counter: {
    posts: 'publications',
    nodes: 'nœuds',
    labels: 'étiquettes',
    uploads: 'importations',
    operations: 'opérations',
    storage: 'stockage',
    elements: 'éléments',
    comments: 'commentaires',
    files: 'fichiers',
    fileSize: 'taille de fichier',
    uploadSpace: 'espace d’importation',
    typingReports: 'rapports de saisie du jour',
    questions: 'questions à Talavero',
    transcriptions: 'transcriptions',
    recordingLength: 'durée d’enregistrement'
  },
  notice: {
    full: {
      title: 'L’essai gratuit est complet pour le moment.',
      note: 'Des places se libéreront plus tard. Vous pouvez toujours vous connecter ou rejoindre avec un secret d’invitation.'
    },
    address: {
      title: 'Cette connexion a utilisé ses visites d’essai du jour.',
      note: 'Une autre s’ouvrira d’ici un jour. Vous pouvez toujours vous connecter ou rejoindre avec un secret d’invitation.'
    },
    google: {
      title: 'Votre visite est gardée avec Google.',
      note: 'Votre session ici est terminée. Continuez avec Google pour retrouver ce que vous avez créé.'
    },
    bound: {
      title: 'Ce compte Google a déjà une identité pathos.',
      note: 'Continuez avec Google pour y accéder. Un compte ouvert sur invitation emporte cette visite, comme alter ego. Une visite gardée avec Google ne le fait pas : téléchargez d’abord votre sac si vous voulez emporter celle-ci.'
    },
    join: {
      title: 'Il faut un compte pour utiliser ceci.',
      note: 'Une visite permet de lire, de publier et d’importer des fichiers. Cet outil demande un compte : connectez-vous ou rejoignez avec un secret d’invitation.'
    }
  },
  page: {
    // The slogan stays in English in every language.
    sloganRest: 'Set your mind at rest.',
    sloganBlaze: 'Set your heart ablaze.',
    legal: 'Mentions légales',
    privacy: 'confidentialité',
    terms: 'conditions',
    assistance: 'assistance'
  }
}
