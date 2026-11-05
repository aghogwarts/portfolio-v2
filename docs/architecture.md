# Seven-interaction portfolio

Status: the redesign is the primary site on `main`, promoted on 2026-11-05.
`master` preserves the older website and remains the automatic deployment branch.
The promotion is local source work; it does not switch deployment or publish it.

## Preview

From the project folder, run `npm run dev` and open
<http://localhost:4321/>. If Astro reports another port, use that port.
The landing page is `/`; its seven destinations use clean root-level paths.

Normal `npm run build` includes all eight pages. No special build flag is needed.
To inspect the built version locally:

```powershell
npm run build
npm run preview
```

The development-only build exclusion and noindex metadata are removed. Each page
has a canonical URL, description, Open Graph/Twitter preview, favicon and JSON-LD
metadata carried over from the older site's SEO setup. The sitemap lists all
eight root routes. Content still contains editable placeholders; review those
before the eventual public release.

There are no `/concept/` aliases. The route source is `src/pages/[...section].astro`.
The active layout is `src/layouts/Portfolio.astro` and shared stylesheet is
`src/styles/portfolio.css`. The components are organised by responsibility:

| Location                       | Responsibility                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------- |
| `src/pages/[...section].astro` | Generates the homepage and seven destination routes                             |
| `src/layouts/Portfolio.astro`  | Metadata, fonts, shared page shell and persistent visuals                       |
| `src/components/pages/`        | About, Background, Art, Projects, Journey, Notebook and Contact content layouts |
| `src/components/navigation/`   | Chakra menu, emblems and information dialog                                     |
| `src/components/visuals/`      | Procedural wireframe background                                                 |
| `src/components/shared/`       | Common inner-page wrapper and the four used contact icons                       |
| `src/scripts/`                 | Interaction handlers, figure renderer and geometry modules                      |
| `src/content/*.md`             | Editable page content                                                           |
| `src/data/chakras.ts`          | Seven destinations and their navigation/design metadata                         |
| `src/data/site.ts`             | Site name and normalised Contact data shared by Contact and SEO                 |

Contact links and email are edited once in `src/content/contact.md`. The
site-data module supplies the same profile URLs to Contact and Person JSON-LD.
Folder names beneath components organise code; only src/pages defines routes.

The unused older components, Base layout, global CSS and trip collection loader
have been removed from main. Useful original content and the deferred form are
preserved under [docs/archive](archive/README.md); the three trip entries were
moved unchanged. They are not imported or collected by the active application.
The complete older website remains on master. No content was auto-filled into
the new pages, and no font, spacing, colour or interaction redesign was made.

Cleanup validation (2026-11-05): one normal build generated all eight routes.
Rendered checks covered navigation, renamed style/focus hooks, the current motto,
SVG mask/gradient references, and the same social URLs in Contact and Person
metadata. The seven editable Markdown files, four model modules, workflow and
license files were preserved; the three archived trip files were moved without
byte changes. Browser visual QA remains pending local review. No commit, push,
deployment, or change to master was made during cleanup.

The Actions push filter still targets `master`. Default branch selection is
independent of deployment. The release switch to `main` is a separate step;
manual dispatch is still possible because the workflow has no branch job guard.

## Attribution and reuse

Creative direction and the personal chakra-to-page mapping are Ansh Goyal's.
The chakra tradition itself is a cultural source, not exclusive property. The
current simplified SVG emblems, fallback outline, wireframe and meditating figure
were generated in code for this project with Codex assistance. Considered online
artwork/model references are distinguished from incorporated assets in
[CREDITS.md](../CREDITS.md), alongside background sources, fonts, libraries and
the unconfirmed provenance of the supplied HUD favicon.

[LICENSE](../LICENSE) defines the scope: only the four listed meditation
renderer/geometry modules and their generated geometry/materials have the
unmodified [MIT permission](../LICENSE-MIT). This grant permits reuse of that
figure code and output in other projects. Other original presentation and
content are reserved to the extent protected; this does not grant ownership of
the underlying idea or restrict independent chakra-based navigation. Credits
alone do not grant rights in someone else's material.

Promotion validation (2026-11-05): one ordinary `npm run build` generated exactly
eight pages, including the redesigned homepage and Journey route, with no
`/concept/` output. A focused generated-HTML check verified every navigation
destination, root/section identity, canonical/social URLs, valid page-specific
JSON-LD, the eight sitemap entries and preserved icon/preview assets. The existing
Three.js chunk-size warning remains. Browser visual/interaction QA was not
repeated under the previously encountered local networking restriction. No
commit, push, workflow change, deployment or server modification was made.

## Interaction

