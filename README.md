# Your Beat Store (BeatStars-style, no backend)

A clean, single‑page storefront to sell instrumentals. Fully static — just edit `beats.json`, upload your audio files, and deploy to GitHub Pages, Netlify, or any static host.

## Features
- Responsive dark UI with catalog grid
- Per‑track audio player
- Search, filter, and sort
- Three license tiers (prices + labels are editable)
- Cart with localStorage
- One‑click checkout via your own payment links (Stripe, PayPal, Gumroad, etc.)

## Quick Start
1. Put your MP3/WAV previews in `assets/audio/` and set the `audio` path for each beat in `beats.json`.
2. Add your payment links:
   - Generate a Stripe Payment Link (e.g., dashboard → Payment Links) **or** a PayPal/Gumroad link for each license tier.
   - Paste it into `beats[].licenses.*.payment_link`.
3. Replace artwork at `assets/images/cover-placeholder.svg` or point each beat to its own cover.
4. Update the email address in the Contact form in `index.html`.
5. Open `index.html` in a browser to test.
6. Deploy:
   - **GitHub Pages**: commit the folder to a repo → Settings → Pages → deploy from `main`.
   - **Netlify**/**Vercel**: drag-drop the folder to deploy.

## Optional
- Add more fields to each beat (e.g., tags, ISRC, preview start time).
- Add an *exclusive* price by adding another license tier and replacing the button label.
- Connect Google Analytics, add SEO meta tags, or a sitemap as needed.

## Notes
- This template keeps it simple: no backend, no user accounts, no file delivery.
- For automated file delivery after payment, pair Stripe/Gumroad with “download links” automation or move to a headless CMS + server (I can scaffold this if you want).
