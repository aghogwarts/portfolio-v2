# Search and sharing metadata

`astro.config.mjs` sets the public origin to `https://anshgoyal.dev`.
The active seven-interaction layout, `src/layouts/Portfolio.astro`, uses this origin for canonical URLs and the shared
social image, including in local previews. Queries and fragments are excluded
from canonical URLs, and page URLs use a trailing slash to match directory builds.

The active layout supplies the homepage title and description, Open Graph and
Twitter card tags, and JSON-LD describing the Person, WebSite, and current
WebPage. Each inner page supplies its title and description from `src/data/chakras.ts`.
The former Base layout has been removed from main; the older site remains on master.
Social profile URLs come from src/content/contact.md via src/data/site.ts, so the visible Contact links and Person metadata stay in sync.
These tags help search engines and sharing services understand the pages;
they do not guarantee rankings, indexing, or a particular search appearance.

`public/robots.txt` permits crawling and advertises `public/sitemap.xml`.
The sitemap on `main` lists eight routes: `/`, `/about/`, `/background/`, `/art/`,
`/projects/`, `/journey/`, `/notebook/`, and `/contact/`. No `/concept/` aliases
remain, and a normal build includes all pages. Add new page URLs as they are
introduced; do not add artificial last-modified dates each time a build runs.

The former prototype build guard and `noindex,nofollow` tag are removed. This
prepares the source for release, but does not publish it. Replace placeholder
content and review page descriptions before switching deployment from `master`
to `main`. The older deployed branch has its own layout and two-page sitemap.

## Social image

`public/social-preview.png` is a 1200×630 PNG shared by all eight pages.
The editable text-and-shape source is `assets/social-preview.svg`.
To regenerate it using Sharp, which is included in the current Astro dependency tree,
run this from the project root after `npm ci`:

```sh
node --input-type=module -e "import sharp from 'sharp'; await sharp('assets/social-preview.svg').png().toFile('public/social-preview.png')"
```

Font rendering uses the fonts installed on the rendering machine; review the
PNG after regenerating it. When changing the image, use a new filename and
update `imageURL` in the layout: the VPS serves image assets with a long-lived
immutable cache header, and sharing services may also cache their previews.

The favicon formats all use the supplied HUD artwork: `/favicon.ico` contains
16, 32 and 48 pixel 32-bit bitmap entries plus a 256 pixel PNG entry;
`/favicon.svg` is a self-contained SVG embedding the same 256 pixel PNG, not a
vector redraw. The unchanged 1024 pixel `/favicon.png` remains a fallback and
the Apple touch icon. The layout advertises all three favicon formats.
Fonts and image provenance
are documented in [credits](../CREDITS.md); their reuse rights are separate from
the technical-module license.

## After deployment

Add the domain to Google Search Console and submit
`https://anshgoyal.dev/sitemap.xml` when ready. That is a separate manual
account action; it is not performed by the site build. Sharing services fetch
the metadata and PNG only after they are publicly deployed.