- Hover over the figure for 100 ms to reveal the seven destinations over 300 ms. The figure,
  orbit, and labels share a region. Leaving that region starts a 100 ms collapse
  immediately, with no closing delay. Moving between the figure and links stays
  inside the shared region.
  The symbols settle into fixed clickable positions.
- Clicking the figure pins the disclosure open. Click it again or outside to close.
  The hero keeps a short hover/tap instruction without a separate Explore button.
- Enter or Space activates the figure button. Arrow Down opens it and focuses
  the first destination; Tab moves through the links.
- Each destination has a real route, a matching symbol, and an explanation
  of the personal metaphor. These are placeholders, not completed content pages.
- Inner pages have one `AG / SEVEN INTERACTIONS` heading, replacing the numbered eyebrow,
  header AG, and Back to the centre link. AG returns to `/`.
  Escape on an inner page returns home; Escape on the
  home page closes the navigation. Editable fields and open dialogs take priority.
- Astro's ClientRouter keeps the document navigation smooth and persists the same
  figure/canvas between routes. It does not require a backend or SSR.
- Reduced motion removes transitions and pointer tilt. The mesh renders only when
  needed rather than running a continuous idle animation. Without WebGL, an original
  SVG outline remains. Without JavaScript, all seven ordinary links remain exposed.

The figure now follows mouse movement even with the menu expanded: at most fourteen
degrees of yaw and five degrees of tilt. It settles toward neutral over
destination labels, the information button, keyboard choices, or on leaving the
region. Motion easing accounts for elapsed time. The figure expands from its
corner over 350 ms and collapses over 100 ms. These changes shorten intentional delays; they do not establish
that every possible rendering slowdown has been eliminated.

The router now resets the disclosure at `astro:after-swap`, before new-page
interaction, rather than undoing early clicks with a late page-load reset.
Native View Transition snapshots were also disabled for this prototype because
their hit-testing suspension could swallow rapid clicks. The persistent live
figure uses CSS movement, and incoming content has a 250 ms CSS entrance instead.
The router and separate routes remain; no full-page reload is needed between them.

The italic information button under the figure appears when navigation is open.
It opens a centred native `<dialog>` with a dimmed backdrop, bounded height, and
scrollable text on smaller screens. It contains background, the personal design
interpretation, credits, and source links. Native modal behaviour contains focus;
Close, outside click, or Escape dismiss it and restore focus to the information
button. Closing this dialog consumes Escape before home-navigation handling.
Reduced motion and the production route guard remain in place.

The portfolio uses the existing site's font families: Playfair Display for display
headings and initials, Barlow for body text, Barlow Condensed for supporting
headings/navigation titles, and JetBrains Mono for small labels. Its Google Fonts
stylesheet includes regular/italic Playfair faces to retain the prototype's
existing normal and italic styles. Font sizes, weights, spacing, and layout were
left as they were for this family-only refinement; different font metrics may
still change line wrapping. Smooth motion easing and neutral settling are retained.

## Current map

| Chakra       | Page                | Personal connection       |
| ------------ | ------------------- | ------------------------- |
| Muladhara    | Background & Skills | Foundation                |
| Svadhisthana | Art                 | Creativity                |
| Manipura     | Projects            | Turning ideas into action |
| Anahata      | Contact             | Connection                |
| Vishuddha    | Notebook            | Expression                |
| Ajna         | About Me            | Perspective               |
| Sahasrara    | Journey             | Growth and exploration    |

These are changeable portfolio metaphors, not claims about universal religious
meanings. The crown symbol uses a reduced petal count for legibility.

## Assets and implementation

The approved wireframe background is an original, static SVG surface, generated
at build time in `src/components/visuals/WireframeBackground.astro`. It sweeps
across the lower viewport with a crest behind the figure. Soft masks fade it
around the copy and toward the edges; the narrow layout keeps it in the lower
60% of the viewport with slightly lower opacity. It sits behind content, ignores
pointer events, and persists between pages. No animation loop, new
WebGL context, external image, or runtime JavaScript is needed for this background.
Shape and visibility remain open for later refinement.

The charcoal base is `#101110`, a small darkening from `#121312`. Expanded
navigation has a transparent backdrop on both home and inner pages: the former
inner-page radial fill was removed so the mesh remains continuous behind it.
Mesh opacity stays at 30% on desktop and 25% in the narrow layout. The information
dialog retains its dimmed backdrop, and the existing ambient glow is unchanged.

