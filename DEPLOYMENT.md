# Deployment

## Recommended target
- Deploy as a static site on Vercel, Netlify, or GitHub Pages.

## Build output
1. Install dependencies: `npm.cmd install`
2. Build: `npm.cmd run build`
3. Publish the `dist/` directory.

## Custom domain + HTTPS
1. Point your domain DNS to your hosting provider.
2. Set the custom domain in hosting settings.
3. Enable HTTPS/TLS (most providers auto-issue certs).
4. Update canonical and Open Graph URLs in [index.html](/C:/Users/herob/Documents/GitHub/terminal-portfolio/index.html).
5. Update [public/sitemap.xml](/C:/Users/herob/Documents/GitHub/terminal-portfolio/public/sitemap.xml) and [public/robots.txt](/C:/Users/herob/Documents/GitHub/terminal-portfolio/public/robots.txt) to the final domain.

## Verification checklist
- `https://your-domain` loads with valid TLS.
- Social preview metadata appears correctly.
- Resume download (`/Kittitat-Santisuttikul-Resume.pdf`) works.
- Terminal commands `discover`, `resume`, and `metrics` work in production.
