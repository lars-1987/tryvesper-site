# vesper-site

Static landing page for Vesper. Pure HTML/CSS/JS, no build step.

## Local preview

```bash
# from this directory:
python3 -m http.server 4000
# → http://localhost:4000
```

## Deploy to GitHub Pages

Two options.

### A. Subfolder of an existing repo (recommended for now)

If `vesper-app` is the GitHub repo, push this `vesper-site/` folder as part
of the repo, then in **Settings → Pages**:

- Source: `Deploy from a branch`
- Branch: `main`
- Folder: `/vesper-site`
- Custom domain: `get-vesper.app` (this will pick up the `CNAME` file)
- Enforce HTTPS: on

GitHub will provision a Let's Encrypt cert against the apex domain.

### B. Dedicated `vesper-site` repo

Cleaner separation: create a new public repo, push only the contents of this
folder to it, point Pages at `main` / root.

## DNS for `get-vesper.app`

At your registrar, add **four A records** at the apex pointing to GitHub's
Pages IPs:

```
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

(Optional) `www` CNAME → `larsholmstrom.github.io.`

Propagation: usually under 30 minutes; certificate provisioning may take
another 15.

## Files

```
vesper-site/
├── index.html          ← English landing page
├── privacy.html        ← English privacy policy
├── terms.html          ← English terms of use
├── es/                 ← Spanish (Español)
│   ├── index.html
│   ├── privacy.html
│   └── terms.html
├── it/                 ← Italian (Italiano)
│   ├── index.html
│   ├── privacy.html
│   └── terms.html
├── pt/                 ← Portuguese (Português)
│   ├── index.html
│   ├── privacy.html
│   └── terms.html
├── styles.css          ← shared across every page + locale
├── script.js           ← locale auto-detect, hero stagger, scroll reveals
├── assets/
│   ├── dusk.png        ← hero/closing background (also splash source)
│   └── icon.png        ← favicon + apple-touch
├── privacy-policy.md   ← English source for privacy.html
├── terms-of-use.md     ← English source for terms.html
├── CNAME               ← `get-vesper.app`
├── .nojekyll           ← disables Jekyll on GitHub Pages
├── robots.txt
└── sitemap.xml         ← all 12 page variants with hreflang alternates
```

## Localisation behaviour

- Every page declares `<html lang="...">` and a full set of `hreflang`
  alternates pointing at its three siblings.
- On the **root** (`/index.html` only), `script.js` detects
  `navigator.language` on first visit. If it matches `es`/`it`/`pt`, the
  user is redirected to that locale once. The chosen language is stored in
  `localStorage` so subsequent visits respect their picks.
- Footer language switcher (`Read in: English · Español · Italiano · Português`)
  lets users override at any time. Clicking sets the localStorage flag.
- Legal pages (`/privacy.html`, `/es/privacy.html`, etc.) carry a small
  language switcher of their own at the bottom.
- The translated legal pages include a courtesy line saying "in case of
  discrepancy, the English version prevails" — keeps Australian governing
  law clean without ditching the localised UX.

## SEO

- `hreflang` alternates (incl. `x-default`) on every page.
- `<meta og:locale>` + `og:locale:alternate` for social previews.
- JSON-LD `MobileApplication` schema on the root index.
- `sitemap.xml` lists all 12 page variants with `xhtml:link` alternates
  per Google's sitemap-based hreflang spec.
- `robots.txt` points crawlers at the sitemap.

## TODOs before launch

1. **App Store URL**: replace `id000000000` with the real numeric App Store
   ID once the app is approved. It appears in **all 12** HTML files:
   ```bash
   # one-liner once you have the real ID:
   grep -rl "id000000000" . | xargs sed -i '' 's/id000000000/idXXXXXXXXX/g'
   ```
2. **Screenshots**: drop real screenshots over the four `.phone__screen--*`
   placeholders, or replace the empty frames with actual image elements.
3. **`og.png`**: drop a 1200×630 social card into `/assets/og.png`.
4. **Native-speaker review for legal copy** *(recommended, not blocking)*:
   the Spanish, Italian, and Portuguese privacy + terms are translated for
   accessibility but Australian law is the governing law. Each translated
   legal page carries a courtesy notice that the English version prevails
   in case of discrepancy.
5. *(Optional)* Add a `favicon.ico` for older browsers — current `icon.png`
   covers modern ones.
