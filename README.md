# Ahmad Radwan’s portfolio

Edit the JSON files in [src/assets/content](src/assets/content) for copy, links, labels and settings. Keep the keys, use double quotes and omit trailing commas. Array order controls display order. When adding files, use the [image guide](src/assets/images/README.md).

## Where to edit

| File | Controls |
| --- | --- |
| [profile.json](src/assets/content/profile.json) | Name, email, location, years of experience, logo, résumé and footer copyright. `{year}` and `{name}` fill in automatically. |
| [hero.json](src/assets/content/hero.json) | Badge, headline, optional caret, bio with `{name}`, artwork and both buttons. Clear a button’s `href` to hide it. |
| [nav.json](src/assets/content/nav.json) | Header links, menu, skip link, theme and back-to-top labels. Reorder or remove links in `items`. |
| [projects.json](src/assets/content/projects.json) | Cards, filters, inline details and fallback icon. |
| [case-studies.json](src/assets/content/case-studies.json) | Project pages, interactive diagrams, example walkthroughs and technical notes. |
| [about.json](src/assets/content/about.json) | Biography, optional JSON view, facts using `{value}` from the profile, tabs and their lists. |
| [experience.json](src/assets/content/experience.json) | Roles, dates and contributions. The first bullet is visible initially. Extra bullets expand. A blank `period` hides the date. To link a related public example, provide `sample.label` and an HTTPS `sample.href`. |
| [contact.json](src/assets/content/contact.json) | Email and copy labels, Formspree endpoint, fields and feedback. |
| [social.json](src/assets/content/social.json) | Links appear in the footer by default. Set `inContact` to `true` to move a link beside Email me. Set `inHeader` to `true` to also show a header icon. Use HTTPS or `mailto:{email}`. |
| [meta.json](src/assets/content/meta.json) | Page title, description, absolute canonical URL and sharing image. |

## Replace a project

1. Edit an object in `projects.json` → `items`, or duplicate one with a unique `id`. Set `title`, the short card `summary` and the expanded `description`. To add numbered steps, use a `steps` array of objects with `title` and `description`. Omit it for plain text.
2. Use arrays of strings for `categories` (filters) and `tech` (badges). Omitting either field works like `[]`. Projects without categories appear under All. Filters appear only when they narrow the list. An empty `items` array shows `emptyLabel`.
3. Set a 16:9 `image` path or an `icon`. The shared `fallbackIcon` covers missing artwork and icons. Add full HTTP or HTTPS URLs for `github` and `demo` or omit them to hide the links.

For regular desktop cards, write one short sentence each for `overview` and `features`. Edit their shared headings in `overviewLabel` and `featuresLabel` at the top of `projects.json`. Narrow cards and cards missing either sentence use the full description. Optional `panelColors` takes two or more `#RRGGBB` colors for the artwork gradient.

### Feature a project

In `projects.json`, set `featured.id` to an existing project’s `id` and `featured.label` to its heading. Remove the `featured` object to restore the standard grid. The top-level `detailsLabel` and `closeLabel` control the expand and collapse buttons.

For a transparent illustration over the blue background, set `featuredImage` on that project. If omitted, the feature uses its usual `image`. The standard card keeps its original cover when another project is featured.

## Case studies

Each project keeps its inline details. To add a case study, copy an entry in [case-studies.json](src/assets/content/case-studies.json) and set its `id` to the matching project ID as a string. Use a unique URL-friendly ID. The page at `/projects/<id>` reuses the project title and technologies. Removing its study hides the case study link without removing the project.

The same ID connects the card title to the page heading during navigation. **Back to projects** returns to that card. Browsers without view transitions and visitors who prefer reduced motion get an instant page change.

- `intro`, `challenge` and `approach` describe the problem and the design decision.
- Each `flow` stage has a short title, a Font Awesome solid icon name without the `fa-` prefix and a detail paragraph. Select a stage or use the arrow keys to read its detail.
- Each `demo.steps` entry contains a title, description and a list of label/value records. To add a screenshot, include `image.src`, `image.alt` and optionally `image.dark`. Use public-safe examples. The dashboard captures show the real interface with fictional data.
- The optional `backtest` block adds an interactive illustration of one round trip in USD. Percentages apply separately to the purchase and sale. The caption supports `{spend}`, `{buy}`, `{sell}` and `{fee}`. The calculation runs in the browser and makes no trading requests.
- Each `note` has a title and paragraphs. It appears only inside its project page, at `/projects/<id>#engineering-note`.

## Artwork and motion

In `hero.json`, set `headlineCaret` to `true` to blink twice after the second headline line and fade away. Set it to `false` or omit it to hide the caret. Visitors who prefer reduced motion always see the static headline.

The hero’s `"motion": "circuit"` setting lights the blue board and LEDs. Hover over the stack to reveal ASCII. Set `asciiSpeed` between `0` (still characters) and `1` (full speed). The default is `0.33`. It leaves pointer tracking and the circuit lights unchanged. Set `pulseLabel` to name the button that sends a wave through the stack, or omit it to disable the button.

On a project with a [prepared local SVG](src/assets/images/README.md#artwork-motion), `"motion": "live"` plays once per desktop hover while the card is closed. Omit `motion` for ordinary images. Reduced motion leaves the artwork still.

## Section keys and optional details

- Navigation IDs are `main` (hero), `projects`, `work` (experience), `about` and `contact`. Use a leading `#` only in links such as `#work`. Reordering the menu keeps the page sections in place.
- About opens in Bio. Edit `jsonView` in `about.json` to change the switch labels, displayed filename and fields. Each field accepts text or a list of strings. Use `{name}` or `{location}` as a field value to pull from the profile, or `{role}` for the hero headline. Remove `jsonView` to show only the biography.
- About tab keys are `skills`, `education` and `certifications`. Leave an unused list as `[]`. Unknown keys, unlabeled tabs and empty topics stay hidden. An empty `jobs` array hides Experience.
- Leave `resumePath` empty until the PDF exists. Place the final PDF at `src/assets/resume.pdf`, then set `resumePath` in `profile.json` to `assets/resume.pdf` to show downloads in the hero and footer.
- Leave `formspreeUrl` empty to hide the form. To enable it, supply `https://formspree.io/f/<form-id>` and labeled fields of type `text`, `email` or `textarea`. Keep `profile.json` → `email` current for the direct link.

## Preview and publish

Run `npm ci` once, then `npm start` for the Angular preview at `http://localhost:4200`. Reload after JSON edits.

A push to the connected GitHub branch triggers the usual Cloudflare Pages build. `npm run build` compiles the app, checks each included JSON file parses to an object and writes metadata from `meta.json` into `dist/portfolio/browser/index.html`. Publish directory is `dist/portfolio/browser`.

At runtime, Angular checks each file separately. Check the browser console for the filename if a section disappears. If contact content fails, the profile email remains available.



