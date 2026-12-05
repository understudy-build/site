export const SITE_URL = 'https://understudy.build'
export const SITE_TITLE = 'understudy.build'
export const SITE_DESCRIPTION = 'Thoughts, studies and stories about tech.'

export const SOCIAL_LINKS = {
  github: 'https://github.com/understudy-build',
  x: 'https://x.com/n_toulemont',
} as const

export const LOCALE_LABELS = {
  en: 'English',
  fr: 'Francais',
} as const

export type SiteLocale = keyof typeof LOCALE_LABELS

interface UiStrings {
  published: string
  reading: string
  contents: string
  progress: string
  more: string
  previous: string
  next: string
  translation: string
  copy: string
  copied: string
  copyFailed: string
  searchFailed: string
  browsePosts: string
  search: string
  searchHelp: string
  closeSearch: string
  noResults: string
  studies: string
  writing: string
  adjacent: string
}
export const UI_STRINGS: Record<SiteLocale, UiStrings> = {
  en: {
    published: 'Published',
    reading: 'Reading time',
    contents: 'On this page',
    progress: 'Reading progress',
    more: 'More on',
    previous: 'Previous',
    next: 'Next',
    translation: 'This post is also available in',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Copy failed. Try again',
    adjacent: 'Adjacent posts',
    searchFailed: 'Search could not load.',
    browsePosts: 'Browse all posts',
    search: 'Search',
    searchHelp: '↑ ↓ to select · Enter to open · Esc to close',
    closeSearch: 'Close search',
    noResults: 'Nothing found.',
    studies: 'Studies',
    writing: 'Writing',
  },
  fr: {
    published: 'Publié le',
    reading: 'Temps de lecture',
    contents: 'Sur cette page',
    progress: 'Progression de la lecture',
    more: 'À lire aussi sur',
    previous: 'Précédent',
    next: 'Suivant',
    translation: 'Cet article est aussi disponible en',
    copy: 'Copier',
    copied: 'Copié',
    copyFailed: 'Échec de la copie. Réessayer',
    adjacent: 'Articles adjacents',
    searchFailed: 'Impossible de charger la recherche.',
    browsePosts: 'Voir tous les articles',
    search: 'Rechercher',
    searchHelp: '↑ ↓ pour sélectionner · Entrée pour ouvrir · Échap pour fermer',
    closeSearch: 'Fermer la recherche',
    noResults: 'Aucun résultat.',
    studies: 'Études',
    writing: 'Articles',
  },
}
