import { machine } from '@understudy-build/mini-fsm'

export type AutoSave =
  | { readonly _tag: 'idle' }
  | { readonly _tag: 'editing'; readonly draft: string; readonly rev: number }
  | { readonly _tag: 'saving'; readonly current: string; readonly queued?: string }
  | { readonly _tag: 'failed'; readonly draft: string }

export type AutoSaveEvent =
  { readonly _tag: 'edit'; readonly draft: string } | { readonly _tag: 'retry' }

export type AutoSaveDeps = {
  readonly save: (draft: string, signal: AbortSignal) => Promise<void>
}

export const autoSaveMachine = machine<{
  state: AutoSave
  event: AutoSaveEvent
  deps: AutoSaveDeps
}>()({
  initial: { _tag: 'idle' },
  states: {
    idle: {
      to: ['editing'],
      on: {
        edit: (_, { draft }) => ({ _tag: 'editing', draft, rev: 1 }),
      },
    },
    editing: {
      to: ['saving'],
      on: {
        edit: (state, { draft }) => ({ _tag: 'editing', draft, rev: state.rev + 1 }),
      },
      after: {
        ms: 1_500,
        key: (state) => state.rev,
        to: (state) => ({ _tag: 'saving', current: state.draft }),
      },
    },
    saving: {
      to: ['idle', 'failed'],
      on: {
        edit: (state, { draft }) => ({ ...state, queued: draft }),
      },
      invoke: (task) =>
        task({
          run: ({ current }, { deps, signal }) => deps.save(current, signal),
          key: (state) => state.current,
          abortOnUnsubscribe: false,
          done: (state) =>
            state.queued !== undefined
              ? { _tag: 'saving', current: state.queued }
              : { _tag: 'idle' },
          fail: (state) => ({ _tag: 'failed', draft: state.queued ?? state.current }),
        }),
    },
    failed: {
      to: ['saving', 'editing'],
      on: {
        retry: (state) => ({ _tag: 'saving', current: state.draft }),
        edit: (_, { draft }) => ({ _tag: 'editing', draft, rev: 1 }),
      },
    },
  },
})
