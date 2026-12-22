# Muzammil Faisal — Static Cybersecurity Portfolio

A responsive, single-page portfolio for **Muzammil Faisal**, built with semantic HTML5, CSS3, and vanilla JavaScript.

**Brand:** Muzammil IT Solution  
**Tagline:** Where Cyber Security Meets Modern Technology.  
**Location:** Karachi, Pakistan

## What is included

- Responsive desktop and mobile navigation
- Home, About, Skills, Projects, Research, Education, and Contact sections
- Active-section navigation and scroll progress indicator
- Project category filters
- Security disclosure information dialog
- Case-study popups (native `<dialog>`: Escape, backdrop click and focus return supported)
- Contact through email (`mailto:`)
- GitHub, LinkedIn, X, and TryHackMe profile links
- Download CV link
- Reduced-motion-aware reveal effects
- Animated background: drifting glow orbs, scan line and a light particle network (canvas), with scroll parallax. All of it switches off for visitors who enable "reduce motion"
- Custom shield branding and project illustration assets

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- No backend, database, login system, API keys, or build step

Google Fonts are loaded from Google Fonts when a visitor has an internet connection. System font fallbacks are defined in the stylesheet. No external JavaScript framework or Tailwind CDN is required.

## Project structure

```text
portfolio/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── icons/
│   │   └── shield-logo.svg
│   └── images/
│       ├── profile-card.svg
│       ├── project-ai-copilot.svg
│       ├── project-recontoolkit.svg
│       └── project-netrecon.svg
├── documents/
│   └── resume.pdf
├── .nojekyll
└── README.md
```

## Run locally

You can open `index.html` directly in a browser. For a local static server, from this folder run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Before publishing

1. **Check `documents/resume.pdf`.** It is the current one-page CV; re-export it whenever the portfolio content changes.
2. Check your email address and social profile links.
3. Review project descriptions and make sure they accurately describe the current state of each project.
4. NetRecon still links to the GitHub profile; point it at its own repository when that is published.
5. Add only verified achievements, certifications, employment history, rankings, and vulnerability disclosures. Do not publish confidential program or customer information.

The project descriptions intentionally avoid claiming that experimental or in-development work is production-ready.

## Deploy

### GitHub Pages
1. Push the contents of this folder to a GitHub repository.
2. Open **Settings → Pages**.
3. Select the deployment branch and root folder.
4. Save and wait for the deployment URL.

### Cloudflare Pages
1. Create a Pages project and connect the GitHub repository.
2. Choose no framework / static HTML.
3. Leave the build command empty.
4. Set the output directory to the repository root (`/`).

### Netlify
1. Import the GitHub repository, or drag and drop this folder.
2. Leave the build command empty.
3. Set the publish directory to the folder root.

## Security notes

- This is a public static website, not an admin application.
- Do not add passwords, API keys, private tokens, or secrets to frontend files.
- The contact link opens the visitor's email application; there is no server-side form processing.
- For production hosting, configure security headers at the hosting platform. A starting policy to adapt and test is:

```text
default-src 'self';
base-uri 'self';
object-src 'none';
frame-ancestors 'none';
form-action 'self' mailto:;
img-src 'self' data:;
script-src 'self';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
connect-src 'self';
upgrade-insecure-requests
```

The `unsafe-inline` style allowance is needed by the current no-JavaScript fallback style block. A stricter deployment can move that fallback styling into the external stylesheet and remove the allowance. Test the policy with the actual hosting configuration before enforcing it.

## Claims and accuracy

No certification, employment, ranking, bounty earnings, vulnerability count, or formal security audit is claimed by this template unless explicitly verified. The education graduation year is shown as "Expected 2027".

## Maintenance notes

- All JavaScript lives in `js/script.js` (no inline scripts), so the suggested `script-src 'self'` policy works.
- Do not add global rules such as `svg { max-width: ... !important }` or `a img { ... }` to `css/style.css`: they shrink the hero topology diagram and distort link icons. Size icons with a scoped selector instead (for example `.social-icon svg`).
- Background animation is deliberately cheap: no animated `filter: blur`, no animated masked layers, canvas capped at ~30fps. Keep it that way when editing.
- Keep contact details identical in `index.html` (visible text, `mailto:` links, JSON-LD), `documents/resume.pdf` and the social cards.
