# Deployment Guide (Vercel)

## 1. Connect Repository
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Log in to Vercel and click **Add New -> Project**.
3. Select the repository containing APEX APTITUDE.

## 2. Build Settings
- **Framework Preset**: Vite (or Other)
- **Build Command**: `npm run build`
  (This runs `validate:data`, `check:style`, `typecheck`, `lint`, and `vite build`.)
- **Output Directory**: `dist`
- **Install Command**: `npm install`

The included `vercel.json` configures an SPA rewrite (`/(.*) -> /index.html`) so client routes such as `/privacy`, `/terms`, `/bests`, `/friends`, and `/profile` work on direct load and hard refresh.

## 3. Add a Custom Domain
1. Open the project in Vercel and go to **Settings -> Domains**.
2. Enter your custom domain (for example `example.com` and `www.example.com`) and click **Add**.
3. In your DNS provider, configure the exact records requested by Vercel:
   - **Apex / root domain (`@`)**: `A` record pointing to `76.76.21.21` (or the IP shown in your Vercel Domains panel).
   - **Subdomain (`www`)**: `CNAME` record pointing to `cname.vercel-dns.com` (or the target shown in your Vercel Domains panel).

## 4. Verify HTTPS and Routes After Deployment
1. Wait for DNS propagation until Vercel shows **Valid Configuration** and issues the TLS certificate automatically.
2. Visit `https://<your-domain>/` and confirm HTTPS is active with no mixed-content warnings.
3. Open `https://<your-domain>/privacy` and perform a hard refresh (`Ctrl+Shift+R` / `Cmd+Shift+R`) to confirm it renders Privacy Policy rather than a 404.
4. Open `https://<your-domain>/terms` and perform a hard refresh to confirm it renders Terms and Conditions.
5. Open `https://<your-domain>/non-existent-route` to confirm the custom 404 page renders.
