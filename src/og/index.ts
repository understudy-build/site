import type { Image } from './image'

/**
 * The drawing of each post that has one, by post slug. Each loads on demand: the build draws
 * them all, and a browser fetches only the one it plays.
 */
export const drawings: Readonly<Record<string, () => Promise<Image>>> = {
  'the-joy-of-building-something-you-find-beautiful': async () =>
    (await import('./plotter')).plotter,
  'velocity-is-a-function-of-trust': async () => (await import('./conveyor')).conveyor,
  'behavioral-enforcement-hierarchy': async () => (await import('./hierarchy')).hierarchy,
  'filming-software-with-a-320-fps-gpu-studio': async () =>
    (await import('./stage')).stage,
  'deprecation-policy': async () => (await import('./ratchet')).ratchet,
  'implicit-state-machines': async () => (await import('./hypercube')).hypercube,
  'runway-video-pipeline': async () => (await import('./pipeline')).pipeline,
  'building-pr-previews-and-improving-dx-in-a-constrained-environment': async () =>
    (await import('./turnout')).turnout,
  'shipping-a-2-0-redesigning-10-years-old-product-one-milestone-at-a-time': async () =>
    (await import('./flags')).flags,
  'the-hashtable': async () => (await import('./hashtable')).hashtable,
  'the-linked-list': async () => (await import('./list')).list,
  'the-queue': async () => (await import('./containers')).queue,
  'the-stack': async () => (await import('./containers')).stack,
  'the-tree': async () => (await import('./tree')).tree,
  'the-rising-multiframeworks-paradigm-frontend-development': async () =>
    (await import('./adapters')).adapters,
  'full-stack-typescript-graphql-automate-the-data-layer': async () =>
    (await import('./gears')).gears,
  'graphql-typescript-typeguards': async () => (await import('./guards')).guards,
  'nexus-gql-plugins': async () => (await import('./pipe')).pipe,
  'retraining-web-development-online': async () => (await import('./stairs')).stairs,
  'compound-component-pattern': async () => (await import('./accordion')).accordion,
  'how-to-build-datepicker': async () => (await import('./calendar')).calendar,
  'immutable-mutable-performance': async () => (await import('./sheets')).sheets,
}
