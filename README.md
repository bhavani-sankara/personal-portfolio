# Personal portfolio

G. Bhavani Sankara Narayana’s portfolio. A fountain pen writes the title, follows the page as you scroll and retraces its path as you scroll back. Draw on the cover with a mouse or dip the pen to switch ink.

## Run locally

Open [index.html](index.html) directly in a browser. The site uses local fonts, SVG illustrations, CSS and plain JavaScript. It has no runtime dependencies or build step.

## Make changes

| File | Responsibility |
| --- | --- |
| [scripts/content.js](scripts/content.js) | Profile, skills, process, projects, achievements, certifications and links |
| [index.html](index.html) | Page structure, navigation, metadata, pen and inkwell SVGs |
| [styles/site.css](styles/site.css) | Fonts, paper texture, layout, breakpoints and reduced motion |
| [scripts/render.js](scripts/render.js) | Content rendering and project dialogs |
| [scripts/artwork.js](scripts/artwork.js) | Title stroke coordinates and process illustrations |
| [scripts/handwriting.js](scripts/handwriting.js) | Stroke interpolation, pen movement and letter reveals |
| [scripts/timeline.js](scripts/timeline.js) | Scroll positions, connecting paths and reversible drawing |
| [scripts/main.js](scripts/main.js) | Startup, animation loop, drawing controls and ink selection |

To add a project, put its illustration in [assets/work](assets/work) and add an entry to the projects array in [scripts/content.js](scripts/content.js). Supply a name, summary in `line`, image filename in `image` and either a `link` to open or `detail` text for a dialog.

The deferred scripts load in document order and share one `window.InkPortfolio` namespace so local file previews work. The app renders content before measuring the page. It waits for fonts to load and rebuilds the pen’s route on resize. Keep the section IDs and drawing targets in sync with the timeline when changing markup.

## Developer checks

Use Node.js 20 or later to run the development tools.

```sh
npm ci
npx playwright install chromium
npm test
npm run format:check
```

To use an existing Chrome installation, set `PLAYWRIGHT_CHANNEL` to `chrome` before running the tests. Run `npm run format` to apply Prettier.

The [browser tests](tests/portfolio.spec.js) cover title drawing, ink changes, scrolling in both directions, resizing, mobile layout, project dialogs and reduced motion.

## Hosting

Serve the root HTML file with the assets, styles and scripts directories at the same relative paths. The development dependencies and test output are unnecessary for hosting.
