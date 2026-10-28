# Charcoal chakra navigation study

Status: local prototype for review. No deployment, commit, or VPS changes.

## Preview

From the project folder, run `npm run dev` and open
<http://localhost:4321/concept/>. If Astro reports another port, use that port.
The existing homepage remains at `/`.

Normal `npm run build` excludes all `/concept/` routes. The optional PowerShell
command below includes them in a local production preview; remove the variable
afterwards so it does not accidentally affect a later build.

```powershell
$env:PORTFOLIO_CONCEPT = '1'
npm run build
Remove-Item Env:PORTFOLIO_CONCEPT
npm run preview
```

The prototype also has `noindex,nofollow` metadata. This is not authentication;
the build exclusion is what keeps its routes out of a normal deployment.

## Interaction

- Hover over the figure for 100 ms to reveal the seven destinations over 300 ms. The figure,
  orbit, and labels share a region. Leaving that region starts a 100 ms collapse
  immediately, with no closing delay. Moving between the figure and links stays
  inside the shared region.
  The symbols settle into fixed clickable positions.
- Clicking the figure pins the disclosure open. Click it again or outside to close.
  The Explore button is another way to open it.
- Enter or Space activates the figure button. Arrow Down opens it and focuses
  the first destination; Tab moves through the links.
- Each destination has a real sample route, a matching symbol, and an explanation
  of the personal metaphor. These are placeholders, not completed content pages.
- Inner pages have one `AG / SEVEN PATHS` heading, replacing the numbered eyebrow,
  header AG, and Back to the centre link. AG returns to `/concept/`.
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

The concept uses the existing site's font families: Playfair Display for display
headings and initials, Barlow for body text, Barlow Condensed for supporting
headings/navigation titles, and JetBrains Mono for small labels. Its Google Fonts
stylesheet includes regular/italic Playfair faces to retain the prototype's
existing normal and italic styles. Font sizes, weights, spacing, and layout were
left as they were for this family-only refinement; different font metrics may
still change line wrapping. Smooth motion easing and neutral settling are retained.

## Current map

| Chakra | Page | Personal connection |
| --- | --- | --- |
| Muladhara | Background & Skills | Foundation |
| Svadhisthana | Art | Creativity |
| Manipura | Projects | Turning ideas into action |
| Anahata | Contact | Connection |
| Vishuddha | Notebook | Expression |
| Ajna | About Me | Perspective |
| Sahasrara | Journey | Growth and exploration |

These are changeable portfolio metaphors, not claims about universal religious
meanings. The crown symbol uses a reduced petal count for legibility.

## Assets and implementation

The approved wireframe background is an original, static SVG surface, generated
at build time in `src/components/concept/WireframeBackground.astro`. It sweeps
across the lower viewport with a crest behind the figure. Soft masks fade it
around the copy and toward the edges; the narrow layout keeps it in the lower
60% of the viewport with slightly lower opacity. It sits behind content, ignores
pointer events, and persists between concept routes. No animation loop, new
WebGL context, external image, or runtime JavaScript is needed for this background.
Shape and visibility remain open for later refinement.

The charcoal base is `#101110`, a small darkening from `#121312`. Expanded
navigation has a transparent backdrop on both home and inner pages: the former
inner-page radial fill was removed so the mesh remains continuous behind it.
Mesh opacity stays at 30% on desktop and 25% in the narrow layout. The information
dialog retains its dimmed backdrop, and the existing ambient glow is unchanged.

The figure is an original procedural Three.js mannequin made from geometry in
`src/scripts/meditation-figure.ts`. It is a replaceable study asset, not a downloaded
scan, finished sculpture, or AI-generated picture presented as a mesh. Asset
research found unsuitable deity/monk models, large meshes, restrictive licenses,
or downloads requiring an account; none were incorporated.

The seven SVG emblems and fallback outline are also original, simplified drawings.
They are not reproductions of the Wikimedia symbols considered during research.
No third-party model or artwork license is required for these originals.
Three.js itself is MIT-licensed; its license remains in its npm package.

The prototype has an isolated layout and stylesheet. Chakra labels, mapping, and
positions live in `src/data/chakras.ts`. Source files under `src/components/concept/`,
`src/layouts/Concept.astro`, `src/styles/concept.css`, the two new scripts, and
`src/pages/concept/[...section].astro` implement the experiment.

References: [Astro transitions](https://docs.astro.build/en/guides/view-transitions/),
[Three.js documentation](https://threejs.org/docs/).

## Validation and remaining design work

The prototype built successfully. After adding the production guard, the normal
build succeeded with only the two existing public routes. A focused browser review
covered the rendered figure, all seven exposed links, Projects selection, Escape
return, keyboard activation of AG, and a narrow-screen layout. This was not a full
accessibility audit or a real-device touch test.

The production builder warns that the Three.js chunk exceeds 500 kB minified.
The 3D code is lazy-loaded by the concept navigation; shipping it calls for a later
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

Rollback: remove these new concept files and this note, then restore the dependency
changes in `package.json` and `package-lock.json`. No existing page source was edited.
