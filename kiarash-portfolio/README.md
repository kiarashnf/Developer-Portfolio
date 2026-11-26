# Kiarash — portfolio

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies, no third-party requests.

```
index.html          page markup
css/fonts.css       self-hosted fonts (Inter, Vazirmatn, JetBrains Mono)
css/style.css       all styles
css/noscript.css    fallback when JavaScript is off
js/theme.js         applies saved theme/language before first paint
js/i18n.js          EN / FA text (edit translations here)
js/space.js         starfield canvas
js/main.js          menu, filter, reveals, scroll effects, language, theme
assets/             images, fonts, favicon
vercel.json         security headers
```

## Run locally
`python3 -m http.server 8000` inside this folder, then open http://localhost:8000

## Deploy (Vercel)
`npx vercel --prod` from this folder. `vercel.json` adds the security headers automatically.

## Edit
- Text: `js/i18n.js` (keys match `data-t="..."` in `index.html`).
- Add a project: copy an `<article class="card rv" data-c="f|w|b">` block in `index.html`.
- Handles and links: contact section and footer in `index.html`.