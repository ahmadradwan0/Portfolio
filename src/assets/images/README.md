# Portfolio images

Save assets in this folder. JSON paths start with `assets/images/`. Match the filename’s capitalization.

| Use | JSON field | Current file or format |
| --- | --- | --- |
| Hero | `hero.json` → `image` | `assets/images/software-stack.webp`. Use square artwork. Clear the path to hide it. |
| Project cover | `projects.json` → `items[].image` | `trading-bot.svg`, `vm-control-center.svg` and `custom-ai-assistant.svg` in `assets/images/projects/`. Use 16:9 to fill the frame. Other proportions fit without cropping. |
| Featured artwork | `projects.json` → `items[].featuredImage` | Optional alternative to the standard cover. Transparent artwork shows the blue background. Trading Bot uses its standard `image`. |
| Social preview | `meta.json` → `ogImage` | Uses the hero artwork. Set a separate path or absolute URL for a dedicated sharing image. |
| Header logo | `profile.json` → `logo` | `favicon.svg` comes from `public/favicon.svg`, which also supplies the browser icon. |

The alternate covers `terminal.webp` and `cloud.webp` are also available in `assets/images/projects/`. When switching covers, update or remove `panelColors` to match the artwork.

## Artwork motion

- In `hero.json`, `"motion": "circuit"` adds the circuit lights and ASCII reveal to `software-stack.webp`. Their positions follow the traces and faces in that illustration. Remove `motion` when replacing the stack with another image. See the [motion settings](../../../README.md#artwork-and-motion) for timing and controls.
- For a project, save a self-contained SVG under `assets/images/`, set `image` to its path and add `"motion": "live"` to that project. Omit `motion` for ordinary images.
- Follow [the VM cover](projects/vm-control-center.svg) for a working example. Give the root `<svg>` the ID `artwork`. In its `<style>`, define `@keyframes live` and set `animation-name: var(--art-play, none)` and a duration on the moving parts. The page sets `--art-play: live` on `<use>` once per desktop hover. Expanded cards and reduced-motion views stay still.

## Icons and fallbacks

If a project image is missing or fails to load, the card uses its `icon`. Set a Font Awesome Free name such as `terminal` without the `fa-` prefix. Use `iconStyle` of `solid` (default), `regular` or `brands` to match the icon. A blank or omitted icon uses the solid `fallbackIcon` from `projects.json`. Optional `accent` sets the icon and background tint.

About and social icons use the same name and style fields. Choose an icon available in the installed Free set.
