# Alexander & Viola — 17 July 2027

Wedding website for **Alexander Eriksson & Viola Kanon** · Slottsvillan, Huskvarna.

A dependency-free static site (plain HTML, CSS and JavaScript) — no build step. Open `index.html` or serve the folder:

```sh
python3 -m http.server 8000   # then visit http://localhost:8000
```

## What's on the page

| Section | Interactive bits |
| --- | --- |
| Loader | Monogram ring draws itself in |
| Hero | Names write in letter by letter with a shimmering sheen, rotating orbit rings, live flip-card countdown, confetti burst on arrival |
| Everywhere | Falling watercolour petals and gold sparkles (they drift away from your cursor), sparkle cursor trail, heart bursts when clicking empty space, scroll progress bar, scroll-reveal animations |
| Invitation | The invite illustration as a 3D card that tilts with a light glare; click to flip it to a "save the date" back |
| Our story | Timeline whose gold line draws as you scroll |
| The day | Schedule cards with self-drawing icons and 3D hover tilt |
| Venue | Parallax Slottsvillan backdrop, map link, travel tips |
| Scratch & reveal | Gold foil scratch card that reveals the dress code |
| RSVP | Floating-label form, animated yes/no toggle, guest stepper, confetti rain on submit |
| FAQ | Accordion |
| Footer | "Send love" heart button |

The site is in Swedish by default, with an SV/EN toggle in the top bar (the guest's choice is remembered). Change `CONFIG.defaultLang` in `js/main.js` to switch the default. Animations are toned down for visitors who have *reduce motion* turned on.

## Editing

- **Text** — all copy lives in `js/i18n.js` (English `en` and Swedish `sv`). Story, schedule times, dress code, RSVP deadline and FAQ are **placeholders** — replace them with the real details.
- **Countdown time** — `CONFIG.weddingDate` in `js/main.js` (currently 15:00 CEST).
- **Receiving RSVPs** — set `CONFIG.rsvpEndpoint` in `js/main.js` to a form endpoint such as [Formspree](https://formspree.io) or a Google Apps Script web app. Without it the form runs in demo mode and only saves answers in the guest's own browser.
- **Colours & fonts** — CSS variables at the top of `css/style.css`.
- **Images** — `assets/invite.jpg` is the invitation illustration.

## Hosting

Any static host works: GitHub Pages (Settings → Pages → deploy from `main`, root; note that Pages on a private repo needs a paid GitHub plan), Netlify, Vercel or Cloudflare Pages — just point it at the repo root.
