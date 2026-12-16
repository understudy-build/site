# Technical drawings

Run `pnpm storybook` and open [Gallery](http://127.0.0.1:6006/?path=/story/gallery--technical-drawings). Storybook runs separately from Astro. The blog imports nothing from this directory.

Switch between **Paper** and **Ink** in the toolbar. Open **Controls** in the gallery to change the line weight, fade construction lines, turn off grain or try violet paths. These settings apply to the nine drawings in the gallery. Each drawing also has controls in its frame.

## What to try

- In **Circular queue**, dequeue three times. The read pointer wraps to zero. Switch to **Detail** to inspect the two slots on either side of the boundary.
- In **GPU studio**, collapse the mip pyramid with **Explode**, then select a level. The spacing is illustrative. The texture dimensions follow the studio example.
- In **Camera path**, compare **Detector** and **Reviewed** at frame 52. Change the Gaussian smoothing width in Controls. The chart shows the last 16 frames and uses all 56 for smoothing.
- In **Mermaid**, select a diagram from the blog, inspect its source and switch to **Full size** to pan through large graphs. The stories read the MDX fences directly. They render in the browser with a separate theme. The site keeps its build-time renderer.
- In **Charts**, switch between the series palette and graphite. The stories use the existing chart components, including their filters and data tables. Styling lives in `charts/charts.css` and applies only in Storybook.

## Author a drawing

Use the layouts in `diagrams/Diagrams.tsx` for short pipelines, exchanges between distinct participants and chains of two or three transitions with exits to the initial state. Use Mermaid for arbitrary branches or loops. The drawing kit leaves label placement to the author.

For custom geometry, put a React component beside its story. This example uses a 720-unit coordinate system. The drawing scales to the available width.

```tsx
import { Dimension, Drawing, Plate, Point } from './drawing/Drawing'

export function Span() {
  return (
    <Plate title="Sampling interval" caption="The samples are 32 ms apart.">
      <Drawing description="Two samples separated by 32 milliseconds." height={180}>
        <Point at={[120, 110]} />
        <Point at={[600, 110]} />
        <Dimension from={[120, 110]} to={[600, 110]} offset={-60} label="32 ms" />
      </Drawing>
    </Plate>
  )
}
```

Wrap sibling plates in `Gallery` for numbered links in reading order. Give each drawing an accessible description and keep controls outside the SVG. Motion follows the browser’s reduced-motion preference.

## Verify

`pnpm build-storybook` writes to `storybook-static/`. `pnpm test-storybook` builds that output, serves it on port 6010 and runs the Chromium interaction tests. Install Chromium with `pnpm exec playwright install chromium` on a fresh machine.
