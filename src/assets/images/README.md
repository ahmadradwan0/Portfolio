# Portfolio images

Save assets in this folder. JSON paths start with `assets/images/`. Match the filename’s capitalization.

| Use | JSON field | Current file or format |
| --- | --- | --- |
| Hero | `hero.json` → `image` | `assets/images/software-stack.webp`. Use square artwork. Clear the path to hide it. |
| Project cover | `projects.json` → `items[].image` | `assets/images/projects/terminal.webp`, `chess.webp` and `cloud.webp` in the same folder. Use 16:9 to fill the frame. Other proportions fit without cropping. |
| Featured artwork | `projects.json` → `items[].featuredImage` | `assets/images/projects/chess-feature.svg`. Transparent artwork shows the blue background. Leave the field out to use the standard cover. |
| Social preview | `meta.json` → `ogImage` | Uses the hero artwork. Set a separate path or absolute URL for a dedicated sharing image. |
| Header logo | `profile.json` → `logo` | `favicon.svg` comes from `public/favicon.svg`, which also supplies the browser icon. |

## Icons and fallbacks

If a project image is missing or fails to load, the card uses its `icon`. Set a Font Awesome Free name such as `terminal` without the `fa-` prefix. Use `iconStyle` of `solid` (default), `regular` or `brands` to match the icon. A blank or omitted icon uses the solid `fallbackIcon` from `projects.json`. Optional `accent` sets the icon and background tint.

About and social icons use the same name and style fields. Choose an icon available in the installed Free set.
