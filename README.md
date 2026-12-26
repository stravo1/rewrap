# Rewrap

Converts camcorder `.MTS`, `.M2TS`, and `.zip` files to MP4 in the browser. Nothing is uploaded.

Video is copied. Audio becomes AAC.

```sh
pnpm install
pnpm dev
pnpm build      # static site in dist/
pnpm test
pnpm test:e2e   # needs ffmpeg and Chrome
```

Chrome and Edge save to a folder. Other browsers hold each MP4 in memory until you download it.

A push to `main` runs the tests and deploys to GitHub Pages.
