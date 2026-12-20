import { conveyor } from './conveyor'
import { flags } from './flags'
import { hierarchy } from './hierarchy'
import { pipeline } from './pipeline'
import { plotter } from './plotter'
import { ratchet } from './ratchet'
import { stage } from './stage'
import { hypercube } from './hypercube'
import { turnout } from './turnout'
import { hashtable } from './hashtable'
import { list } from './list'
import { queue, stack } from './containers'
import { tree } from './tree'
import { adapters } from './adapters'
import { gears } from './gears'
import { guards } from './guards'
import { pipe } from './pipe'
import { stairs } from './stairs'
import { accordion } from './accordion'
import { calendar } from './calendar'
import { sheets } from './sheets'
import type { Image } from './png'

/** The social card of each post that has one, by post slug. */
export const images: ReadonlyMap<string, Image> = new Map([
  ['the-joy-of-building-something-you-find-beautiful', plotter],
  ['velocity-is-a-function-of-trust', conveyor],
  ['behavioral-enforcement-hierarchy', hierarchy],
  ['filming-software-with-a-320-fps-gpu-studio', stage],
  ['deprecation-policy', ratchet],
  ['implicit-state-machines', hypercube],
  ['runway-video-pipeline', pipeline],
  ['building-pr-previews-and-improving-dx-in-a-constrained-environment', turnout],
  ['shipping-a-2-0-redesigning-10-years-old-product-one-milestone-at-a-time', flags],
  ['the-hashtable', hashtable],
  ['the-linked-list', list],
  ['the-queue', queue],
  ['the-stack', stack],
  ['the-tree', tree],
  ['the-rising-multiframeworks-paradigm-frontend-development', adapters],
  ['full-stack-typescript-graphql-automate-the-data-layer', gears],
  ['graphql-typescript-typeguards', guards],
  ['nexus-gql-plugins', pipe],
  ['retraining-web-development-online', stairs],
  ['compound-component-pattern', accordion],
  ['how-to-build-datepicker', calendar],
  ['immutable-mutable-performance', sheets],
])
