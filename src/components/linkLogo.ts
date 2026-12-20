import type { HTMLAttributes, SvgComponent } from 'astro/types'
import type { IconType } from 'react-icons'
import {
  SiAlgolia,
  SiApollographql,
  SiChakraui,
  SiGithub,
  SiGoogle,
  SiHeadlessui,
  SiMdnwebdocs,
  SiNextdotjs,
  SiNodedotjs,
  SiNpm,
  SiReact,
  SiTanstack,
  SiTypescript,
  SiVuedotjs,
  SiWikipedia,
  SiX,
  SiYoutube,
} from 'react-icons/si'
import { VscVscode } from 'react-icons/vsc'
import Challenges from '~/assets/link-logos/challenges.svg'
import Codegen from '~/assets/link-logos/codegen.svg'
import Nexus from '~/assets/link-logos/nexus.svg'

// Sites linked at least four times or from at least three posts, plus their aliases.
const logos = new Map<string, IconType | SvgComponent>([
  ['algolia.com', SiAlgolia],
  ['apollographql.com', SiApollographql],
  ['beta.reactjs.org', SiReact],
  ['chakra-ui.com', SiChakraui],
  ['code.visualstudio.com', VscVscode],
  ['devchallenges.io', Challenges],
  ['developer.mozilla.org', SiMdnwebdocs],
  ['en.wikipedia.org', SiWikipedia],
  ['fr.reactjs.org', SiReact],
  ['fr.wikipedia.org', SiWikipedia],
  ['github.com', SiGithub],
  ['google.com', SiGoogle],
  ['graphql-code-generator.com', Codegen],
  ['headlessui.com', SiHeadlessui],
  ['nexusjs.org', Nexus],
  ['nextjs.org', SiNextdotjs],
  ['nodejs.org', SiNodedotjs],
  ['npmjs.com', SiNpm],
  ['react.dev', SiReact],
  ['reactjs.org', SiReact],
  ['tanstack.com', SiTanstack],
  ['twitter.com', SiX],
  ['typescriptlang.org', SiTypescript],
  ['vuejs.org', SiVuedotjs],
  ['x.com', SiX],
  ['youtu.be', SiYoutube],
  ['youtube.com', SiYoutube],
])

export function linkLogo(href: HTMLAttributes<'a'>['href']) {
  if (!href) return
  const url = URL.parse(href)
  if (!url || !['https:', 'http:'].includes(url.protocol)) return
  return logos.get(url.hostname.replace(/^www\./, ''))
}
