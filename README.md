# KinetiX — Setup Guide

## File Structure
```
kinetiX/
├── index.html           ← Homepage (landing page)
├── ai-tools.html        ← AI Video Analysis tool
├── creator-toolkit.html ← Creator Content Generator
├── style.css            ← Full design system
├── main.js              ← Shared: cursor, nav, animations, counters
├── ai-tools.js          ← Analysis tool logic + Anthropic API
├── creator-toolkit.js   ← Content generator logic + Anthropic API
└── README.md
```

## Quick Start (Local)
1. Place all files in the same folder
2. Open `index.html` in a browser — **no build step needed**
3. All 3 pages work out of the box (fonts load from Google Fonts CDN)

## AI Features (Anthropic API)
The AI tools call `https://api.anthropic.com/v1/messages` directly from the browser.

**For production**, you MUST proxy these calls through a backend to protect your API key:
```
Browser → Your Backend (Node/Python/etc.) → Anthropic API
```

**For local testing**, the tools include a smart demo fallback — if the API call fails (e.g. no key configured), realistic demo content is shown automatically so you can preview the full UX.

To add your API key for direct testing (dev only, never do this in production):
In `ai-tools.js` and `creator-toolkit.js`, add to the fetch headers:
```js
headers: {
  'Content-Type': 'application/json',
  'x-api-key': 'YOUR_ANTHROPIC_API_KEY',
  'anthropic-version': '2023-06-01',
  'anthropic-dangerous-direct-browser-access': 'true'
}
```

## Hosting
Drop the folder into any static host:
- **Vercel**: `vercel deploy`
- **Netlify**: Drag & drop the folder
- **GitHub Pages**: Push to repo → enable Pages

## Customization
- **Colors**: Edit CSS variables at top of `style.css` (`:root` block)
- **Sports list**: Edit the button grids in `ai-tools.html` and `creator-toolkit.html`
- **AI prompts**: Tune the `systemPrompt` and `userPrompt` strings in the JS files
- **Fonts**: Change Google Fonts import in each HTML `<head>`

## Design System
| Token | Value | Use |
|-------|-------|-----|
| `--bg` | `#0B0B0F` | Page background |
| `--blue` | `#00C2FF` | Primary accent |
| `--red` | `#FF1744` | Secondary accent |
| `--font-display` | Bebas Neue | Headlines |
| `--font-body` | Barlow Condensed | Body text |
| `--font-mono` | JetBrains Mono | Labels, tags, code |
