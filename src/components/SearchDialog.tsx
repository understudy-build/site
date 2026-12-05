import { useRef, type RefObject } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { defaultFilter } from 'cmdk'
import { navigate } from 'astro:transitions/client'
import { Tag } from './Tag'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from './ui/command'
import type { SearchLink, SearchProps } from './SearchPalette'
import { UI_STRINGS } from '~/lib/site'

interface Props extends SearchProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  trigger: RefObject<HTMLButtonElement | null>
}

export function SearchDialog({
  studies,
  posts,
  locale,
  open,
  onOpenChange,
  trigger,
}: Props) {
  const input = useRef<HTMLInputElement>(null)
  const ui = UI_STRINGS[locale]
  function select(url: string) {
    onOpenChange(false)
    void navigate(url)
  }
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Popup
          initialFocus={input}
          finalFocus={trigger}
          className="border-line-strong bg-panel text-fg fixed top-[10dvh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden border shadow-xl outline-none"
        >
          <div className="border-line flex items-center justify-between gap-4 border-b px-4 py-3">
            <Dialog.Title className="text-xs font-semibold uppercase">
              {ui.search}
            </Dialog.Title>
            <Dialog.Close
              aria-label={ui.closeSearch}
              className="border-line text-muted hover:text-fg cursor-pointer border px-2 py-1 text-xs"
            >
              Esc
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">{ui.searchHelp}</Dialog.Description>
          <Command
            label={ui.search}
            loop
            filter={(_url, search, keywords = []) =>
              Math.max(
                0,
                ...keywords.map(
                  (keyword, index) =>
                    defaultFilter(keyword, search) * (index === 0 ? 1 : 0.5),
                ),
              )
            }
          >
            <CommandInput ref={input} placeholder={ui.search} aria-label={ui.search} />
            <CommandList label={ui.search}>
              <CommandEmpty>{ui.noResults}</CommandEmpty>
              <CommandGroup heading={ui.studies}>
                {studies.map((study) => (
                  <Item key={study.url} link={study} onSelect={select} />
                ))}
              </CommandGroup>
              <CommandGroup heading={ui.writing}>
                {posts.map((post) => (
                  <Item key={post.url} link={post} onSelect={select} />
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
          <p className="border-line text-muted border-t px-4 py-2 text-[0.65rem]">
            {ui.searchHelp}
          </p>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Item({ link, onSelect }: { link: SearchLink; onSelect: (url: string) => void }) {
  return (
    <CommandItem
      value={link.url}
      keywords={[link.title, link.description, ...link.categories]}
      onSelect={() => onSelect(link.url)}
    >
      <span className="block font-semibold">{link.title}</span>
      <span className="text-muted mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs">
        {link.categories.map((category) => (
          <Tag key={category} category={category} />
        ))}
      </span>
    </CommandItem>
  )
}
