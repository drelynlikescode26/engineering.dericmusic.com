# engineering.dericmusic.com — Deric Music

Modern, dark, minimal portfolio for Deric Music (mixing & mastering). Clients can quickly listen to A/B samples and start a project. Tech: vanilla HTML/CSS/JS (no build), GitHub Pages.

## File Structure
- [index.html](index.html): Single-page site with anchors (Listen, Process, Start a Project)
- [css/style.css](css/style.css): Styles (dark theme, responsive, micro-interactions)
- [js/app.js](js/app.js): Samples data, filters, A/B audio switching, form helpers
- [assets/audio/](assets/audio/): MP3 placeholders (replace with your files)
- [assets/img/](assets/img/): Images/OG assets (optional)
- [assets/icons/](assets/icons/): Favicon ([favicon.svg](assets/icons/favicon.svg))
- [CNAME](CNAME): Custom domain (engineering.dericmusic.com)

## Samples — How to Edit
Single source of truth lives in [js/app.js](js/app.js) (`samples` array):
```
{ title, artist, genre, beforeSrc, afterSrc, notes }
```
Example filenames (placeholders in repo paths, you add files):
- assets/audio/midnight-run_before.mp3
- assets/audio/midnight-run_after.mp3

Add or edit 9 sample cards (3 Melodic, 3 R&B, 3 Hip-Hop). Genres must be one of: `Melodic`, `R&B`, `Hip-Hop` for filters to match.

## Intake Form — Email
- Email is centralized in `window.CONTACT_EMAIL` at the top of [index.html](index.html).
- The "Email Me" button builds a `mailto:` link with subject/body using form fields.
- The "Copy Template" button copies the prefilled message to clipboard.

## Run Locally
Use a simple static server:

```bash
python3 -m http.server 8001
# visit http://localhost:8001
```

## Replace Audio Files
- Drop MP3s in [assets/audio/](assets/audio/) using the same placeholder names or update paths in [js/app.js](js/app.js).
- Keep files lightweight; the page does not auto-load audio (preload=none).

## Add New Sample Cards
1. Open [js/app.js](js/app.js)
2. Append a new object to the `samples` array.
3. Ensure `genre` matches filter chips: `Melodic`, `R&B`, or `Hip-Hop`.
4. Add corresponding `beforeSrc` and `afterSrc` MP3s under [assets/audio/](assets/audio/).

## Deploy (GitHub Pages)
- Pages should serve from the repository root on `main`. Keep [CNAME](CNAME) at the root.
- Push changes to `main`; GitHub Pages will update the site at your custom domain.

## SEO & Accessibility
- Basic meta tags and Open Graph included in [index.html](index.html).
- Accessible labels, focus states, keyboard-friendly controls.
- Lightweight: no frameworks, minimal JS, responsive layout.

## Customize
- Adjust accent colors in [css/style.css](css/style.css) (`--accent`, `--accent-2`).
- Update socials and copy in the footer, hero, and section text.