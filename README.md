# understudy.build

Source of understudy.build: my studies and engineering blog, a static [Astro](https://astro.build) site served by Cloudflare Workers Static Assets.

## Stack

- Astro with MDX content collections
- React islands for the interactive demos
- [Figure](https://github.com/understudy-build/figure) for SVG illustrations and [Motion](https://motion.dev/) for animation
- Tailwind CSS
- TypeScript

## Writing a post

Posts live in `src/content/blog/<locale>/<year>/<slug>.mdx`. The frontmatter `locale` must match the directory, and dates use `YYYY-MM-DD`. The content schema rejects invalid metadata at build time.

English posts are served at `/blog/<year>/<slug>`, French posts at `/fr/blog/<year>/<slug>`.

Use fenced `mermaid` code blocks for dense dependency graphs and review loops. The build renders both themes as SVG. Readers can select **Full size** to pan through large graphs without JavaScript. Set `accTitle` and `accDescr` in each diagram to give it an accessible name and description. Diagrams share the image figure numbering, with `accTitle` displayed as the caption.

### Figure drawings

Import a React component whose name ends in `Figure`. The MDX plugin passes its number as the `figure` prop, in sequence with images, Mermaid diagrams and charts.

```mdx
import { TreeFigure } from '~/components/demos/Tree/TreeFigure'

<TreeFigure client:visible />
```

For a static drawing, omit `client:visible` as in `<StudioFigure mode="native" />`. Wrap the drawing and controls in `LiveFigure` with that number and a caption. Give the SVG a descriptive label. Use the blog’s Figure theme tokens for ink, paper and accents. Render the initial state on the server so readers can see it without JavaScript. Enable controls after hydration and respect reduced motion with `useReducedMotion` from `motion/react`.

The homepage renders the study drawings at build time. Add a drawing keyed by the study ID in `src/components/StudyDrawing.tsx`. The page uses `motion/mini` for pointer and keyboard animation.

### Social cards

A post gets its own `og:image` when `src/og/index.ts` maps its slug to a drawing. The build renders each drawing with Figure onto a 1200 by 630 card at `/og/<slug>.png`, and its `label` becomes the image's alt text. A post with no drawing uses the site card.

Export an `Image` from a file in `src/og/`: the `marks` in any units, and a `viewBox` only to show less than their frame. X scales the card to less than half its size, so keep to five labels of about 15 units in a 600-unit-wide drawing. `pnpm dev` serves the card at its URL.

### Code blocks

Fenced code blocks take a few extras:

- `title="Accordion.Root.tsx"` after the language names the file in the block's tab.
- A trailing `// [!code highlight]`, `// [!code ++]` or `// [!code --]` comment marks its line as highlighted, added or removed. The copy button leaves removed lines out.
- `<Tabs>` around several blocks shows one at a time, with a tab per block named by its title or language. It needs no import, takes code blocks only, and shows every block when JavaScript is off.

Write keys as `<kbd>Ctrl</kbd> + <kbd>K</kbd>`. `Callout` takes a `note` (default), `definition`, `tip` or `warning` variant, and `label` overrides its label.

`pnpm dev` serves a preview of each of these at `/examples`, from `src/content/examples/`. The examples never ship.

## Commands

Requires Node 24 and pnpm 12 (see `packageManager`).

After `pnpm install`, run `pnpm exec playwright install chromium` before starting the dev server or building. On Linux, use `pnpm exec playwright install --with-deps chromium` to install the browser's system dependencies too.

| Command        | Purpose                                                |
| -------------- | ------------------------------------------------------ |
| `pnpm dev`     | Start the dev server                                   |
| `pnpm build`   | Build the static site into `dist/`                     |
| `pnpm preview` | Serve the built output with Wrangler                   |
| `pnpm check`   | Astro type and content checks                          |
| `pnpm lint`    | Oxlint                                                 |
| `pnpm fallow`  | Fallow unused-code, duplication, and complexity checks |
| `pnpm format`  | Prettier                                               |
| `pnpm test`    | Vitest unit tests                                      |
| `pnpm e2e`     | Playwright browser tests (local only)                  |

Pushes to `main` run the checks and deploy with `wrangler deploy`, which needs the `CLOUDFLARE_API_TOKEN` repository secret. `wrangler.jsonc` sets the 404 page and the `understudy.build` custom domain; `public/_headers` and `public/_redirects` set cache headers and the legacy `/blog/en` and `/blog/fr` redirects.
