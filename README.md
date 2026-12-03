# Sri Nandana Paradise website (React + Vite)

## Run locally
    npm install
    npm run dev

## Build
    npm run build        # live domain (files served from /)
    npm run build:demo   # company demo server (/demos/sri-nandana-paradise/)

## Deploy to Hostinger
Every push to `main` runs `.github/workflows/deploy-hostinger.yml`, which builds
the site and publishes the finished files to the `hostinger` branch.
In hPanel > Advanced > Git, deploy branch `hostinger` into `public_html`
(the install path field is left empty).