The figure is an original meditating automaton, generated locally by
`src/scripts/meditation-sculpture.ts` and rendered by
`src/scripts/meditation-figure.ts`. The anatomy and cloth refinement has a gently
bowed faceless head with a defined jaw/nape, a connected neck, continuous shoulder
and upper-arm contours, tapered forearms, and smooth overlapping palm forms.
Hands and feet have no individual digits or knuckle details. The one-shoulder
robe has a wrist-length sleeve, a diagonal neckline, and a continuous lower
drape over the seated legs. The cloth is a closed volume with restrained,
uneven creases, rather than separate torso/lap sheets. Fold relief is generated
geometry; this is not an animated cloth simulation.

Charcoal fabric and mechanical-shell materials have different roughness and
reflectivity, with quieter metal highlights. This remains a stylised procedural
sculpture: intricate cloth wrinkles and fully sculpted anatomy remain possible
refinements after visual review.

Palms and feet each use a single smooth form, keeping their definition minimal.
Two 128 x 128 material maps are generated deterministically in memory for subtle
fabric weave and shell grain. Custom surfaces include UVs; texture disposal is
included in the renderer cleanup. Lighting uses less ambient fill so folds retain
depth without changing the page background.

The upper body comes from `src/scripts/meditation-anatomy.ts`: blended volume
fields form one continuous torso/neck/arm surface instead of capped parts meeting
at joints. After review, the separate pectoral and muscle bulges were removed:
the chest is broad and shallow, and each arm follows one curved field with a
smoothly varying radius. A separable field-smoothing pass removes small surface
ripples before mesh extraction. The neck enters the separate head shell and the
arms reach inside the palms. The sampled body is generated once at mount.

The robe comes from `src/scripts/meditation-garment.ts`. Blended torso, sleeve,
hip and leg fields are extracted as one closed garment. Its neckline and cuff
are closed cuts through that volume. The earlier sleeve cap, tube edging,
repeated torso ribs, separate lap sheet and exposed knee edges were removed.
The cloth now falls continuously from the lap onto the crossed legs.

The garment was reviewed at full model scale from front and both side angles,
using a temporary local viewer removed before building. A position-welded edge
inspection found zero boundary edges and zero non-manifold edges in the robe.
This verifies closed construction; it does not establish photorealism.

The study draws 84,948 triangles. Its source pieces are baked into four meshes
with four geometry objects, grouped by material, so small details do not each
require a draw call. Whole-figure movement and the head's local pose are preserved.
It adds no downloaded model, texture file, dependency, or asset request.
The existing event-driven rendering, reduced-motion handling, context recovery,
and disposal remain in the renderer. Navigation timing and movement sensitivity
were preserved during this model pass.

Model research preceded the choice to build an original figure. Zen Automaton
was a visual reference considered by Ansh, but no file from it was obtained or
incorporated. Its original Meshy page showed CC BY 4.0 but exposed no official
model download even after sign-in. The procedural figure is independently built
for this portfolio; it does not claim to reproduce that sculpture.

The seven SVG emblems and fallback outline are also original, simplified drawings.
They are not reproductions of the Wikimedia symbols considered during research.
No third-party model or artwork license is required for these originals.
Three.js itself is MIT-licensed; its license remains in its npm package.

The portfolio uses a shared layout and stylesheet. Chakra labels, mapping, and
positions live in `src/data/chakras.ts`. Source files under `src/components/`,
`src/layouts/Portfolio.astro`, `src/styles/portfolio.css`, the navigation and figure scripts, and
`src/pages/[...section].astro` implement the site.

