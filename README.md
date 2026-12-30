# VOW website

Static site built with [Eleventy](https://www.11ty.dev/) (HTML, CSS and vanilla JavaScript, no framework) and published with GitHub Pages.

Review link: https://gabonetoruiz.github.io/vow-new-website/

## Working on it

```bash
npm install          # once
npm run build        # builds the site into _site/
npm start            # dev server with live reload at http://localhost:4173
```

Pushing to `main` builds and deploys the site (`.github/workflows/pages.yml`). Nothing is deployed from any other branch.

## Structure

```
eleventy.config.js        build config (path prefix, passthrough files, filters)
src/
  index.njk               home page
  gallery.njk press.njk faq.njk clients.njk 404.njk
  sectors/sector.njk      one template, generates /sectors/<slug>/ for every sector in _data/sectors.json
  _data/                  content as data: nav, sectors, gallery, faqs, clients, press, testimonial, site
  _includes/
    layouts/base.njk      page shell: head, header, <main>, footer, scripts
    header.njk footer.njk cta.njk page-hero.njk testimonial.njk sprite.njk
  css/                    tokens, base, components, nav, home, inner, gallery
  js/                     nav, cards, gallery, faq, hero-gradient, sectors, reel, motion-*
  assets/                 images and client logos
  robots.txt
```

## Where to change things

| To change | Edit |
| --- | --- |
| Navbar links, Contact VOW button label | `src/_data/nav.json` |
| A sector's text, image or the Sectors dropdown | `src/_data/sectors.json` (add a sector there and its page, menu entry and footer link appear) |
| Gallery photos and captions | `src/_data/gallery.json` (images go in `src/assets/img/gallery/`; each entry has `title`, `meta`, `desc`, `alt` and an optional `sector` tag) |
| FAQs | `src/_data/faqs.json` (the page and its search-engine markup both come from it) |
| Client logos | `src/_data/clients.json` (the home page marquee is still written by hand in `index.njk`) |
| Press items | `src/_data/press.json` (`date`, `outlet`, `title`, `url`, `image`; thumbnails in `src/assets/img/press/`; newest first) |
| Team bios | `src/_data/team.json` (page currently unpublished: `unpublished/team.njk`) |
| An ecosystem diagram | `src/_data/ecosystem.json` (key `home`, or a sector slug to end that sector page with it) |
| The testimonial and case studies | Hidden for now. `src/_data/proof.json` turns each back on (home, Clients and `/case-studies/` pages); text in `testimonial.json` and `caseStudies.json` |
| Built for Your Reality, Meet VOW, Platform Capabilities, Our Commitment | `src/_data/reality.json`, `products.json`, `capabilities.json`, `commitment.json` |
| Colours, fonts, spacing | `src/css/tokens.css` |

## Contact page
`src/contact.njk` (styles `contact.css`, script `contact.js`) is the "Let's connect" experience: logo, Back and one view at a
time (`#demo`, `#press`, `#guests`), without the site header (`bare: true`) and with the usual footer. Options, addresses, app and social links and
the form settings are in `src/_data/contact.json`. The demo form posts to the existing HubSpot form (portal and form ID in that
file), so its field names and options must stay in step with HubSpot. The press form has no HubSpot form yet and hands over to
email. Options without their own destination (15-minute conversation, partnerships, both supports) open email for now.
Every "Contact VOW" button points here. The earlier page, with the Custom Sales Deck form, is in `unpublished/`.

## Motion control
`src/js/ambient.js` powers "Pause motion" (hero and footer). A new animation that loops on its own should read `window.vowAmbient`.

## Cookies and lead tracking
`src/js/consent.js` and `src/_includes/consent.njk`: HubSpot's tracking code (portal ID from `src/_data/contact.json`) loads only after a visitor
accepts. If you add another tool that sets cookies, load it from the same place and describe it in the Privacy Policy.

## Legal pages
`src/privacy-policy.html` and `src/terms-of-service-vow.html` hold the wording copied from the vow.app pages (same addresses, so existing links keep working).
Since then the Privacy Policy has gained a "Cookies and Website Tracking" section (drafted for this site; it needs legal review).
Edit the text there and update `updated` in the front matter. Each `<h2 id="...">` appears in the "On this page" list.

## Rules for new pages

- Each page sets its own front matter: `layout`, `title`, `description`, and the CSS and JS it needs
  (`styles`, `scripts`, and `motion` for GSAP modules). See `src/gallery.njk` for an example.
- **Write root-absolute URLs** (`/gallery/`, `/assets/img/x.jpg`, `/css/...`). The build adds the site's path prefix
  (`/vow-new-website/` on GitHub Pages, nothing on a custom domain), so never hardcode it and never use `../`.
- Any element you want revealed on scroll just needs the `data-reveal` attribute.
- Cards that should get the cursor spotlight and hover lift need the `glow` class.
- Pages that use GSAP motion get the inline `js` flag script from the layout; do not remove it.

## Review phase

Every page carries `<meta name="robots" content="noindex, nofollow">` (in `layouts/base.njk`) and the site ships a
`robots.txt` that disallows everything (`src/robots.txt`). Remove both at launch.

## Content still to replace

- Press items come from the current vow.app press page. Confirm usage rights for the thumbnails.
- Sector, FAQ and other page copy is draft text written from the existing site content.
- Gallery photos are real event photos supplied by the client (rows of four expanding panels with a full-screen viewer, `src/js/gallery.js`; add one in `gallery.json`, with `focus` to choose what stays visible when cropped). Captions come only from visible signage; sector tags in `gallery.json` only decide which sector pages link to the gallery. Confirm usage rights before the repo or site goes public beyond review.
- The Team USA demo link.

## Link previews and icons
- Share image: `src/assets/img/og-image.jpg` (1200×630). Icons: `src/assets/favicon-48.png`, `icon-192.png`, `apple-touch-icon.png`. All are wired in `layouts/base.njk`.
- `url` in `src/_data/site.json` builds the absolute share-image and page URLs. Change it when the site moves to its real domain.

## Style standards
Patterns are defined once and applied everywhere. Check them when adding or changing a page, at desktop, tablet and phone widths.

- **Page spacing:** the space under the header is `--page-gap` (`css/inner.css`) on sector and inner pages; inner pages repeat it after the title and subtitle, Contact keeps its own header on purpose. Measure to the top of the letters, not to the text box.
- **Between sections of a sector page:** one larger gap, the same everywhere (`.sector-hero ~ .section` in `css/inner.css`). Other pages are not affected.
- **Between sections of the home page:** one gap, the same everywhere: a shorter `--section-y` on tablet and desktop (top of `css/home.css`); after the markets row, "Who we serve" takes both halves. The promise cards and "Capabilities & Features" are one block with a smaller gap on purpose.
- **Above the closing CTA:** 70% of the usual section space on tablet and desktop (`.cta` in `css/components.css`), except on the home page, which keeps its even gaps.
- **Alignment:** headings are left-aligned; blocks share their left and right edges (see the footer).
- **Cards:** one style, that of the Clients page (hairline border, `--r-tile` corners, faint gradient).
- **Spacing inside cards:** the gap between title and text equals the bottom padding.
- **Section headings:** eyebrow without dot, a two-sentence `h2` (first white, second lilac), then a subtitle. Add `sec-head` to the wrapper (`css/components.css`). The closing CTA keeps its own style.
- **Titles:** sentence case on every page, including card titles, sector names and diagram labels. Capitals stay on proper names (VOW, VOW GO, VIP, RSVP, SMS, Olympics). Press headlines and event names stay as published.
- **Icons:** see below.

## Home hero versions

The home page uses hero A (gradient). Hero B (framed full-screen video) is saved for V2 and is **not published**:
`_includes/hero-b.njk`, `css/hero-b.css`, `js/hero-b.js`, `_data/heroVideo.json` and `assets/video/`. To bring it back
for review, set `src/_data/heroVariants.json` to `["a", "b"]`; it is built again at `/hero-b/`.

## Icons
All icons come from HugeIcons (free Stroke Rounded set, MIT; notice in `THIRD_PARTY_NOTICES.md`). Do not draw or paste SVG icons by hand: use `{% icon "Name" %}` in templates, or put the name in the data file (`"icon": "Calendar03"`). Names are listed on hugeicons.com, without the `Icon` suffix; an unknown name stops the build. Weight and size live in `css/components.css`. The one exception is the arrow of select fields, inlined in `css/contact.css`. The VOW logo, client logos and the ecosystem figures are artwork, not icons.

## Case studies
Pages are only generated while `src/_data/proof.json` has `"caseStudies": true`. The stored home blocks are `src/_includes/home-cases.njk`, `home-testimonial.njk` and `home-services.njk` (the last one is not included anywhere).

One template for every case study: `src/case-studies/case-study.njk`, styled by `src/css/case.css` and animated by `src/js/motion-case.js`.
To add a case, add an entry to `src/_data/caseStudies.json` (see `team-usa` for every field). A page appears at `/case-studies/<slug>/`.
Media blocks are `full` (one photo), `device` (product screen over a tinted photo) and `pair` (two photos).
The photos zoom and travel with the scroll, so their edges are cropped; set `"focus": "76% 50%"` on a `pair` photo to keep its subject in view. Replace the draft copy and the illustrative figures with real ones before launch.

## Home animations

"Built for your reality" (3:2) and "Meet VOW" (1:1) play Yuliia's standalone files from `assets/anim/home/*.html` (30 Dec), set as `anim` (`src`, `still`, `label`) in `_data/reality.json` and `_data/products.json`. The VOW GO one is provisional until Gabriel's version with the app screens is ready. Without an `anim`, a card falls back to its earlier visual (`demo`), described below.

## Laptop screens

Fallback visuals, not shown while the cards have an `anim`: a desktop product screen sits on a laptop that opens when it comes into view: `_includes/laptop.njk`, `css/laptop.css`, `js/motion-laptops.js` (GSAP). The three images in `assets/img/product/laptop-*.webp` are Blender renders from a single camera (licensed 3D model, logo removed); the geometry in `laptop.css` matches that camera, so re-rendering means updating those numbers too.

## Scroll story (sector "VOW in action")

A sector can show its four "VOW in action" items as a scroll story: the steps scroll on the left while one animation stays pinned on the right and follows them (Yuliia's idea, 21 Dec). It is **off for now** (23 Dec, Yuliia and Jen went back to the four cards): Sports uses `"mode": "cards"`, where each card plays its animation (`.shot-anim`, `js/anim-cards.js`). The code stays for a later switch. To switch another sector on, set `"mode": "story"` in its `action` in `_data/sectors.json`, give each item an `anim` (`src`, `still`, `label`) (the CTA after the section is on every sector page; `action.cta.title` overrides its title). Markup: `sectors/sector.njk`; styles: `css/story.css`; logic: `js/story.js`.

The animations are Yuliia's standalone files, unchanged, in `assets/anim/<sector>/*.html`, shown in iframes (so they keep their own background). Each one only plays while it is on stage and on screen. "Pause motion" loads them frozen on a still frame (`?t=` seconds, set per item as `still`); reduced motion is handled inside each file.

Sectors whose animations are not ready have `"placeholder": true` in their `action` (`_data/sectors.json`): the four cards show a clean 3:2 frame with an icon where the animation will go. When an item gets its `anim`, it plays there; when all four have one, remove `placeholder`. (`"hidden": true` on `action` leaves the whole section out; on one item it leaves only that card out, as on Corporate, which has two animations.)

### Version B: no platform visuals (launch fallback)

`PLATFORM_VISUALS=false` (see `src/_data/platformVisuals.js`) builds the whole site without any picture of the platform:
the home "Built for your reality" and "Meet VOW" visuals, every sector's "VOW in action" cards and scroll story, and the
Team USA case study's laptop screenshot. Each block falls back to its icon and text. Unset (default) is version A, with everything.
The GitHub Pages review copy publishes both: A at the root and B at `/b/` (see `.github/workflows/pages.yml`).
Locally: `PLATFORM_VISUALS=false npm start`. New platform visuals must be wrapped in `{% if platformVisuals %}`.