References: [Astro transitions](https://docs.astro.build/en/guides/view-transitions/),
[Three.js documentation](https://threejs.org/docs/).

## About Me content (Portrait-led)

The About Me route now implements the selected Portrait-led layout at
`/about/`. Its content lives in `src/content/about.md`; the layout is in
`src/components/pages/AboutPage.astro`. Only About Me uses this component.

- Edit `opening` and the `intro` paragraph list for the introduction.
- Set `photo.src` to an image path such as `/images/about.jpg`, with the file in
  `public/images/`. Supply descriptive `photo.alt`; `photo.caption` is optional.
  An empty image path shows a placeholder. Set `showPhoto: false` to omit the
  whole portrait column.
- Edit `interestsHeading` and add/remove `interests` entries. `interests: []`
  hides this section.
- Write personal background in the ordinary Markdown below the frontmatter.
  Its headings, paragraphs, links, lists and images are editable content.

The desktop layout places introduction and optional portrait side by side, with
interests and personal background below. On narrow screens they stack. Existing
fonts, chakra emblem, AG/Escape return and persistent corner navigation remain.
All initial personal text is explicitly marked as placeholder content for Ansh
to replace. All pages are included in the normal build.

The earlier concept-enabled build passed with the new Markdown import and About Me
route. Browser visual verification was unavailable under the current restricted
local networking; inspect the layout with a locally started dev server.

## Other page layouts and content

The six other pages have distinct layouts, approved on 2026-11-02 and promoted
to root paths on 2026-11-05. About Me retains its Portrait-led component. The
earlier portfolio remains on `master`, rather than a second site inside `main`.

| Route          | Editable file               | Structure                                                        |
| -------------- | --------------------------- | ---------------------------------------------------------------- |
| `/background/` | `src/content/background.md` | Education/experience timeline, grouped skills, optional Markdown |
| `/art/`        | `src/content/art.md`        | Staggered gallery with captions and enlarged-image dialog        |
| `/projects/`   | `src/content/projects.md`   | Featured project, two-column collection, optional Markdown       |
| `/journey/`    | `src/content/journey.md`    | Year groups, dated entries, paragraphs and optional photos/links |
| `/notebook/`   | `src/content/notebook.md`   | Expandable writing entries and annotated saved links             |
| `/contact/`    | `src/content/contact.md`    | Visible mailto address and optional social links                 |

Each file contains commented YAML frontmatter with labelled placeholder text.
Replace bracketed values, keep indentation, and duplicate/remove list items as
needed. Fields are plain text; the body after the closing `---` supports ordinary
Markdown. Optional lists can be set to `[]`; `featured: null` hides the featured
project. Entries remain in the order written, without automatic date sorting.

Images go in `public/images/` and are referenced as `/images/filename.jpg`.
Add descriptive alt text when adding an image. Empty gallery/project image paths
show placeholders; empty optional Journey images disappear. Empty link URLs are
omitted rather than rendered as dead buttons. Art enlargement becomes available
when actual artwork images are supplied; Escape closes the native dialog before
the navigation's Escape-to-home behaviour. Notebook note paragraphs are plain
text; use the optional Markdown body for longer formatted writing, or `href` to
link to a full post elsewhere. No separate blog-post routes or CMS were added.

The shared `PathPage.astro` handles page identity and responsive styling; each
page has its own component to render its content. Mobile layouts stack. Existing
fonts, charcoal background, mesh, persistent model/navigation and AG/Escape home
behaviour are preserved. Contact displays `namaste@anshgoyal.dev` exactly as the
link text, linked to `mailto:namaste@anshgoyal.dev`. The deferred form is preserved in docs/archive/contact-form.md. Projects and Journey are layout shells, not a content migration.

Contact now places a mail outline beside the visible email address, followed
directly by GitHub, LinkedIn and Twitter profile links with outline icons. There
is no extra section heading. Labels, destinations and optional icon names live
in `src/content/contact.md`; its profiles match the older site's `SITE.social`.
Profile links open in a new tab with `noopener noreferrer`. The existing
`Icon.astro` SVG component supplies the icons, with attribution in CREDITS.md.

Validation for the earlier page-layout pass: a concept-enabled build generated all 10 then-existing routes.
A focused check of the six generated pages confirmed their distinct layout
markers, AG home links, removal of the old generic shell, no empty link/image
destinations or forms, and the exact visible mailto address. The existing large
Three.js chunk warning remains. Browser visual and interaction verification is
pending local review because local networking was restricted; the Art dialog
will also need review after actual images are added. No deployment was made.

## Historical checks and remaining design work

Before promotion, the prototype built successfully. After adding its former
production guard, the normal build included only the two original public routes.
A focused browser review at that time
covered the rendered figure, all seven exposed links, Projects selection, Escape
return, keyboard activation of AG, and a narrow-screen layout. This was not a full
accessibility audit or a real-device touch test.

The production builder warns that the Three.js chunk exceeds 500 kB minified.
The 3D code is lazy-loaded by the chakra navigation; shipping it calls for a later
performance/asset decision. Current geometry, typography, orbit arrangement,
mobile presentation, and transitions are deliberately open for refinement.

The approved interaction refinement passed a normal production build and a focused
browser check of opening the dialog on home and Projects, Escape dismissal without
leaving Projects, focus restoration, and the single AG breadcrumb. A preview image
was saved for review. A quick Projects → AG → Explore → information sequence also
passed after the transition fix. No broad audit or new test suite was added.

Background sources in the panel:
[Encyclopedia of Religion, Cakras](https://www.encyclopedia.com/environment/encyclopedias-almanacs-transcripts-and-maps/cakras)
and [Trish O’Sullivan, Chakras (2014)](https://doi.org/10.1007/978-1-4614-6086-2_104).
The copy is a brief paraphrase; the personal page map remains Ansh's interpretation.

The original prototype was additive. Its later promotion replaces the two old
page entrypoints on `main`; use Git history for a targeted rollback of that change.
Do not remove the figure, content files or dependencies to undo only the routing
promotion. `master` remains the complete older-site archive/deployment source.
